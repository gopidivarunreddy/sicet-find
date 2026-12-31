import { OutboxAction } from '../types';

const IDB_NAME = 'sicet-find-offline-db';
const IDB_VERSION = 1;
const STORE_KV = 'kv_store';

const MODE_SUFFIX =
  typeof import.meta !== 'undefined' &&
  import.meta.env?.VITE_FIREBASE_API_KEY &&
  String(import.meta.env.VITE_FIREBASE_API_KEY).trim().length > 5
    ? 'live_v1'
    : 'v1';

export const STORAGE_KEYS = {
  THEME: 'sicet_find_theme_v1',
  ITEMS: `sicet_find_items_${MODE_SUFFIX}`,
  CLAIMS: `sicet_find_claims_${MODE_SUFFIX}`,
  USERS: `sicet_find_users_${MODE_SUFFIX}`,
  CURRENT_USER: `sicet_find_current_user_${MODE_SUFFIX}`,
  NOTIFICATIONS: `sicet_find_notifications_${MODE_SUFFIX}`,
  ADMIN_LOGS: `sicet_find_admin_logs_${MODE_SUFFIX}`,
  OUTBOX: `sicet_find_outbox_${MODE_SUFFIX}`,
  JAMMER_SIM: `sicet_find_jammer_sim_${MODE_SUFFIX}`,
  LAST_SYNCED: `sicet_find_last_synced_${MODE_SUFFIX}`
};

function openOfflineDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(IDB_NAME, IDB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_KV)) {
        db.createObjectStore(STORE_KV);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function writeOfflineMirror<T>(key: string, value: T): Promise<void> {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('localStorage write warning:', err);
  }

  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readwrite');
      tx.objectStore(STORE_KV).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // localStorage already succeeded
  }
}

export function readLocalSync<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function readIndexedDbFallback<T>(key: string, fallback: T): Promise<T> {
  try {
    const db = await openOfflineDb();
    return await new Promise<T>((resolve) => {
      const tx = db.transaction(STORE_KV, 'readonly');
      const req = tx.objectStore(STORE_KV).get(key);
      req.onsuccess = () => resolve(req.result !== undefined ? (req.result as T) : fallback);
      req.onerror = () => resolve(fallback);
    });
  } catch {
    return fallback;
  }
}

export function loadOutbox(): OutboxAction[] {
  return readLocalSync<OutboxAction[]>(STORAGE_KEYS.OUTBOX, []);
}

export async function saveOutbox(actions: OutboxAction[]): Promise<void> {
  await writeOfflineMirror(STORAGE_KEYS.OUTBOX, actions);
}

export async function estimateOfflineFootprint(): Promise<{
  itemCount: number;
  outboxCount: number;
  approxKB: number;
}> {
  let totalBytes = 0;
  Object.values(STORAGE_KEYS).forEach((k) => {
    const v = localStorage.getItem(k);
    if (v) totalBytes += v.length * 2;
  });
  const items = readLocalSync<unknown[]>(STORAGE_KEYS.ITEMS, []);
  const outbox = loadOutbox();
  return {
    itemCount: items.length,
    outboxCount: outbox.length,
    approxKB: Math.round((totalBytes / 1024) * 10) / 10
  };
}
