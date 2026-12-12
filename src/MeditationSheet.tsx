import { useEffect, useState } from 'react'
import { loadFiles, removeFile, saveFile, type Files, type Part } from './audio'
import { update, useStore } from './store'

export function MeditationSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const s = useStore()
  const m = s.meditations.find((m) => m.id === id)
  const [files, setFiles] = useState<Files>({})
  const [error, setError] = useState('')

  const refresh = () => loadFiles(id).then(setFiles).catch(() => setError('Nie mogę odczytać nagrań z pamięci urządzenia.'))
  useEffect(() => void refresh(), [id])

  if (!m) return null

  async function pick(part: Part, file: File | undefined) {
    if (!file) return
    try {
      await saveFile(id, part, file)
      if (part === 'loop') update((d) => void (d.meditations.find((x) => x.id === id)!.mantras = true))
      setError('')
    } catch {
      setError('Nie udało się zapisać pliku (brak miejsca?).')
    }
    refresh()
  }

  function rename() {
    const name = window.prompt('Nazwa', m!.name)?.trim()
    if (name) update((d) => void (d.meditations.find((x) => x.id === id)!.name = name))
  }

  async function remove() {
    if (!window.confirm(`Usunąć „${m!.name}" razem z nagraniami?`)) return
    await Promise.all([removeFile(id, 'a'), removeFile(id, 'b'), removeFile(id, 'loop')]).catch(() => {})
    update((d) => {
      d.meditations = d.meditations.filter((x) => x.id !== id)
      if (d.last.meditationId === id) d.last.meditationId = d.meditations[0]?.id ?? ''
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-10 flex items-end bg-black/70" onClick={onClose}>
      <div className="safe w-full rounded-t-3xl bg-panel" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto max-w-md">
          <div className="flex items-baseline justify-between">
            <button className="text-xl font-semibold" onClick={rename}>
              {m.name}
            </button>
            <button className="px-2 py-1 text-gold" onClick={onClose}>
              Gotowe
            </button>
          </div>
          <p className="mt-1 text-sm text-dim">Nagrania zostają tylko na tym urządzeniu. Każde jest opcjonalne.</p>

          <Slot label="A — przed ciszą" file={files.a} onPick={(f) => pick('a', f)} onClear={() => removeFile(id, 'a').then(refresh)} />
          <Slot label="B — po ciszy" file={files.b} onPick={(f) => pick('b', f)} onClear={() => removeFile(id, 'b').then(refresh)} />
          <Slot label="Mantry — w pętli zamiast ciszy" file={files.loop} onPick={(f) => pick('loop', f)} onClear={() => removeFile(id, 'loop').then(refresh)} />

          {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
          <button className="mt-6 py-2 text-sm text-dim" onClick={remove}>
            Usuń medytację
          </button>
        </div>
      </div>
    </div>
  )
}

function Slot(p: { label: string; file?: File; onPick: (f?: File) => void; onClear: () => void }) {
  return (
    <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-line px-4 py-3">
      <label className="min-w-0 flex-1">
        <div className="text-xs text-dim">{p.label}</div>
        <div className={`truncate ${p.file ? '' : 'text-gold'}`}>{p.file ? p.file.name || 'nagranie' : 'Wybierz plik'}</div>
        <input type="file" accept="audio/*,.m4a,.mp3" className="hidden" onChange={(e) => p.onPick(e.target.files?.[0])} />
      </label>
      {p.file && (
        <button className="px-2 py-1 text-sm text-dim" onClick={p.onClear}>
          Usuń
        </button>
      )}
    </div>
  )
}
