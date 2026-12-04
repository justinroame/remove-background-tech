"use client";

export type EditorImage = { preview: string; ticket?: string };
let current: EditorImage | undefined;

function imageStore(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest) {
  return new Promise<unknown>((resolve, reject) => {
    const open = indexedDB.open("background-remover-editor", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("images");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("images", mode);
      const request = action(tx.objectStore("images"));
      tx.oncomplete = () => { db.close(); resolve(request.result); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}

function imageKey() {
  const key = sessionStorage.getItem("editor-image-key") || crypto.randomUUID();
  sessionStorage.setItem("editor-image-key", key);
  return key;
}

export async function setEditorTransfer(image: EditorImage) {
  current = image;
  try {
    const key = imageKey();
    await imageStore("readwrite", store => store.put(image, key));
  } catch {
    // The editor can still use the in-memory result when browser storage is unavailable.
  }
}

export async function getEditorImage(): Promise<EditorImage | undefined> {
  if (current) return current;
  try {
    const key = sessionStorage.getItem("editor-image-key");
    if (key) return await imageStore("readonly", store => store.get(key)) as EditorImage | undefined;
  } catch {
    return undefined;
  }
}
