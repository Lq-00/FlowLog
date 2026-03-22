import { useState, useEffect } from 'react';
import { Check, X, MinusCircle, Trash2, MessageSquare, Pencil } from 'lucide-react';
import type { Task, TaskStatus } from '../../types';
import { useAppStore } from '../../stores';

interface TaskCardProps {
  task: Task;
}

export const TaskCard = ({ task }: TaskCardProps) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showReflection, setShowReflection] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.text);

  const updateTaskStatus = useAppStore((state) => state.updateTaskStatus);
  const updateTaskReflection = useAppStore((state) => state.updateTaskReflection);
  const updateTaskText = useAppStore((state) => state.updateTaskText);
  const deleteTask = useAppStore((state) => state.deleteTask);

  useEffect(() => {
    if (task.reflection && !showReflection) {
      setShowReflection(true);
    }
  }, []);

  const handleDeleteClick = () => setShowConfirm(true);
  const confirmDelete = () => {
    setShowConfirm(false);
    setIsDeleting(true);
    setTimeout(() => deleteTask(task.id), 800);
  };

  const toggleReflection = () => setShowReflection(!showReflection);

  const handleStartEdit = () => {
    setEditText(task.text);
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    if (editText.trim()) {
      updateTaskText(task.id, editText.trim());
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditText(task.text);
    setIsEditing(false);
  };

  if (isDeleting) {
    return (
      <div className="w-full h-32 mb-4 flex items-center justify-center erasing text-gray-400">
        <span className="font-handwriting text-lg">正在擦除记忆...</span>
      </div>
    );
  }

  const getStatusColor = (s: TaskStatus) => {
    switch (s) {
      case 'completed':
        return 'text-green-600 bg-green-50/50 border-green-200';
      case 'failed':
        return 'text-orange-600 bg-orange-50/50 border-orange-200';
      case 'given_up':
        return 'text-slate-500 bg-slate-100/50 border-slate-200';
      default:
        return 'text-gray-700 bg-white border-slate-100';
    }
  };

  return (
    <div className="mb-6 relative group animate-in slide-in-from-bottom-2 duration-300">
      <div
        className={`rounded-2xl shadow-sm p-6 transition-all duration-300 border ${
          task.status !== 'pending' ? getStatusColor(task.status) : 'hover:shadow-md'
        }`}
      >
        {/* Header: Text & Actions */}
        <div className="flex justify-between items-start mb-4">
          {isEditing ? (
            <input
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveEdit();
                if (e.key === 'Escape') handleCancelEdit();
              }}
              className="flex-1 text-xl font-medium tracking-wide bg-white border border-orange-200 rounded-lg px-3 py-1 outline-none focus:ring-2 ring-orange-100"
              autoFocus
            />
          ) : (
            <p
              className={`text-xl font-medium tracking-wide ${
                task.status === 'given_up' ? 'line-through opacity-60' : ''
              }`}
            >
              {task.text}
            </p>
          )}
          <div className="flex gap-2">
            {isEditing ? (
              <>
                <button
                  onClick={handleSaveEdit}
                  className="p-2 transition-colors rounded-full hover:bg-green-50 text-green-500"
                  title="保存"
                >
                  <Check size={18} />
                </button>
                <button
                  onClick={handleCancelEdit}
                  className="p-2 transition-colors rounded-full hover:bg-gray-100 text-gray-400"
                  title="取消"
                >
                  <X size={18} />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleStartEdit}
                  className="p-2 transition-colors rounded-full hover:bg-black/5 text-gray-300 hover:text-orange-400"
                  title="编辑任务"
                >
                  <Pencil size={18} />
                </button>
                <button
                  onClick={toggleReflection}
                  className={`p-2 transition-colors rounded-full hover:bg-black/5 ${
                    showReflection || task.reflection ? 'text-orange-400' : 'text-gray-300 hover:text-gray-500'
                  }`}
                  title="写感想"
                >
                  <MessageSquare size={18} />
                </button>
                <button
                  onClick={handleDeleteClick}
                  className="text-gray-300 hover:text-red-400 transition-colors p-2 rounded-full hover:bg-black/5"
                  title="删除任务"
                >
                  <Trash2 size={18} />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-between mt-2">
          <button
            onClick={() => updateTaskStatus(task.id, 'completed')}
            className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 border ${
              task.status === 'completed'
                ? 'bg-green-100 border-green-200 text-green-600 font-bold shadow-inner'
                : 'bg-white border-gray-100 text-gray-400 hover:text-green-500 hover:border-green-200'
            }`}
          >
            <Check size={18} />
            <span className="text-sm">完成</span>
          </button>

          <button
            onClick={() => updateTaskStatus(task.id, 'failed')}
            className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 border ${
              task.status === 'failed'
                ? 'bg-orange-100 border-orange-200 text-orange-500 font-bold shadow-inner'
                : 'bg-white border-gray-100 text-gray-400 hover:text-orange-500 hover:border-orange-200'
            }`}
          >
            <X size={18} />
            <span className="text-sm">未完</span>
          </button>

          <button
            onClick={() => updateTaskStatus(task.id, 'given_up')}
            className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 border ${
              task.status === 'given_up'
                ? 'bg-slate-100 border-slate-200 text-slate-500 font-bold shadow-inner'
                : 'bg-white border-gray-100 text-gray-400 hover:text-slate-500 hover:border-slate-200'
            }`}
          >
            <MinusCircle size={18} />
            <span className="text-sm">放弃</span>
          </button>
        </div>

        {/* Emotional Slogan Feedback */}
        {task.slogan && (
          <div className="mt-5 pt-4 border-t border-black/5 fade-in-up text-center relative">
            <p className="font-handwriting text-2xl leading-relaxed opacity-80 text-gray-600">
              {task.slogan}
            </p>
            {task.sticker && task.status === 'completed' && (
              <div className="absolute -top-6 -right-2 text-5xl animate-bounce filter drop-shadow-lg transform rotate-12">
                {task.sticker}
              </div>
            )}
            {task.status === 'failed' && (
              <div className="absolute -top-6 -right-2 text-5xl opacity-80 filter drop-shadow-md">
                🍂
              </div>
            )}
          </div>
        )}

        {/* Reflection Area - Sticky Note Style */}
        {showReflection && (
          <div className="mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="relative bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-4 shadow-sm">
              <textarea
                value={task.reflection || ''}
                onChange={(e) => updateTaskReflection(task.id, e.target.value)}
                placeholder="记录下这一刻的想法，未来的你会感谢现在..."
                className="w-full bg-transparent text-lg text-gray-700 placeholder-gray-400 focus:outline-none font-handwriting resize-none leading-relaxed"
                rows={3}
                autoFocus
              />
            </div>
          </div>
        )}
      </div>

      {showConfirm && (
        <div className="absolute inset-0 bg-white/95 z-20 rounded-2xl flex flex-col items-center justify-center p-6 text-center backdrop-blur-sm shadow-xl border border-gray-100">
          <p className="text-gray-600 mb-6 font-handwriting text-xl">
            确定要擦掉这个痕迹吗？
            <br />
            <span className="text-sm font-sans text-gray-400 mt-2 block">删除后无法找回</span>
          </p>
          <div className="flex gap-4">
            <button
              onClick={() => setShowConfirm(false)}
              className="px-6 py-2 bg-white border border-gray-200 rounded-full shadow-sm text-gray-600 hover:bg-gray-50"
            >
              保留
            </button>
            <button
              onClick={confirmDelete}
              className="px-6 py-2 bg-red-50 text-red-500 rounded-full shadow-sm hover:bg-red-100 border border-red-100"
            >
              擦除
            </button>
          </div>
        </div>
      )}
    </div>
  );
};