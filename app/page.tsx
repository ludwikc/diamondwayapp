"use client"

import { useState } from "react"
import { meditations, practices, Meditation, Practice } from "@/lib/meditations"
import { MeditationCard } from "@/components/meditation-card"
import { PracticeCard } from "@/components/practice-card"
import { DurationPicker } from "@/components/duration-picker"
import { MeditationPlayer } from "@/components/meditation-player"
import { ProstrationCounter } from "@/components/prostration-counter"
import { cn } from "@/lib/utils"

type Step = "select" | "duration" | "play"

export default function Home() {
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
