import React, { useState } from 'react';
import { Icons } from '../ui/Icons';

export const CalendarWidget: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const days = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    return { days, firstDay };
  };

  const { days, firstDay } = getDaysInMonth(currentDate);
  const today = new Date();
  const isCurrentMonth = today.getMonth() === currentDate.getMonth() && today.getFullYear() === currentDate.getFullYear();

  const changeMonth = (offset: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1));
  };

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="flex flex-col h-full min-h-[140px] bg-slate-800 rounded-2xl border border-slate-700 shadow-sm p-3 overflow-hidden justify-between">
      <div className="flex items-center justify-between mb-1 flex-shrink-0">
        <h2 className="text-sm sm:text-base font-semibold text-slate-100 pl-1">
          {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </h2>
        <div className="flex gap-1">
          <button 
            onClick={() => changeMonth(-1)}
            className="p-1 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-colors"
          >
            <Icons.ChevronLeft className="w-4 h-4" />
          </button>
          <button 
            onClick={() => changeMonth(1)}
            className="p-1 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-colors"
          >
            <Icons.ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-col justify-center flex-1">
        <div className="grid grid-cols-7 gap-1 text-center mb-1">
          {weekDays.map(day => (
            <div key={day} className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}
          {Array.from({ length: days }).map((_, i) => {
            const day = i + 1;
            const isToday = isCurrentMonth && day === today.getDate();
            return (
              <div 
                key={day}
                className={`
                  aspect-square flex items-center justify-center rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer
                  ${isToday 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
                    : 'text-slate-300 hover:bg-slate-700'
                  }
                `}
              >
                {day}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};