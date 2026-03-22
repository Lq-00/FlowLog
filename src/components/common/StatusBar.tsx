import { CloudCheck, AlertTriangle } from 'lucide-react';
import type { SaveStatus } from '../../types';

interface StatusBarProps {
  status: SaveStatus;
  message: string;
}

export const StatusBar = ({ status, message }: StatusBarProps) => {
  if (status === 'idle') return null;

  return (
    <div
      className={`fixed bottom-4 right-4 px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 text-sm font-bold z-[100] animate-in slide-in-from-bottom-2 ${
        status === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
      }`}
    >
      {status === 'success' ? <CloudCheck size={16} /> : <AlertTriangle size={16} />}
      <span>{message}</span>
    </div>
  );
};