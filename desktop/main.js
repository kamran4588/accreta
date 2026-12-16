// Accreta for Windows: tracks which app is in front and shows it as an island.
// Everything is stored in usage.json inside the app's own data folder. Nothing is sent anywhere.
const { app, BrowserWindow, ipcMain, Tray, Menu, dialog, nativeImage, powerMonitor, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const HIDDEN = process.argv.includes('--hidden');
const FAKE = process.env.TERRAIN_FAKE === '1'; // for testing on non-Windows machines
let win = null, tray = null, quitting = false, tracker = null, lastTick = 0, dirty = false, hintShown = false;

// ---------- storage
const FILE = () => path.join(app.getPath('userData'), 'usage.json');
let store = { version: 1, permission: null, paused: false, since: null, days: {} };
function load() {
  try { store = Object.assign(store, JSON.parse(fs.readFileSync(FILE(), 'utf8'))); } catch (e) { /* first run */ }
}
function save() {
  if (!dirty) return;
  try {
    fs.mkdirSync(path.dirname(FILE()), { recursive: true });
    fs.writeFileSync(FILE() + '.tmp', JSON.stringify(store));
    fs.renameSync(FILE() + '.tmp', FILE());
    dirty = false;
  } catch (e) { console.error('save failed', e); }
}
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

// ---------- naming
const NAMES = {
  code: 'VS Code', chrome: 'Chrome', msedge: 'Edge', firefox: 'Firefox', brave: 'Brave', opera: 'Opera', vivaldi: 'Vivaldi',
  windowsterminal: 'Terminal', cmd: 'Command Prompt', powershell: 'PowerShell', pwsh: 'PowerShell', explorer: 'File Explorer',
  winword: 'Word', excel: 'Excel', powerpnt: 'PowerPoint', outlook: 'Outlook', olk: 'Outlook', 'ms-teams': 'Teams', teams: 'Teams',
  spotify: 'Spotify', discord: 'Discord', whatsapp: 'WhatsApp', 'whatsapp.root': 'WhatsApp', telegram: 'Telegram', slack: 'Slack',
  notion: 'Notion', figma: 'Figma', obsidian: 'Obsidian', steam: 'Steam', steamwebhelper: 'Steam', vlc: 'VLC', zoom: 'Zoom',
  claude: 'Claude', chatgpt: 'ChatGPT', cursor: 'Cursor', pycharm64: 'PyCharm', idea64: 'IntelliJ IDEA', devenv: 'Visual Studio',
  notepad: 'Notepad', 'notepad++': 'Notepad++', photoshop: 'Photoshop', illustrator: 'Illustrator', blender: 'Blender',
  acrobat: 'Acrobat', acrord32: 'Acrobat', mspaint: 'Paint', terrain: 'Accreta', accreta: 'Accreta', electron: 'Accreta', epicgameslauncher: 'Epic Games'
};
const SKIP = new Set(['', 'idle', 'lockapp', 'searchhost', 'searchapp', 'shellexperiencehost', 'startmenuexperiencehost', 'screenclippinghost', 'textinputhost', 'systemsettingsbroker', 'logonui']);
const BROWSERS = new Set(['chrome', 'msedge', 'firefox', 'brave', 'opera', 'vivaldi']);
const SITES = [['youtube', 'YouTube'], ['instagram', 'Instagram'], ['netflix', 'Netflix'], ['whatsapp', 'WhatsApp'], ['github', 'GitHub'],
  ['chatgpt', 'ChatGPT'], ['claude', 'Claude'], ['gmail', 'Gmail'], ['facebook', 'Facebook'], ['reddit', 'Reddit'], ['linkedin', 'LinkedIn'],
  ['twitch', 'Twitch'], ['prime video', 'Prime Video'], ['hotstar', 'Hotstar'], ['jiocinema', 'JioCinema'], ['spotify', 'Spotify'],
  ['figma', 'Figma'], ['notion', 'Notion'], ['google docs', 'Google Docs'], ['google sheets', 'Google Sheets'], ['/ x', 'X'], ['stack overflow', 'Stack Overflow']];
const WATCHING = new Set(['YouTube', 'Netflix', 'Prime Video', 'Hotstar', 'JioCinema', 'Twitch', 'VLC']);
function nameFor(proc, title) {
  const p = (proc || '').toLowerCase();
  if (SKIP.has(p)) return null;
  const t = (title || '').toLowerCase();
  if (BROWSERS.has(p)) { const hit = SITES.find(([k]) => t.includes(k)); if (hit) return hit[1]; }
  if (p === 'applicationframehost') return title ? title.split(' - ').pop().trim().slice(0, 40) || null : null;
  return NAMES[p] || (proc.charAt(0).toUpperCase() + proc.slice(1));
}

// ---------- recording
function record(name, seconds) {
  const now = new Date(), key = iso(now), h = now.getHours();
  const day = store.days[key] || (store.days[key] = { apps: {}, hours: new Array(24).fill(0) });
  const m = seconds / 60;
  day.apps[name] = (day.apps[name] || 0) + m;
  day.hours[h] = (day.hours[h] || 0) + m;
  const ah = day.appHours || (day.appHours = {});
  (ah[name] || (ah[name] = new Array(24).fill(0)))[h] += m;
  dirty = true;
}
function sample(proc, title, idle) {
  const now = Date.now(), gap = lastTick ? (now - lastTick) / 1000 : 5;
  lastTick = now;
  if (gap > 15) return; // computer slept or the helper stalled: don't invent time
  const name = nameFor(proc, title);
  if (!name) return;
  if (idle > (WATCHING.has(name) ? 1800 : 120)) return; // away from the keyboard
  record(name, gap);
}

// PowerShell helper: prints "process<TAB>window title<TAB>idle seconds" every 5 seconds.
const PS = `
Add-Type @"
using System; using System.Runtime.InteropServices; using System.Text;
public static class TerrainW {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [StructLayout(LayoutKind.Sequential)] public struct LII { public uint cbSize; public uint dwTime; }
  [DllImport("user32.dll")] public static extern bool GetLastInputInfo(ref LII i);
  public static uint Idle() { LII i = new LII(); i.cbSize = (uint)Marshal.SizeOf(i); GetLastInputInfo(ref i); return ((uint)Environment.TickCount - i.dwTime) / 1000; }
}
"@
while ($true) {
  $h = [TerrainW]::GetForegroundWindow(); [uint32]$p = 0; [void][TerrainW]::GetWindowThreadProcessId($h, [ref]$p)
  $sb = New-Object System.Text.StringBuilder 512; [void][TerrainW]::GetWindowText($h, $sb, 512)
  $n = ''; try { $n = (Get-Process -Id $p -ErrorAction Stop).ProcessName } catch {}
  $t = $sb.ToString() -replace "\`t", ' '
  [Console]::Out.WriteLine("$n\`t$t\`t$([TerrainW]::Idle())"); [Console]::Out.Flush()
  Start-Sleep -Seconds 5
}`;
function startTracker() {
  if (tracker || store.permission !== 'granted' || store.paused) return;
  lastTick = 0;
  if (FAKE || process.platform !== 'win32') {
    if (!FAKE) return;
    const apps = [['Code', 'main.js'], ['chrome', 'Lofi - YouTube - Google Chrome'], ['chrome', 'Inbox - Gmail - Google Chrome'], ['WhatsApp', 'WhatsApp'], ['Discord', 'Discord']];
    tracker = setInterval(() => { const a = apps[Math.floor(Math.random() * apps.length)]; sample(a[0], a[1], 3); }, 1000);
    tracker.kill = () => clearInterval(tracker);
    return;
  }
  const enc = Buffer.from(PS, 'utf16le').toString('base64');
  const ps = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-EncodedCommand', enc], { windowsHide: true });
  tracker = ps;
  let buf = '';
  ps.stdout.setEncoding('utf8');
  ps.stdout.on('data', chunk => {
    buf += chunk;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).replace(/\r$/, ''); buf = buf.slice(i + 1);
      const [proc, title, idle] = line.split('\t');
      if (proc !== undefined && idle !== undefined) sample(proc, title, parseInt(idle, 10) || 0);
    }
  });
  ps.on('exit', () => { tracker = null; if (!quitting) setTimeout(startTracker, 5000); });
}
function stopTracker() { if (tracker) { const t = tracker; tracker = null; try { t.kill(); } catch (e) {} } }

