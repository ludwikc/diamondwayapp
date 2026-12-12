// Nagrania leżą wyłącznie na urządzeniu (IndexedDB). Nic nie trafia na serwer ani do repo.

export type Part = 'a' | 'b' | 'loop' // loop = mantry odtwarzane w pętli zamiast ciszy
export type Files = { a?: File; b?: File; loop?: File }

const DB = 'dw-audio'
const STORE = 'files'

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open()
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode)
    const req = run(t.objectStore(STORE))
    t.oncomplete = () => (db.close(), resolve(req.result))
    t.onerror = t.onabort = () => (db.close(), reject(t.error))
  })
}

const key = (id: string, part: Part) => `${id}:${part}`

export async function saveFile(id: string, part: Part, file: File) {
  await tx('readwrite', (s) => s.put(file, key(id, part)))
  // prosimy przeglądarkę, żeby nie czyściła nagrań przy braku miejsca
  navigator.storage?.persist?.().catch(() => {})
}

export const removeFile = (id: string, part: Part) => tx('readwrite', (s) => s.delete(key(id, part)))

export async function loadFiles(id: string): Promise<Files> {
  const get = (part: Part) => tx<File | undefined>('readonly', (s) => s.get(key(id, part)))
  const [a, b, loop] = await Promise.all([get('a'), get('b'), get('loop')])
  return { a, b, loop }
}

/** Zbiór kluczy 'id:a' / 'id:b' / 'id:loop' – do pokazania, które medytacje mają nagrania. */
export async function fileKeys(): Promise<Set<string>> {
  const keys = await tx('readonly', (s) => s.getAllKeys())
  return new Set(keys.map(String))
}

/** 10 s ciszy jako WAV. Zapętlona trzyma odtwarzanie przy życiu po zablokowaniu ekranu. */
export function silentWav(seconds = 10, rate = 8000): Blob {
  const n = seconds * rate
  const buf = new ArrayBuffer(44 + n)
  const v = new DataView(buf)
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  str(0, 'RIFF')
  v.setUint32(4, 36 + n, true)
  str(8, 'WAVE')
  str(12, 'fmt ')
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true) // PCM
  v.setUint16(22, 1, true) // mono
  v.setUint32(24, rate, true)
  v.setUint32(28, rate, true)
  v.setUint16(32, 1, true)
  v.setUint16(34, 8, true)
  str(36, 'data')
  v.setUint32(40, n, true)
  new Uint8Array(buf, 44).fill(128) // 128 = cisza w 8-bit PCM
  return new Blob([buf], { type: 'audio/wav' })
}
