"use client"

import { useState } from "react"
import { meditations, practices, Meditation, Practice } from "@/lib/meditations"
import { MeditationCard } from "@/components/meditation-card"
import { PracticeCard } from "@/components/practice-card"
import { DurationPicker } from "@/components/duration-picker"
import { MeditationPlayer } from "@/components/meditation-player"
import { ProstrationCounter } from "@/components/prostration-counter"
import { useAuth } from "@/hooks/use-auth"
import { cn } from "@/lib/utils"

type Step = "select" | "duration" | "play"

export default function Home() {
  const { user, loading, signInWithGoogle, signOut, isAuthenticated, unlockMeditation, isMeditationUnlocked } = useAuth()
  const [step, setStep] = useState<Step>("select")

  const handleSignIn = async () => {
    console.log('🖱️ Login button clicked')
    try {
      await signInWithGoogle()
    } catch (error) {
      console.error('❌ Sign in failed:', error)
    }
  }
  const [selectedMeditation, setSelectedMeditation] = useState<Meditation | null>(null)
  const [selectedDuration, setSelectedDuration] = useState(15)
  const [isPlayerOpen, setIsPlayerOpen] = useState(false)
  const [isProstrationOpen, setIsProstrationOpen] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [unlockModalOpen, setUnlockModalOpen] = useState(false)
  const [pendingMeditation, setPendingMeditation] = useState<Meditation | null>(null)
  const [confirmationText, setConfirmationText] = useState("")

  const mainMeditations = meditations.filter((m) => m.category === "meditation")
  const ngondroMeditations = meditations.filter((m) => m.category === "ngondro")
  const ngondroPractices = practices.filter((p) => p.category === "ngondro")

  const handleMeditationSelect = (meditation: Meditation) => {
    // Check if meditation is unlocked
    if (!isMeditationUnlocked(meditation.id)) {
      setPendingMeditation(meditation)
      setUnlockModalOpen(true)
      return
    }
    setSelectedMeditation(meditation)
    setStep("duration")
  }

  const handleConfirmUnlock = () => {
    if (confirmationText.toLowerCase() === "potwierdzam" && pendingMeditation) {
      unlockMeditation(pendingMeditation.id)
      setUnlockModalOpen(false)
      setConfirmationText("")
      setSelectedMeditation(pendingMeditation)
      setPendingMeditation(null)
      setStep("duration")
    }
  }

  const handleCancelUnlock = () => {
    setUnlockModalOpen(false)
    setConfirmationText("")
    setPendingMeditation(null)
  }

  const handleBack = () => {
    if (step === "duration") {
      setStep("select")
    }
  }

  const handleStartMeditation = () => {
    setIsPlayerOpen(true)
  }

  const handleClosePlayer = () => {
    setIsPlayerOpen(false)
    setStep("select")
    setSelectedMeditation(null)
  }

  const handlePracticeSelect = (practice: Practice) => {
    if (practice.type === "prostrations") {
      setIsProstrationOpen(true)
    }
  }

  const handleCloseProstration = () => {
    setIsProstrationOpen(false)
  }

  const handleOpenSettings = () => {
    // Open prostration counter in calendar tab with settings
    setIsProstrationOpen(true)
    setShowUserMenu(false)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-lg mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {step === "duration" && (
                <button
                  onClick={handleBack}
                  className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground hover:bg-secondary/80 transition-colors"
                >
                  <ChevronLeftIcon className="w-5 h-5" />
                </button>
              )}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                  <DiamondIcon className="w-5 h-5 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="font-semibold text-lg text-foreground">Diamond Way</h1>
                  <p className="text-xs text-muted-foreground">Medytacja</p>
                </div>
              </div>
            </div>

            {/* Auth Button */}
            {!loading && (
              <div className="relative">
                {isAuthenticated ? (
                  <>
                    <button
                      onClick={() => setShowUserMenu(!showUserMenu)}
                      className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary/20 hover:border-primary/40 transition-colors"
                      title={user?.email || ""}
                    >
                      {user?.user_metadata?.avatar_url ? (
                        <img
                          src={user.user_metadata.avatar_url}
                          alt={user.user_metadata?.full_name || user.email || "User"}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-primary flex items-center justify-center text-primary-foreground font-semibold">
                          {(user.email?.[0] || "U").toUpperCase()}
                        </div>
                      )}
                    </button>

                    {showUserMenu && (
                      <>
                        <div
                          className="fixed inset-0 z-40"
                          onClick={() => setShowUserMenu(false)}
                        />
                        <div className="absolute right-0 top-12 z-50 w-56 bg-card border border-border rounded-xl shadow-lg overflow-hidden">
                          <div className="px-4 py-3 border-b border-border">
                            <p className="text-sm font-medium text-card-foreground truncate">
                              {user.user_metadata?.full_name || user.email}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {user.email}
                            </p>
                          </div>
                          <div className="py-1">
                            <button
                              onClick={handleOpenSettings}
                              className="w-full px-4 py-2.5 text-left text-sm text-foreground hover:bg-secondary/50 transition-colors flex items-center gap-2"
                            >
                              <SettingsIcon className="w-4 h-4" />
                              Ustawienia
                            </button>
                            <a
                              href="/info"
                              onClick={() => setShowUserMenu(false)}
                              className="w-full px-4 py-2.5 text-left text-sm text-foreground hover:bg-secondary/50 transition-colors flex items-center gap-2"
                            >
                              <InfoIcon className="w-4 h-4" />
                              Informacje
                            </a>
                          </div>
                          <div className="border-t border-border">
                            <button
                              onClick={() => {
                                setShowUserMenu(false)
                                signOut()
                              }}
                              className="w-full px-4 py-3 text-left text-sm text-destructive hover:bg-destructive/10 transition-colors flex items-center gap-2"
                            >
                              <LogOutIcon className="w-4 h-4" />
                              Wyloguj się
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </>
                ) : (
                  <button
                    onClick={handleSignIn}
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors flex items-center gap-2"
                  >
                    <GoogleIcon className="w-4 h-4" />
                    Zaloguj
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-lg mx-auto px-6 py-8">
        {step === "select" && (
          <div className="space-y-8">
            {/* Meditations Section */}
            <div className="space-y-4">
              <div>
                <h2 className="text-2xl font-semibold text-foreground">
                  Medytacje
                </h2>
                <p className="text-muted-foreground mt-1">
                  Klasyczne medytacje Diamentowej Drogi
                </p>
              </div>

              <div className="space-y-3">
                {mainMeditations.map((meditation) => (
                  <MeditationCard
                    key={meditation.id}
                    meditation={meditation}
                    isSelected={selectedMeditation?.id === meditation.id}
                    onSelect={() => handleMeditationSelect(meditation)}
                    isLocked={!isMeditationUnlocked(meditation.id)}
                  />
                ))}
              </div>
            </div>

            {/* Ngöndro Section */}
            <div className="space-y-4">
              <div>
                <h2 className="text-2xl font-semibold text-foreground">
                  Ngöndro
                </h2>
                <p className="text-muted-foreground mt-1">
                  Praktyki wstępne
                </p>
              </div>

              <div className="space-y-3">
                {ngondroMeditations.map((meditation) => (
                  <MeditationCard
                    key={meditation.id}
                    meditation={meditation}
                    isSelected={selectedMeditation?.id === meditation.id}
                    onSelect={() => handleMeditationSelect(meditation)}
                    isLocked={!isMeditationUnlocked(meditation.id)}
                  />
                ))}
                {ngondroPractices.map((practice) => (
                  <PracticeCard
                    key={practice.id}
                    practice={practice}
                    onSelect={() => handlePracticeSelect(practice)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {step === "duration" && selectedMeditation && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-foreground">
                {selectedMeditation.name}
              </h2>
              <p className="text-muted-foreground mt-1">
                Wybierz czas cichej medytacji
              </p>
            </div>

            <DurationPicker
              value={selectedDuration}
              onChange={setSelectedDuration}
            />

            <div className="bg-card rounded-2xl p-6 border border-border">
              <h3 className="font-medium text-card-foreground mb-4">Przebieg medytacji</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-sm font-medium text-primary">A</span>
                  </div>
                  <div>
                    <p className="font-medium text-card-foreground">Część A - Wprowadzenie</p>
                    <p className="text-sm text-muted-foreground">Nagranie prowadzi przez wizualizację</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
                    <TimerIcon className="w-4 h-4 text-accent" />
                  </div>
                  <div>
                    <p className="font-medium text-card-foreground">Cicha medytacja</p>
                    <p className="text-sm text-muted-foreground">{selectedDuration} minut w ciszy</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-sm font-medium text-primary">B</span>
                  </div>
                  <div>
                    <p className="font-medium text-card-foreground">Część B - Zakończenie</p>
                    <p className="text-sm text-muted-foreground">Nagranie prowadzi przez zakończenie</p>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleStartMeditation}
              className={cn(
                "w-full py-4 rounded-2xl font-semibold text-lg",
                "bg-primary text-primary-foreground",
                "hover:bg-primary/90 active:scale-[0.98]",
                "transition-all duration-200 shadow-lg hover:shadow-xl",
                "flex items-center justify-center gap-3"
              )}
            >
              <PlayIcon className="w-6 h-6" />
              Rozpocznij medytację
            </button>
          </div>
        )}
      </main>

      {/* Player Modal */}
      {isPlayerOpen && selectedMeditation && (
        <MeditationPlayer
          meditation={selectedMeditation}
          duration={selectedDuration}
          onClose={handleClosePlayer}
        />
      )}

      {/* Prostration Counter Modal */}
      {isProstrationOpen && (
        <ProstrationCounter onClose={handleCloseProstration} />
      )}

      {/* Unlock Meditation Modal */}
      {unlockModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-card rounded-2xl max-w-md w-full p-6 space-y-6 border border-border shadow-2xl">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto mb-4">
                <LockIcon className="w-8 h-8 text-amber-500" />
              </div>
              <h3 className="text-xl font-semibold text-foreground">
                Potwierdzenie dostępu
              </h3>
            </div>

            <div className="space-y-4 text-sm text-muted-foreground">
              <p>
                Aby otworzyć medytację potwierdź, że posiadasz papierową wersję książeczki medytacyjnej.
              </p>
              <p className="font-medium text-foreground">
                Książeczki medytacyjne są chronione prawem autorskim. Nie aktywuj dostępu do medytacji, jeśli nie posiadasz fizycznej kopii.
              </p>
              <p>
                Napisz <span className="font-semibold text-primary">POTWIERDZAM</span> w polu poniżej:
              </p>
            </div>

            <div>
              <input
                type="text"
                value={confirmationText}
                onChange={(e) => setConfirmationText(e.target.value)}
                placeholder="Wpisz tutaj..."
                className="w-full px-4 py-3 rounded-xl bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleConfirmUnlock()
                  }
                }}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleCancelUnlock}
                className="flex-1 py-3 rounded-xl font-medium bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
              >
                Anuluj
              </button>
              <button
                onClick={handleConfirmUnlock}
                disabled={confirmationText.toLowerCase() !== "potwierdzam"}
                className={cn(
                  "flex-1 py-3 rounded-xl font-medium transition-colors",
                  confirmationText.toLowerCase() === "potwierdzam"
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "bg-secondary text-muted-foreground cursor-not-allowed"
                )}
              >
                Potwierdź
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hide scrollbar styles */}
      <style jsx global>{`
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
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

function ChevronLeftIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M15 18l-6-6 6-6" />
    </svg>
  )
}

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M8 5v14l11-7z" />
    </svg>
  )
}

function TimerIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}

function LogOutIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )
}

function SettingsIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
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
