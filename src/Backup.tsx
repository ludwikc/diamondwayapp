import { useState } from 'react'
import { dayKey, getState, isState, replaceState } from './store'

/** Kopia liczników i ustawień w jednym pliku JSON. Nagrań nie obejmuje. */
export function Backup() {
  const [msg, setMsg] = useState('')

  async function exportFile() {
    const file = new File([JSON.stringify(getState(), null, 2)], `praktyka-${dayKey()}.json`, { type: 'application/json' })
    try {
      // na telefonie: arkusz udostępniania (Pliki, iCloud, mail)
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] })
        return
      }
    } catch (e: any) {
      if (e?.name === 'AbortError') return
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(file)
    a.download = file.name
    a.click()
    URL.revokeObjectURL(a.href)
  }

  async function importFile(file?: File) {
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (!isState(data)) throw new Error()
      if (!window.confirm('Zastąpić obecne liczniki danymi z pliku?')) return
      replaceState(data)
      setMsg('Wczytano kopię.')
    } catch {
      setMsg('To nie jest plik kopii tej aplikacji.')
    }
  }

  return (
    <section className="mt-auto pb-2 text-center text-sm text-dim">
      <button className="px-3 py-2" onClick={exportFile}>
        Zapisz kopię
      </button>
      <span>·</span>
      <label className="px-3 py-2">
        Wczytaj kopię
        <input type="file" accept="application/json,.json" className="hidden" onChange={(e) => (importFile(e.target.files?.[0]), (e.target.value = ''))} />
      </label>
      {msg && <p className="mt-1">{msg}</p>}
    </section>
  )
}
