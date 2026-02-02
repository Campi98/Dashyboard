import { Task, Note, Bookmark, LayoutItem, WeatherLocation } from '../types';
import { Medication } from '../components/widgets/MedsWidget';
import { initialData } from '../data/initial';
import { fsService } from './fileSystem';

const API_BASE = '/api';
const DIRTY_KEY = 'dashy_unsaved_changes';

interface DashboardData {
  dashy_bookmarks: Bookmark[];
  dashy_tasks: Task[];
  dashy_notes: Note[];
  dashy_layout: LayoutItem[];
  dashy_weather: WeatherLocation[];
  dashy_meds: Medication[];
}

let activeFileSystemHandle: FileSystemDirectoryHandle | null = null;

export const setFileSystemHandle = (handle: FileSystemDirectoryHandle | null) => {
  activeFileSystemHandle = handle;
};

export const getFileSystemHandle = () => activeFileSystemHandle;

// Helper to read all data from LocalStorage
const readFromLocalStorage = (): DashboardData | null => {
  try {
    if (typeof window !== 'undefined') {
      const localTasks = localStorage.getItem('dashy_backup_tasks');
      const localNotes = localStorage.getItem('dashy_backup_notes');
      const localBookmarks = localStorage.getItem('dashy_backup_bookmarks');
      const localLayout = localStorage.getItem('dashy_backup_layout');
      const localWeather = localStorage.getItem('dashy_backup_weather');
      const localMeds = localStorage.getItem('dashy_backup_meds');

      if (localTasks || localNotes || localLayout) {
        return {
          dashy_tasks: localTasks ? JSON.parse(localTasks) : initialData.dashy_tasks,
          dashy_notes: localNotes ? JSON.parse(localNotes) : initialData.dashy_notes,
          dashy_bookmarks: localBookmarks ? JSON.parse(localBookmarks) : initialData.dashy_bookmarks,
          dashy_layout: localLayout ? JSON.parse(localLayout) : initialData.dashy_layout,
          dashy_weather: localWeather ? JSON.parse(localWeather) : initialData.dashy_weather,
          dashy_meds: localMeds ? JSON.parse(localMeds) : initialData.dashy_meds,
        };
      }
    }
  } catch (e) {
    console.warn("Error reading from LocalStorage", e);
  }
  return null;
};

// Helper to push all data to server
const syncAllToServer = async (data: DashboardData): Promise<boolean> => {
  try {
    const results = await Promise.all([
      fetch(`${API_BASE}/sync/dashy_tasks`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data.dashy_tasks) }),
      fetch(`${API_BASE}/sync/dashy_notes`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data.dashy_notes) }),
      fetch(`${API_BASE}/sync/dashy_bookmarks`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data.dashy_bookmarks) }),
      fetch(`${API_BASE}/sync/dashy_layout`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data.dashy_layout) }),
      fetch(`${API_BASE}/sync/dashy_weather`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data.dashy_weather) }),
      fetch(`${API_BASE}/sync/dashy_meds`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data.dashy_meds) }),
    ]);
    return results.every(r => r.ok);
  } catch (e) {
    console.error("Auto-sync failed", e);
    return false;
  }
};

export const getDashboardData = async (): Promise<DashboardData> => {
  // Priority 1: File System Access
  if (activeFileSystemHandle) {
    try {
      return await fsService.readAllData(activeFileSystemHandle);
    } catch (e) {
      console.error("FS Read Error", e);
      throw e;
    }
  }

  // Priority 2: Server API (with Dirty Flag check)
  
  // Check if we have unsaved local changes
  const isDirty = typeof window !== 'undefined' && localStorage.getItem(DIRTY_KEY) === 'true';

  if (isDirty) {
    console.log("Unsaved changes detected. Prioritizing local data over server data.");
    const localData = readFromLocalStorage();
    if (localData) {
      // Attempt to push these changes to the server now that we might be online
      syncAllToServer(localData).then(success => {
        if (success) {
          console.log("Background sync successful. Changes saved to server.");
          localStorage.removeItem(DIRTY_KEY);
        }
      });
      return localData;
    }
  }

  // Normal flow: Try server first
  try {
    const res = await fetch(`${API_BASE}/dashboard`);
    if (!res.ok) throw new Error(`Failed to fetch data: ${res.statusText}`);
    return await res.json();
  } catch (e) {
    console.warn("API Connection Error. Falling back to local data.", e);
    const localData = readFromLocalStorage();
    if (localData) return localData;

    return initialData as unknown as DashboardData;
  }
};

export const syncData = async (key: string, value: any): Promise<boolean> => {
  // Always save to LocalStorage as a redundancy/cache
  try {
    const backupKey = key.replace('dashy_', 'dashy_backup_');
    localStorage.setItem(backupKey, JSON.stringify(value));
  } catch (e) {
    console.warn("Failed to write to localStorage backup", e);
  }

  // Priority 1: File System Access
  if (activeFileSystemHandle) {
    try {
      await fsService.saveFile(activeFileSystemHandle, key, value);
      return true;
    } catch (e) {
      console.error("FS Write Error", e);
      return false;
    }
  }

  // Priority 2: Server API
  try {
    const res = await fetch(`${API_BASE}/sync/${key}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(value)
    });
    
    if (res.ok) {
      // If sync succeeded, we are clean
      localStorage.removeItem(DIRTY_KEY);
      return true;
    } else {
      throw new Error("Server responded with error");
    }
  } catch (e) {
    // If sync failed, mark as dirty so we don't overwrite local work with old server data next reload
    console.error("Sync Error (Data not saved to server). Marking as dirty.", e);
    localStorage.setItem(DIRTY_KEY, 'true');
    return false;
  }
};
