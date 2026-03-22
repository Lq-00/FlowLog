import type { AppData, Task, Habit, HabitLog } from '../types';

// Electron 环境检测 - 使用 preload 暴露的 API
declare global {
  interface Window {
    electronAPI?: {
      readDataFileFromPath: (path: string) => { success: boolean; data?: AppData; error?: string };
      writeDataFileToPath: (path: string, data: AppData) => { success: boolean; error?: string };
      fileExists: (path: string) => boolean;
      getFileModTime: (path: string) => number;
      ensureDir: (path: string) => { success: boolean; error?: string };
      getStoragePaths: () => { primary: string; secondary: string };
      isElectron: boolean;
    };
  }
}

// 检测 Electron 环境
const isElectron = typeof window !== 'undefined' && !!window.electronAPI?.isElectron;

/**
 * 获取存储路径
 */
const getStoragePathsCached = (): { primary: string; secondary: string } => {
  if (isElectron && window.electronAPI) {
    return window.electronAPI.getStoragePaths();
  }
  return { primary: '', secondary: '' };
};

/**
 * 存储键名
 */
const STORAGE_KEYS = {
  tasks: 'flowlog_tasks',
  habits: 'flowlog_habits',
  habitLogs: 'flowlog_habit_logs'
} as const;

/**
 * 从 localStorage 加载数据
 */
const loadFromLocalStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : defaultValue;
  } catch (err) {
    console.error(`Error loading ${key} from localStorage:`, err);
    return defaultValue;
  }
};

/**
 * 保存到 localStorage
 */
const saveToLocalStorage = <T>(key: string, data: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error(`Error saving ${key} to localStorage:`, err);
  }
};

/**
 * 从文件加载数据
 */
const loadFromFile = (filePath: string): AppData | null => {
  if (!isElectron || !window.electronAPI) return null;

  try {
    const result = window.electronAPI.readDataFileFromPath(filePath);
    if (result.success && result.data) {
      return result.data;
    }
  } catch (err) {
    console.error('Error loading from file:', filePath, err);
  }
  return null;
};

/**
 * 获取文件的修改时间
 */
const getFileModTime = (filePath: string): number => {
  if (!isElectron || !window.electronAPI) return 0;
  return window.electronAPI.getFileModTime(filePath);
};

/**
 * 保存到文件
 */
const saveToFileSync = (filePath: string, data: AppData): boolean => {
  if (!isElectron || !window.electronAPI) return false;

  try {
    const result = window.electronAPI.writeDataFileToPath(filePath, data);
    if (result.success) {
      console.log('数据已保存到:', filePath);
      return true;
    } else {
      console.error('Error saving to file:', filePath, result.error);
    }
  } catch (err) {
    console.error('Error saving to file:', filePath, err);
  }
  return false;
};

/**
 * 确保数据目录存在（由 preload.js 自动处理）
 */
export const ensureDataDirs = (): void => {
  // writeDataFileToPath 会自动确保目录存在
};

/**
 * 防抖保存
 */
let saveTimeout: ReturnType<typeof setTimeout> | null = null;

export const saveToFiles = (data: AppData): void => {
  if (!isElectron) return;

  // 防抖：延迟 500ms 后执行
  if (saveTimeout) {
    clearTimeout(saveTimeout);
  }

  saveTimeout = setTimeout(() => {
    ensureDataDirs();
    const { primary, secondary } = getStoragePathsCached();

    // 同时写入两个路径
    const primaryOk = saveToFileSync(primary, data);
    const secondaryOk = saveToFileSync(secondary, data);

    if (primaryOk && secondaryOk) {
      console.log('数据已同步到两个位置');
    }
  }, 500);
};

/**
 * 加载所有数据
 * 优先使用更新的数据文件
 */
