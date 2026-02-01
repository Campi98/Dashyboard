import React, { useEffect, useState } from 'react';
import { getDashboardData, syncData, setFileSystemHandle } from './services/api';
import { fsService } from './services/fileSystem';
import { Bookmark, Task, Note, LayoutItem, WeatherLocation, WidgetType } from './types';

// Widgets
import { WeatherWidget } from './components/widgets/WeatherWidget';
import { CalendarWidget } from './components/widgets/CalendarWidget';
import { TasksWidget } from './components/widgets/TasksWidget';
import { NotesWidget } from './components/widgets/NotesWidget';
import { NavWidget } from './components/widgets/NavWidget';
import { PomodoroWidget } from './components/widgets/PomodoroWidget';
import { ClockWidget } from './components/widgets/ClockWidget';
import { MedsWidget, Medication } from './components/widgets/MedsWidget';
import { Icons } from './components/ui/Icons';
import { WidgetWrapper } from './components/ui/WidgetWrapper';
import { Modal } from './components/ui/Modal';

const App: React.FC = () => {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [layout, setLayout] = useState<LayoutItem[]>([]);
  const [weatherLocations, setWeatherLocations] = useState<WeatherLocation[]>([]);
  const [meds, setMeds] = useState<Medication[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  
  // Data Source State
  const [usingFileSystem, setUsingFileSystem] = useState(false);
  const [permissionNeeded, setPermissionNeeded] = useState(false);
  const [savedHandle, setSavedHandle] = useState<FileSystemDirectoryHandle | null>(null);
  const [isFSSupported, setIsFSSupported] = useState(true);

  // Sync Status
  const [syncState, setSyncState] = useState<'synced' | 'saving' | 'error'>('synced');

  // Drag State
  const [isDragging, setIsDragging] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [ghost, setGhost] = useState<{ x: number, y: number, w: number, h: number } | null>(null);

  // Initialize Data Source
  useEffect(() => {
    async function init() {
      // Check browser support
      const supported = fsService.isFileSystemSupported();
      setIsFSSupported(supported);

      if (supported) {
        // Check for stored file system handle
        const handle = await fsService.getStoredHandle();
        
        if (handle) {
          setSavedHandle(handle);
          const hasPermission = await fsService.verifyPermission(handle, false); // Check read first
          if (hasPermission) {
            setFileSystemHandle(handle);
            setUsingFileSystem(true);
            await loadData();
          } else {
            setPermissionNeeded(true);
            await loadData(); // Load server/backup data
          }
        } else {
          await loadData();
        }
      } else {
        await loadData();
      }
    }
    init();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await getDashboardData();
      setBookmarks(data.dashy_bookmarks);
      setTasks(data.dashy_tasks);
      setNotes(data.dashy_notes);
      
      const loadedLayout = data.dashy_layout || [];
      const migratedLayout = loadedLayout.map((item, i) => ({
        ...item,
        x: item.x || ((i % 4) * 3 + 1),
        y: item.y || (Math.floor(i / 4) * 4 + 1)
      }));
      setLayout(migratedLayout);
      setWeatherLocations(data.dashy_weather);
      setMeds(data.dashy_meds || []);
    } catch (e) {
      console.error("Failed to load dashboard data", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectFolder = async () => {
    if (!isFSSupported) {
      alert("This browser doesn't support local file access.");
      return;
    }
    const handle = await fsService.pickDirectory();
    if (handle) {
      const currentData = {
          dashy_tasks: tasks,
          dashy_notes: notes,
          dashy_bookmarks: bookmarks,
          dashy_layout: layout,
          dashy_weather: weatherLocations,
          dashy_meds: meds
      };

      await fsService.initializeDirectory(handle, currentData);
      
      setFileSystemHandle(handle);
      setUsingFileSystem(true);
      setPermissionNeeded(false);
      setSavedHandle(handle);
      await loadData();
    }
  };

  const handleRestorePermission = async () => {
    if (!savedHandle) return;
    const granted = await fsService.verifyPermission(savedHandle, true);
    if (granted) {
      setFileSystemHandle(savedHandle);
      setUsingFileSystem(true);
      setPermissionNeeded(false);
      await loadData();
    }
  };

  // Persistence Helper Wrapper
  const performSync = async (key: string, value: any) => {
    setSyncState('saving');
    const success = await syncData(key, value);
    setSyncState(success ? 'synced' : 'error');
  };

  const updateLayoutItem = (id: string, updates: Partial<LayoutItem>) => {
    const newLayout = layout.map(item => item.id === id ? { ...item, ...updates } : item);
    setLayout(newLayout);
    performSync('dashy_layout', newLayout);
  };

  const updateTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    performSync('dashy_tasks', newTasks);
  };

  const updateNotes = (newNotes: Note[]) => {
    setNotes(newNotes);
    performSync('dashy_notes', newNotes);
  };

  const updateBookmarks = (newBookmarks: Bookmark[]) => {
    setBookmarks(newBookmarks);
    performSync('dashy_bookmarks', newBookmarks);
  };

  const updateWeatherLocations = (newLocs: WeatherLocation[]) => {
    setWeatherLocations(newLocs);
    performSync('dashy_weather', newLocs);
  };

  const updateMeds = (newMeds: Medication[]) => {
    setMeds(newMeds);
    performSync('dashy_meds', newMeds);
  };

  const handleAddWidget = (type: WidgetType) => {
    let w = 3;
    let h = 2;
    if (type === 'tasks' || type === 'notes' || type === 'meds') {
        h = 4;
    }

    const newItem: LayoutItem = {
        id: `${type}-${crypto.randomUUID().slice(0,4)}`,
        type,
        w,
        h,
        x: 1, 
        y: 1
    };

    const newLayout = [...layout, newItem];
    setLayout(newLayout);
    performSync('dashy_layout', newLayout);
  };

  const handleRemoveWidget = (id: string) => {
    const newLayout = layout.filter(item => item.id !== id);
    setLayout(newLayout);
    performSync('dashy_layout', newLayout);
  };

  // --- Drag & Drop Logic ---

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setIsDragging(true);
    setDraggedId(id);
    const item = layout.find(i => i.id === id);
    if (item) {
      setGhost({ x: item.x || 1, y: item.y || 1, w: item.w, h: item.h });
    }
    const img = new Image();
    img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    e.dataTransfer.setDragImage(img, 0, 0);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setIsDragging(false);
    setDraggedId(null);
    setGhost(null);
  };

  const handleGridDragEnter = (x: number, y: number) => {
    if (!draggedId) return;
    const item = layout.find(i => i.id === draggedId);
    if (item) {
      const clampedX = Math.min(x, 13 - item.w);
      setGhost({ x: clampedX, y, w: item.w, h: item.h });
    }
  };

  const handleGridDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (!draggedId || !ghost) return;
    updateLayoutItem(draggedId, { x: ghost.x, y: ghost.y });
    handleDragEnd();
  };

  const renderWidgetContent = (item: LayoutItem) => {
    switch (item.type) {
      case 'tasks': return <TasksWidget tasks={tasks} setTasks={updateTasks} />;
      case 'weather': return <WeatherWidget savedLocations={weatherLocations} setSavedLocations={updateWeatherLocations} />;
      case 'calendar': return <CalendarWidget />;
      case 'nav': return <NavWidget bookmarks={bookmarks} setBookmarks={updateBookmarks} />;
      case 'notes': return <NotesWidget notes={notes} setNotes={updateNotes} />;
      case 'timer': return <PomodoroWidget />;
      case 'clock': return <ClockWidget settings={item.data} onSettingsChange={(data) => updateLayoutItem(item.id, { data })} />;
      case 'meds': return <MedsWidget meds={meds} setMeds={updateMeds} />;
      default: return <div className="text-red-500">Unknown Widget</div>;
    }
  };

  const renderGridCells = () => {
    const cols = 12;
    const rows = 24; 
    const cells = [];

    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= cols; c++) {
        cells.push(
          <div
            key={`${c}-${r}`}
            className="border border-slate-800/40 rounded-lg hover:bg-slate-800/30 transition-colors"
            style={{ gridColumn: c, gridRow: r }}
            onDragEnter={() => handleGridDragEnter(c, r)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleGridDrop}
          />
        );
      }
    }
    return cells;
  };

  const availableWidgets: { type: WidgetType, label: string, icon: any }[] = [
      { type: 'tasks', label: 'Tasks', icon: Icons.Check },
      { type: 'notes', label: 'Notes', icon: Icons.Briefcase },
      { type: 'weather', label: 'Weather', icon: Icons.Cloud },
      { type: 'calendar', label: 'Calendar', icon: Icons.Calendar },
      { type: 'clock', label: 'Clock', icon: Icons.Clock },
      { type: 'nav', label: 'Shortcuts', icon: Icons.Link },
      { type: 'timer', label: 'Timer', icon: Icons.Timer },
      { type: 'meds', label: 'Medications', icon: Icons.Pill },
  ];

  const unaddedWidgets = availableWidgets.filter(w => !layout.some(l => l.type === w.type));

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f172a] text-slate-400">
        <Icons.Loader className="w-8 h-8 text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 flex flex-col">
      
      {/* Permission Warning Banner */}
      {permissionNeeded && !isEditMode && (
         <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 flex items-center justify-center gap-3 text-sm text-amber-200">
            <Icons.HardDrive className="w-4 h-4" />
            <span>Local data access is paused.</span>
            <button 
              onClick={handleRestorePermission}
              className="px-3 py-1 bg-amber-500/20 hover:bg-amber-500/30 rounded-md font-medium text-amber-100 transition-colors"
            >
              Restore Access
            </button>
         </div>
      )}

      <main className="flex-1 max-w-[1600px] mx-auto w-full p-4 sm:p-6 relative">
        <div 
          className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-4 auto-rows-[160px] lg:auto-rows-[80px]"
          style={{ minHeight: isEditMode ? '2000px' : 'auto' }}
        >
          {isEditMode && (
            <>
              {renderGridCells()}
              {ghost && (
                <div 
                  className="bg-indigo-500/20 border-2 border-indigo-500 rounded-2xl pointer-events-none z-20 transition-all duration-100 ease-out"
                  style={{
                    gridColumn: `${ghost.x} / span ${ghost.w}`,
                    gridRow: `${ghost.y} / span ${ghost.h}`,
                  }}
                />
              )}
            </>
          )}

          {layout.map((item, index) => (
            <WidgetWrapper
              key={item.id}
              item={item}
              isEditMode={isEditMode}
              isGlobalDragging={isDragging}
              onUpdate={updateLayoutItem}
              onRemove={handleRemoveWidget}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
            >
              {renderWidgetContent(item)}
            </WidgetWrapper>
          ))}
        </div>
      </main>

      {/* Widget Library Panel */}
      <div className={`fixed bottom-20 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 ease-in-out ${
          isEditMode ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'
      }`}>
          <div className="bg-slate-800/90 backdrop-blur-md border border-slate-700 p-4 rounded-2xl shadow-2xl flex items-center gap-6">
              
              {/* Save Instructions */}
              <div className="flex flex-col items-center justify-center w-20">
                 <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Save</span>
                 <div className="flex flex-col items-center gap-2 text-center">
                    <span className="text-[10px] text-slate-300 font-medium leading-tight">Scroll down<br/>when done</span>
                    <Icons.ArrowDown className="w-4 h-4 text-indigo-400 animate-bounce" />
                 </div>
              </div>

              {/* Separator */}
              <div className="w-px h-24 bg-slate-700" />

              {/* Add Widgets Section */}
              <div className="flex flex-col items-center">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Add Widget</span>
                <div className="flex gap-2 sm:gap-4 overflow-x-auto max-w-[50vw] pb-2 sm:pb-0">
                    {unaddedWidgets.length === 0 ? (
                        <div className="text-sm text-slate-500 italic px-4 py-2 flex items-center h-[74px]">All widgets added</div>
                    ) : (
                      unaddedWidgets.map(w => {
                          const Icon = w.icon;
                          return (
                            <button
                                key={w.type}
                                onClick={() => handleAddWidget(w.type)}
                                className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-slate-700/80 transition-colors min-w-[70px]"
                            >
                                <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-indigo-400">
                                    <Icon className="w-5 h-5" />
                                </div>
                                <span className="text-[10px] font-medium text-slate-300">{w.label}</span>
                            </button>
                          );
                      })
                    )}
                </div>
              </div>

              {/* Separator */}
              <div className="w-px h-24 bg-slate-700 mx-2" />

              {/* Data Settings Section */}
              <div className="flex flex-col items-center">
                 <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Data Source</span>
                 <button
                    onClick={usingFileSystem ? undefined : handleSelectFolder}
                    disabled={!isFSSupported}
                    className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-colors min-w-[100px] ${
                      !isFSSupported ? 'opacity-50 cursor-not-allowed grayscale' :
                      usingFileSystem 
                        ? 'bg-indigo-500/10 border border-indigo-500/30 cursor-default' 
                        : 'hover:bg-slate-700/80 cursor-pointer'
                    }`}
                    title={!isFSSupported ? "Not supported in this browser" : "Select Data Folder"}
                 >
                    <div className={`w-10 h-10 rounded-lg border flex items-center justify-center ${
                      usingFileSystem 
                        ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300' 
                        : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}>
                        {usingFileSystem ? <Icons.HardDrive className="w-5 h-5" /> : <Icons.Folder className="w-5 h-5" />}
                    </div>
                    <div className="flex flex-col items-center">
                      <span className={`text-[10px] font-medium ${usingFileSystem ? 'text-indigo-300' : 'text-slate-300'}`}>
                        {!isFSSupported ? 'Not Supported' : (usingFileSystem ? 'Local Folder' : 'Select Folder')}
                      </span>
                      {usingFileSystem && (
                        <span 
                          onClick={(e) => { e.stopPropagation(); handleSelectFolder(); }}
                          className="text-[9px] text-slate-500 underline hover:text-slate-300 cursor-pointer mt-0.5"
                        >
                          Change
                        </span>
                      )}
                    </div>
                 </button>
              </div>

          </div>
      </div>

      {/* Footer */}
      <footer className="w-full py-2 px-4 bg-[#0f172a] border-t border-slate-800 z-50 shrink-0">
        <div className="max-w-[1600px] mx-auto grid grid-cols-3 items-center">
          
          {/* Left: Branding */}
          <div className="text-xs text-slate-500 justify-self-start">
            Dashyboard v1.0 by <a href="https://github.com/Campi98" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300 transition-colors">Campos</a>
          </div>

          {/* Center: Data Source & Sync Status */}
          <div className="flex items-center justify-center gap-3 text-xs justify-self-center">
            {usingFileSystem ? (
               <span className="flex items-center gap-1.5 text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full whitespace-nowrap">
                 <Icons.HardDrive className="w-3 h-3" />
                 Local Data
               </span>
            ) : (
               <span className="flex items-center gap-1.5 text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full whitespace-nowrap">
                 <Icons.Cloud className="w-3 h-3" />
                 {/* Determine label based on fallback logic in API (could expose a getter, but simplified here) */}
                 Server / Browser Storage
               </span>
            )}

            {/* Sync Status Indicator */}
            {syncState === 'saving' && (
              <span className="flex items-center gap-1 text-slate-400">
                <Icons.Loader className="w-3 h-3" /> Saving...
              </span>
            )}
            {syncState === 'error' && (
              <span className="flex items-center gap-1 text-red-400 bg-red-500/10 px-2 py-0.5 rounded-full font-medium">
                ⚠ Unsaved Changes
              </span>
            )}

             {permissionNeeded && (
                <button onClick={handleRestorePermission} className="text-amber-500 hover:text-amber-400 font-medium animate-pulse whitespace-nowrap">
                  ⚠ Reconnect
                </button>
             )}
          </div>
          
          {/* Right: Customize Button */}
          <div className="justify-self-end">
            <button
              onClick={() => setIsEditMode(!isEditMode)}
              className={`
                flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-medium transition-all shadow-lg
                ${isEditMode 
                  ? 'bg-indigo-600 text-white shadow-indigo-500/25' 
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700'
                }
              `}
            >
              {isEditMode ? (
                <>
                  <Icons.Check className="w-3.5 h-3.5" /> Done
                </>
              ) : (
                <>
                  <Icons.Settings className="w-3.5 h-3.5" /> Customize Layout
                </>
              )}
            </button>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default App;
