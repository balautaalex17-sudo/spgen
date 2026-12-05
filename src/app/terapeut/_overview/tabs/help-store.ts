// Videos the patient "sends" from the Help tab. The demo has no backend: each one is kept in this
// browser's IndexedDB (database `lobby-help`) and never leaves the device.

export type SavedVideo = {
  id: string;
  blob: Blob;
  /** The message written next to the video (may be empty). */
  message: string;
  /** When it was saved, ms since epoch. */
  at: number;
  /** Length measured while recording (MediaRecorder WebM files report no duration), or read from a picked file. */
  durationMs: number;
  source: "camera" | "file";
  /** File name, for a picked file. */
  name?: string;
};

const DB = "lobby-help";
const STORE = "videos";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("IndexedDB lipsește"));
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: "id" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/** Every saved video, newest first. */
export async function listVideos(): Promise<SavedVideo[]> {
  const db = await openDb();
  try {
    const all = await new Promise<SavedVideo[]>((resolve, reject) => {
      const req = db.transaction(STORE, "readonly").objectStore(STORE).getAll();
      req.onsuccess = () => resolve(req.result as SavedVideo[]);
      req.onerror = () => reject(req.error);
    });
    return all.sort((a, b) => b.at - a.at);
  } finally {
    db.close();
  }
}

/** Store one video; resolves once the write is committed. */
export async function saveVideo(v: SavedVideo): Promise<void> {
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(v);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error ?? new Error("Scrierea a fost oprită"));
    });
  } finally {
    db.close();
  }
}
