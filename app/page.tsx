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
  const { user, loading, signInWithGoogle, signOut, isAuthenticated } = useAuth()
  const [step, setStep] = useState<Step>("select")
  const [selectedMeditation, setSelectedMeditation] = useState<Meditation | null>(null)
  const [selectedDuration, setSelectedDuration] = useState(15)
  const [isPlayerOpen, setIsPlayerOpen] = useState(false)
  const [isProstrationOpen, setIsProstrationOpen] = useState(false)

  const mainMeditations = meditations.filter((m) => m.category === "meditation")
  const ngondroMeditations = meditations.filter((m) => m.category === "ngondro")
  const ngondroPractices = practices.filter((p) => p.category === "ngondro")

  const handleMeditationSelect = (meditation: Meditation) => {
    setSelectedMeditation(meditation)
    setStep("duration")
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
              <div>
                {isAuthenticated ? (
                  <button
                    onClick={signOut}
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
                    title={user?.email || ""}
                  >
                    Wyloguj
                  </button>
                ) : (
                  <button
                    onClick={signInWithGoogle}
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
