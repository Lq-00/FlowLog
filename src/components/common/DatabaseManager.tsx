import { useRef } from 'react';
import { X, Database, Download, Upload, HardDrive, Cloud } from 'lucide-react';
import { exportData, importData, getBothStoragePaths } from '../../services/storage';
import { useAppStore } from '../../stores';

interface DatabaseManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DatabaseManager = ({ isOpen, onClose }: DatabaseManagerProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { tasks, habits, habitLogs, importData: importToStore } = useAppStore();
  const paths = getBothStoragePaths();

  const handleExport = () => {
    exportData({ tasks, habits, habitLogs, lastUpdated: new Date().toISOString() });
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await importData(file);
      importToStore(data);
      alert('数据恢复成功！');
      onClose();
    } catch (err) {
      alert(err instanceof Error ? err.message : '导入失败');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md relative overflow-hidden">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <X size={20} />
        </button>

        <h2 className="text-xl font-bold text-gray-700 mb-4 flex items-center gap-2">
          <Database size={20} className="text-orange-400" />
          数据管家
        </h2>

        {paths.primary && (
          <div className="mb-4 space-y-3">
            {/* 主路径（OneDrive） */}
            <div className="bg-blue-50 p-3 rounded-lg text-xs text-blue-600 border border-blue-100">
              <p className="font-bold mb-1 flex items-center gap-1">
                <Cloud size={12} /> 云同步路径（OneDrive）：
              </p>
              <p className="break-all font-mono opacity-80 text-[10px]">{paths.primary}</p>
            </div>

            {/* 备份路径（本地） */}
            <div className="bg-gray-50 p-3 rounded-lg text-xs text-gray-600 border border-gray-200">
              <p className="font-bold mb-1 flex items-center gap-1">
                <HardDrive size={12} /> 本地备份路径：
              </p>
              <p className="break-all font-mono opacity-80 text-[10px]">{paths.secondary}</p>
            </div>

            <p className="text-orange-500 text-xs font-medium">
              ✓ 数据变更时会自动同步到两个位置
            </p>
          </div>
        )}

        <div className="space-y-4">
          <button
            onClick={handleExport}
            className="w-full py-3 rounded-xl border border-gray-200 flex items-center justify-center gap-2 text-gray-700 hover:bg-gray-50 hover:border-orange-300 transition-all"
          >
            <Download size={18} />
            <span>手动导出 (.json)</span>
          </button>

          <button
            onClick={handleImportClick}
            className="w-full py-3 rounded-xl border border-gray-200 flex items-center justify-center gap-2 text-gray-700 hover:bg-gray-50 hover:border-green-300 transition-all"
          >
            <Upload size={18} />
            <span>手动恢复</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
};