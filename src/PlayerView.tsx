import { useEffect, useSyncExternalStore } from 'react'
import { PHASE_LABEL, type Player } from './player'

const clock = (sec: number) => {
  const s = Math.ceil(sec)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export function PlayerView({ player, title, onClose }: { player: Player; title: string; onClose: () => void }) {
  const { phase, playing, remaining, error } = useSyncExternalStore(player.subscribe, player.get)

  // Dopóki ekran jest włączony, nie pozwalamy mu zgasnąć. Zablokowanie ręką niczego nie psuje.
  useEffect(() => {
    let lock: WakeLockSentinel | undefined
    const acquire = () => {
      if (document.visibilityState === 'visible') {
        navigator.wakeLock?.request('screen').then((l) => (lock = l)).catch(() => {})
      }
    }
    acquire()
    document.addEventListener('visibilitychange', acquire)
    return () => {
      document.removeEventListener('visibilitychange', acquire)
      lock?.release().catch(() => {})
    }
  }, [])

  const done = phase === 'done'

  return (
    <div className="safe flex h-full flex-col items-center justify-between bg-black text-center">
      <div className="pt-6">
        <div className="text-sm text-dim">{title}</div>
      </div>

      <button className="flex w-full flex-1 flex-col items-center justify-center" onClick={done ? onClose : player.toggle}>
        <div className="text-xs uppercase tracking-[0.3em] text-gold">{PHASE_LABEL[phase]}</div>
        <div className="num mt-4 text-7xl font-extralight">{done ? '·' : remaining === null ? '' : clock(remaining)}</div>
        <div className="mt-6 h-5 text-sm text-dim">{error ?? (done ? 'Dotknij, żeby zamknąć' : playing ? '' : 'Pauza — dotknij, żeby wznowić')}</div>
      </button>

      {!done && (
        <button onClick={onClose} className="px-8 py-4 text-sm text-dim">
          Zakończ
        </button>
      )}
    </div>
  )
}
