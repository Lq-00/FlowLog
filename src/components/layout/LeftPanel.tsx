import { TimeTraveler, TraceCalendar } from '../calendar';

interface LeftPanelProps {
  currentDate: Date;
  onDateChange: (date: Date) => void;
}

export const LeftPanel = ({ currentDate, onDateChange }: LeftPanelProps) => {
  return (
    <aside className="hidden md:flex w-[480px] border-r border-gray-200/60 bg-[#F7F5F0] p-4 flex-col animate-in slide-in-from-left-4 duration-300 z-10">
      <TimeTraveler currentDate={currentDate} onDateChange={onDateChange} />
      <div className="flex-1 overflow-y-auto no-scrollbar">
        <TraceCalendar
          currentDate={currentDate}
          selectedDate={currentDate}
          onSelectDate={onDateChange}
        />
        <div className="mt-8 px-4 text-center">
          <div className="font-handwriting text-xl text-gray-400 opacity-60 whitespace-nowrap">
            " 逝者如斯夫，不舍昼夜 "
          </div>
        </div>
      </div>
    </aside>
  );
};