// ---------- window and tray
function iconPath(n) { return path.join(__dirname, n); }
function createWindow(show) {
  win = new BrowserWindow({
    width: 1380, height: 900, minWidth: 380, minHeight: 640, show: false, backgroundColor: '#eef4fa', autoHideMenuBar: true,
    title: 'Accreta', icon: iconPath('icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true }
  });
  if (process.env.TERRAIN_SHOT) win.webContents.on('console-message', (e, l, m, line) => console.log('PAGE', l, m, line)); // test hook
  win.loadFile(path.join(__dirname, 'ui', 'index.html'));
  win.once('ready-to-show', () => { if (show) win.show(); });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.on('close', e => {
    if (quitting) return;
    e.preventDefault(); win.hide();
    if (!hintShown && tray && process.platform === 'win32') { hintShown = true; tray.displayBalloon({ title: 'Accreta is still tracking', content: 'It keeps running in the tray. Right-click the icon to quit.', iconType: 'info' }); }
  });
}
function show() { if (!win) createWindow(true); win.show(); win.focus(); }
function trayMenu() {
  const granted = store.permission === 'granted';
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open Accreta', click: show },
    { type: 'separator' },
    { label: store.paused ? 'Resume tracking' : 'Pause tracking', enabled: granted, click: () => setPaused(!store.paused) },
    { label: 'Quit Accreta', click: () => { quitting = true; app.quit(); } }
  ]));
  tray.setToolTip(granted ? (store.paused ? 'Accreta: paused' : 'Accreta: tracking') : 'Accreta');
}
function setPaused(p) { store.paused = !!p; dirty = true; save(); p ? stopTracker() : startTracker(); trayMenu(); notify(); }
function notify() { if (win && !win.isDestroyed()) win.webContents.send('update'); }