export const loadAllData = (): { tasks: Task[]; habits: Habit[]; habitLogs: HabitLog[] } => {
  if (!isElectron) {
    // 非 Electron 环境，使用 localStorage
    const defaultHabits: Habit[] = [
      { id: 'h1', name: '喝水', icon: '💧', color: '#60a5fa', slogan: '水是生命之源', goal: 8, unit: '杯', step: 1, createdAt: Date.now() },
      { id: 'h2', name: '冥想', icon: '🧘', color: '#a78bfa', slogan: '寻找内心的平静', goal: 15, unit: '分钟', step: 5, createdAt: Date.now() }
    ];
    return {
      tasks: loadFromLocalStorage(STORAGE_KEYS.tasks, []),
      habits: loadFromLocalStorage(STORAGE_KEYS.habits, defaultHabits),
      habitLogs: loadFromLocalStorage(STORAGE_KEYS.habitLogs, [])
    };
  }

  const { primary, secondary } = getStoragePathsCached();

  // 获取两个文件的修改时间
  const primaryTime = getFileModTime(primary);
  const secondaryTime = getFileModTime(secondary);

  // 选择更新的文件
  let data: AppData | null = null;
  let usedPath = '';

  if (primaryTime > 0 || secondaryTime > 0) {
    if (primaryTime >= secondaryTime) {
      data = loadFromFile(primary);
      usedPath = primary;
    } else {
      data = loadFromFile(secondary);
      usedPath = secondary;
    }
    console.log('加载数据从:', usedPath, '修改时间:', new Date(Math.max(primaryTime, secondaryTime)));
  }

  if (data) {
    return {
      tasks: data.tasks || [],
      habits: data.habits || [],
      habitLogs: data.habitLogs || []
    };
  }

  // 回退到 localStorage
  const defaultHabits: Habit[] = [
    { id: 'h1', name: '喝水', icon: '💧', color: '#60a5fa', slogan: '水是生命之源', goal: 8, unit: '杯', step: 1, createdAt: Date.now() },
    { id: 'h2', name: '冥想', icon: '🧘', color: '#a78bfa', slogan: '寻找内心的平静', goal: 15, unit: '分钟', step: 5, createdAt: Date.now() }
  ];

  return {
    tasks: loadFromLocalStorage(STORAGE_KEYS.tasks, []),
    habits: loadFromLocalStorage(STORAGE_KEYS.habits, defaultHabits),
    habitLogs: loadFromLocalStorage(STORAGE_KEYS.habitLogs, [])
  };
};

/**
 * 保存所有数据（双重写入）
 */
export const saveAllData = (data: AppData): void => {
  // 保存到 localStorage
  saveToLocalStorage(STORAGE_KEYS.tasks, data.tasks);
  saveToLocalStorage(STORAGE_KEYS.habits, data.habits);
  saveToLocalStorage(STORAGE_KEYS.habitLogs, data.habitLogs);

  // 保存到两个文件路径
  saveToFiles(data);
};

/**
 * 导出数据
 */
export const exportData = (data: AppData, filename?: string): void => {
  const dataStr = JSON.stringify(data, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || `flowlog_backup_${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * 导入数据
 */
export const importData = (file: File): Promise<AppData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data && typeof data === 'object') {
          resolve(data);
        } else {
          reject(new Error('文件格式不正确'));
        }
      } catch (err) {
        reject(new Error('无法解析文件'));
      }
    };
    reader.onerror = () => reject(new Error('读取文件失败'));
    reader.readAsText(file);
  });
};

/**
 * 获取数据存储路径（用于显示）
 */
export const getDataFilePath = (): string => {
  if (!isElectron) return '';
  const { primary, secondary } = getStoragePathsCached();
  return `主路径: ${primary}\n备份路径: ${secondary}`;
};

/**
 * 获取两个存储路径
 */
export const getBothStoragePaths = (): { primary: string; secondary: string } => {
  if (!isElectron) return { primary: '', secondary: '' };
  return getStoragePathsCached();
};