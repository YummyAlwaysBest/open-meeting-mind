const DB_NAME = 'OpenMeetingMind'
const STORE_NAME = 'recordings'
const DB_VERSION = 1

export interface RecordingData {
  id: string
  chunks: Blob[]
  startTime: number
  lastUpdate: number
  duration: number
}

class RecordingDB {
  private db: IDBDatabase | null = null

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        this.db = request.result
        resolve()
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' })
        }
      }
    })
  }

  async saveChunk(id: string, chunk: Blob): Promise<void> {
    if (!this.db) await this.init()

    const tx = this.db!.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)

    const existing = await new Promise<RecordingData | undefined>((resolve) => {
      const request = store.get(id)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => resolve(undefined)
    })

    const data: RecordingData = existing || {
      id,
      chunks: [],
      startTime: Date.now(),
      lastUpdate: Date.now(),
      duration: 0,
    }

    data.chunks.push(chunk)
    data.lastUpdate = Date.now()
    data.duration = data.lastUpdate - data.startTime

    await new Promise<void>((resolve, reject) => {
      const request = store.put(data)
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async getRecording(id: string): Promise<RecordingData | undefined> {
    if (!this.db) await this.init()

    const tx = this.db!.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)

    return new Promise((resolve, reject) => {
      const request = store.get(id)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async deleteRecording(id: string): Promise<void> {
    if (!this.db) await this.init()

    const tx = this.db!.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)

    return new Promise((resolve, reject) => {
      const request = store.delete(id)
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async getAllRecordings(): Promise<RecordingData[]> {
    if (!this.db) await this.init()

    const tx = this.db!.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)

    return new Promise((resolve, reject) => {
      const request = store.getAll()
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }
}

export const recordingDB = new RecordingDB()
