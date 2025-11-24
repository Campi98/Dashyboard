import React, { useState, useEffect, useMemo } from 'react';
import { Icons } from '../ui/Icons';
import { Modal } from '../ui/Modal';

interface ClockSettings {
  timezone?: string;
  savedTimezones?: string[];
}

interface ClockWidgetProps {
  settings?: ClockSettings;
  onSettingsChange?: (settings: ClockSettings) => void;
}

export const ClockWidget: React.FC<ClockWidgetProps> = ({ settings, onSettingsChange }) => {
  const [time, setTime] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Determine active timezone: setting > browser default
  const activeTimezone = settings?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const savedTimezones = settings?.savedTimezones || [];

  // Get list of supported timezones
  const timezones = useMemo(() => {
    try {
      // @ts-ignore - supportedValuesOf is a newer API
      return Intl.supportedValuesOf ? Intl.supportedValuesOf('timeZone') : [
        'UTC', 'America/New_York', 'America/Los_Angeles', 'America/Chicago', 
        'Europe/London', 'Europe/Paris', 'Europe/Berlin', 
        'Asia/Tokyo', 'Asia/Shanghai', 'Asia/Dubai', 'Australia/Sydney'
      ];
    } catch (e) {
      return ['UTC'];
    }
  }, []);

  const filteredTimezones = timezones.filter((tz: string) => 
    tz.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Format Date objects based on active timezone
  const getFormattedParts = () => {
    try {
      const options: Intl.DateTimeFormatOptions = { timeZone: activeTimezone };
      
      // Time: 24h format
      const timeString = time.toLocaleTimeString('en-US', {
        ...options,
        hour12: false,
        hour: '2-digit',
        minute: '2-digit'
      });

      // Date Parts
      const dayName = time.toLocaleDateString('en-US', { ...options, weekday: 'long' });
      const dayNum = time.toLocaleDateString('en-US', { ...options, day: 'numeric' });
      const monthName = time.toLocaleDateString('en-US', { ...options, month: 'long' });
      
      // Clean up city name for display (e.g. "America/New_York" -> "New York")
      const tzParts = activeTimezone.split('/');
      const cleanLocation = tzParts[tzParts.length - 1].replace(/_/g, ' ');

      return { timeString, dayName, dayNum, monthName, cleanLocation };
    } catch (e) {
      // Fallback if timezone is invalid
      return { 
        timeString: '--:--', 
        dayName: '---', 
        dayNum: '--', 
        monthName: '---', 
        cleanLocation: 'Invalid Timezone' 
      };
    }
  };

  const { timeString, dayName, dayNum, monthName, cleanLocation } = getFormattedParts();

  const handleTimezoneSelect = (tz: string) => {
    // Add to saved list if not present
    const newSaved = savedTimezones.includes(tz) ? savedTimezones : [...savedTimezones, tz];

    if (onSettingsChange) {
      onSettingsChange({ 
        ...settings, 
        timezone: tz,
        savedTimezones: newSaved
      });
    }
    setIsModalOpen(false);
    setSearchQuery('');
  };

  const activateSavedTimezone = (tz: string) => {
    if (onSettingsChange) {
      onSettingsChange({ ...settings, timezone: tz });
    }
    setIsModalOpen(false);
  };

  const removeSavedTimezone = (e: React.MouseEvent, tz: string) => {
    e.stopPropagation();
    const newSaved = savedTimezones.filter(t => t !== tz);
    if (onSettingsChange) {
      onSettingsChange({ ...settings, savedTimezones: newSaved });
    }
  };

  const formatTzName = (tz: string) => tz.split('/').pop()?.replace(/_/g, ' ') || tz;

  return (
    <div className="group relative flex flex-col h-full items-center justify-center bg-slate-800 rounded-2xl border border-slate-700 shadow-sm overflow-hidden p-4">
      {/* Settings Button (Visible on Hover) */}
      <button 
        onClick={() => setIsModalOpen(true)}
        className="absolute top-3 right-3 p-1.5 text-slate-500 hover:text-white hover:bg-slate-700 rounded-lg opacity-0 group-hover:opacity-100 transition-all z-10"
        title="Settings"
      >
        <Icons.Settings className="w-4 h-4" />
      </button>

      {/* Clock Display */}
      <div className="flex flex-col items-center">
        <div className="text-5xl sm:text-6xl font-bold text-slate-100 tracking-tight tabular-nums relative z-0">
          {timeString}
        </div>
        <div className="mt-2 text-sm font-medium text-indigo-400 uppercase tracking-wide flex flex-col items-center gap-1">
          <span>{dayName}, {dayNum} / {monthName}</span>
          {settings?.timezone && (
            <span className="text-[10px] text-slate-500 bg-slate-900/50 px-2 py-0.5 rounded-full">
              {cleanLocation}
            </span>
          )}
        </div>
      </div>

      {/* Settings Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Clock Settings"
      >
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
          
          {/* Saved Locations */}
          {savedTimezones.length > 0 && (
            <div className="mb-4">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Saved Locations</label>
              <div className="space-y-2">
                {savedTimezones.map(tz => (
                  <div 
                    key={tz}
                    onClick={() => activateSavedTimezone(tz)}
                    className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition-all ${
                      activeTimezone === tz 
                        ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-200' 
                        : 'bg-slate-900/50 border-slate-700 hover:border-slate-500 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icons.Clock className="w-4 h-4 opacity-50" />
                      <span className="text-sm font-medium">{formatTzName(tz)}</span>
                    </div>
                    <button 
                      onClick={(e) => removeSavedTimezone(e, tz)}
                      className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors"
                      title="Remove"
                    >
                      <Icons.Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Search */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
              {savedTimezones.length > 0 ? 'Add Location' : 'Select Location'}
            </label>
            <input
              type="text"
              placeholder="Search city or region..."
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 mb-2 sticky top-0"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
            
            <div className="max-h-48 overflow-y-auto border border-slate-700 rounded-lg bg-slate-900/50">
              {filteredTimezones.length === 0 ? (
                 <div className="p-3 text-sm text-slate-500 text-center">No locations found.</div>
              ) : (
                filteredTimezones.map((tz: string) => (
                  <button
                    key={tz}
                    onClick={() => handleTimezoneSelect(tz)}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-indigo-600 hover:text-white transition-colors flex justify-between items-center border-b border-slate-800 last:border-0
                      ${activeTimezone === tz ? 'bg-indigo-500/20 text-indigo-300' : 'text-slate-300'}
                    `}
                  >
                    <span>{tz.replace(/_/g, ' ')}</span>
                    {activeTimezone === tz && <Icons.Check className="w-3 h-3" />}
                  </button>
                ))
              )}
            </div>
          </div>
          
          <div className="flex justify-end pt-2">
            <button
               onClick={() => {
                 // Reset to local, keep saved zones
                 if (onSettingsChange) onSettingsChange({ ...settings, timezone: undefined });
                 setIsModalOpen(false);
               }}
               className="text-xs text-slate-500 hover:text-red-400 transition-colors mr-auto flex items-center gap-1"
            >
              <Icons.RotateCcw className="w-3 h-3" /> Reset to Local Time
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
