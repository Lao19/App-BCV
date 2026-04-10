import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('api', {
  getRates: () => ipcRenderer.invoke('get-rates'),
  minimize: () => ipcRenderer.send('window-minimize'),
  close: () => ipcRenderer.send('window-close'),
  setAlwaysOnTop: (isAlwaysOnTop: boolean) => ipcRenderer.send('window-set-top', isAlwaysOnTop),
});