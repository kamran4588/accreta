// Bridge between the Terrain interface and the tracker in the main process.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('terrain', {
  getState: () => ipcRenderer.invoke('state'),
  allow: opts => ipcRenderer.invoke('allow', opts),
  setPaused: p => ipcRenderer.invoke('pause', p),
  setLogin: v => ipcRenderer.invoke('login', v),
  getUsage: () => ipcRenderer.invoke('usage'),
  exportCsv: () => ipcRenderer.invoke('export'),
  clear: () => ipcRenderer.invoke('clear'),
  onUpdate: cb => ipcRenderer.on('update', () => cb())
});
