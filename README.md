<p align="center">
  <img src="docs/images/banner.jpg" alt="Accreta: every minute leaves a layer" width="100%">
</p>

<h3 align="center">Your screen time, as a living island.</h3>

<p align="center">
  Every app you use becomes a mountain that grows with the minutes you spend in it.<br>
  Free and open source for Windows. Private: nothing ever leaves your computer.
</p>

<p align="center">
  <a href="https://YOUR-GITHUB-USERNAME.github.io/accreta/"><b>🌐 Website</b></a> ·
  <a href="../../releases/latest"><b>⬇ Download for Windows</b></a> ·
  <a href="https://YOUR-GITHUB-USERNAME.github.io/accreta/app/">Try it in your browser</a> ·
  <a href="#privacy">Privacy</a> ·
  <a href="docs/Accreta-Brand-Guide.pdf">Brand guide (PDF)</a>
</p>

---

<p align="center">
  <img src="docs/images/island-grows.gif" alt="The Accreta island growing day by day: one mountain per app, sized by screen time" width="100%">
</p>

## What is Accreta?

Most screen-time apps show you a bar chart and a warning. Accreta shows you a place.

Each day is a small floating island. Every app you used that day rises on it as a mountain: the more time you spent, the taller the peak. Pick any day to see how that island looked, or tap a mountain to see when you used that app.

The name comes from **accretion**: land that grows slowly, grain by grain. Your day is built the same way, one minute at a time.

## Features

- **A 3D island for every day.** One mountain per app, height by minutes, labels you can read at a glance.
- **Any day, any hour.** A week strip, a calendar, and a replay of the last 30 days.
- **Tap a mountain** to see that app's day as 24 hourly peaks, or its whole history as one peak per day.
- **Insights** in plain words: what grew, what shrank, and how weekdays compare with weekends.
- **Move around freely.** Drag to rotate, scroll to zoom, or pan the island like a map.
- **Quiet.** Lives in the system tray and can start with Windows. Pause, export or clear at any time.
- **Private by design.** No account, no cloud, no ads, no analytics.

<table>
  <tr>
    <td width="50%"><img src="docs/images/3-app-hours.jpg" alt="One app's day as 24 hourly mountains"></td>
    <td width="50%"><img src="docs/images/6-insights.jpg" alt="The Insights page"></td>
  </tr>
  <tr>
    <td align="center"><sub>Tap an app: its day as 24 hourly peaks</sub></td>
    <td align="center"><sub>Insights: what changed this week</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/images/5-past-day.jpg" alt="The island on an earlier day"></td>
    <td width="50%"><img src="docs/images/7-settings.jpg" alt="The Settings page"></td>
  </tr>
  <tr>
    <td align="center"><sub>Go back to any earlier day</sub></td>
    <td align="center"><sub>Settings: pause, export, start with Windows</sub></td>
  </tr>
</table>

## Install

