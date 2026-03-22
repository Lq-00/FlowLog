// preload.js - Electron 安全桥接层
const { contextBridge } = require('electron');
const fs = require('fs');
const path = require('path');
const os = require('os');

// 获取两个数据存储路径
const home = os.homedir();
const primaryDir = path.join(home, 'OneDrive', '文档', 'FlowLog_Data');
const secondaryDir = path.join(home, 'Documents', 'FlowLog_Data');
const primaryPath = path.join(primaryDir, 'data_backup.json');
const secondaryPath = path.join(secondaryDir, 'data_backup.json');

// 确保数据目录存在
const ensureDirSync = (dir) => {
  if (!fs.existsSync(dir)) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      console.log('数据目录已创建:', dir);
    } catch (err) {
      console.error('无法创建数据文件夹:', dir, err);
    }
  }
};

// 初始化时确保目录存在
ensureDirSync(primaryDir);
ensureDirSync(secondaryDir);

// 安全暴露 API 到渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  // 从指定路径读取数据文件
  readDataFileFromPath: (filePath) => {
    try {
      if (fs.existsSync(filePath)) {
        const data = fs.readFileSync(filePath, 'utf-8');
        return { success: true, data: JSON.parse(data) };
      }
      return { success: false, error: 'File not found' };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  // 写入数据到指定路径
  writeDataFileToPath: (filePath, data) => {
    try {
      // 确保目录存在
      const dir = path.dirname(filePath);
      ensureDirSync(dir);

      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  // 检查文件是否存在
  fileExists: (filePath) => {
    try {
      return fs.existsSync(filePath);
    } catch {
      return false;
    }
  },

  // 获取文件修改时间
  getFileModTime: (filePath) => {
    try {
      if (fs.existsSync(filePath)) {
        const stats = fs.statSync(filePath);
        return stats.mtimeMs;
      }
    } catch (err) {
      console.error('Error getting file mod time:', filePath, err);
    }
    return 0;
  },

  // 确保目录存在
  ensureDir: (dir) => {
    try {
      ensureDirSync(dir);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  // 获取两个存储路径
  getStoragePaths: () => ({
    primary: primaryPath,
    secondary: secondaryPath
  }),

  // 检查是否在 Electron 环境
  isElectron: true
});

console.log('Preload script loaded.');
console.log('主路径:', primaryPath);
console.log('备份路径:', secondaryPath);