import { initialData } from '../data/initial';

const DB_NAME = 'DashyDB';
const STORE_NAME = 'handles';
const HANDLE_KEY = 'data_dir_handle';

// --- IndexedDB Helpers ---

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const getStoredHandle = async (): Promise<FileSystemDirectoryHandle | null> => {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(HANDLE_KEY);
      request.onsuccess = () => resolve(request.result as FileSystemDirectoryHandle || null);
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.warn("IndexedDB Error:", e);
    return null;
  }
};

const storeHandle = async (handle: FileSystemDirectoryHandle) => {
  const db = await openDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const request = store.put(handle, HANDLE_KEY);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

// --- File System Logic ---

export const isFileSystemSupported = (): boolean => {
  if (typeof window === 'undefined') return false;
  // @ts-ignore
  return typeof window.showDirectoryPicker === 'function';
};

export const verifyPermission = async (handle: FileSystemDirectoryHandle, readWrite: boolean): Promise<boolean> => {
  const options = { mode: readWrite ? 'readwrite' : 'read' };
  // Cast handle to any because queryPermission/requestPermission might not be in the TS definition depending on environment
  try {
    if ((await (handle as any).queryPermission(options)) === 'granted') return true;
    if ((await (handle as any).requestPermission(options)) === 'granted') return true;
  } catch (e) {
    console.error("Permission verification failed", e);
  }
  return false;
};

export const pickDirectory = async (): Promise<FileSystemDirectoryHandle | null> => {
  if (!isFileSystemSupported()) {
    alert("Your browser does not support the File System Access API. Please use a Chromium-based browser (Chrome, Edge, Opera) on Desktop.");
    return null;
  }

  try {
    // @ts-ignore - showDirectoryPicker is not in all TS definitions yet
    const handle = await window.showDirectoryPicker();
    await storeHandle(handle);
    return handle;
  } catch (e) {
    if ((e as Error).name === 'AbortError') return null;
    console.error("File selection failed", e);
    return null;
  }
};

const writeJson = async (dirHandle: FileSystemDirectoryHandle, filename: string, data: any) => {
  const fileHandle = await dirHandle.getFileHandle(filename, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(JSON.stringify(data, null, 2));
  await writable.close();
};

const readJson = async (dirHandle: FileSystemDirectoryHandle, filename: string) => {
  try {
    const fileHandle = await dirHandle.getFileHandle(filename);
    const file = await fileHandle.getFile();
    const text = await file.text();
    return JSON.parse(text);
  } catch (e) {
    console.warn(`Error reading ${filename}`, e);
    return null;
  }
};

export const initializeDirectory = async (handle: FileSystemDirectoryHandle, currentData?: any) => {
  // Check if we have data; if not, populate with currentData (migration) or initialData (defaults)
  let isEmpty = false;
  try {
    await handle.getFileHandle('tasks.json');
  } catch (e) {
    isEmpty = true;
  }

  if (isEmpty) {
    console.log("Empty directory detected. Migrating data...");
    
    // Use currentData if provided, otherwise fallback to initialData
    const source = currentData || initialData;

    await writeJson(handle, 'tasks.json', source.dashy_tasks ?? initialData.dashy_tasks);
    await writeJson(handle, 'notes.json', source.dashy_notes ?? initialData.dashy_notes);
    await writeJson(handle, 'bookmarks.json', source.dashy_bookmarks ?? initialData.dashy_bookmarks);
    await writeJson(handle, 'layout.json', source.dashy_layout ?? initialData.dashy_layout);
    await writeJson(handle, 'weather.json', source.dashy_weather ?? initialData.dashy_weather);
    await writeJson(handle, 'meds.json', source.dashy_meds ?? initialData.dashy_meds);
  }
};

export const readAllData = async (handle: FileSystemDirectoryHandle) => {
  const [tasks, notes, bookmarks, layout, weather, meds] = await Promise.all([
    readJson(handle, 'tasks.json'),
    readJson(handle, 'notes.json'),
    readJson(handle, 'bookmarks.json'),
    readJson(handle, 'layout.json'),
    readJson(handle, 'weather.json'),
    readJson(handle, 'meds.json'),
  ]);

  return {
    dashy_tasks: tasks || initialData.dashy_tasks,
    dashy_notes: notes || initialData.dashy_notes,
    dashy_bookmarks: bookmarks || initialData.dashy_bookmarks,
    dashy_layout: layout || initialData.dashy_layout,
    dashy_weather: weather || initialData.dashy_weather,
    dashy_meds: meds || initialData.dashy_meds,
  };
};

export const saveFile = async (handle: FileSystemDirectoryHandle, key: string, data: any) => {
  let filename = '';
  switch (key) {
    case 'dashy_bookmarks': filename = 'bookmarks.json'; break;
    case 'dashy_tasks': filename = 'tasks.json'; break;
    case 'dashy_notes': filename = 'notes.json'; break;
    case 'dashy_layout': filename = 'layout.json'; break;
    case 'dashy_weather': filename = 'weather.json'; break;
    case 'dashy_meds': filename = 'meds.json'; break;
    default: return;
  }
  await writeJson(handle, filename, data);
};

export const fsService = {
  getStoredHandle,
  pickDirectory,
  verifyPermission,
  initializeDirectory,
  readAllData,
  saveFile,
  isFileSystemSupported
};
