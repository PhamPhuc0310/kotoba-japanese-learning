import { migrateEnvelope, storageEnvelope } from './backup'
import { createStudyData, SCHEMA_VERSION } from './state'
import type { StorageEnvelope, StudyData } from './state'

const DATABASE = 'kotoba-learning'
const STORE = 'workspace'
const STATE_KEY = 'study-state'
const DATABASE_VERSION = 1

interface Snapshot {
  revision: number
  data: StudyData
}

interface StoredSnapshot extends StorageEnvelope {
  revision?: number
}

let database: Promise<IDBDatabase> | undefined

function openDatabase(): Promise<IDBDatabase> {
  if (!database) {
    database = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(DATABASE, DATABASE_VERSION)
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE)
      }
      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        const connection = request.result
        connection.onversionchange = () => {
          connection.close()
          database = undefined
        }
        resolve(connection)
      }
    }).catch(error => {
      database = undefined
      throw error
    })
  }
  return database
}

export async function transaction<T>(
  change: ((data: StudyData) => { data: StudyData; value: T }) | undefined,
): Promise<Snapshot & { value: T | undefined }> {
  const connection = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = connection.transaction(STORE, change ? 'readwrite' : 'readonly')
    const store = tx.objectStore(STORE)
    const get = store.get(STATE_KEY)
    let output: (Snapshot & { value: T | undefined }) | undefined
    let failure: unknown
    get.onsuccess = () => {
      try {
        const stored = get.result as StoredSnapshot | undefined
        const revision = stored?.revision ?? 0
        const data = stored ? (stored.schemaVersion === SCHEMA_VERSION ? stored.data : migrateEnvelope(stored)) : createStudyData()
        const next = change?.(data)
        if (next && next.data !== data) {
          store.put({ ...storageEnvelope(next.data), revision: revision + 1 }, STATE_KEY)
          output = { data: next.data, revision: revision + 1, value: next.value }
        } else {
          output = { data: change || !stored ? data : migrateEnvelope(stored), revision, value: next?.value }
        }
      } catch (error) {
        failure = error
        tx.abort()
      }
    }
    tx.onabort = () => reject(failure ?? tx.error ?? new Error('Không thể lưu dữ liệu KOTOBA.'))
    tx.oncomplete = () => {
      if (output) resolve(output)
      else reject(new Error('Không thể đọc dữ liệu KOTOBA.'))
    }
  })
}
