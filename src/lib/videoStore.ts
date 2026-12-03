/** Rendered campaign videos kept in this browser (IndexedDB), so they survive a refresh. Nothing is uploaded. */
const DB = 'ai-sea-moon';
const STORE = 'videos';

function open(): Promise<IDBDatabase> {
  return new Promise((ok, fail) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });
}

async function run<T>(mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((ok, fail) => {
    const req = work(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => {
      ok(req.result);
      db.close();
    };
    req.onerror = () => {
      fail(req.error);
      db.close();
    };
  });
}

export const videoKey = (campaignId: string, version: number) => `${campaignId}:v${version}`;
export const putVideo = (key: string, blob: Blob) => run('readwrite', (s) => s.put(blob, key));
export const getVideo = (key: string) => run<Blob | undefined>('readonly', (s) => s.get(key) as IDBRequest<Blob | undefined>);
export const deleteVideo = (key: string) => run('readwrite', (s) => s.delete(key));
