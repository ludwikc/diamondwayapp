"use client"

import { useState, useEffect, useCallback } from "react"

export function useWakeLock() {
  const [wakeLock, setWakeLock] = useState<WakeLockSentinel | null>(null)
  const [isSupported, setIsSupported] = useState(false)

  useEffect(() => {
    setIsSupported("wakeLock" in navigator)
  }, [])

  const requestWakeLock = useCallback(async () => {
    if (!isSupported) return

    try {
      const lock = await navigator.wakeLock.request("screen")
      setWakeLock(lock)

      lock.addEventListener("release", () => {
        setWakeLock(null)
      })
    } catch (err) {
      // Silently ignore - Wake Lock may be blocked by Feature-Policy in some environments
      // The app will still work, just without preventing screen from turning off
      setIsSupported(false)
    }
  }, [isSupported])

  const releaseWakeLock = useCallback(async () => {
    if (wakeLock) {
      await wakeLock.release()
      setWakeLock(null)
    }
  }, [wakeLock])

  // Re-acquire wake lock when page becomes visible again
  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (wakeLock !== null && document.visibilityState === "visible") {
        await requestWakeLock()
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [wakeLock, requestWakeLock])

  return {
    isSupported,
    isActive: wakeLock !== null,
    requestWakeLock,
    releaseWakeLock,
  }
}
