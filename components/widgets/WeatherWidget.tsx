import React, { useEffect, useState } from 'react';
import { Icons } from '../ui/Icons';
import { Modal } from '../ui/Modal';
import { WeatherData, WeatherLocation } from '../../types';
import { fetchWeatherData, getWeatherIcon, searchCity } from '../../services/weather';

interface WeatherWidgetProps {
  savedLocations: WeatherLocation[];
  setSavedLocations: (locs: WeatherLocation[]) => void;
}

export const WeatherWidget: React.FC<WeatherWidgetProps> = ({ savedLocations, setSavedLocations }) => {
  const [view, setView] = useState<'hourly' | 'daily'>('hourly');
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  
  // UI State
  const [isManagerOpen, setIsManagerOpen] = useState(false);
  const [managerView, setManagerView] = useState<'list' | 'search'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Array<{name: string, lat: number, lon: number, country: string}>>([]);
  const [searching, setSearching] = useState(false);

  // Derive current location from savedLocations (persistence via isDefault flag)
  const currentLocation = savedLocations.find(l => l.isDefault) || savedLocations[0];

  useEffect(() => {
    if (!currentLocation) return;
    
    // Only set loading if we don't have data or if the data doesn't match current location
    // This prevents flickering if we are just re-rendering
    setLoading(true);
    
    fetchWeatherData(currentLocation.lat, currentLocation.lon).then(res => {
      setData(res);
      setLoading(false);
    });
  }, [currentLocation?.id, currentLocation?.lat, currentLocation?.lon]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    const results = await searchCity(searchQuery);
    setSearchResults(results);
    setSearching(false);
  };

  const selectLocation = (id: string) => {
    const newLocations = savedLocations.map(loc => ({
      ...loc,
      isDefault: loc.id === id
    }));
    setSavedLocations(newLocations);
    closeManager();
  };

  const addLocation = (city: { name: string, lat: number, lon: number, country: string }) => {
    // When adding, make it the default
    const newLoc: WeatherLocation = {
      id: crypto.randomUUID(),
      label: city.name,
      lat: city.lat,
      lon: city.lon,
      isDefault: true
    };
    
    // Unset previous defaults and add new one
    const newLocations = [
      ...savedLocations.map(l => ({ ...l, isDefault: false })),
      newLoc
    ];
    
    setSavedLocations(newLocations);
    closeManager();
  };

  const removeLocation = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (savedLocations.length <= 1) return; // Prevent deleting last location
    
    const isRemovingDefault = savedLocations.find(l => l.id === id)?.isDefault;
    let newLocations = savedLocations.filter(l => l.id !== id);

    // If we removed the default, set the first remaining one as default
    if (isRemovingDefault && newLocations.length > 0) {
      newLocations[0] = { ...newLocations[0], isDefault: true };
    }

    setSavedLocations(newLocations);
  };

  const openManager = () => {
    setManagerView('list');
    setSearchQuery('');
    setSearchResults([]);
    setIsManagerOpen(true);
  };

  const closeManager = () => {
    setIsManagerOpen(false);
    setManagerView('list');
  };

  const CurrentIcon = data ? Icons[getWeatherIcon(data.current.code) as keyof typeof Icons] : Icons.Cloud;
  const hasError = !loading && !data;

  if (loading && !data) {
    return (
      <div className="h-full w-full bg-slate-800 rounded-2xl border border-slate-700 p-6 flex items-center justify-center animate-pulse">
        <Icons.Cloud className="w-8 h-8 text-slate-600" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-[140px] bg-gradient-to-br from-blue-900 to-slate-900 rounded-2xl border border-slate-700/50 shadow-lg relative overflow-hidden group">
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

      {/* Header */}
      <div className="p-3 pb-1 flex flex-col sm:flex-row items-start justify-between z-10 gap-2 relative">
        <div className="relative pt-1">
          <button 
            onClick={openManager}
            className="flex items-center gap-1 text-slate-100 font-semibold tracking-wide text-sm sm:text-base hover:bg-white/10 px-2 py-1 rounded transition-colors -ml-2"
          >
            {currentLocation?.label || "Select Location"}
            <Icons.ChevronRight className="w-4 h-4 opacity-50" />
          </button>

          {!hasError ? (
            <div className="flex items-center mt-0">
              <span className="text-2xl sm:text-3xl font-bold text-white tracking-tighter">
                {data?.current.temp.toFixed(0)}°
              </span>
              <CurrentIcon className="w-5 h-5 sm:w-6 sm:h-6 ml-2 text-blue-200" />
              
              {/* Today's Min/Max */}
              {data?.daily?.[0] && (
                <div className="flex items-center gap-1.5 ml-3 text-xs sm:text-sm font-medium">
                    <span className="text-blue-300 drop-shadow-sm">{Math.round(data.daily[0].min)}°</span>
                    <span className="text-white/30">/</span>
                    <span className="text-red-300 drop-shadow-sm">{Math.round(data.daily[0].max)}°</span>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-1 text-xs text-red-300 bg-red-500/10 px-2 py-1 rounded border border-red-500/20 inline-flex items-center gap-1">
               <Icons.CloudRainWind className="w-3 h-3" />
               Unavailable
            </div>
          )}
        </div>
        
        {!hasError && (
          <button 
            onClick={() => setView(view === 'hourly' ? 'daily' : 'hourly')}
            className="text-[10px] font-medium bg-white/10 hover:bg-white/20 text-white px-2.5 py-1 rounded-full transition-colors border border-white/5 self-end sm:self-start"
          >
            {view === 'hourly' ? 'Week' : 'Today'}
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-3 pt-2 z-10 overflow-x-auto no-scrollbar w-full">
        {!hasError ? (
          <div className="flex gap-4 min-w-max">
            {view === 'hourly' 
              ? data?.hourly.map((h, i) => {
                const Icon = Icons[getWeatherIcon(h.code) as keyof typeof Icons];
                const date = new Date(h.time);
                const isNow = i === 0;
                return (
                  <div key={i} className={`flex flex-col items-center min-w-[2.5rem] gap-0.5 ${isNow ? 'opacity-100' : 'opacity-70'}`}>
                    <span className="text-[9px] sm:text-[10px] text-blue-200/80">
                      {date.getHours()}:00
                    </span>
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                    <span className="text-xs sm:text-sm font-semibold text-white">{Math.round(h.temp)}°</span>
                  </div>
                );
              })
              : data?.daily.map((d, i) => {
                const Icon = Icons[getWeatherIcon(d.code) as keyof typeof Icons];
                return (
                  <div key={i} className="flex flex-col items-center min-w-[2.5rem] gap-1">
                    <span className="text-[9px] sm:text-[10px] text-blue-200/80">
                      {new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' })}
                    </span>
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white my-1" />
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="text-[10px] sm:text-xs font-medium text-blue-300">{Math.round(d.min)}°</span>
                      <span className="text-[10px] sm:text-xs text-white/30">/</span>
                      <span className="text-[10px] sm:text-xs font-bold text-red-300">{Math.round(d.max)}°</span>
                    </div>
                  </div>
                );
              })
            }
          </div>
        ) : (
           <div className="flex flex-col items-center justify-center h-full text-slate-400 py-2 gap-2">
              <span className="text-xs">Could not load weather data.</span>
              <button 
                 onClick={() => { 
                   setLoading(true); 
                   fetchWeatherData(currentLocation.lat, currentLocation.lon).then(res => { 
                     setData(res); 
                     setLoading(false); 
                   }); 
                 }}
                 className="text-[10px] px-3 py-1 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-white border border-white/10"
              >
                Retry
              </button>
            </div>
        )}
      </div>

      {/* Unified Manager Modal */}
      <Modal 
        isOpen={isManagerOpen} 
        onClose={closeManager} 
        title={managerView === 'list' ? 'Locations' : 'Add Location'}
      >
        {managerView === 'list' ? (
          <div className="space-y-4">
            <div className="flex flex-col gap-2">
              {savedLocations.map(loc => {
                const isSelected = loc.id === currentLocation?.id;
                return (
                  <div 
                    key={loc.id}
                    onClick={() => selectLocation(loc.id)}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-indigo-900/30 border-indigo-500/50' 
                        : 'bg-slate-900/50 border-slate-700/50 hover:bg-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-indigo-400' : 'bg-slate-600'}`} />
                      <span className={`text-sm font-medium ${isSelected ? 'text-indigo-200' : 'text-slate-300'}`}>
                        {loc.label}
                      </span>
                    </div>
                    {savedLocations.length > 1 && (
                      <button 
                        onClick={(e) => removeLocation(e, loc.id)} 
                        className="p-1.5 text-slate-500 hover:bg-red-500/20 hover:text-red-400 rounded-lg transition-colors"
                      >
                        <Icons.Trash className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            
            <button
              onClick={() => setManagerView('search')}
              className="w-full py-3 flex items-center justify-center gap-2 border border-dashed border-slate-600 rounded-xl text-slate-400 hover:text-white hover:border-slate-500 hover:bg-slate-800 transition-all text-sm font-medium"
            >
              <Icons.Plus className="w-4 h-4" /> Add New Location
            </button>
          </div>
        ) : (
          /* Search View */
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="flex gap-2">
              <input
                autoFocus
                type="text"
                placeholder="City name (e.g. Tokyo)"
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button 
                type="submit"
                disabled={searching}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 rounded-lg font-medium text-sm transition-colors disabled:opacity-50"
              >
                {searching ? <Icons.Loader className="w-4 h-4" /> : 'Search'}
              </button>
            </div>
            
            <div className="space-y-2 mt-2">
              {searchResults.length > 0 && <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Results</div>}
              
              {searchResults.map((city, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => addLocation(city)}
                  className="w-full flex items-center justify-between p-3 rounded-lg bg-slate-900/50 hover:bg-slate-800 border border-slate-700/50 hover:border-indigo-500/50 transition-all text-left group"
                >
                  <div>
                    <div className="text-slate-200 font-medium text-sm">{city.name}</div>
                    <div className="text-xs text-slate-500 group-hover:text-slate-400">{city.country}</div>
                  </div>
                  <Icons.Plus className="w-4 h-4 text-slate-500 group-hover:text-indigo-400" />
                </button>
              ))}
              
              {searchResults.length === 0 && searchQuery && !searching && (
                 <div className="text-center text-slate-500 text-sm py-4 bg-slate-900/30 rounded-lg border border-slate-800">No results found for "{searchQuery}"</div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-700/50">
               <button
                type="button"
                onClick={() => setManagerView('list')}
                className="text-sm text-slate-400 hover:text-white transition-colors"
               >
                 &larr; Back to locations
               </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
