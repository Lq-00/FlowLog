import { create } from 'zustand';
import type { Task, TaskStatus, Habit, HabitLog, SaveStatus } from '../types';
import { loadAllData, saveAllData, getDataFilePath } from '../services/storage';
import { generateId, getRandomItem } from '../utils';
import { SLOGANS, STICKERS } from '../constants';

interface AppStore {
  // 状态
  tasks: Task[];
  habits: Habit[];
  habitLogs: HabitLog[];
  saveStatus: SaveStatus;
  statusMessage: string;
  dataFilePath: string;

  // 任务操作
  addTask: (dateStr: string, text: string) => void;
  updateTaskText: (id: string, text: string) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => void;
  updateTaskReflection: (id: string, text: string) => void;
  deleteTask: (id: string) => void;

  // 习惯操作
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'archived'>) => void;
  updateHabit: (id: string, habit: Omit<Habit, 'id' | 'createdAt' | 'archived'>) => void;
  updateHabitSlogan: (id: string, slogan: string) => void;
  deleteHabit: (id: string) => void;
  archiveHabit: (id: string) => void;
  unarchiveHabit: (id: string) => void;

  // 习惯打卡操作
  logHabit: (habitId: string, dateStr: string, step: number) => void;
  resetHabitLogs: (habitId: string, dateStr: string) => void;

  // 数据导入导出
  importData: (data: { tasks?: Task[]; habits?: Habit[]; habitLogs?: HabitLog[] }) => void;
  exportData: () => { tasks: Task[]; habits: Habit[]; habitLogs: HabitLog[] };

  // 内部方法
  _save: () => void;
}

export const useAppStore = create<AppStore>((set, get) => ({
  // 初始状态
  ...loadAllData(),
  saveStatus: 'idle',
  statusMessage: '',
  dataFilePath: getDataFilePath(),

  // 任务操作
  addTask: (dateStr, text) => {
    const newTask: Task = {
      id: generateId(),
      dateStr,
      text,
      status: 'pending',
      createdAt: Date.now()
    };
    set((state) => ({ tasks: [...state.tasks, newTask] }));
    get()._save();
  },

  updateTaskText: (id, text) => {
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, text } : t))
    }));
    get()._save();
  },

  updateTaskStatus: (id, status) => {
    set((state) => ({
      tasks: state.tasks.map((t) => {
        if (t.id !== id) return t;
        if (t.status === status) return t;

        let slogan = t.slogan;
        let sticker = t.sticker;

        if (status !== 'pending') {
          slogan = getRandomItem(SLOGANS[status]);
          if (status === 'completed') sticker = getRandomItem(STICKERS.completed);
          else if (status === 'failed') sticker = getRandomItem(STICKERS.failed);
          else sticker = getRandomItem(STICKERS.given_up);
        } else {
          slogan = undefined;
          sticker = undefined;
        }

        return { ...t, status, slogan, sticker };
      })
    }));
    get()._save();
  },

  updateTaskReflection: (id, text) => {
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, reflection: text } : t))
    }));
    get()._save();
  },

  deleteTask: (id) => {
    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));
    get()._save();
  },

  // 习惯操作
  addHabit: (habitData) => {
    const newHabit: Habit = {
      id: generateId(),
      ...habitData,
      archived: false,
      createdAt: Date.now()
    };
    set((state) => ({ habits: [...state.habits, newHabit] }));
    get()._save();
  },

  updateHabit: (id, habitData) => {
    set((state) => ({
      habits: state.habits.map((h) =>
        h.id === id ? { ...h, ...habitData } : h
      )
    }));
    get()._save();
  },

  updateHabitSlogan: (id, slogan) => {
    set((state) => ({
      habits: state.habits.map((h) => (h.id === id ? { ...h, slogan } : h))
    }));
    get()._save();
  },

  deleteHabit: (id) => {
    set((state) => ({
      habits: state.habits.filter((h) => h.id !== id),
      habitLogs: state.habitLogs.filter((l) => l.habitId !== id)
    }));
    get()._save();
  },

  archiveHabit: (id) => {
    set((state) => ({
      habits: state.habits.map((h) => (h.id === id ? { ...h, archived: true } : h))
    }));
    get()._save();
  },

  unarchiveHabit: (id) => {
    set((state) => ({
      habits: state.habits.map((h) => (h.id === id ? { ...h, archived: false } : h))
    }));
    get()._save();
  },

  // 习惯打卡操作
  logHabit: (habitId, dateStr, step) => {
    const newLog: HabitLog = {
      id: generateId(),
      habitId,
      dateStr,
      value: step
    };
    set((state) => ({ habitLogs: [...state.habitLogs, newLog] }));
    get()._save();
  },

  resetHabitLogs: (habitId, dateStr) => {
    set((state) => ({
      habitLogs: state.habitLogs.filter(
        (l) => !(l.habitId === habitId && l.dateStr === dateStr)
      )
    }));
    get()._save();
  },

  // 数据导入导出
  importData: (data) => {
    set({
      tasks: data.tasks || [],
      habits: data.habits || [],
      habitLogs: data.habitLogs || []
    });
    get()._save();
  },

  exportData: () => {
    const { tasks, habits, habitLogs } = get();
    return { tasks, habits, habitLogs };
  },

  // 内部保存方法
  _save: () => {
    const { tasks, habits, habitLogs } = get();
    saveAllData({ tasks, habits, habitLogs, lastUpdated: new Date().toISOString() });
  }
}));