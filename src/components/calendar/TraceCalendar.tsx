import { useAppStore } from '../../stores';
import { formatDate } from '../../utils';
import { WEEKDAYS } from '../../constants';

interface TraceCalendarProps {
  currentDate: Date;
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

export const TraceCalendar = ({ currentDate, selectedDate, onSelectDate }: TraceCalendarProps) => {
  const tasks = useAppStore((state) => state.tasks);

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const firstDayOfWeek = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const prefixDays = Array.from({ length: firstDayOfWeek });

  const getTraceForDay = (day: number) => {
    const dateToCheck = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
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
      <svg
        viewBox="0 0 100 100"
        className="w-8 h-8 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"
      >
        <path
          d="M 50, 50 m -40, 0 a 40,40 0 1,0 80,0 a 40,40 0 1,0 -80,0"
          className="pencil-trace"
          style={{ strokeDashoffset: '20' }}
        />
      </svg>
    );
  };

  return (
    <div className="mb-6">
      <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-4">
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-gray-400 mb-2">
          {WEEKDAYS.map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {prefixDays.map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square"></div>
          ))}
          {days.map((day) => {
            const isSelected =
              selectedDate.getDate() === day &&
              selectedDate.getMonth() === currentDate.getMonth() &&
              selectedDate.getFullYear() === currentDate.getFullYear();
            return (
              <div
                key={day}
                onClick={() => {
                  const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
                  onSelectDate(newDate);
                }}
                className={`relative aspect-square flex items-center justify-center rounded-xl cursor-pointer transition-all duration-200 ${
                  isSelected
                    ? 'bg-orange-100 text-orange-600 font-bold shadow-inner scale-95 ring-2 ring-orange-200'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <span className="relative z-10 text-sm">{day}</span>
                {getTraceForDay(day)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};