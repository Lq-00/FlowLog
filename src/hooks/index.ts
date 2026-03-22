import { useMemo } from 'react';
import { useAppStore } from '../stores';
import type { Task, Habit, HabitLog } from '../types';
import { formatDate } from '../utils';

/**
 * 获取指定日期的任务
 */
export function useTasks(date: Date): {
  tasks: Task[];
  currentTasks: Task[];
  addTask: (text: string) => void;
} {
  const dateStr = formatDate(date);
  const tasks = useAppStore((state) => state.tasks);
  const addTaskToStore = useAppStore((state) => state.addTask);

  const currentTasks = useMemo(
    () => tasks.filter((t) => t.dateStr === dateStr),
    [tasks, dateStr]
  );

  const addTask = (text: string) => {
    addTaskToStore(dateStr, text);
  };

  return { tasks, currentTasks, addTask };
}

/**
 * 获取习惯数据
 */
export function useHabits(date: Date): {
  habits: Habit[];
  activeHabits: Habit[];
  archivedHabits: Habit[];
  habitLogs: HabitLog[];
  getHabitProgress: (habitId: string) => { current: number; goal: number; percent: number };
} {
  const dateStr = formatDate(date);
  const habits = useAppStore((state) => state.habits);
  const habitLogs = useAppStore((state) => state.habitLogs);

  const activeHabits = useMemo(
    () => habits.filter((h) => !h.archived),
    [habits]
  );

  const archivedHabits = useMemo(
    () => habits.filter((h) => h.archived),
    [habits]
  );

  const getHabitProgress = (habitId: string) => {
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return { current: 0, goal: 1, percent: 0 };

    const logs = habitLogs.filter((l) => l.habitId === habitId && l.dateStr === dateStr);
    const current = logs.reduce((acc, curr) => acc + curr.value, 0);
    const percent = Math.min(100, Math.round((current / habit.goal) * 100));

    return { current, goal: habit.goal, percent };
  };

  return { habits, activeHabits, archivedHabits, habitLogs, getHabitProgress };
}

/**
 * 统计数据 hook
 */
export function useStatistics(): {
  totalTasks: number;
  completedTasks: number;
  failedTasks: number;
  completionRate: number;
  topHabits: Array<{ name: string; count: number; color: string; icon: string }>;
} {
  const tasks = useAppStore((state) => state.tasks);
  const habits = useAppStore((state) => state.habits);
  const habitLogs = useAppStore((state) => state.habitLogs);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const failedTasks = tasks.filter((t) => t.status === 'failed').length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const topHabits = useMemo(() => {
    return habits
      .map((h) => ({
        name: h.name,
        count: new Set(habitLogs.filter((log) => log.habitId === h.id).map((l) => l.dateStr)).size,
        color: h.color,
        icon: h.icon
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [habits, habitLogs]);

  return { totalTasks, completedTasks, failedTasks, completionRate, topHabits };
}