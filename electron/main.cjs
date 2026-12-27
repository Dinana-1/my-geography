'use strict';

const { app, BrowserWindow, Menu, ipcMain, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

const APP_NAME = '我的地理';
const APP_VERSION = '2.10.1';
const APP_ID = 'com.mygeography.desktop';
const LOCK = app.requestSingleInstanceLock();

// The portable root is the folder containing 我的地理.exe. It is deliberately
// also a valid DeepSeek Harness plugin package (package.json + ai-channel/ +
// knowledge/), so dragging the desktop shortcut into a chat gives the agent
// everything it needs to install/enable the local AI channel.
const PORTABLE_ROOT = app.isPackaged
  ? path.dirname(app.getPath('exe'))
  : path.resolve(__dirname, '..');

function pluginRootFromArgs() {
  const prefix = '--dsh-plugin-root=';
  const arg = process.argv.find(a => a.startsWith(prefix));
  if (!arg) return '';
  let p = arg.slice(prefix.length).replace(/^"|"$/g, '');
  try { p = path.resolve(p); } catch (_) { return ''; }
  return fs.existsSync(path.join(p, 'ai-channel', 'cordis.patch.yml')) ? p : '';
}
const PLUGIN_ROOT = pluginRootFromArgs() || PORTABLE_ROOT;
const USER_DATA = path.join(app.getPath('appData'), 'MyGeography');

app.setName(APP_NAME);
app.setAppUserModelId(APP_ID);
app.setPath('userData', USER_DATA);
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-renderer-backgrounding');

let mainWindow = null;

function desktopInfo() {
  let shortcutPath = '';
  try { shortcutPath = path.join(app.getPath('desktop'), APP_NAME + '.lnk'); } catch (_) {}
  return {
    isDesktop: true,
    appName: APP_NAME,
    appVersion: APP_VERSION,
    isPackaged: app.isPackaged,
    exePath: app.getPath('exe'),
    portableRoot: PORTABLE_ROOT,
    pluginRoot: PLUGIN_ROOT,
    shortcutPath,
    userData: USER_DATA,
    platform: process.platform,
  };
}

function createWindow() {
  Menu.setApplicationMenu(null);

  const iconCandidates = [
    path.join(__dirname, 'assets', 'ui', 'app-icon.ico'),
    path.join(PORTABLE_ROOT, 'assets', 'ui', 'app-icon.ico'),
  ];
  const iconPath = iconCandidates.find(candidate => fs.existsSync(candidate));
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    useContentSize: true,
    minWidth: 800,
    minHeight: 450,
    center: true,
    show: false,
    backgroundColor: '#ffffff',
    title: APP_NAME,
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
      spellcheck: false,
    },
  });

  mainWindow.removeMenu();
  mainWindow.on('page-title-updated', event => {
    event.preventDefault();
    mainWindow.setTitle(APP_NAME);
  });
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    mainWindow.focus();
  });
  mainWindow.on('closed', () => { mainWindow = null; });

  // This is a local-only app: keep navigation inside index.html and send real
  // web links to the system browser instead of replacing the menu.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url).catch(() => {});
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (/^file:/i.test(url) && url.includes('index.html')) return;
    event.preventDefault();
    if (/^https?:\/\//i.test(url)) shell.openExternal(url).catch(() => {});
  });

  // F11 fullscreen toggle / Esc to leave fullscreen; the web app keeps its own
  // Esc handling for menus when not fullscreen.
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') {
      event.preventDefault();
      mainWindow.setFullScreen(!mainWindow.isFullScreen());
    } else if (input.key === 'Escape' && mainWindow.isFullScreen()) {
      event.preventDefault();
      mainWindow.setFullScreen(false);
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
}

if (!LOCK) {
  app.quit();
} else {
  ipcMain.on('mc:desktop-info', event => {
    event.returnValue = desktopInfo();
  });

  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
