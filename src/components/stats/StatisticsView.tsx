import { PieChart, TrendingUp, Activity, Flame, ListTodo, Award, Archive } from 'lucide-react';
import { PieChart as RePieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useStatistics } from '../../hooks';
import { useAppStore } from '../../stores';

export const StatisticsView = () => {
  const { totalTasks, completedTasks, failedTasks, completionRate, topHabits } = useStatistics();
  const tasks = useAppStore((state) => state.tasks);

  // Task Data for Pie
  const taskData = [
    { name: '完成', value: completedTasks, color: '#4ade80' },
    { name: '未完', value: failedTasks, color: '#fb923c' },
    { name: '放弃', value: tasks.filter((t) => t.status === 'given_up').length, color: '#94a3b8' },
    { name: '进行中', value: tasks.filter((t) => t.status === 'pending').length, color: '#e2e8f0' }
  ].filter((d) => d.value > 0);

  return (
    <div className="flex-1 overflow-y-auto p-8 lg:p-12 animate-in fade-in duration-500 bg-[#FBF9F6]">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-2 flex items-center gap-3">
          <PieChart className="text-orange-400" />
          数据概览
        </h2>
        <p className="text-gray-400 mb-10">回顾你的心流旅程</p>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className="absolute right-0 top-0 w-32 h-32 bg-blue-50 rounded-full translate-x-10 -translate-y-10 group-hover:scale-110 transition-transform"></div>
            <div>
              <p className="text-gray-400 text-sm font-medium mb-1">总任务数</p>
              <h3 className="text-4xl font-bold text-slate-700">{totalTasks}</h3>
            </div>
            <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-500 flex items-center justify-center relative z-10">
              <ListTodo size={24} />
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className="absolute right-0 top-0 w-32 h-32 bg-green-50 rounded-full translate-x-10 -translate-y-10 group-hover:scale-110 transition-transform"></div>
            <div>
              <p className="text-gray-400 text-sm font-medium mb-1">平均完成率</p>
              <h3 className="text-4xl font-bold text-slate-700">
                {completionRate}
                <span className="text-xl text-gray-400 ml-1">%</span>
              </h3>
            </div>
            <div className="w-12 h-12 rounded-full bg-green-100 text-green-500 flex items-center justify-center relative z-10">
              <Activity size={24} />
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className="absolute right-0 top-0 w-32 h-32 bg-orange-50 rounded-full translate-x-10 -translate-y-10 group-hover:scale-110 transition-transform"></div>
            <div>
              <p className="text-gray-400 text-sm font-medium mb-1">习惯坚持天数</p>
              <h3 className="text-4xl font-bold text-slate-700">
                {topHabits.reduce((acc, curr) => acc + curr.count, 0)}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-500 flex items-center justify-center relative z-10">
              <Flame size={24} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Task Status */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col h-[420px]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-700 flex items-center gap-2">
                <TrendingUp size={20} className="text-gray-400" /> 任务状态分布
              </h3>
            </div>
            <div className="w-full h-[300px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie
                    data={taskData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={6}
                    dataKey="value"
                    cornerRadius={6}
                  >
                    {taskData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      borderRadius: '12px',
                      border: 'none',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                    itemStyle={{ color: '#555', fontWeight: 'bold' }}
                  />
                </RePieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <span className="text-3xl font-bold text-gray-700">{totalTasks}</span>
                  <p className="text-xs text-gray-400">Total Tasks</p>
                </div>
              </div>
            </div>
          </div>

          {/* Habit Ranking */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col h-[420px]">
            <h3 className="text-xl font-bold text-gray-700 mb-6 flex items-center gap-2">
              <Award size={20} className="text-gray-400" /> 习惯荣耀榜
            </h3>
            {topHabits.length > 0 ? (
              <div className="flex-1 flex flex-col justify-center space-y-4 overflow-y-auto pr-2">
                {topHabits.map((habit, idx) => (
                  <div key={habit.name} className="flex items-center gap-4">
                    <div className="w-8 text-center font-bold text-gray-300 text-lg">#{idx + 1}</div>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg bg-gray-50 shrink-0">
                      {habit.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-bold text-gray-700">{habit.name}</span>
                        <span className="text-gray-400 font-mono">{habit.count} 天</span>
                      </div>
                      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, (habit.count / 30) * 100)}%`,
                            backgroundColor: habit.color
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-300 flex-col gap-2">
                <Archive size={48} className="opacity-20" />
                <p>暂无打卡记录</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};