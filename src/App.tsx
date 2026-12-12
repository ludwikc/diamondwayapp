import { useEffect, useState } from 'react'
import { fileKeys, loadFiles, type Files } from './audio'
import { createPlayer, type Player } from './player'
import { GOAL, dayKey, fmt, total, update, useStore } from './store'
import { PlayerView } from './PlayerView'
import { CounterView } from './CounterView'
import { MeditationSheet } from './MeditationSheet'
import { Backup } from './Backup'
import { ConfirmModal } from './ConfirmModal'

type View =
  | { t: 'home' }
  | { t: 'player'; player: Player; title: string }
  | { t: 'counter'; id: string }
  | { t: 'edit'; id: string }

export default function App() {
  const s = useStore()
  const [view, setView] = useState<View>({ t: 'home' })
  const [filesVersion, setFilesVersion] = useState(0)
  const [keys, setKeys] = useState<Set<string>>(new Set())
  const [confirming, setConfirming] = useState<string | null>(null) // id medytacji czekającej na potwierdzenie
  const [loaded, setLoaded] = useState<{ id: string; files: Files }>({ id: '', files: {} })

  const selected = s.meditations.find((m) => m.id === s.last.meditationId) ?? s.meditations[0]
  const minutes = s.last.minutes

  // Nagrania wybranej medytacji trzymamy w pamięci, żeby „Zacznij" mogło ruszyć dźwięk
  // od razu w obsłudze tapnięcia (wymóg iOS).
  useEffect(() => {
    let live = true
    fileKeys().then((k) => live && setKeys(k)).catch(() => {})
    if (selected) {
      const id = selected.id
      loadFiles(id).then((files) => live && setLoaded({ id, files })).catch(() => {})
    }
    return () => {
      live = false
    }
  }, [selected?.id, filesVersion])

  const hasAudio = (id: string) => keys.has(`${id}:a`) || keys.has(`${id}:b`) || keys.has(`${id}:loop`)
  // nagrania muszą należeć do aktualnie wybranej medytacji, nie do poprzedniej
  const files = selected && loaded.id === selected.id ? loaded.files : {}
  const ready = !!selected && !!(files.a || files.b || files.loop)
  const mantras = !!files.loop && !!selected?.mantras

  /** Bramka prawna: bez potwierdzenia posiadania książeczki nie otwieramy medytacji. */
  function guarded(id: string, then: () => void) {
    if (s.meditations.find((m) => m.id === id)?.confirmed) then()
    else setConfirming(id)
  }
  const openEdit = (id: string) => guarded(id, () => setView({ t: 'edit', id }))

  function start() {
    if (!selected || !ready) return
    if (!selected.confirmed) return setConfirming(selected.id)
    const player = createPlayer({
      a: files.a,
      b: files.b,
      loop: mantras ? files.loop : undefined,
      minutes,
      title: selected.name,
      onDone: () =>
        update((d) => {
          const k = dayKey()
          d.sits[k] = (d.sits[k] ?? 0) + minutes
        }),
    })
    player.start()
    setView({ t: 'player', player, title: selected.name })
  }

  const setMinutes = (m: number) => update((d) => void (d.last.minutes = Math.min(180, Math.max(0, m))))

  function addMeditation() {
    const name = window.prompt('Nazwa medytacji')?.trim()
    if (!name) return
    const id = `m-${Date.now()}`
    update((d) => {
      d.meditations.push({ id, name })
      d.last.meditationId = id
    })
    setConfirming(id)
  }

  if (view.t === 'player') {
    return (
      <PlayerView
        player={view.player}
        title={view.title}
        onClose={() => {
          view.player.destroy()
          setView({ t: 'home' })
        }}
      />
    )
  }
  if (view.t === 'counter') return <CounterView id={view.id} onBack={() => setView({ t: 'home' })} />

  const sitToday = s.sits[dayKey()]

  return (
    <div className="safe mx-auto flex min-h-full max-w-md flex-col gap-8">
      <section className="pt-4">
        <div className="flex items-baseline justify-between">
          <h1 className="text-2xl font-semibold">{selected?.name ?? 'Medytacja'}</h1>
          {selected && (
            <button className="text-sm text-dim" onClick={() => openEdit(selected.id)}>
              Nagrania
            </button>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between rounded-2xl bg-panel px-3 py-2">
          <Step label="−" onClick={() => setMinutes(minutes - 5)} />
          <div className="text-center">
            <div className="num text-4xl font-light">{minutes}</div>
            <div className="text-xs text-dim">{minutes === 0 ? (mantras ? 'bez mantr' : 'bez ciszy') : mantras ? 'min mantr' : 'min ciszy'}</div>
          </div>
          <Step label="+" onClick={() => setMinutes(minutes + 5)} />
        </div>

        {files.loop && selected && (
          <div className="mt-3 grid grid-cols-2 gap-1 rounded-2xl bg-panel p-1 text-sm">
            {[false, true].map((on) => (
              <button
                key={String(on)}
                onClick={() => update((d) => void (d.meditations.find((m) => m.id === selected.id)!.mantras = on))}
                className={`rounded-xl py-2.5 ${mantras === on ? 'bg-line text-text' : 'text-dim'}`}
              >
                {on ? 'Mantry w pętli' : 'Cisza'}
              </button>
            ))}
          </div>
        )}

        {ready ? (
          <button onClick={start} className="mt-3 w-full rounded-2xl bg-gold py-5 text-lg font-semibold text-bg active:opacity-80">
            Zacznij
          </button>
        ) : (
          <button
            onClick={() => selected && openEdit(selected.id)}
            className="mt-3 w-full rounded-2xl border border-line py-5 text-lg text-dim active:opacity-80"
          >
            Dodaj nagrania
          </button>
        )}
        {sitToday !== undefined && <p className="mt-3 text-center text-sm text-dim">Dziś: {sitToday} min ciszy</p>}
      </section>

      <section>
        <h2 className="mb-2 text-xs uppercase tracking-widest text-dim">Medytacje</h2>
        <ul className="divide-y divide-line rounded-2xl bg-panel">
          {s.meditations.map((m) => (
            <li key={m.id}>
              <button
                className="flex w-full items-center justify-between px-4 py-3.5 text-left"
                onClick={() => update((d) => void (d.last.meditationId = m.id))}
              >
                <span className={m.id === selected?.id ? 'text-gold' : ''}>{m.name}</span>
                {!hasAudio(m.id) && <span className="text-xs text-dim">brak nagrań</span>}
              </button>
            </li>
          ))}
          <li>
            <button className="w-full px-4 py-3.5 text-left text-dim" onClick={addMeditation}>
              + Dodaj
            </button>
          </li>
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-xs uppercase tracking-widest text-dim">Ngöndro</h2>
        <ul className="divide-y divide-line rounded-2xl bg-panel">
          {s.counters.map((c) => {
            const t = total(c)
            return (
              <li key={c.id}>
                <button className="w-full px-4 py-3.5 text-left" onClick={() => setView({ t: 'counter', id: c.id })}>
                  <div className="flex items-baseline justify-between">
                    <span>{c.name}</span>
                    <span className="num text-dim">{fmt(t)}</span>
                  </div>
                  <div className="mt-2 h-0.5 rounded bg-line">
                    <div className="h-full rounded bg-gold" style={{ width: `${Math.min(100, (t / GOAL) * 100)}%` }} />
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <footer className="mt-auto pb-2 text-center text-xs text-dim">
        <Backup />
        <p className="mt-3">
          Kod aplikacji:{' '}
          <a className="underline" href="https://github.com/ludwikc/diamondwayapp/blob/main/LICENSE" target="_blank" rel="noreferrer">
            licencja MIT
          </a>{' '}
          © 2026 Ludwik C. Siadlak
        </p>
        <p className="mt-1">Teksty i nagrania medytacji nie są częścią aplikacji i pozostają własnością ich wydawców.</p>
      </footer>

      {confirming && (
        <ConfirmModal
          name={s.meditations.find((m) => m.id === confirming)?.name ?? ''}
          onCancel={() => setConfirming(null)}
          onConfirm={() => {
            const id = confirming
            update((d) => void (d.meditations.find((m) => m.id === id)!.confirmed = true))
            setConfirming(null)
            if (!hasAudio(id)) setView({ t: 'edit', id })
          }}
        />
      )}

      {view.t === 'edit' && (
        <MeditationSheet
          id={view.id}
          onClose={() => {
            setFilesVersion((v) => v + 1)
            setView({ t: 'home' })
          }}
        />
      )}
    </div>
  )
}

function Step({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="h-14 w-14 rounded-xl text-3xl font-light text-dim active:bg-line">
      {label}
    </button>
  )
}
