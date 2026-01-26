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
      try {
        await wakeLock.release()
      } catch (err) {
        // Lock may already be released
      }
      setWakeLock(null)
    }
  }, [wakeLock])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wakeLock) {
        wakeLock.release().catch(() => {
          // Ignore errors on cleanup
        })
      }
    }
  }, [wakeLock])

  return {
    isSupported,
    isActive: wakeLock !== null,
    requestWakeLock,
    releaseWakeLock,
  }
}