Accreta runs on **Windows 10 and 11 (64-bit)**. Download it from the **[Accreta website](https://YOUR-GITHUB-USERNAME.github.io/accreta/#download)** or straight from the **[Releases page](../../releases/latest)**.

| File | Choose it if |
|---|---|
| `Accreta-x.y.z-win-x64.exe` | You want a normal install with a Start menu entry. **Recommended.** |
| `Accreta-x.y.z-win-x64.zip` | You'd rather not install anything, for example on a work PC. |

### With the installer

1. Download the `.exe` and double-click it.
2. If Windows shows **"Windows protected your PC"**, click **More info**, then **Run anyway**. This appears because Accreta is a free app without a paid code-signing certificate.
3. Follow the installer, then open Accreta.
4. Click **Allow tracking**. Your first mountains appear after a few minutes of normal use.

### With the zip

1. Download the `.zip`, right-click it and choose **Extract All…**. Pick a permanent folder, such as `C:\Users\<you>\Apps\Accreta`.
2. Open the folder and double-click **`Accreta.exe`**. Don't run it from inside the zip.
3. If you see **"Windows protected your PC"**, click **More info**, then **Run anyway**.
4. Click **Allow tracking**.

### Good to know

- **Closing the window doesn't stop tracking.** Accreta keeps running in the tray (the **^** next to the clock). Right-click its icon and choose **Quit Accreta** to stop it.
- **Start with Windows** is on by default. You can turn it off in **Settings**.
- **To uninstall:** use **Settings → Apps → Installed apps → Accreta**, or delete the folder for the zip version. Your history lives in `%APPDATA%\Accreta`; delete that too if you want it gone.

## Privacy

- **Nothing is uploaded.** There is no server, no account, no analytics and no ads. Accreta works fully offline.
- **Only time, never content.** Every 5 seconds Accreta notes which app is in front, and uses the window title only to recognise a few websites (like YouTube in Chrome). It never records keystrokes, screenshots or what's inside a window.
- **Idle time doesn't count.** After 2 minutes away from the mouse and keyboard, tracking waits until you're back (30 minutes on video sites, so a film still counts).
- **One file you control:** `%APPDATA%\Accreta\usage.json`. Export it as CSV, pause tracking, or clear it from Settings.

More detail in the [privacy note](PRIVACY.md).

## Try it without installing

Open **[Accreta in your browser](https://YOUR-GITHUB-USERNAME.github.io/accreta/app/)**. It runs with made-up sample data, so you can explore every screen before you install. (A browser can't see your other apps, so real tracking needs the Windows app.)

## Build it yourself

You don't need this to use Accreta. It's here for developers. You'll need [Node.js](https://nodejs.org/) 20 or newer.

```bash
node tools/sync-ui.js                         # copy the screen into the app
cd desktop
npm install
npm start                                     # run it
npx electron-builder --win nsis zip --x64     # build the installer and the zip into desktop/dist
```

Every push to `main` builds the app on GitHub Actions and updates the website. Publishing a release named like `v1.0.1` attaches the installer and the zip to it, and the website's download buttons point to it automatically.

| Folder | What's inside |
|---|---|
| [`ui/`](ui/) | The Accreta screen: one HTML page with [Three.js](https://threejs.org/). |
| [`desktop/`](desktop/) | The Windows app (Electron): tracking, tray, start with Windows. |
| [`tools/`](tools/) | `sync-ui.js` copies `ui/` into the app. |
| [`site/`](site/) | The download website, published on GitHub Pages with the browser demo at `/app/`. |
| [`docs/`](docs/) | Screenshots, the brand guide PDF, the logo files and the publishing guide. |

## Troubleshooting

<details>
<summary><b>The island is empty</b></summary>

Use your computer normally for a few minutes; the first mountains appear after that. Check that tracking isn't paused in Settings or the tray menu.
</details>

<details>
<summary><b>My antivirus blocked it</b></summary>

Some antivirus programs are wary of new, unsigned apps that run PowerShell in the background, which is how Accreta asks Windows which app is in front. You can read exactly what it runs in [`desktop/main.js`](desktop/main.js). If you trust it, add an exception for Accreta.
</details>

<details>
<summary><b>A website shows up as the browser</b></summary>

Accreta recognises popular sites (YouTube, Instagram, Netflix, WhatsApp Web, GitHub and more) from the window title. Other sites are counted under the browser's name. Suggestions are welcome in Issues.
</details>

## Roadmap

Accreta is Windows-only for now. Other platforms may follow based on interest; open an issue if you'd use it elsewhere.

## Credits

3D by [Three.js](https://threejs.org/) (MIT). Typefaces [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif) and [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) (SIL Open Font License). Built with [Electron](https://www.electronjs.org/). Full list in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Brand

Accreta's name comes from *accretion*: land that grows grain by grain. The logo is a grain of time landing on a mountain that floats on its own island. The full story, from the first sketch to the colors and type, is in the **[brand guide (PDF)](docs/Accreta-Brand-Guide.pdf)**.

## License

[MIT](LICENSE) © 2026 Mohammad Kamran Siddiqui. Designed and built by Mohammad Kamran Siddiqui.

The Accreta name and logo identify this project. Please don't use them for a different app.
