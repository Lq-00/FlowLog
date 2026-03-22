import { useRef } from 'react';
import { Plus, Quote } from 'lucide-react';
import { TaskCard } from './TaskCard';
import { useTasks } from '../../hooks';
import { formatDate, getRandomItem } from '../../utils';
import { WEEKDAY_NAMES, QUOTES } from '../../constants';
import { useState, useEffect } from 'react';

interface TaskListProps {
  currentDate: Date;
}

export const TaskList = ({ currentDate }: TaskListProps) => {
  const { currentTasks, addTask } = useTasks(currentDate);
  const [newTaskText, setNewTaskText] = useState('');
  const [dailyQuote, setDailyQuote] = useState<{ text: string; author: string }>({
    text: '',
    author: ''
  });
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDailyQuote(getRandomItem(QUOTES));
  }, []);

  const handleAddTask = () => {
    if (newTaskText.trim()) {
      addTask(newTaskText);
      setNewTaskText('');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  return (
    <>
      {/* Header */}
      <header className="px-10 pt-10 pb-4">
        <h2 className="text-3xl font-bold text-gray-800 flex items-baseline gap-4">
          {currentDate.getMonth() + 1}月 {currentDate.getDate()}日
          <span className="text-lg font-normal text-gray-400 font-handwriting">
            {WEEKDAY_NAMES[currentDate.getDay()]}
          </span>
        </h2>
        <p className="text-gray-400 mt-2 font-handwriting text-lg">
          {currentTasks.length > 0 ? `今天种下了 ${currentTasks.length} 颗种子` : '准备开始心流之旅吗？'}
        </p>
      </header>

      <div className="flex-1 overflow-hidden flex">
        {/* Task List Column */}
        <div className="flex-1 flex flex-col">
          <div className="flex-1 overflow-y-auto px-10 pt-4">
            {currentTasks.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center opacity-40 -mt-20 select-none">
                <div className="text-8xl mb-6 grayscale text-gray-300">🌱</div>
                <p className="font-handwriting text-2xl text-gray-400">静待发芽...</p>
              </div>
            ) : (
              <div className="max-w-2xl mx-auto w-full pb-32">
                {currentTasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>
            )}
          </div>

          {/* Add Task Input - 放在任务列内部 */}
          <div className="shrink-0 px-10 pb-6 bg-gradient-to-t from-[#FBF9F6] via-[#FBF9F6]/90 to-transparent">
            <div className="max-w-2xl mx-auto bg-white/80 p-2 pl-6 flex items-center backdrop-blur-md border border-white shadow-lg rounded-2xl">
              <input
                ref={inputRef}
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
                placeholder={`添加 ${formatDate(currentDate)} 的任务...`}
                className="flex-1 bg-transparent outline-none text-lg text-gray-700 placeholder-gray-400 h-12"
              />
              <button
                onClick={handleAddTask}
                className="w-12 h-12 rounded-xl flex items-center justify-center text-orange-500 hover:bg-orange-50 transition-all"
              >
                <Plus size={28} />
              </button>
            </div>
          </div>
        </div>

        {/* Right Aesthetic Column */}
        <div className="hidden xl:flex w-80 border-l border-gray-100 flex-col p-8 bg-white/30 backdrop-blur-sm">
          <div className="mb-8">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">
              DAILY INSPIRATION
            </h3>
            <div className="bg-white rounded-2xl p-6 relative shadow-sm border border-slate-100">
              <Quote size={20} className="text-orange-300 absolute top-4 left-4" />
              <p className="font-handwriting text-lg text-gray-600 mt-4 leading-relaxed">
                {dailyQuote.text || 'Loading...'}
              </p>
              <p className="text-right text-xs text-gray-400 mt-4">- {dailyQuote.author}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};