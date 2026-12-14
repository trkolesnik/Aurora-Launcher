import type { LauncherState } from './types';
import { mergePersistedState } from './launcherLogic';

const STORAGE_KEY = 'aurora_tv_launcher_state_v1';
const DB_NAME = 'aurora_tv_wallpapers_db';
const STORE_NAME = 'wallpapers';
const CUSTOM_WP_KEY = 'custom_wallpaper_data_url';

export function loadLauncherState(): LauncherState {
  if (typeof window === 'undefined') {
    return mergePersistedState(null);
  }
  try {
    return mergePersistedState(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return mergePersistedState(null);
  }
}

export function saveLauncherState(state: LauncherState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearLauncherStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

function openWallpaperDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveCustomWallpaperImage(dataUrl: string): Promise<void> {
  try {
    const db = await openWallpaperDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(dataUrl, CUSTOM_WP_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback to localStorage if IndexedDB fails
    try {
      window.localStorage.setItem(CUSTOM_WP_KEY, dataUrl);
    } catch {
      // Ignore
    }
  }
}

export async function loadCustomWallpaperImage(): Promise<string | null> {
  try {
    const db = await openWallpaperDb();
    return await new Promise<string | null>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(CUSTOM_WP_KEY);
      req.onsuccess = () => resolve((req.result as string | undefined) ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    try {
      return window.localStorage.getItem(CUSTOM_WP_KEY);
    } catch {
      return null;
    }
  }
}

export async function deleteCustomWallpaperImage(): Promise<void> {
  try {
    const db = await openWallpaperDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(CUSTOM_WP_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore
  }
  try {
    window.localStorage.removeItem(CUSTOM_WP_KEY);
  } catch {
    // Ignore
  }
}
