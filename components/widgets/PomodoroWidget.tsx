import React, { useState, useEffect, useRef } from 'react';
import { Icons } from '../ui/Icons';

export const PomodoroWidget: React.FC = () => {
  const [mode, setMode] = useState<'work' | 'short' | 'long'>('work');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  
  const modes = {
    work: { label: 'Work', minutes: 25, color: 'text-indigo-400', bg: 'bg-indigo-500/10 border-indigo-500/30' },
    short: { label: 'Short Break', minutes: 5, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' },
    long: { label: 'Long Break', minutes: 15, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/30' }
  };

  useEffect(() => {
    let interval: number | null = null;

    if (isActive && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      // Optional: Play sound here
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(modes[mode].minutes * 60);
  };

  const changeMode = (newMode: 'work' | 'short' | 'long') => {
    setMode(newMode);
    setIsActive(false);
    setTimeLeft(modes[newMode].minutes * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = 1 - (timeLeft / (modes[mode].minutes * 60));

  return (
    <div className="flex flex-col h-full bg-slate-800 rounded-2xl border border-slate-700 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between p-3 border-b border-slate-700 bg-slate-800/50">
        <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
          <Icons.Timer className="w-4 h-4 text-indigo-400" />
          Pomodoro
        </h2>
        <div className="flex gap-1">
          {(Object.keys(modes) as Array<keyof typeof modes>).map((m) => (
             <button
                key={m}
                onClick={() => changeMode(m)}
                className={`w-2 h-2 rounded-full transition-all ${
                  mode === m ? modes[m].color.replace('text', 'bg') : 'bg-slate-600 hover:bg-slate-500'
                }`}
                title={modes[m].label}
             />
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-4 relative">
        {/* Progress Background */}
        <div 
            className="absolute bottom-0 left-0 h-1 bg-current transition-all duration-1000 ease-linear opacity-20"
            style={{ width: `${progress * 100}%`, color: 'currentColor' }} 
        />
        
        <div className={`text-5xl sm:text-6xl font-bold tracking-tighter mb-4 tabular-nums ${modes[mode].color}`}>
          {formatTime(timeLeft)}
        </div>
        
        <div className="flex items-center gap-4 z-10">
          <button 
            onClick={toggleTimer}
            className={`p-3 rounded-full transition-all ${
                isActive 
                ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' 
                : 'bg-indigo-600 text-white hover:bg-indigo-500 hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25'
            }`}
          >
            {isActive ? <Icons.Pause className="w-6 h-6" /> : <Icons.Play className="w-6 h-6 ml-0.5" />}
          </button>
          
          <button 
            onClick={resetTimer}
            className="p-3 rounded-full text-slate-500 hover:bg-slate-700 hover:text-white transition-colors"
            title="Reset"
          >
            <Icons.RotateCcw className="w-5 h-5" />
          </button>
        </div>
        
        <div className="mt-4 text-xs font-medium text-slate-500 uppercase tracking-widest">
            {isActive ? 'Focusing...' : modes[mode].label}
        </div>
      </div>
    </div>
  );
};