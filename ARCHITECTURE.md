# 时光印记 (FlowLog) - 项目架构文档

## 项目概述

时光印记是一个基于 Electron + React + TypeScript 的桌面应用，用于任务管理和习惯追踪。设计理念是"心流"体验，界面简洁温暖。

---

## 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Electron | 28.3.3 | 桌面应用框架 |
| React | 19.2.0 | UI 框架 |
| TypeScript | 5.8.2 | 类型安全 |
| Vite | 6.2.0 | 构建工具 |
| Tailwind CSS | 3.4.17 | 样式方案 |
| Zustand | 5.0.12 | 状态管理 |

---

## 目录结构

```
FlowLog/
├── electron.cjs          # Electron 主进程
├── preload.cjs           # 预加载脚本（Node.js 桥接层）
├── src/
│   ├── main.tsx          # React 入口
│   ├── App.tsx           # 根组件
│   ├── types/            # TypeScript 类型定义
│   │   └── index.ts      # Task, Habit, HabitLog 等类型
│   ├── constants/        # 常量配置
│   ├── utils/            # 工具函数
│   ├── stores/           # Zustand 状态管理
│   │   └── index.ts      # useAppStore
│   ├── services/         # 服务层
│   │   └── storage.ts    # 数据存储服务
│   ├── hooks/            # 自定义 Hooks
│   └── components/       # React 组件
│       ├── layout/       # 布局组件 (Sidebar, LeftPanel)
│       ├── tasks/        # 任务模块 (TaskList, TaskCard)
│       ├── habits/       # 习惯模块 (HabitTracker)
│       ├── calendar/     # 日历模块 (TimeTraveler, TraceCalendar)
│       ├── stats/        # 统计模块 (StatisticsView)
│       └── common/       # 通用组件 (StatusBar, DatabaseManager)
├── dist/                 # Vite 构建输出
└── release/              # Electron 打包输出
```

---

## 核心架构

### 1. 数据流

```
用户操作 → React 组件 → Zustand Store → Storage Service → 文件系统
                                    ↓
                              localStorage (备份)
```

### 2. 状态管理 (Zustand)

单一 Store 模式，包含：
- `tasks`: 任务列表
- `habits`: 习惯列表
- `habitLogs`: 习惯打卡记录
- 各种操作方法 (addTask, updateTaskStatus, logHabit 等)

### 3. 数据存储

#### 存储位置（双路径同步）
- **主路径**: `{用户目录}/OneDrive/文档/FlowLog_Data/data_backup.json`
- **备份路径**: `{用户目录}/Documents/FlowLog_Data/data_backup.json`

#### 设计原因
1. OneDrive 云同步支持多设备
2. 本地备份防止单点故障
3. 加载时选择更新的文件

#### 数据流向
- **写入**: 同时写入两个路径 + localStorage
- **读取**: 比较文件修改时间，选择最新的

---

## Electron 安全架构

### 进程隔离

```
┌─────────────────────────────────────────────────────────┐
│                    主进程 (electron.cjs)                  │
│                                                         │
│  - 创建 BrowserWindow                                   │
│  - 禁用 nodeIntegration                                 │
│  - 启用 contextIsolation                                │
│  - 禁用 sandbox (允许 preload 访问 Node.js)             │
└─────────────────────────────────────────────────────────┘
                           │
                           │ preload.cjs
                           ▼
┌─────────────────────────────────────────────────────────┐
│                    渲染进程 (React)                       │
│                                                         │
│  - 通过 window.electronAPI 访问文件系统                  │
│  - 无法直接访问 Node.js                                 │
└─────────────────────────────────────────────────────────┘
```

### preload.cjs API

```typescript
window.electronAPI = {
  readDataFileFromPath: (path) => { success, data?, error? },
  writeDataFileToPath: (path, data) => { success, error? },
  fileExists: (path) => boolean,
  getFileModTime: (path) => number,
  getStoragePaths: () => { primary, secondary },
  isElectron: true
}
```

---

## 重要问题与解决方案

### 问题 1: preload.js 无法加载

**错误信息**:
```
Unable to load preload script
Error: module not found: fs
```

**原因**:
1. Electron 28+ 默认启用沙箱模式，阻止 preload 访问 Node.js 模块
2. `package.json` 中 `"type": "module"` 导致 `.js` 文件被视为 ES module

**解决方案**:
1. 在 `webPreferences` 中设置 `sandbox: false`
2. 将 `preload.js` 重命名为 `preload.cjs`（CommonJS 格式）

### 问题 2: 打包后数据丢失

**错误信息**:
```
Error: require() of ES Module preload.js not supported
```

**原因**: ES module 与 CommonJS 的兼容问题

**解决方案**:
- 使用 `.cjs` 扩展名明确表示 CommonJS 模块
- 在 `package.json` 的 `files` 中包含 `preload.cjs`
- 更新 `electron.cjs` 中的 preload 路径

### 问题 3: asar 打包问题

**现象**: preload 脚本从 `app.asar` 加载失败

**解决方案**:
- 在 `package.json` 的 `build` 配置中设置 `"asar": false`
- 简化打包，避免路径问题

---

## 开发命令

```bash
# 开发模式（同时启动 Vite 和 Electron）
npm run electron

# 仅启动 Vite 开发服务器
npm run dev

# 构建生产版本
npm run build

# 打包安装程序
npm run dist
```

---

## 打包配置

```json
{
  "build": {
    "productName": "时光印记",
    "appId": "com.zyttl.flowlog",
    "asar": false,
    "files": [
      "dist/**/*",
      "electron.cjs",
      "preload.cjs",
      "package.json"
    ],
    "win": {
      "target": "nsis"
    },
    "nsis": {
      "oneClick": false,
      "allowToChangeInstallationDirectory": true,
      "createDesktopShortcut": true
    }
  }
}
```

---

## 数据类型定义

```typescript
// 任务
interface Task {
  id: string;
  dateStr: string;      // YYYY-MM-DD
  text: string;
  status: TaskStatus;   // pending | completed | failed | given_up
  slogan?: string;      // 完成时的随机标语
  sticker?: string;     // 完成时的贴纸
  reflection?: string;  // 反思内容
  createdAt: number;
}

// 习惯
interface Habit {
  id: string;
  name: string;
  icon: string;         // emoji
  color: string;
  slogan: string;
  goal: number;         // 目标值
  unit: string;         // 单位
  step: number;         // 每次增加的值
  archived?: boolean;
  createdAt: number;
}

// 习惯打卡记录
interface HabitLog {
  id: string;
  habitId: string;
  dateStr: string;
  value: number;
}
```

---

## 注意事项

1. **不要修改 preload 文件扩展名**: 必须是 `.cjs` 格式
2. **不要启用 asar**: 会导致 preload 加载问题
3. **sandbox 必须为 false**: 否则 preload 无法访问 fs 模块
4. **数据文件位置**: 优先使用 OneDrive 路径，支持云同步

---

## 未来优化方向

1. 启用 asar 打包（需要解决 preload 路径问题）
2. 添加自动更新功能
3. 支持多主题切换
4. 添加数据加密选项