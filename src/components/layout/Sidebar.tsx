import { ListTodo, Zap, Calendar, PieChart, Settings } from 'lucide-react';
import type { ViewMode } from '../../types';

interface SidebarProps {
  activeTab: ViewMode;
  onTabChange: (tab: ViewMode) => void;
  onSettingsClick: () => void;
}

export const Sidebar = ({ activeTab, onTabChange, onSettingsClick }: SidebarProps) => {
  const navItems: { id: ViewMode; icon: typeof ListTodo; label: string }[] = [
    { id: 'tasks', icon: ListTodo, label: '任务' },
    { id: 'habits', icon: Zap, label: '习惯' },
    { id: 'calendar', icon: Calendar, label: '日历' },
    { id: 'stats', icon: PieChart, label: '统计' }
  ];

  return (
    <aside className="w-20 bg-[#F7F5F0] border-r border-gray-200/60 flex flex-col items-center py-6 z-20 shadow-[2px_0_10px_rgba(0,0,0,0.02)]">
      <div className="mb-8 p-2 bg-orange-100 text-orange-500 rounded-xl shadow-inner">
        <div className="font-handwriting font-bold text-xl">流</div>
      </div>
      <nav className="flex-1 flex flex-col gap-6 w-full px-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`p-3 rounded-xl flex flex-col items-center gap-1 transition-all ${
              activeTab === item.id
                ? 'neu-pressed text-orange-500'
                : 'text-gray-400 hover:text-gray-600 hover:bg-white/50'
            }`}
            title={item.label}
          >
            <item.icon size={24} />
            <span className="text-[10px] font-bold">{item.label}</span>
          </button>
        ))}
      </nav>
      <button
        onClick={onSettingsClick}
        className="p-3 text-gray-400 hover:text-orange-400 transition-colors mt-auto"
        title="设置"
      >
        <Settings size={22} />
      </button>
    </aside>
  );
};