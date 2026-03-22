import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Plus, X } from 'lucide-react';
import { useAppStore } from '../../stores';
import { formatDate, getDaysInMonth, getFirstDayOfMonth } from '../../utils';
import { WEEKDAYS } from '../../constants';

interface CalendarViewProps {
  currentDate: Date;
  onDateChange: (date: Date) => void;
}

export const CalendarView = ({ currentDate, onDateChange }: CalendarViewProps) => {
  const [viewDate, setViewDate] = useState(currentDate);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskModalDate, setTaskModalDate] = useState('');
  const [newTaskText, setNewTaskText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const tasks = useAppStore((state) => state.tasks);
  const addTask = useAppStore((state) => state.addTask);

  useEffect(() => {
    setViewDate(currentDate);
  }, [currentDate]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const daysInMonth = getDaysInMonth(year, month);
  const firstDayOfMonth = getFirstDayOfMonth(year, month);

  const prefixDays = Array.from({ length: firstDayOfMonth }, () => null);
  const currentMonthDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const totalSlots = 42;
  const suffixDays = Array.from(
    { length: totalSlots - prefixDays.length - currentMonthDays.length },
    (_, i) => i + 1
  );

  const prevMonth = () => {
    setViewDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setViewDate(new Date(year, month + 1, 1));
  };

  const handleDayClick = (day: number) => {
    const selected = new Date(year, month, day);
    onDateChange(selected);
  };

  const openAddTaskModal = (day: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const selectedStr = formatDate(new Date(year, month, day));
    setTaskModalDate(selectedStr);
    setIsTaskModalOpen(true);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const submitNewTask = () => {
    if (newTaskText.trim()) {
      addTask(taskModalDate, newTaskText);
      setNewTaskText('');
      setIsTaskModalOpen(false);
    }
  };

  const getTraceIcon = (day: number) => {
    const dateToCheck = new Date(year, month, day);
    const dateStr = formatDate(dateToCheck);
    const dayTasks = tasks.filter((t) => t.dateStr === dateStr);

    if (dayTasks.length === 0) return null;
    const completed = dayTasks.filter((t) => t.status === 'completed');
    const failed = dayTasks.filter((t) => t.status === 'failed');
    const givenUp = dayTasks.filter((t) => t.status === 'given_up');

    if (completed.length > 0)
      return (
        <span className="text-xl animate-bounce">
          {completed[0].sticker || '🐱'}
        </span>
      );
    if (failed.length === dayTasks.length) return <span className="text-xl">🌧️</span>;
    if (givenUp.length === dayTasks.length) return <span className="text-xl opacity-50">💨</span>;

    return (
      <svg viewBox="0 0 100 100" className="w-6 h-6 opacity-30">
        <path
          d="M 50, 50 m -40, 0 a 40,40 0 1,0 80,0 a 40,40 0 1,0 -80,0"
          className="pencil-trace"
          style={{ strokeDashoffset: '20' }}
        />
      </svg>
    );
  };

  return (
    <div className="flex-1 h-full flex flex-col bg-[#F7F5F0] p-6 lg:p-10 overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-4xl font-bold text-gray-800 font-handwriting tracking-wide flex items-center gap-3">
          {year}年 {month + 1}月
          <span className="text-sm font-sans font-normal bg-orange-100 text-orange-600 px-2 py-1 rounded-md">
            {totalSlots > 35 ? '6 Weeks' : '5 Weeks'}
          </span>
        </h2>
        <div className="flex gap-3 bg-white p-1.5 rounded-2xl shadow-sm border border-stone-200">
          <button
            onClick={prevMonth}
            className="p-2 rounded-xl hover:bg-stone-100 text-gray-600 transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={() => {
              const now = new Date();
              setViewDate(now);
              onDateChange(now);
            }}
            className="px-4 py-2 rounded-xl hover:bg-stone-100 text-gray-700 font-bold text-sm transition-colors flex items-center gap-2"
          >
            <RotateCcw size={14} /> 回到今天
          </button>
          <button
            onClick={nextMonth}
            className="p-2 rounded-xl hover:bg-stone-100 text-gray-600 transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 bg-[#FBF9F6] rounded-t-xl shadow-[2px_2px_10px_rgba(0,0,0,0.05)] border-t border-l border-r border-stone-200 flex flex-col relative overflow-hidden">
        {/* Binding Rings Effect */}
        <div className="absolute top-0 left-0 w-full flex justify-around -mt-3 z-20 pointer-events-none">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="w-2 h-6 bg-stone-300 rounded-full shadow-inner border border-stone-400"
            ></div>
          ))}
        </div>

        {/* Weekday Header */}
        <div className="grid grid-cols-7 bg-[#F7F5F0] border-b-2 border-dashed border-stone-300 pt-6 shrink-0 z-10 relative">
          {WEEKDAYS.map((d) => (
            <div key={d} className="pb-3 text-center text-lg font-handwriting text-stone-500">
              周{d}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 flex-1 overflow-y-auto">
          {/* Prev Month Padding */}
          {prefixDays.map((_, i) => (
            <div
              key={`prev-${i}`}
              className="bg-stone-50/50 p-2 border-b border-r border-dashed border-stone-200 flex flex-col items-start opacity-30 select-none min-h-[160px]"
            ></div>
          ))}

          {/* Current Month */}
          {currentMonthDays.map((d) => {
            const dateObj = new Date(year, month, d);
            const dateStr = formatDate(dateObj);
            const isToday = formatDate(new Date()) === dateStr;
            const traceIcon = getTraceIcon(d);
            const dayTasks = tasks.filter((t) => t.dateStr === dateStr);

            return (
              <div
                key={`curr-${d}`}
                onClick={() => handleDayClick(d)}
                className={`relative p-2 border-b border-r border-dashed border-stone-300 transition-colors hover:bg-white group cursor-pointer flex flex-col justify-start min-h-[160px] ${
                  isToday ? 'bg-orange-50/30' : ''
                }`}
              >
                {/* Top Row: Date & Add Btn */}
                <div className="flex justify-between items-start w-full">
                  <span
                    className={`text-lg font-handwriting w-7 h-7 flex items-center justify-center rounded-full ${
                      isToday
                        ? 'bg-orange-500 text-white shadow-md transform -rotate-6'
                        : 'text-stone-700'
                    }`}
                  >
                    {d}
                  </span>
                  <button
                    onClick={(e) => openAddTaskModal(d, e)}
                    className="opacity-0 group-hover:opacity-100 text-stone-300 hover:text-orange-500 transition-opacity p-0.5"
                    title="添加任务"
                  >
                    <Plus size={18} />
                  </button>
                </div>

                {/* Task List */}
                <div className="flex flex-col gap-1.5 mt-2 w-full px-1 relative z-10">
                  {dayTasks.slice(0, 3).map((task) => (
                    <div key={task.id} className="flex items-center gap-1 text-base text-stone-600 truncate">
                      <span
                        className={`truncate ${
                          task.status === 'completed' ? 'line-through opacity-50' : ''
                        }`}
                      >
                        {task.text}
                      </span>
                      {task.status === 'completed' && (
                        <span className="text-green-500 font-bold ml-1">√</span>
                      )}
                      {task.status === 'failed' && (
                        <span className="text-red-500 font-bold ml-1">×</span>
                      )}
                      {task.status === 'given_up' && (
                        <span className="text-gray-400 font-bold ml-1">-</span>
                      )}
                    </div>
                  ))}
                  {dayTasks.length > 3 && (
                    <div className="text-xs text-stone-400 pl-3">+{dayTasks.length - 3} 更多</div>
                  )}
                </div>

                {/* Bottom Decor */}
                <div className="absolute bottom-1 right-1 opacity-60 scale-75 pointer-events-none">
                  {traceIcon}
                </div>
              </div>
            );
          })}

          {/* Next Month Padding */}
          {suffixDays.map((d) => (
            <div
              key={`next-${d}`}
              className="bg-stone-50/50 p-2 border-b border-r border-dashed border-stone-200 flex flex-col items-start opacity-30 select-none min-h-[160px]"
            >
              <span className="text-xl font-handwriting text-stone-400">{d}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Add Task Modal */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/20 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl relative border border-stone-100">
            <button
              onClick={() => setIsTaskModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X size={20} />
            </button>
            <h3 className="text-2xl font-handwriting font-bold text-gray-800 mb-1">添加新任务</h3>
            <p className="text-sm text-gray-400 mb-6 font-mono">{taskModalDate}</p>

            <input
              ref={inputRef}
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submitNewTask()}
              placeholder="想做点什么？"
              className="w-full bg-[#F7F5F0] border-b-2 border-stone-200 px-4 py-3 rounded-t-xl outline-none focus:border-orange-400 transition-all text-lg mb-6 font-handwriting placeholder-stone-400"
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsTaskModalOpen(false)}
                className="px-5 py-2.5 rounded-xl text-gray-500 hover:bg-stone-50 font-medium"
              >
                取消
              </button>
              <button
                onClick={submitNewTask}
                className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl shadow-lg shadow-orange-200 transition-all font-bold"
              >
                添加任务
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};