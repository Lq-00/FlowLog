/**
 * 生成随机 ID
 */
export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9);
};

/**
 * 格式化日期为 YYYY-MM-DD 格式
 */
export const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * 从数组中随机选取一个元素
 */
export const getRandomItem = <T,>(arr: readonly T[] | T[]): T => {
  return arr[Math.floor(Math.random() * arr.length)];
};

/**
 * 获取月份的天数
 */
export const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month + 1, 0).getDate();
};

/**
 * 获取月份第一天是星期几 (0 = 星期日)
 */
export const getFirstDayOfMonth = (year: number, month: number): number => {
  return new Date(year, month, 1).getDay();
};

/**
 * 检查是否是今天
 */
export const isToday = (dateStr: string): boolean => {
  return formatDate(new Date()) === dateStr;
};