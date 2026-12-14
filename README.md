# diamondwayapp

Osobista aplikacja do codziennej praktyki Diamentowej Drogi. PWA na telefon, działa offline, bez kont i bez serwera.

## Co robi

- **Medytacja:** nagranie A → cisza albo mantry w pętli (0–180 min) → nagranie B. Start jednym tapnięciem, pamięta ostatnią medytację i czas.
- **Ngöndro:** cztery liczniki do 111 111 (Pokłony, Diamentowy Umysł, Mandala, Guru Joga), historia dzienna, prognoza końca.
- **Kopia:** eksport i import liczników jako plik JSON.

## Gdzie są dane

| Co | Gdzie |
| --- | --- |
| Nagrania | IndexedDB na urządzeniu (`dw-audio`). Nie ma ich w repo ani na serwerze. |
| Liczniki, ustawienia | `localStorage`, klucz `dw:v2` |

Nagrania wgrywa się raz, w aplikacji: **Nagrania → Wybierz plik**. Kopia JSON nie obejmuje nagrań.

## Stos

Vite, React, TypeScript, Tailwind 4, `vite-plugin-pwa`. Hosting statyczny na Vercelu (`vercel.json` wymusza preset Vite).

```
npm install
npm run dev      # serwer deweloperski
npm run build    # sprawdzenie typów + build do dist/
```

## Kod

| Plik | Rola |
| --- | --- |
| `src/store.ts` | stan, zapis, migracja ze starej wersji, statystyki liczników |
| `src/audio.ts` | nagrania w IndexedDB, generator ciszy |
| `src/player.ts` | sesja A → cisza → B |
| `src/App.tsx` | ekran główny |
| `src/PlayerView.tsx`, `CounterView.tsx`, `MeditationSheet.tsx`, `Backup.tsx` | pozostałe ekrany |

## Trzy rzeczy, których nie wolno zepsuć

1. **Odtwarzacz gra bez przerwy przez całą sesję.** W fazie ciszy odtwarza zapętlony cichy WAV, a koniec ciszy wyznacza `Date.now()`. Zamiana tego na `setTimeout` bez dźwięku sprawi, że telefon uśpi stronę po zablokowaniu ekranu i część B nie ruszy.
2. **`player.start()` musi być wywołane synchronicznie w obsłudze tapnięcia.** Dlatego nagrania wybranej medytacji są ładowane do pamięci zawczasu. Każdy `await` między tapnięciem a `play()` grozi blokadą dźwięku na iOS.
3. **Modal „POTWIERDZAM” (`ConfirmModal.tsx`) to wymóg prawny.** Każda medytacja wymaga potwierdzenia posiadania papierowej książeczki, zanim da się wgrać nagrania albo zacząć sesję.

## Licencja i warunki korzystania

- **Kod:** licencja [MPL 2.0](LICENSE) (do 2026-12-14: MIT). Obejmuje tylko kod. Teksty i nagrania
  medytacji nie są częścią repozytorium.
- **Opublikowana appka** (`diamondwayapp.vercel.app`): wyłącznie do użytku
  niekomercyjnego i prywatnego, tylko dla posiadaczy kont
  [DWBN SSO](https://sso.dwbn.org/accounts/login/).

To drugie to zastrzeżenie formalne: appka nie sprawdza konta DWBN i nie ma logowania.
Nie dodawać weryfikacji bez wyraźnej decyzji.

Dni liczone są w czasie lokalnym (`dayKey()`), nie w UTC.

## Publikacja

- **Gdzie:** Vercel, projekt `v0-diamond-way`
- **Adres:** https://diamondwayapp.vercel.app (publiczny; aliasy *-ludwik-c-siadlaks-projects.vercel.app są za logowaniem Vercel)
- **Wdrożenie:** Vercel buduje z repo `ludwikc/diamondwayapp`, gałąź `main` — zmiany z monorepo trzeba wypchnąć: `bin/projekt wypusc diamondwayapp`
- **Dlaczego tu:** wyjątek — powstało w v0 i działa, decyzja z 2026-12-14: zostaje. Wg zasad byłby to Cloudflare Pages + Access (statyczny Vite + PWA). Vercel Hobby = tylko użytek niekomercyjny — zgodne z warunkami korzystania wyżej. Gdyby to się zmieniło, przenieść na Cloudflare
