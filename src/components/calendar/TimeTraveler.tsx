import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface TimeTravelerProps {
  currentDate: Date;
  onDateChange: (date: Date) => void;
}

export const TimeTraveler = ({ currentDate, onDateChange }: TimeTravelerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const years = Array.from({ length: 80 }, (_, i) => 2020 + i);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  const handleYearSelect = (y: number) => {
    const newDate = new Date(currentDate.getTime());
    newDate.setFullYear(y);
    onDateChange(newDate);
  };

  const handleMonthSelect = (m: number) => {
    const newDate = new Date(currentDate.getTime());
    newDate.setDate(1);
    newDate.setMonth(m - 1);
    const y = newDate.getFullYear();
    const originalDay = currentDate.getDate();
    const daysInNewMonth = new Date(y, m, 0).getDate();
    newDate.setDate(Math.min(originalDay, daysInNewMonth));
    onDateChange(newDate);
  };

  return (
    <div className="relative z-50 mb-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`px-4 py-3 rounded-2xl flex items-center gap-3 text-gray-700 font-bold text-lg transition-all duration-200 bg-white border border-transparent shadow-sm hover:shadow-md hover:border-orange-100 group w-full justify-between ${
            isOpen ? 'text-orange-500 ring-2 ring-orange-100' : ''
          }`}
        >
          <span>
            {currentDate.getFullYear()}年 {currentDate.getMonth() + 1}月
          </span>
          <ChevronDown
            size={20}
            className={`transition-transform duration-300 group-hover:text-orange-500 ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      {isOpen && (
        <div className="absolute top-16 left-0 w-full z-[60] animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="rounded-2xl shadow-xl p-4 grid grid-cols-2 gap-4 bg-white border border-gray-100">
            <div className="h-48 overflow-y-auto snap-y scroll-smooth no-scrollbar border-r border-gray-100">
              {years.map((year) => (
                <div
                  key={year}
                  onClick={() => handleYearSelect(year)}
                  className={`snap-center py-2 text-center cursor-pointer transition-all hover:bg-gray-50 rounded-lg ${
                    year === currentDate.getFullYear()
                      ? 'text-xl font-bold text-orange-400 scale-110'
                      : 'text-gray-400'
                  }`}
                >
                  {year}
                </div>
              ))}
            </div>
            <div className="h-48 overflow-y-auto snap-y scroll-smooth no-scrollbar">
              {months.map((m) => (
                <div
                  key={m}
                  onClick={() => handleMonthSelect(m)}
                  className={`snap-center py-2 text-center cursor-pointer transition-all hover:bg-gray-50 rounded-lg ${
                    m === currentDate.getMonth() + 1
                      ? 'text-xl font-bold text-orange-400 scale-110'
                      : 'text-gray-400'
                  }`}
                >
                  {m}月
                </div>
              ))}
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="col-span-2 mt-2 py-2 text-sm text-gray-400 hover:text-gray-600 border-t border-gray-100"
            >
              收起时光机
            </button>
          </div>
        </div>
      )}
    </div>
  );
};