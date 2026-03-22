// 任务状态类型
export type TaskStatus = 'pending' | 'completed' | 'failed' | 'given_up';

// 视图模式类型
export type ViewMode = 'tasks' | 'habits' | 'calendar' | 'stats';

// 任务类型
export interface Task {
  id: string;
  dateStr: string; // YYYY-MM-DD
  text: string;
  status: TaskStatus;
  slogan?: string;
  sticker?: string;
  reflection?: string;
  createdAt: number;
}

// 习惯类型
export interface Habit {
  id: string;
  name: string;
  icon: string; // emoji
  color: string;
  slogan: string; // Customizable slogan
  goal: number; // Target value per day (e.g. 15), 1 means boolean check-in
  unit: string; // Unit name (e.g. "minutes", "pages", "times")
  step: number; // Value per click (e.g. 5)
  archived?: boolean;
  createdAt: number;
}

// 习惯打卡记录类型
export interface HabitLog {
  id: string;
  habitId: string;
  dateStr: string; // YYYY-MM-DD
  value: number; // Value accumulated
}

// 应用数据类型（用于导出/导入）
export interface AppData {
  tasks: Task[];
  habits: Habit[];
  habitLogs: HabitLog[];
  lastUpdated?: string;
}

// 保存状态类型
export type SaveStatus = 'success' | 'error' | 'idle';