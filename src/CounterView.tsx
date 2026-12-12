import { useState } from 'react'
import { GOAL, addCount, dailyAverage, dayKey, fmt, forecast, total, update, useStore } from './store'

const dayLabel = (k: string) =>
  new Date(k + 'T00:00:00').toLocaleDateString('pl-PL', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

export function CounterView({ id, onBack }: { id: string; onBack: () => void }) {
  const s = useStore()
  const c = s.counters.find((c) => c.id === id)
  const [undo, setUndo] = useState<{ day: string; amount: number }[]>([])
  const [history, setHistory] = useState(false)
  if (!c) return null

  const today = dayKey()
  const t = total(c)
  const todayCount = c.days[today] ?? 0

  function add(amount: number) {
    addCount(id, amount)
    setUndo((u) => [...u.slice(-200), { day: dayKey(), amount }])
    navigator.vibrate?.(10)
  }

  function undoLast() {
    const last = undo.at(-1)
    if (!last) return
    addCount(id, -last.amount, last.day)
    setUndo((u) => u.slice(0, -1))
  }

  function askAmount() {
    const n = parseInt(window.prompt('Ile dodać?') ?? '', 10)
    if (n > 0) add(n)
  }

  if (history) return <History id={id} onBack={() => setHistory(false)} />

  return (
    <div className="safe flex h-full flex-col">
      <header className="flex items-center justify-between">
        <button onClick={onBack} className="-ml-2 px-2 py-2 text-dim">
          ‹ Wróć
        </button>
        <span className="text-sm text-dim">{c.name}</span>
        <button onClick={() => setHistory(true)} className="-mr-2 px-2 py-2 text-dim">
          Historia
        </button>
      </header>

      {/* Cały środek ekranu to przycisk +1 */}
      <button
        onPointerDown={() => add(1)}
        className="my-3 flex flex-1 flex-col items-center justify-center rounded-3xl bg-panel active:bg-line"
        aria-label="Dodaj jeden"
      >
        <div className="num text-7xl font-extralight">{fmt(todayCount)}</div>
        <div className="mt-2 text-sm text-dim">dziś</div>
        <div className="num mt-8 text-lg text-gold">
          {fmt(t)} <span className="text-dim">/ {fmt(GOAL)}</span>
        </div>
      </button>

      <div className="grid grid-cols-4 gap-2">
        <Small onClick={undoLast} disabled={undo.length === 0}>
          Cofnij
        </Small>
        <Small onClick={() => add(27)}>+27</Small>
        <Small onClick={() => add(108)}>+108</Small>
        <Small onClick={askAmount}>+…</Small>
      </div>
    </div>
  )
}

function Small(p: { onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button onClick={p.onClick} disabled={p.disabled} className="num rounded-2xl bg-panel py-4 text-dim active:bg-line disabled:opacity-30">
      {p.children}
    </button>
  )
}

function History({ id, onBack }: { id: string; onBack: () => void }) {
  const s = useStore()
  const c = s.counters.find((c) => c.id === id)!
  const t = total(c)
  const avg = dailyAverage(c)
  const end = forecast(c)
  const days = Object.keys(c.days).sort().reverse()

  function setDay(day: string) {
    const raw = window.prompt(`${dayLabel(day)} — ile łącznie?`, String(c.days[day] ?? 0))
    if (raw === null) return
    const n = parseInt(raw, 10)
    if (isNaN(n) || n < 0) return
    update((d) => {
      const dc = d.counters.find((x) => x.id === id)!
      if (n === 0) delete dc.days[day]
      else dc.days[day] = n
    })
  }

  function setInitial() {
    const raw = window.prompt('Stan początkowy (zrobione przed aplikacją)', String(c.initial))
    if (raw === null) return
    const n = parseInt(raw, 10)
    if (isNaN(n) || n < 0) return
    update((d) => void (d.counters.find((x) => x.id === id)!.initial = n))
  }

  function addDay() {
    const day = window.prompt('Dzień (RRRR-MM-DD)', dayKey())
    if (day && /^\d{4}-\d{2}-\d{2}$/.test(day) && !isNaN(new Date(day).getTime())) setDay(day)
  }

  return (
    <div className="safe mx-auto max-w-md">
      <header className="flex items-center justify-between">
        <button onClick={onBack} className="-ml-2 px-2 py-2 text-dim">
          ‹ Wróć
        </button>
        <span className="text-sm text-dim">{c.name}</span>
        <button onClick={addDay} className="-mr-2 px-2 py-2 text-dim">
          + Dzień
        </button>
      </header>

      <dl className="mt-4 grid grid-cols-2 gap-2 text-center">
        <Stat label="zostało" value={fmt(Math.max(0, GOAL - t))} />
        <Stat label="średnio dziennie (30 dni)" value={fmt(Math.round(avg))} />
        <div className="col-span-2">
          <Stat
            label="koniec w tym tempie"
            value={t >= GOAL ? 'Ukończone' : end ? end.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'}
          />
        </div>
      </dl>

      <ul className="mt-6 divide-y divide-line rounded-2xl bg-panel">
        {days.map((d) => (
          <li key={d}>
            <button className="flex w-full justify-between px-4 py-3 text-left" onClick={() => setDay(d)}>
              <span>{dayLabel(d)}</span>
              <span className="num text-dim">{fmt(c.days[d])}</span>
            </button>
          </li>
        ))}
        <li>
          <button className="flex w-full justify-between px-4 py-3 text-left" onClick={setInitial}>
            <span className="text-dim">Stan początkowy</span>
            <span className="num text-dim">{fmt(c.initial)}</span>
          </button>
        </li>
      </ul>
      <p className="mt-3 text-center text-xs text-dim">Dotknij dnia, żeby poprawić liczbę.</p>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-panel px-3 py-4">
      <dd className="num text-xl">{value}</dd>
      <dt className="mt-1 text-xs text-dim">{label}</dt>
    </div>
  )
}
