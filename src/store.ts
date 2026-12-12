import { useSyncExternalStore } from 'react'

export const GOAL = 111_111
const KEY = 'dw:v2'

export type Counter = {
  id: string
  name: string
  initial: number // stan sprzed aplikacji
  days: Record<string, number> // 'YYYY-MM-DD' (czas lokalny) -> liczba
}
export type Meditation = {
  id: string
  name: string
  confirmed?: boolean // użytkownik potwierdził, że ma papierową książeczkę
  mantras?: boolean // w fazie ciszy graj nagranie mantr w pętli (jeśli jest wgrane)
}
export type State = {
  v: 2
  meditations: Meditation[]
  counters: Counter[]
  last: { meditationId: string; minutes: number }
  sits: Record<string, number> // dzień -> minuty ciszy w ukończonych sesjach
}

export function dayKey(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function defaults(): State {
  return {
    v: 2,
    meditations: [
      { id: '16th-karmapa', name: 'XVI Karmapa' },
      { id: 'loving-eyes', name: 'Kochające Oczy' },
      { id: 'diamond-mind', name: 'Diamentowy Umysł' },
    ],
    counters: [
      { id: 'prostrations', name: 'Pokłony', initial: 0, days: {} },
      { id: 'diamond-mind', name: 'Diamentowy Umysł', initial: 0, days: {} },
      { id: 'mandala', name: 'Mandala', initial: 0, days: {} },
      { id: 'guru-yoga', name: 'Guru Joga', initial: 0, days: {} },
    ],
    last: { meditationId: '16th-karmapa', minutes: 15 },
    sits: {},
  }
}

/** Przenosi pokłony ze starej wersji aplikacji (klucze diamond-way-prostrations*). */
function migrateV1(s: State) {
  try {
    const count = parseInt(localStorage.getItem('diamond-way-prostrations') ?? '', 10)
    const history = JSON.parse(localStorage.getItem('diamond-way-prostrations-history') ?? '[]')
    if (!Array.isArray(history) || (isNaN(count) && history.length === 0)) return
    const days: Record<string, number> = {}
    for (const e of history) {
      if (typeof e?.date === 'string' && typeof e?.amount === 'number') {
        days[e.date] = (days[e.date] ?? 0) + e.amount
      }
    }
    for (const d of Object.keys(days)) if (days[d] <= 0) delete days[d]
    const sum = Object.values(days).reduce((a, b) => a + b, 0)
    const c = s.counters[0]
    c.days = days
    c.initial = Math.max(0, (isNaN(count) ? sum : count) - sum)
  } catch {
    // stare dane nieczytelne – zaczynamy od zera, niczego nie kasujemy
  }
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw)
      if (isState(s)) return carryOverConfirmations(s)
    }
  } catch {
    // uszkodzony zapis – niżej budujemy stan od nowa
  }
  const s = defaults()
  migrateV1(s)
  return carryOverConfirmations(s)
}

/** Potwierdzenia posiadania książeczki złożone w starej wersji aplikacji pozostają ważne. */
function carryOverConfirmations(s: State): State {
  try {
    const old = JSON.parse(localStorage.getItem('diamond-way-unlocked-meditations') ?? '[]')
    if (Array.isArray(old)) {
      for (const m of s.meditations) if (m.confirmed === undefined && old.includes(m.id)) m.confirmed = true
    }
  } catch {
    // brak albo nieczytelne – użytkownik potwierdzi ponownie
  }
  return s
}

export function isState(s: any): s is State {
  return (
    s?.v === 2 &&
    Array.isArray(s.meditations) &&
    Array.isArray(s.counters) &&
    s.counters.every((c: any) => typeof c.id === 'string' && typeof c.initial === 'number' && c.days && typeof c.days === 'object') &&
    typeof s.last?.minutes === 'number' &&
    typeof s.sits === 'object'
  )
}

let state = load()
localStorage.setItem(KEY, JSON.stringify(state)) // utrwala też wynik migracji
const listeners = new Set<() => void>()

export function update(fn: (draft: State) => void) {
  const next = structuredClone(state)
  fn(next)
  state = next
  localStorage.setItem(KEY, JSON.stringify(state))
  listeners.forEach((l) => l())
}

export function replaceState(next: State) {
  update((d) => Object.assign(d, next))
}

export function getState() {
  return state
}

export function useStore(): State {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => state,
  )
}

// ——— liczniki ———

export const total = (c: Counter) => c.initial + Object.values(c.days).reduce((a, b) => a + b, 0)

export function addCount(id: string, amount: number, day = dayKey()) {
  update((s) => {
    const c = s.counters.find((c) => c.id === id)
    if (!c) return
    const v = Math.max(0, (c.days[day] ?? 0) + amount)
    if (v === 0) delete c.days[day]
    else c.days[day] = v
  })
}

/** Średnia dzienna z ostatnich 30 dni (albo od pierwszego wpisu, jeśli krócej). */
export function dailyAverage(c: Counter): number {
  const keys = Object.keys(c.days).sort()
  if (keys.length === 0) return 0
  const today = new Date()
  const first = new Date(keys[0] + 'T00:00:00')
  const span = Math.min(30, Math.max(1, Math.round((today.getTime() - first.getTime()) / 86_400_000) + 1))
  let sum = 0
  for (let i = 0; i < span; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    sum += c.days[dayKey(d)] ?? 0
  }
  return sum / span
}

export function forecast(c: Counter): Date | null {
  const avg = dailyAverage(c)
  const left = GOAL - total(c)
  if (left <= 0 || avg <= 0) return null
  const d = new Date()
  d.setDate(d.getDate() + Math.ceil(left / avg))
  return d
}

const nf = new Intl.NumberFormat('pl-PL', { useGrouping: 'always' })
export const fmt = (n: number) => nf.format(n).replace(/\s/g, ' ')
