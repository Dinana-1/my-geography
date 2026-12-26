'use strict';

const { contextBridge, ipcRenderer } = require('electron');

try {
  const info = ipcRenderer.sendSync('mc:desktop-info');
  contextBridge.exposeInMainWorld('MC_DESKTOP', info);
} catch (err) {
  console.error('[desktop bridge]', err);
}
