export const MAX_REFLECTION_LENGTH = 2000
export const MAX_PROOF_MEDIA_BYTES = 15 * 1024 * 1024

export type MissionProof = {
  reflection?: string
  mediaId?: number
}

export function missionProofKey(missionId: string, venue: 'local' | 'partner') {
  return venue === 'partner' ? `${missionId}:partner` : missionId
}

export type RealWorldFeedback = {
  strength: string
  improvement: string
  phraseToTry: string
}

async function runMediaTransaction<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const database = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('lingohunt-mission-media', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('files', { autoIncrement: true })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('Could not open mission media storage'))
  })

  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction('files', mode)
      const request = action(transaction.objectStore('files'))
      transaction.oncomplete = () => resolve(request.result)
      transaction.onabort = transaction.onerror = () => reject(transaction.error)
    })
  } finally {
    database.close()
  }
}

export async function saveMissionMedia(file: File): Promise<number> {
  const key = await runMediaTransaction('readwrite', (store) => store.add(file))
  return Number(key)
}

export function getMissionMedia(mediaId: number): Promise<File | undefined> {
  return runMediaTransaction('readonly', (store) => store.get(mediaId))
}

export function deleteMissionMedia(mediaId: number): Promise<undefined> {
  return runMediaTransaction('readwrite', (store) => store.delete(mediaId))
}