// ---------- IPC for the interface
function loginOn() { try { return !!app.getLoginItemSettings().openAtLogin; } catch (e) { return false; } }
ipcMain.handle('state', () => ({
  permission: store.permission === 'granted' ? 'granted' : 'unknown', paused: !!store.paused, since: store.since,
  openAtLogin: loginOn(), platform: process.platform
}));
ipcMain.handle('allow', (e, opts = {}) => {
  store.permission = 'granted'; store.since = store.since || iso(new Date()); store.paused = false; dirty = true; save();
  if (opts.openAtLogin !== undefined) app.setLoginItemSettings({ openAtLogin: !!opts.openAtLogin, args: ['--hidden'] });
  startTracker(); trayMenu(); return true;
});
ipcMain.handle('pause', (e, p) => { setPaused(p); return true; });
ipcMain.handle('login', (e, v) => { app.setLoginItemSettings({ openAtLogin: !!v, args: ['--hidden'] }); return true; });
ipcMain.handle('usage', () => ({ since: store.since, days: store.days }));
ipcMain.handle('export', async () => {
  const r = await dialog.showSaveDialog(win, { title: 'Export screen time', defaultPath: 'accreta-usage.csv', filters: [{ name: 'CSV', extensions: ['csv'] }] });
  if (r.canceled || !r.filePath) return false;
  const rows = ['date,app,minutes'];
  for (const k of Object.keys(store.days).sort()) for (const [n, m] of Object.entries(store.days[k].apps)) rows.push(`${k},"${n.replace(/"/g, '""')}",${m.toFixed(1)}`);
  fs.writeFileSync(r.filePath, rows.join('\n'));
  return true;
});
ipcMain.handle('clear', () => { store.days = {}; store.since = iso(new Date()); dirty = true; save(); notify(); return true; });

// ---------- lifecycle
if (!app.requestSingleInstanceLock()) { app.quit(); }
else {
  app.on('second-instance', show);
  if (process.env.TERRAIN_DATA) app.setPath('userData', process.env.TERRAIN_DATA);
  app.whenReady().then(() => {
    app.setAppUserModelId('app.accreta.screentime');
    // Keep the history of anyone who used the app when it was still called Terrain.
    try {
      const old = path.join(app.getPath('appData'), 'Terrain', 'usage.json');
      if (!process.env.TERRAIN_DATA && !fs.existsSync(FILE()) && fs.existsSync(old)) {
        fs.mkdirSync(path.dirname(FILE()), { recursive: true });
        fs.copyFileSync(old, FILE());
      }
    } catch (e) { /* nothing to carry over */ }
    load();
    tray = new Tray(nativeImage.createFromPath(iconPath('tray.png')));
    tray.on('click', show);
    trayMenu();
    createWindow(!HIDDEN);
    startTracker();
    setInterval(() => { save(); notify(); }, 60000);
    powerMonitor.on('suspend', () => { lastTick = 0; save(); });
    powerMonitor.on('lock-screen', () => { lastTick = 0; });
    if (process.env.TERRAIN_SHOT) setTimeout(async () => { const img = await win.webContents.capturePage(); fs.writeFileSync(process.env.TERRAIN_SHOT, img.toPNG()); quitting = true; app.quit(); }, 15000); // test hook
  });
  app.on('before-quit', () => { quitting = true; stopTracker(); dirty = true; save(); });
  app.on('window-all-closed', e => { /* keep running in the tray */ });
}
