import { createSeedData } from '../data/seedData.js';
import { recomputeChildProgress } from '../engines/rewardEngine.js';

const DB_NAME = 'focusstep_offline_db';
const DB_VERSION = 1;
const STORE_NAME = 'app_state';
const STATE_KEY = 'root_state';
const LS_KEY = 'focusstep_state_v1';

function normalizeState(rawState) {
  if (!rawState || rawState.version !== 1 || !rawState.accounts) return null;
  const nextProgress = {};
  for (const [childId, prog] of Object.entries(rawState.progressByChild || {})) {
    const childSessions = (rawState.sessions || []).filter((s) => s.childId === childId);
    nextProgress[childId] = recomputeChildProgress(prog, childSessions);
  }
  const sharedSeedIds = new Set(['note-1', 'note-2', 'note-4']);
  const nextNotes = (rawState.notes || []).map((n) =>
    typeof n.sharedWithParent === 'boolean'
      ? n
      : { ...n, sharedWithParent: sharedSeedIds.has(n.id) }
  );
  return {
    ...rawState,
    progressByChild: nextProgress,
    notes: nextNotes,
  };
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function readFromIndexedDB() {
  try {
    const db = await openDatabase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STATE_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function writeToIndexedDB(state) {
  try {
    const db = await openDatabase();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(state, STATE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // LocalStorage fallback remains active
  }
}

function readFromLocalStorage() {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeToLocalStorage(state) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(LS_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}

/**
 * Local Offline Storage Adapter (IndexedDB + LocalStorage).
 * Matches the async contract required by a future Cloud Sync Storage Adapter.
 */
export const localOfflineStorageAdapter = {
  providerName: 'local-offline',

  loadSync() {
    const lsState = normalizeState(readFromLocalStorage());
    if (lsState) return lsState;
    const seeded = createSeedData();
    writeToLocalStorage(seeded);
    return seeded;
  },

  async hydrate() {
    const idbState = normalizeState(await readFromIndexedDB());
    if (idbState) {
      writeToLocalStorage(idbState);
      return idbState;
    }
    const current = this.loadSync();
    await writeToIndexedDB(current);
    return current;
  },

  async save(state) {
    writeToLocalStorage(state);
    await writeToIndexedDB(state);
  },

  async reset() {
    const seeded = createSeedData();
    await this.save(seeded);
    return seeded;
  },
};

export const storageService = {
  activeAdapter: localOfflineStorageAdapter,

  setAdapter(customCloudAdapter) {
    if (customCloudAdapter) {
      this.activeAdapter = customCloudAdapter;
    }
  },

  loadInitialSync() {
    return this.activeAdapter.loadSync();
  },

  hydrateFromIndexedDB() {
    return this.activeAdapter.hydrate();
  },

  saveState(state) {
    return this.activeAdapter.save(state);
  },

  resetToDemoData() {
    return this.activeAdapter.reset();
  },
};
