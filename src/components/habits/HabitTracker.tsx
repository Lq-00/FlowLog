import { useState, useEffect } from 'react';
import {
  Check,
  Plus,
  X,
  Trash2,
  Archive,
  RotateCcw,
  Feather,
  Trophy,
  Zap,
  Pencil
} from 'lucide-react';
import { useAppStore } from '../../stores';
import { useHabits } from '../../hooks';
import { formatDate } from '../../utils';
import { EMOJI_CATEGORIES, HABIT_COLORS } from '../../constants';
import type { Habit } from '../../types';

interface HabitTrackerProps {
  selectedDate: Date;
}

export const HabitTracker = ({ selectedDate }: HabitTrackerProps) => {
  const dateStr = formatDate(selectedDate);
  const { activeHabits, archivedHabits, getHabitProgress } = useHabits(selectedDate);

  const logHabit = useAppStore((state) => state.logHabit);
  const resetHabitLogs = useAppStore((state) => state.resetHabitLogs);
  const addHabit = useAppStore((state) => state.addHabit);
  const updateHabit = useAppStore((state) => state.updateHabit);
  const updateHabitSlogan = useAppStore((state) => state.updateHabitSlogan);
  const deleteHabit = useAppStore((state) => state.deleteHabit);
  const archiveHabit = useAppStore((state) => state.archiveHabit);
  const unarchiveHabit = useAppStore((state) => state.unarchiveHabit);

  const [showArchived, setShowArchived] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  // New Habit Form State
  const [newName, setNewName] = useState('');
  const [newSlogan, setNewSlogan] = useState('坚持就是胜利');
  const [newIcon, setNewIcon] = useState('💧');
  const [newColor, setNewColor] = useState<string>(HABIT_COLORS[2]);
  const [newGoal, setNewGoal] = useState(1);
  const [newUnit, setNewUnit] = useState('次');
  const [newStep, setNewStep] = useState(1);
  const [activeCategory, setActiveCategory] = useState('运动');
  const [customIcon, setCustomIcon] = useState('');

  // Editing/Delete/Reset State
  const [editingSloganId, setEditingSloganId] = useState<string | null>(null);
  const [tempSlogan, setTempSlogan] = useState('');
  const [habitToDelete, setHabitToDelete] = useState<string | null>(null);
  const [habitToReset, setHabitToReset] = useState<string | null>(null);

  // 当编辑的习惯改变时，更新表单状态
  useEffect(() => {
    if (editingHabit) {
      setNewName(editingHabit.name);
      setNewSlogan(editingHabit.slogan);
      setNewIcon(editingHabit.icon);
      setNewColor(editingHabit.color);
      setNewGoal(editingHabit.goal);
      setNewUnit(editingHabit.unit);
      setNewStep(editingHabit.step);
      setCustomIcon('');
    }
  }, [editingHabit]);

  const handleAdd = () => {
    if (!newName.trim()) return;
    addHabit({
      name: newName,
      slogan: newSlogan || '坚持就是胜利',
      icon: customIcon || newIcon,
      color: newColor,
      goal: newGoal,
      unit: newUnit,
      step: newStep
    });
    resetForm();
    setIsAdding(false);
  };

  const handleUpdate = () => {
    if (!editingHabit || !newName.trim()) return;
    updateHabit(editingHabit.id, {
      name: newName,
      slogan: newSlogan || '坚持就是胜利',
      icon: customIcon || newIcon,
      color: newColor,
      goal: newGoal,
      unit: newUnit,
      step: newStep
    });
    resetForm();
    setEditingHabit(null);
  };

  const resetForm = () => {
    setNewName('');
    setNewSlogan('坚持就是胜利');
    setNewIcon('💧');
    setNewColor(HABIT_COLORS[2]);
    setNewGoal(1);
    setNewUnit('次');
    setNewStep(1);
    setCustomIcon('');
  };

  const handleStartEdit = (habit: Habit) => {
    setEditingHabit(habit);
  };

  const handleStartEditSlogan = (h: Habit) => {
    setEditingSloganId(h.id);
    setTempSlogan(h.slogan);
  };

  const handleSaveSlogan = (id: string) => {
    updateHabitSlogan(id, tempSlogan);
    setEditingSloganId(null);
  };

  const displayedHabits = showArchived ? archivedHabits : activeHabits;

  return (
    <div className="flex-1 overflow-y-auto p-10 pb-32 relative">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">习惯打卡</h2>
          <p className="text-gray-400 font-handwriting">{dateStr} · 每天进步一点点</p>
        </div>
        <div className="flex gap-2 bg-white p-1 rounded-xl shadow-sm border border-slate-100">
          <button
            onClick={() => setShowArchived(false)}
            className={`px-4 py-2 rounded-lg text-sm transition-all ${
              !showArchived ? 'bg-orange-50 text-orange-500 font-bold' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            进行中
          </button>
          <button
            onClick={() => setShowArchived(true)}
            className={`px-4 py-2 rounded-lg text-sm transition-all ${
              showArchived ? 'bg-orange-50 text-orange-500 font-bold' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            已归档
          </button>
        </div>
      </header>

      {/* Habit Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayedHabits.map((habit) => {
          const { current, goal, percent } = getHabitProgress(habit.id);
          const isCompleted = current >= goal;
          const isSimpleHabit = habit.goal === 1;

          return (
            <div
              key={habit.id}
              className={`bg-white rounded-2xl p-6 relative transition-all duration-300 group border border-slate-100 hover:border-orange-100 shadow-sm hover:shadow-lg ${
                isCompleted ? 'bg-opacity-90' : ''
              }`}
            >
              {/* Background tint */}
              <div
                className="absolute top-0 left-0 w-1.5 h-full rounded-l-2xl opacity-80"
                style={{ backgroundColor: habit.color }}
              />

              {/* Action Buttons */}
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                {!habit.archived && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartEdit(habit);
                    }}
                    className="p-1.5 text-gray-300 hover:text-orange-400 rounded-md hover:bg-orange-50 transition-colors"
                    title="编辑习惯"
                  >
                    <Pencil size={16} />
                  </button>
                )}
                {habit.archived ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      unarchiveHabit(habit.id);
                    }}
                    className="p-1.5 text-gray-300 hover:text-blue-500 rounded-md hover:bg-blue-50 transition-colors"
                    title="恢复习惯"
                  >
                    <RotateCcw size={16} />
                  </button>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      archiveHabit(habit.id);
                    }}
                    className="p-1.5 text-gray-300 hover:text-slate-500 rounded-md hover:bg-slate-50 transition-colors"
                    title="归档习惯"
                  >
                    <Archive size={16} />
                  </button>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setHabitToDelete(habit.id);
                  }}
                  className="p-1.5 text-gray-300 hover:text-red-400 rounded-md hover:bg-red-50 transition-colors"
                  title="彻底删除"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="flex items-center gap-4 mb-5 pl-3">
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-sm ${
                    isCompleted ? 'bg-white' : 'bg-gray-50 border border-gray-100'
                  }`}
                >
                  {habit.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-800 text-lg truncate">{habit.name}</h3>
                  {editingSloganId === habit.id ? (
                    <div className="flex items-center gap-1 mt-1">
                      <input
                        type="text"
                        value={tempSlogan}
                        onChange={(e) => setTempSlogan(e.target.value)}
                        className="text-xs bg-gray-50 border border-gray-200 rounded px-1 py-0.5 w-full outline-none"
                        autoFocus
                        onKeyDown={(e) => e.key === 'Enter' && handleSaveSlogan(habit.id)}
                        onBlur={() => handleSaveSlogan(habit.id)}
                      />
                    </div>
                  ) : (
                    <div
                      className="text-xs text-gray-400 truncate cursor-pointer hover:text-orange-400 flex items-center gap-1 group/slogan mt-0.5"
                      onClick={() => handleStartEditSlogan(habit)}
                      title="点击修改标语"
                    >
                      <span>{habit.slogan}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Progress UI */}
              <div className="mb-5 pl-3">
                <div className="flex justify-between text-xs text-gray-400 mb-1.5">
                  <span className="font-medium">
                    进度: {current} / {goal} {habit.unit}
                  </span>
                  <span>{percent}%</span>
                </div>
                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out shadow-sm"
                    style={{ width: `${percent}%`, backgroundColor: habit.color }}
                  ></div>
                </div>
              </div>

              {!habit.archived && (
                <div className="pl-3">
                  <button
                    onClick={() => {
                      if (isCompleted) {
                        setHabitToReset(habit.id);
                      } else {
                        logHabit(habit.id, dateStr, habit.step);
                      }
                    }}
                    className={`w-full relative overflow-hidden transition-all duration-300 rounded-xl group/btn py-2.5 ${
                      isCompleted
                        ? 'bg-gradient-to-r shadow-md text-white border-transparent'
                        : 'bg-white border-2 border-dashed border-gray-200 hover:border-solid hover:border-gray-300 text-gray-500 hover:bg-gray-50'
                    }`}
                    style={
                      isCompleted
                        ? {
                            backgroundImage: `linear-gradient(135deg, ${habit.color}, ${habit.color}dd)`
                          }
                        : {}
                    }
                  >
                    <div className="flex items-center justify-center gap-2 relative z-10">
                      {isCompleted ? (
                        <>
                          <Check size={20} className="animate-in zoom-in spin-in-12 duration-300" strokeWidth={3} />
                          <span className="font-bold">已完成</span>
                        </>
                      ) : (
                        <>
                          {isSimpleHabit ? (
                            <div className="w-5 h-5 rounded-full border-2 border-gray-300 group-hover/btn:border-gray-400"></div>
                          ) : (
                            <Plus size={18} />
                          )}
                          <span className="font-medium text-sm">
                            {isSimpleHabit ? '打卡' : `打卡 (+${habit.step})`}
                          </span>
                        </>
                      )}
                    </div>
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {/* Add Habit Button */}
        {!showArchived && (
          <button
            onClick={() => setIsAdding(true)}
            className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-6 flex flex-col items-center justify-center gap-2 text-gray-300 hover:text-orange-400 hover:border-orange-300 hover:bg-orange-50/10 transition-all min-h-[180px] group"
          >
            <div className="w-12 h-12 rounded-full bg-gray-50 group-hover:bg-orange-100 flex items-center justify-center transition-colors">
              <Plus size={24} className="text-gray-400 group-hover:text-orange-500" />
            </div>
            <span className="font-bold group-hover:text-orange-500 transition-colors">新建习惯</span>
          </button>
        )}
      </div>

      {/* Add/Edit Habit Modal */}
      {(isAdding || editingHabit) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-2xl animate-in zoom-in-95 duration-200 h-[85vh] flex flex-col overflow-hidden rounded-3xl shadow-2xl">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white">
              <h3 className="text-xl font-bold text-gray-700">
                {editingHabit ? '编辑习惯' : '开启新习惯'}
              </h3>
              <button
                onClick={() => {
                  setIsAdding(false);
                  setEditingHabit(null);
                  resetForm();
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-[#FBF9F6]">
              {/* Preview Card */}
              <div className="flex flex-col items-center justify-center">
                <span className="text-xs font-bold text-gray-400 mb-3 tracking-widest uppercase">
                  卡片预览
                </span>
                <div className="bg-white rounded-2xl p-6 w-full max-w-sm relative shadow-sm border border-slate-100">
                  <div
                    className="absolute top-0 left-0 w-1.5 h-full rounded-l-2xl opacity-80"
                    style={{ backgroundColor: newColor }}
                  ></div>
                  <div className="flex items-center gap-4 mb-4 pl-3">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl bg-gray-50 border border-gray-100">
                      {customIcon || newIcon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-800 text-lg truncate">
                        {newName || '习惯名称'}
                      </h3>
                      <div className="text-xs text-gray-400 truncate mt-0.5">
                        {newSlogan || '激励标语'}
                      </div>
                    </div>
                  </div>
                  <div className="pl-3">
                    <div className="w-full py-3 rounded-xl flex items-center justify-center gap-2 bg-white border-2 border-dashed border-gray-200 text-gray-400">
                      <div className="w-5 h-5 rounded-full border-2 border-gray-300"></div>
                      <span className="font-medium">打卡</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Basic Info */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                  <Feather size={16} className="text-orange-400" /> 基础信息
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs text-gray-500 ml-1">习惯名称</label>
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="w-full bg-white border border-gray-200 px-4 py-3 rounded-xl outline-none focus:ring-2 ring-orange-100 focus:border-orange-300 transition-all"
                      placeholder="例如：阅读"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-gray-500 ml-1">激励标语</label>
                    <input
                      type="text"
                      value={newSlogan}
                      onChange={(e) => setNewSlogan(e.target.value)}
                      className="w-full bg-white border border-gray-200 px-4 py-3 rounded-xl outline-none focus:ring-2 ring-orange-100 focus:border-orange-300 transition-all"
                      placeholder="一句话激励自己"
                    />
                  </div>
                </div>
              </div>

              {/* Goals */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                  <Trophy size={16} className="text-orange-400" /> 目标设定
                </h4>
                <div className="bg-white p-4 rounded-2xl border border-gray-200 grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400 block text-center">单次打卡量</label>
                    <input
                      type="number"
                      min="1"
                      value={newStep}
                      onChange={(e) => setNewStep(parseInt(e.target.value) || 1)}
                      className="w-full bg-gray-50 p-2 rounded-lg text-center font-bold text-gray-700 outline-none focus:bg-white focus:ring-1 ring-orange-200"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400 block text-center">单位</label>
                    <input
                      type="text"
                      value={newUnit}
                      onChange={(e) => setNewUnit(e.target.value)}
                      className="w-full bg-gray-50 p-2 rounded-lg text-center text-gray-700 outline-none focus:bg-white focus:ring-1 ring-orange-200"
                      placeholder="次"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400 block text-center">每日目标</label>
                    <input
                      type="number"
                      min="1"
                      value={newGoal}
                      onChange={(e) => setNewGoal(parseInt(e.target.value) || 1)}
                      className="w-full bg-gray-50 p-2 rounded-lg text-center font-bold text-gray-700 outline-none focus:bg-white focus:ring-1 ring-orange-200"
                    />
                  </div>
                </div>
                <div className="text-xs text-gray-400 px-2 flex gap-1">
                  <div className="text-orange-400">*</div>
                  如果只是简单的"完成/未完成"，将目标设为 1 即可。
                </div>
              </div>

              {/* Visuals */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                  <Zap size={16} className="text-orange-400" /> 视觉风格
                </h4>

                {/* Color Picker */}
                <div className="flex gap-3 flex-wrap justify-center p-2">
                  {HABIT_COLORS.map((color) => (
                    <button
                      key={color}
                      onClick={() => setNewColor(color)}
                      className={`w-8 h-8 rounded-full transition-all shadow-sm ${
                        newColor === color
                          ? 'ring-2 ring-offset-2 ring-gray-300 scale-110'
                          : 'hover:scale-110 opacity-70 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>

                {/* Icon Picker */}
                <div className="bg-white p-4 rounded-2xl border border-gray-200">
                  <div className="flex gap-2 mb-3 overflow-x-auto no-scrollbar pb-1">
                    {Object.keys(EMOJI_CATEGORIES).map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors ${
                          activeCategory === cat
                            ? 'bg-orange-100 text-orange-600 font-bold'
                            : 'text-gray-400 hover:bg-gray-50'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-8 gap-2 max-h-32 overflow-y-auto no-scrollbar">
                    {EMOJI_CATEGORIES[activeCategory].map((icon) => (
                      <button
                        key={icon}
                        onClick={() => {
                          setCustomIcon('');
                          setNewIcon(icon);
                        }}
                        className={`aspect-square rounded-lg flex items-center justify-center text-xl hover:bg-gray-50 transition-colors ${
                          newIcon === icon && !customIcon
                            ? 'bg-orange-50 scale-110 ring-1 ring-orange-200'
                            : 'opacity-80'
                        }`}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-3">
                    <span className="text-xs text-gray-400">自定义 Emoji:</span>
                    <input
                      type="text"
                      value={customIcon}
                      onChange={(e) => setCustomIcon(e.target.value)}
                      placeholder="😀"
                      className="w-16 bg-gray-50 p-1.5 rounded-lg text-center focus:bg-white outline-none focus:ring-1 ring-orange-200 transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 bg-white flex gap-4 shrink-0">
              <button
                onClick={() => {
                  setIsAdding(false);
                  setEditingHabit(null);
                  resetForm();
                }}
                className="flex-1 py-3 text-gray-500 hover:bg-gray-50 rounded-xl transition-colors font-medium border border-transparent hover:border-gray-200"
              >
                取消
              </button>
              <button
                onClick={editingHabit ? handleUpdate : handleAdd}
                className="flex-1 py-3 bg-gradient-to-r from-orange-400 to-orange-500 text-white rounded-xl shadow-lg hover:shadow-orange-200 hover:-translate-y-0.5 transition-all font-bold"
              >
                {editingHabit ? '保存修改' : '确认创建'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {habitToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/20 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm text-center shadow-xl">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-700 mb-2">删除这个习惯？</h3>
            <p className="text-gray-500 mb-6 text-sm">
              删除后，该习惯的所有打卡记录也将被清空，且无法恢复。
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setHabitToDelete(null)}
                className="flex-1 py-2.5 rounded-xl text-gray-500 hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100"
              >
                取消
              </button>
              <button
                onClick={() => {
                  deleteHabit(habitToDelete);
                  setHabitToDelete(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-red-500 text-white shadow-lg hover:bg-red-600 transition-colors"
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {habitToReset && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/20 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm text-center shadow-xl">
            <div className="w-16 h-16 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <RotateCcw size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-700 mb-2">重置今日打卡？</h3>
            <p className="text-gray-500 mb-6 text-sm">这将清除该习惯今天所有的打卡进度。</p>
            <div className="flex gap-4">
              <button
                onClick={() => setHabitToReset(null)}
                className="flex-1 py-2.5 rounded-xl text-gray-500 hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100"
              >
                取消
              </button>
              <button
                onClick={() => {
                  resetHabitLogs(habitToReset, dateStr);
                  setHabitToReset(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-orange-500 text-white shadow-lg hover:bg-orange-600 transition-colors"
              >
                确定重置
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};