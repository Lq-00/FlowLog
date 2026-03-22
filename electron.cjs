const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  // 1. 创建浏览器窗口
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      // 安全配置：使用 preload 脚本隔离 Node.js
      nodeIntegration: false,      // 禁用 Node.js 集成
      contextIsolation: true,      // 启用上下文隔离
      webSecurity: true,           // 启用 Web 安全
      sandbox: false,              // 禁用沙箱，允许 preload 访问 Node.js 模块
      preload: path.join(__dirname, 'preload.cjs')  // 使用 preload 脚本
    },
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'public/favicon.ico')
  });

  // 2. 加载应用
  const isDev = !app.isPackaged;
  
  if (isDev) {
    // 开发环境：加载 localhost
    win.loadURL('http://localhost:3000');
  } else {
    // 生产环境：加载本地文件
    win.loadFile(path.join(__dirname, 'dist/index.html'));
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});