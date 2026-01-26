"use client"

import { useMeditationPlayer, MeditationPhase } from "@/hooks/use-meditation-player"
import { Meditation } from "@/lib/meditations"
import { cn } from "@/lib/utils"
import { useEffect, useState } from "react"

interface MeditationPlayerProps {
  meditation: Meditation
  duration: number
  onClose: () => void
}

export function MeditationPlayer({ meditation, duration, onClose }: MeditationPlayerProps) {
  const {
    phase,
    isPlaying,
    pauseTimeRemaining,
    currentTime,
    duration: audioDuration,
    start,
    pause,
    resume,
    stop,
  } = useMeditationPlayer({
    partAUrl: meditation.partA,
    partBUrl: meditation.partB,
    pauseDuration: duration,
  })

  const [hasStarted, setHasStarted] = useState(false)

  const handlePlayPause = () => {
    if (!hasStarted) {
      start()
      setHasStarted(true)
    } else if (isPlaying) {
      pause()
    } else {
      resume()
    }
  }

  const handleStop = () => {
    stop()
    onClose()
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const formatPauseTime = (ms: number) => {
    const totalSeconds = Math.ceil(ms / 1000)
    const mins = Math.floor(totalSeconds / 60)
    const secs = totalSeconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const getPhaseLabel = (phase: MeditationPhase) => {
    switch (phase) {
      case "idle":
        return "Gotowy do rozpoczęcia"
      case "partA":
        return "Część A - Wprowadzenie"
      case "pause":
        return "Cicha medytacja"
      case "partB":
        return "Część B - Zakończenie"
      case "complete":
        return "Medytacja zakończona"
    }
  }

  const progress = audioDuration > 0 ? (currentTime / audioDuration) * 100 : 0

  useEffect(() => {
    if (phase === "complete") {
      // Show completion state
    }
  }, [phase])

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      {/* Header */}
      <header className="p-6 flex items-center justify-between">
        <button
          onClick={handleStop}
          className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground hover:bg-secondary/80 transition-colors"
        >
          <CloseIcon className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">
            {getPhaseLabel(phase)}
          </p>
        </div>
        <div className="w-10" />
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6">
        {/* Animated Circle */}
        <div className="relative w-64 h-64 mb-8">
          {/* Background circle */}
          <div className="absolute inset-0 rounded-full bg-secondary" />
          
          {/* Progress ring */}
          <svg className="absolute inset-0 w-full h-full -rotate-90">
            <circle
              cx="128"
              cy="128"
              r="120"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-muted"
            />
            {(phase === "partA" || phase === "partB") && (
              <circle
                cx="128"
                cy="128"
                r="120"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 120}
                strokeDashoffset={2 * Math.PI * 120 * (1 - progress / 100)}
                className="text-primary transition-all duration-300"
              />
            )}
            {phase === "pause" && (
              <circle
                cx="128"
                cy="128"
                r="120"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 120}
                strokeDashoffset={2 * Math.PI * 120 * (pauseTimeRemaining / (duration * 60 * 1000))}
                className="text-accent transition-all duration-300"
              />
            )}
          </svg>

          {/* Center content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {phase === "pause" ? (
              <>
                <p className="text-4xl font-light text-foreground">
                  {formatPauseTime(pauseTimeRemaining)}
                </p>
                <p className="text-sm text-muted-foreground mt-2">pozostało</p>
              </>
            ) : phase === "complete" ? (
              <>
                <CheckCircleIcon className="w-16 h-16 text-primary" />
                <p className="text-sm text-muted-foreground mt-4">Zakończono</p>
              </>
            ) : (
              <>
                <p className="text-4xl font-light text-foreground">
                  {formatTime(currentTime)}
                </p>
                {audioDuration > 0 && (
                  <p className="text-sm text-muted-foreground mt-2">
                    / {formatTime(audioDuration)}
                  </p>
                )}
              </>
            )}
          </div>

          {/* Breathing animation during pause */}
          {phase === "pause" && (
            <div className="absolute inset-4 rounded-full bg-accent/20 animate-pulse" />
          )}
        </div>

        {/* Meditation name */}
        <h2 className="text-xl font-semibold text-foreground text-center mb-2">
          {meditation.name}
        </h2>
        <p className="text-muted-foreground text-center">
          {duration} minut cichej medytacji
        </p>
      </main>

      {/* Controls */}
      <footer className="p-8 pb-12">
        <div className="flex items-center justify-center gap-6">
          {phase !== "complete" ? (
            <>
              <button
                onClick={handleStop}
                className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground hover:bg-secondary/80 transition-colors"
              >
                <StopIcon className="w-6 h-6" />
              </button>
              
              <button
                onClick={handlePlayPause}
                disabled={phase === "pause"}
                className={cn(
                  "w-20 h-20 rounded-full flex items-center justify-center transition-all",
                  "shadow-lg hover:shadow-xl active:scale-95",
                  phase === "pause"
                    ? "bg-accent text-accent-foreground"
                    : "bg-primary text-primary-foreground hover:bg-primary/90"
                )}
              >
                {!hasStarted || (!isPlaying && phase !== "pause") ? (
                  <PlayIcon className="w-8 h-8 ml-1" />
                ) : phase === "pause" ? (
                  <PauseAnimationIcon className="w-8 h-8" />
                ) : (
                  <PauseIcon className="w-8 h-8" />
                )}
              </button>

              <div className="w-14" />
            </>
          ) : (
            <button
              onClick={handleStop}
              className="px-8 py-4 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
            >
              Zakończ
            </button>
          )}
        </div>
      </footer>
    </div>
  )
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M18 6L6 18M6 6l12 12" />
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

function PauseIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <rect x="6" y="4" width="4" height="16" />
      <rect x="14" y="4" width="4" height="16" />
    </svg>
  )
}

function StopIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </svg>
  )
}

function CheckCircleIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  )
}

function PauseAnimationIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="12" cy="12" r="8" className="animate-ping opacity-25" />
      <circle cx="12" cy="12" r="4" fill="currentColor" />
    </svg>
  )
}
