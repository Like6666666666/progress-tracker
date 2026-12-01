'use strict';
/*
 * mac-kit.js —— 桌面应用 macOS 体验补丁（Electron 通用模块）
 * 提供：原生菜单栏、⌘ 快捷键、窗口尺寸记忆、关于面板、缩放/全屏、数据目录入口、快捷键说明
 * 用法：
 *   const macKit = require('./mac-kit');
 *   const kit = macKit.install({ appName: '轻账本', helpUrl: '' });
 *   const win = new BrowserWindow(kit.windowOptions({ width: 1280, height: 840 }));
 *   kit.attach(win);
 */
const { app, Menu, BrowserWindow, dialog, shell } = require('electron');
const fs = require('fs');
const path = require('path');

const isMac = process.platform === 'darwin';

function stateFile() {
  return path.join(app.getPath('userData'), 'window-state.json');
}

function loadState() {
  try {
    const raw = JSON.parse(fs.readFileSync(stateFile(), 'utf8'));
    return raw && typeof raw === 'object' ? raw : {};
  } catch (e) {
    return {};
  }
}

function saveState(next) {
  try {
    fs.mkdirSync(path.dirname(stateFile()), { recursive: true });
    fs.writeFileSync(stateFile(), JSON.stringify(next), 'utf8');
  } catch (e) {
    /* 记不住就算了，不影响使用 */
  }
}

function visibleOnSomeDisplay(bounds) {
  try {
    const { screen } = require('electron');
    return screen.getAllDisplays().some((d) => {
      const a = d.workArea;
      const overlapX = Math.min(bounds.x + bounds.width, a.x + a.width) - Math.max(bounds.x, a.x);
      const overlapY = Math.min(bounds.y + bounds.height, a.y + a.height) - Math.max(bounds.y, a.y);
      return overlapX > 160 && overlapY > 120;
    });
  } catch (e) {
    return true;
  }
}

