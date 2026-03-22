#!/usr/bin/env node
// Electron 启动脚本 - 确保 Electron 以正确模式运行
const { spawn } = require('child_process');
const path = require('path');

// 删除可能导致问题的环境变量
delete process.env.ELECTRON_RUN_AS_NODE;

// 获取 electron 可执行文件路径
const electronPath = require('electron');

// 运行 electron
const child = spawn(electronPath, [path.join(__dirname, 'electron.cjs')], {
  stdio: 'inherit',
  env: process.env
});

child.on('close', (code) => {
  process.exit(code || 0);
});