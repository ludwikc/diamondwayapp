import { useState } from 'react'

/**
 * Wymóg prawny: książeczki medytacyjne są chronione prawem autorskim.
 * Zanim medytacja zostanie otwarta, użytkownik potwierdza, że ma papierowy egzemplarz.
 * Nie usuwać i nie zastępować zwykłym „OK".
 */
export function ConfirmModal({ name, onConfirm, onCancel }: { name: string; onConfirm: () => void; onCancel: () => void }) {
  const [text, setText] = useState('')
  const ok = text.trim().toLowerCase() === 'potwierdzam'

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/80 p-5">
      <form
        className="w-full max-w-md rounded-3xl bg-panel p-6"
        onSubmit={(e) => {
          e.preventDefault()
          if (ok) onConfirm()
        }}
      >
        <h2 className="text-xl font-semibold">Potwierdzenie dostępu</h2>
        <p className="mt-1 text-sm text-dim">{name}</p>
        <p className="mt-4 text-sm">Aby otworzyć medytację, potwierdź, że posiadasz papierową wersję książeczki medytacyjnej.</p>
        <p className="mt-3 text-sm font-medium">
          Książeczki medytacyjne są chronione prawem autorskim. Nie aktywuj dostępu do medytacji, jeśli nie posiadasz fizycznej kopii.
        </p>
        <p className="mt-3 text-sm">
          Napisz <span className="font-semibold text-gold">POTWIERDZAM</span> w polu poniżej:
        </p>
        <input
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          className="mt-3 w-full rounded-xl border border-line bg-bg px-4 py-3 text-base outline-none focus:border-gold"
        />
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={onCancel} className="flex-1 rounded-xl border border-line py-3 text-dim">
            Anuluj
          </button>
          <button type="submit" disabled={!ok} className="flex-1 rounded-xl bg-gold py-3 font-semibold text-bg disabled:opacity-30">
            Potwierdź
          </button>
        </div>
      </form>
    </div>
  )
}