function install(options) {
  const opts = options || {};
  const appName = opts.appName || app.getName();
  const helpUrl = opts.helpUrl || '';
  const shortcuts = opts.shortcuts || [
    '⌘Q  退出应用',
    '⌘W  关闭窗口（应用仍在 Dock 中）',
    '⌘M  最小化窗口',
    '⌘H  隐藏应用 / ⌥⌘H 隐藏其他',
    '⌃⌘F  切换全屏',
    '⌘,  打开设置（如应用支持）',
    '⌘0 / ⌘= / ⌘-  实际大小 / 放大 / 缩小',
    '⌘R  重新载入界面',
    '⌘Z / ⇧⌘Z  撤销 / 重做',
    '⌘X / ⌘C / ⌘V / ⌘A  剪切 / 复制 / 粘贴 / 全选',
    '⌥⌘I  开发者工具',
  ];

  if (isMac && app.setAboutPanelOptions) {
    app.setAboutPanelOptions({
      applicationName: opts.productName || appName,
      applicationVersion: app.getVersion(),
      version: app.getVersion(),
      copyright: opts.copyright || '© ' + new Date().getFullYear() + ' ' + appName,
      credits: opts.credits || '',
      iconPath: opts.iconPath || undefined,
    });
  }

  function focusedWin() {
    return BrowserWindow.getFocusedWindow() || BrowserWindow.getAllWindows()[0] || null;
  }

  function zoomStep(delta) {
    const win = focusedWin();
    if (!win || win.isDestroyed()) return;
    const next = Math.max(-3, Math.min(4, win.webContents.getZoomLevel() + delta));
    win.webContents.setZoomLevel(next);
  }

  function resetZoom() {
    const win = focusedWin();
    if (win && !win.isDestroyed()) win.webContents.setZoomLevel(0);
  }

  function showShortcuts() {
    dialog.showMessageBox(focusedWin() || undefined, {
      type: 'info',
      title: '键盘快捷键',
      message: appName + ' 的 macOS 快捷键',
      detail: shortcuts.join('\n'),
      buttons: ['知道了'],
      defaultId: 0,
    });
  }

  function openDataFolder() {
    shell.openPath(app.getPath('userData'));
  }

  const editSubmenu = [
    { role: 'undo', label: '撤销', accelerator: 'CmdOrCtrl+Z' },
    { role: 'redo', label: '重做', accelerator: 'Shift+CmdOrCtrl+Z' },
    { type: 'separator' },
    { role: 'cut', label: '剪切', accelerator: 'CmdOrCtrl+X' },
    { role: 'copy', label: '复制', accelerator: 'CmdOrCtrl+C' },
    { role: 'paste', label: '粘贴', accelerator: 'CmdOrCtrl+V' },
    { role: 'pasteAndMatchStyle', label: '粘贴并匹配样式', accelerator: 'Shift+Alt+CmdOrCtrl+V' },
    { role: 'delete', label: '删除' },
    { role: 'selectAll', label: '全选', accelerator: 'CmdOrCtrl+A' },
  ];

  const viewSubmenu = [
    { role: 'reload', label: '重新载入界面', accelerator: 'CmdOrCtrl+R' },
    { role: 'forceReload', label: '强制重新载入', accelerator: 'Shift+CmdOrCtrl+R' },
    { type: 'separator' },
    { label: '实际大小', accelerator: 'CmdOrCtrl+0', click: resetZoom },
    { label: '放大', accelerator: 'CmdOrCtrl+=', click: () => zoomStep(0.5) },
    { label: '缩小', accelerator: 'CmdOrCtrl+-', click: () => zoomStep(-0.5) },
    { type: 'separator' },
    { role: 'togglefullscreen', label: '切换全屏', accelerator: isMac ? 'Ctrl+Cmd+F' : 'F11' },
    { role: 'toggleDevTools', label: '开发者工具', accelerator: isMac ? 'Alt+Cmd+I' : 'Ctrl+Shift+I' },
  ];

  const windowSubmenu = [
    { role: 'minimize', label: '最小化', accelerator: 'CmdOrCtrl+M' },
    { role: 'zoom', label: '缩放' },
    { role: 'close', label: '关闭窗口', accelerator: 'CmdOrCtrl+W' },
    { type: 'separator' },
    { role: 'front', label: '前置全部窗口' },
  ];

  const helpSubmenu = [
    { label: '键盘快捷键', accelerator: 'CmdOrCtrl+/', click: showShortcuts },
  ];
  if (helpUrl) {
    helpSubmenu.push({ type: 'separator' }, { label: '项目主页', click: () => shell.openExternal(helpUrl) });
  }
  helpSubmenu.push({ type: 'separator' }, { label: '打开数据文件夹', click: openDataFolder });

  const template = [];

  if (isMac) {
    template.push({
      label: appName,
      submenu: [
        { role: 'about', label: '关于 ' + appName },
        { type: 'separator' },
        { role: 'services', label: '服务' },
        { type: 'separator' },
        { role: 'hide', label: '隐藏 ' + appName, accelerator: 'Cmd+H' },
        { role: 'hideOthers', label: '隐藏其他', accelerator: 'Alt+Cmd+H' },
        { role: 'unhide', label: '全部显示' },
        { type: 'separator' },
        { role: 'quit', label: '退出 ' + appName, accelerator: 'Cmd+Q' },
      ],
    });
  }

  template.push({ label: '文件', submenu: [{ role: 'close', label: '关闭窗口', accelerator: 'CmdOrCtrl+W' }] });
  template.push({ label: '编辑', submenu: editSubmenu });
  template.push({ label: '视图', submenu: viewSubmenu });
  template.push({ label: '窗口', submenu: windowSubmenu });
  template.push({ label: '帮助', submenu: helpSubmenu });

  if (!isMac) {
    template.unshift({
      label: '关于',
      submenu: [
        { label: '关于 ' + appName, click: showShortcuts },
        { type: 'separator' },
        { role: 'quit', label: '退出', accelerator: 'Ctrl+Q' },
      ],
    });
  }

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));

  function windowOptions(defaults) {
    const base = Object.assign({}, defaults);
    if (isMac) {
      // macOS 原生「一体化」标题栏：红绿灯浮在应用顶栏上，顶栏即拖动区
      if (!base.titleBarStyle) base.titleBarStyle = 'hiddenInset';
      if (!base.trafficLightPosition) base.trafficLightPosition = { x: 16, y: 18 };
    }
    const state = loadState();
    if (state.bounds && visibleOnSomeDisplay(state.bounds)) {
      base.x = state.bounds.x;
      base.y = state.bounds.y;
      base.width = state.bounds.width;
      base.height = state.bounds.height;
    }
    if (state.maximized) base.autoHideMenuBar = base.autoHideMenuBar;
    return base;
  }

  function attach(win) {
    if (!win) return win;
    let timer = null;
    const persist = () => {
      if (!win || win.isDestroyed() || win.isFullScreen() || win.isMinimized()) return;
      const bounds = win.getNormalBounds ? win.getNormalBounds() : win.getBounds();
      saveState(Object.assign(loadState(), { bounds, maximized: win.isMaximized() }));
    };
    const later = () => {
      clearTimeout(timer);
      timer = setTimeout(persist, 500);
    };
    win.on('resize', later);
    win.on('move', later);
    win.on('close', persist);
    return win;
  }

  if (isMac && app.dock && opts.dockMenu !== false) {
    /* 右键 Dock 图标时给出「新建窗口」入口 */
    try {
      app.dock.setMenu(Menu.buildFromTemplate([{ label: '新建窗口', click: () => app.emit('activate') }]));
    } catch (e) {
      /* 某些环境不支持 */
    }
  }

  return { windowOptions, attach, showShortcuts, openDataFolder, appName };
}

module.exports = { install, isMac };
