import { silentWav } from './audio'

export type Phase = 'a' | 'silence' | 'b' | 'done'
export type Snapshot = { phase: Phase; label: string; playing: boolean; remaining: number | null; error: string | null }

const PHASE_LABEL: Record<Phase, string> = {
  a: 'Wprowadzenie',
  silence: 'Cisza',
  b: 'Zakończenie',
  done: 'Koniec',
}

/**
 * Sesja: nagranie A → cisza → nagranie B.
 *
 * Całość idzie przez jeden element <audio>, który ani na chwilę nie przestaje grać
 * (w ciszy odtwarza zapętlony cichy plik albo zapętlone nagranie mantr). Dzięki temu system nie usypia strony po
 * zablokowaniu ekranu. Czas ciszy liczymy z zegara (Date.now), nie z setTimeout.
 *
 * start() trzeba wywołać synchronicznie w obsłudze tapnięcia – inaczej iOS zablokuje dźwięk.
 */
export function createPlayer(opts: { a?: Blob; b?: Blob; loop?: Blob; minutes: number; title: string; onDone: () => void }) {
  const el = new Audio()
  el.preload = 'auto'
  const urls = {
    a: opts.a && URL.createObjectURL(opts.a),
    b: opts.b && URL.createObjectURL(opts.b),
    silence: URL.createObjectURL(opts.loop ?? silentWav()),
  }
  const phases: Phase[] = [
    ...(urls.a ? (['a'] as const) : []),
    ...(opts.minutes > 0 ? (['silence'] as const) : []),
    ...(urls.b ? (['b'] as const) : []),
  ]

  let i = -1
  let playing = false
  let silenceLeft = opts.minutes * 60_000 // ms ciszy do końca, aktualne gdy pauza
  let deadline = 0 // moment końca ciszy, aktualny gdy gra
  let error: string | null = null
  const label = (p: Phase) => (p === 'silence' && opts.loop ? 'Mantry' : PHASE_LABEL[p])
  let snap: Snapshot = { phase: phases[0] ?? 'done', label: label(phases[0] ?? 'done'), playing: false, remaining: null, error: null }
  const listeners = new Set<() => void>()

  const phase = (): Phase => phases[i] ?? 'done'

  function emit() {
    const p = phase()
    let remaining: number | null = null
    if (p === 'silence') remaining = Math.max(0, (playing ? deadline - Date.now() : silenceLeft) / 1000)
    else if (p !== 'done' && isFinite(el.duration)) remaining = Math.max(0, el.duration - el.currentTime)
    snap = { phase: p, label: label(p), playing, remaining, error }
    listeners.forEach((l) => l())
  }

  function markPlaying() {
    if (playing) return
    playing = true
    if (phase() === 'silence') deadline = Date.now() + silenceLeft
  }

  function markPaused() {
    if (!playing) return
    playing = false
    if (phase() === 'silence') silenceLeft = Math.max(0, deadline - Date.now())
  }

  function enter(next: number) {
    i = next
    const p = phase()
    if (p === 'done') {
      playing = false
      el.pause()
      clearInterval(timer)
      emit()
      opts.onDone()
      return
    }
    el.loop = p === 'silence'
    el.src = urls[p]!
    playing = true
    if (p === 'silence') deadline = Date.now() + silenceLeft
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: opts.title, artist: label(p) })
    }
    el.play().catch((e) => {
      markPaused()
      error = e?.name === 'NotAllowedError' ? 'Dotknij ▶, żeby kontynuować.' : 'Nie udało się odtworzyć nagrania.'
      emit()
    })
    emit()
  }

  function tick() {
    if (phase() === 'silence' && playing && Date.now() >= deadline) enter(i + 1)
    else emit()
  }

  el.onended = () => enter(i + 1)
  el.ontimeupdate = tick // odpala się także przy zablokowanym ekranie, dopóki gra dźwięk
  el.onplaying = () => {
    error = null
    markPlaying()
    emit()
  }
  // pauza z zewnątrz (ekran blokady, słuchawki, telefon); „pause" tuż przed „ended" ignorujemy
  el.onpause = () => {
    if (el.ended || phase() === 'done') return
    markPaused()
    emit()
  }
  el.onerror = () => {
    if (phase() === 'done') return
    markPaused()
    error = 'Nie udało się odtworzyć nagrania.'
    emit()
  }
  const timer = setInterval(tick, 500)

  if ('mediaSession' in navigator) {
    navigator.mediaSession.setActionHandler('play', () => void el.play())
    navigator.mediaSession.setActionHandler('pause', () => el.pause())
  }

  return {
    start: () => enter(0),
    toggle: () => (el.paused ? void el.play().catch(() => {}) : el.pause()),
    destroy() {
      clearInterval(timer)
      el.onended = el.ontimeupdate = el.onplaying = el.onpause = el.onerror = null
      el.pause()
      el.removeAttribute('src')
      Object.values(urls).forEach((u) => u && URL.revokeObjectURL(u))
      if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = null
        navigator.mediaSession.setActionHandler('play', null)
        navigator.mediaSession.setActionHandler('pause', null)
      }
    },
    subscribe: (l: () => void) => (listeners.add(l), () => void listeners.delete(l)),
    get: () => snap,
  }
}

export type Player = ReturnType<typeof createPlayer>
