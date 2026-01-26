"use client"

import { useRouter } from "next/navigation"

export default function InfoPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-2xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground hover:bg-secondary/80 transition-colors"
            >
              <ChevronLeftIcon className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <DiamondIcon className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-semibold text-lg text-foreground">Informacje</h1>
                <p className="text-xs text-muted-foreground">O aplikacji</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-2xl mx-auto px-6 py-8">
        <div className="space-y-8">
          {/* About Section */}
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-foreground">Diamond Way Meditation</h2>
            <div className="prose prose-sm max-w-none text-muted-foreground space-y-3">
              <p>
                Aplikacja do medytacji i praktyk Diamentowej Drogi Buddyzmu Tybetańskiego.
              </p>
              <p>
                Jest to prywatna aplikacja przeznaczona do osobistej praktyki medytacyjnej
                oraz liczenia pokłonów w ramach praktyk wstępnych (Ngöndro).
              </p>
            </div>
          </section>

          {/* Legal Notice */}
          <section className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h3 className="text-lg font-semibold text-card-foreground flex items-center gap-2">
              <InfoIcon className="w-5 h-5 text-primary" />
              Prawa autorskie
            </h3>
            <div className="prose prose-sm max-w-none text-muted-foreground space-y-3">
              <p className="font-medium">
                Korzystając z aplikacji potwierdzasz, że:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li>
                  Posiadasz zakupiony tekst medytacji prowadzonych, który jest chroniony
                  prawem autorskim
                </li>
                <li>
                  Nagrania medytacji są własnością ich twórców i nie mogą być
                  rozpowszechniane bez zgody
                </li>
                <li>
                  Aplikacja służy wyłącznie do celów osobistej praktyki duchowej
                </li>
                <li>
                  Nie będziesz udostępniać treści aplikacji osobom trzecim
                </li>
              </ul>
            </div>
          </section>

          {/* Privacy */}
          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <LockIcon className="w-5 h-5 text-primary" />
              Prywatność danych
            </h3>
            <div className="prose prose-sm max-w-none text-muted-foreground space-y-3">
              <p>
                Twoje dane praktyk (liczba pokłonów, historia medytacji) są przechowywane
                bezpiecznie i dostępne tylko dla Ciebie.
              </p>
              <p>
                Logowanie przez Google służy wyłącznie do autoryzacji i synchronizacji
                Twoich danych między urządzeniami.
              </p>
            </div>
          </section>

          {/* Contact */}
          <section className="bg-secondary/30 rounded-xl p-6 space-y-4">
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <MailIcon className="w-5 h-5 text-primary" />
              Kontakt
            </h3>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>
                W przypadku pytań lub problemów technicznych, skontaktuj się:
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <MailIcon className="w-4 h-4" />
                  <a
                    href="mailto:ludwikc@siadlak.com"
                    className="text-primary hover:underline"
                  >
                    ludwikc@siadlak.com
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <PhoneIcon className="w-4 h-4" />
                  <a
                    href="tel:+491628332261"
                    className="text-primary hover:underline"
                  >
                    +49 162 833 2261
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <PhoneIcon className="w-4 h-4" />
                  <a
                    href="tel:+48510666531"
                    className="text-primary hover:underline"
                  >
                    +48 510 666 531
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* Version */}
          <div className="text-center text-xs text-muted-foreground/60">
            Diamond Way Meditation App v1.0
          </div>
        </div>
      </main>
    </div>
  )
}

function ChevronLeftIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M15 18l-6-6 6-6" />
    </svg>
  )
}

function DiamondIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M6 3h12l4 6-10 13L2 9z" />
      <path d="M11 3L8 9l4 13 4-13-3-6" />
      <path d="M2 9h20" />
    </svg>
  )
}

function InfoIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  )
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  )
}

function MailIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  )
}

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  )
}
