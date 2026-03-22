import { useState, useEffect } from 'react';
import type { ViewMode, SaveStatus } from './types';
import { Sidebar, LeftPanel } from './components/layout';
import { TaskList } from './components/tasks';
import { HabitTracker } from './components/habits';
import { CalendarView } from './components/calendar';
import { StatisticsView } from './components/stats';
import { StatusBar, DatabaseManager } from './components/common';
import { ensureDataDirs } from './services/storage';

// 初始化数据目录
ensureDataDirs();

const App = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activeTab, setActiveTab] = useState<ViewMode>('tasks');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [statusMessage] = useState('');

  // 监听保存状态
  useEffect(() => {
    if (saveStatus !== 'idle') {
      const timer = setTimeout(() => setSaveStatus('idle'), 3000);
      return () => clearTimeout(timer);
    }
  }, [saveStatus]);

  return (
    <div className="flex h-screen bg-[#F7F5F0] overflow-hidden font-sans text-slate-700 selection:bg-orange-100">
      {/* 状态栏提示 */}
      <StatusBar status={saveStatus} message={statusMessage} />

      {/* 左侧导航栏 */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onSettingsClick={() => setIsSettingsOpen(true)}
      />

      {/* 日历侧边栏 (任务和习惯页面显示) */}
      {activeTab !== 'stats' && activeTab !== 'calendar' && (
        <LeftPanel currentDate={currentDate} onDateChange={setCurrentDate} />
      )}

      {/* 主内容区域 */}
      <main className="flex-1 flex flex-col relative bg-[#FBF9F6]">
        {activeTab === 'stats' && <StatisticsView />}

        {activeTab === 'calendar' && (
          <CalendarView currentDate={currentDate} onDateChange={setCurrentDate} />
        )}

        {activeTab === 'habits' && <HabitTracker selectedDate={currentDate} />}

        {activeTab === 'tasks' && <TaskList currentDate={currentDate} />}
      </main>

      {/* 设置/数据管理弹窗 */}
      <DatabaseManager isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  );
};

export default App;