"use client"

import { useState, useRef, useCallback, useEffect } from "react"

export type MeditationPhase = "idle" | "partA" | "pause" | "partB" | "complete"

interface UseMeditationPlayerProps {
  partAUrl: string
  partBUrl: string
  pauseDuration: number // in minutes
  onPhaseChange?: (phase: MeditationPhase) => void
}

export function useMeditationPlayer({
  partAUrl,
  partBUrl,
  pauseDuration,
  onPhaseChange,
}: UseMeditationPlayerProps) {
  const [phase, setPhase] = useState<MeditationPhase>("idle")
  const [isPlaying, setIsPlaying] = useState(false)
  const [pauseTimeRemaining, setPauseTimeRemaining] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const pauseTimerRef = useRef<NodeJS.Timeout | null>(null)
  const pauseIntervalRef = useRef<NodeJS.Timeout | null>(null)

  const updatePhase = useCallback(
    (newPhase: MeditationPhase) => {
      setPhase(newPhase)
      onPhaseChange?.(newPhase)
    },
    [onPhaseChange]
  )

  const clearTimers = useCallback(() => {
    if (pauseTimerRef.current) {
      clearTimeout(pauseTimerRef.current)
      pauseTimerRef.current = null
    }
    if (pauseIntervalRef.current) {
      clearInterval(pauseIntervalRef.current)
      pauseIntervalRef.current = null
    }
  }, [])

  const playPartA = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio()
    }
    audioRef.current.src = partAUrl
    audioRef.current.play()
    setIsPlaying(true)
    updatePhase("partA")

    audioRef.current.onended = () => {
      startPause()
    }

    audioRef.current.ontimeupdate = () => {
      setCurrentTime(audioRef.current?.currentTime || 0)
    }

    audioRef.current.onloadedmetadata = () => {
      setDuration(audioRef.current?.duration || 0)
    }
  }, [partAUrl, updatePhase])

  const startPause = useCallback(() => {
    updatePhase("pause")
    setIsPlaying(false)
    const pauseMs = pauseDuration * 60 * 1000
    setPauseTimeRemaining(pauseMs)

    pauseIntervalRef.current = setInterval(() => {
      setPauseTimeRemaining((prev) => {
        if (prev <= 1000) {
          return 0
        }
        return prev - 1000
      })
    }, 1000)

    pauseTimerRef.current = setTimeout(() => {
      clearTimers()
      playPartB()
    }, pauseMs)
  }, [pauseDuration, updatePhase, clearTimers])

  const playPartB = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio()
    }
    audioRef.current.src = partBUrl
    audioRef.current.play()
    setIsPlaying(true)
    updatePhase("partB")

    audioRef.current.onended = () => {
      setIsPlaying(false)
      updatePhase("complete")
    }

    audioRef.current.ontimeupdate = () => {
      setCurrentTime(audioRef.current?.currentTime || 0)
    }

    audioRef.current.onloadedmetadata = () => {
      setDuration(audioRef.current?.duration || 0)
    }
  }, [partBUrl, updatePhase])

  const start = useCallback(() => {
    playPartA()
  }, [playPartA])

  const pause = useCallback(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
    }
  }, [isPlaying])

  const resume = useCallback(() => {
    if (audioRef.current && !isPlaying && (phase === "partA" || phase === "partB")) {
      audioRef.current.play()
      setIsPlaying(true)
    }
  }, [isPlaying, phase])

  const stop = useCallback(() => {
    clearTimers()
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
    setIsPlaying(false)
    setCurrentTime(0)
    setDuration(0)
    setPauseTimeRemaining(0)
    updatePhase("idle")
  }, [clearTimers, updatePhase])

  const reset = useCallback(() => {
    stop()
  }, [stop])

  useEffect(() => {
    return () => {
      clearTimers()
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [clearTimers])

  return {
    phase,
    isPlaying,
    pauseTimeRemaining,
    currentTime,
    duration,
    start,
    pause,
    resume,
    stop,
    reset,
  }
}
