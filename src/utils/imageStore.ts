const DB_NAME = 'hcw_images_v2';
const STORE_NAME = 'entries';

type StoredEntry = { kind: 'blob'; blob: Blob } | { kind: 'url'; url: string };

const openDb = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE_NAME)) {
          req.result.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (e) {
      reject(e);
    }
  });

export interface CustomImageRecord {
  url: string;
  source: 'blob' | 'url';
}

export async function loadAllCustomImages(): Promise<Record<string, CustomImageRecord>> {
  const out: Record<string, CustomImageRecord> = {};
  try {
    const db = await openDb();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const keys = await new Promise<IDBValidKey[]>((resolve) => {
      const r = store.getAllKeys();
      r.onsuccess = () => resolve(r.result || []);
      r.onerror = () => resolve([]);
    });
    const vals = await new Promise<StoredEntry[]>((resolve) => {
      const r = store.getAll();
      r.onsuccess = () => resolve((r.result as StoredEntry[]) || []);
      r.onerror = () => resolve([]);
    });
    keys.forEach((k, i) => {
      const entry = vals[i];
      if (!entry) return;
      if (entry.kind === 'blob' && entry.blob instanceof Blob) {
        out[String(k)] = { url: URL.createObjectURL(entry.blob), source: 'blob' };
      } else if (entry.kind === 'url' && typeof entry.url === 'string') {
        out[String(k)] = { url: entry.url, source: 'url' };
      }
    });
    db.close();
  } catch {
    // IndexedDB unavailable in private/sandboxed mode
  }
  return out;
}

export async function saveCustomImageBlob(slug: string, blob: Blob): Promise<string> {
  const objUrl = URL.createObjectURL(blob);
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put({ kind: 'blob', blob } satisfies StoredEntry, slug);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Keep session object URL even if IDB write fails
  }
  return objUrl;
}

export async function saveCustomImageUrl(slug: string, url: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put({ kind: 'url', url } satisfies StoredEntry, slug);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}

export async function deleteCustomImage(slug: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(slug);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    db.close();
  } catch {
    // ignore
  }
}

export async function clearAllCustomImages(): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    db.close();
  } catch {
    // ignore
  }
}
