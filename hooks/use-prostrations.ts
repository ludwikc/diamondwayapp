"use client"

import { useState, useEffect, useCallback } from "react"

const STORAGE_KEY = "diamond-way-prostrations"
const HISTORY_KEY = "diamond-way-prostrations-history"
const SETTINGS_KEY = "diamond-way-prostrations-settings"

export interface ProstrationEntry {
  id: string
  date: string // ISO date string (YYYY-MM-DD)
  amount: number
  timestamp: number
}

export interface DailyStats {
  date: string
  total: number
  entries: ProstrationEntry[]
}

export interface ProstrationSettings {
  startDate: string | null // ISO date string (YYYY-MM-DD) - first day of practice
  initialCount: number // starting count (if importing from elsewhere)
  showZeroDays: boolean // whether to show days with 0 prostrations
}

interface StoredData {
  count: number
  history: ProstrationEntry[]
}

const DEFAULT_SETTINGS: ProstrationSettings = {
  startDate: null,
  initialCount: 0,
  showZeroDays: true,
}

export function useProstrations() {
  const [count, setCount] = useState(0)
  const [history, setHistory] = useState<ProstrationEntry[]>([])
  const [settings, setSettings] = useState<ProstrationSettings>(DEFAULT_SETTINGS)
  const [isLoaded, setIsLoaded] = useState(false)

  // Load data from localStorage on mount
  useEffect(() => {
    const storedCount = localStorage.getItem(STORAGE_KEY)
    const storedHistory = localStorage.getItem(HISTORY_KEY)
    const storedSettings = localStorage.getItem(SETTINGS_KEY)

    if (storedCount) {
      const parsed = parseInt(storedCount, 10)
      if (!isNaN(parsed)) {
        setCount(parsed)
      }
    }

    if (storedHistory) {
      try {
        const parsedHistory = JSON.parse(storedHistory)
        if (Array.isArray(parsedHistory)) {
          setHistory(parsedHistory)
        }
      } catch (e) {
        console.error("Failed to parse history", e)
      }
    }

    if (storedSettings) {
      try {
        const parsedSettings = JSON.parse(storedSettings)
        setSettings({ ...DEFAULT_SETTINGS, ...parsedSettings })
      } catch (e) {
        console.error("Failed to parse settings", e)
      }
    }

    setIsLoaded(true)
  }, [])

  // Save data to localStorage whenever they change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, count.toString())
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
    }
  }, [count, history, settings, isLoaded])

  const addEntry = useCallback((amount: number) => {
    const now = new Date()
    const entry: ProstrationEntry = {
      id: `${now.getTime()}-${Math.random().toString(36).substr(2, 9)}`,
      date: now.toISOString().split("T")[0],
      amount,
      timestamp: now.getTime(),
    }
    setHistory((prev) => [...prev, entry])
    setCount((prev) => prev + amount)
  }, [])

  const addOne = useCallback(() => {
    addEntry(1)
  }, [addEntry])

  const addAmount = useCallback((amount: number) => {
    addEntry(amount)
  }, [addEntry])

  const undoLast = useCallback(() => {
    if (history.length === 0) return
    
    const lastEntry = history[history.length - 1]
    setHistory((prev) => prev.slice(0, -1))
    setCount((prev) => Math.max(0, prev - lastEntry.amount))
  }, [history])

  const setManualCount = useCallback((newCount: number) => {
    const diff = newCount - count
    if (diff === 0) return
    
    const now = new Date()
    const entry: ProstrationEntry = {
      id: `${now.getTime()}-${Math.random().toString(36).substr(2, 9)}`,
      date: now.toISOString().split("T")[0],
      amount: diff,
      timestamp: now.getTime(),
    }
    setHistory((prev) => [...prev, entry])
    setCount(newCount)
  }, [count])

  const reset = useCallback(() => {
    setCount(0)
    setHistory([])
  }, [])

  // Group history by date for calendar view
  const getDailyStats = useCallback((): DailyStats[] => {
    const grouped = history.reduce((acc, entry) => {
      if (!acc[entry.date]) {
        acc[entry.date] = {
          date: entry.date,
          total: 0,
          entries: [],
        }
      }
      acc[entry.date].total += entry.amount
      acc[entry.date].entries.push(entry)
      return acc
    }, {} as Record<string, DailyStats>)

    // If startDate is set and showZeroDays is true, fill in missing days
    let stats = Object.values(grouped)

    if (settings.startDate && settings.showZeroDays) {
      const start = new Date(settings.startDate)
      const today = new Date()
      const dates = new Set(stats.map((s) => s.date))

      for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split("T")[0]
        if (!dates.has(dateStr)) {
          stats.push({
            date: dateStr,
            total: 0,
            entries: [],
          })
        }
      }
    } else if (!settings.showZeroDays) {
      // Filter out days with 0 prostrations
      stats = stats.filter((s) => s.total > 0)
    }

    return stats.sort((a, b) => b.date.localeCompare(a.date))
  }, [history, settings])

  // Calculate average daily prostrations
  const getAverageDaily = useCallback((): number => {
    const dailyStats = getDailyStats()
    if (dailyStats.length === 0) return 0
    
    const totalDays = dailyStats.length
    return count / totalDays
  }, [count, getDailyStats])

  // Calculate days to completion and estimated date
  const getCompletionEstimate = useCallback((): { days: number; date: Date } | null => {
    const avgDaily = getAverageDaily()
    if (avgDaily <= 0) return null
    
    const remaining = 111111 - count
    if (remaining <= 0) return { days: 0, date: new Date() }
    
    const daysToComplete = Math.ceil(remaining / avgDaily)
    const completionDate = new Date()
    completionDate.setDate(completionDate.getDate() + daysToComplete)
    
    return { days: daysToComplete, date: completionDate }
  }, [count, getAverageDaily])

  const getLastEntry = useCallback((): ProstrationEntry | null => {
    if (history.length === 0) return null
    return history[history.length - 1]
  }, [history])

  const updateDayTotal = useCallback((date: string, newTotal: number) => {
    if (newTotal < 0) return

    // Get current total for that day
    const dayEntries = history.filter((e) => e.date === date)
    const currentDayTotal = dayEntries.reduce((sum, e) => sum + e.amount, 0)
    const diff = newTotal - currentDayTotal

    if (diff === 0) return

    // Add new entry with the difference
    const now = new Date()
    const entry: ProstrationEntry = {
      id: `${now.getTime()}-${Math.random().toString(36).substr(2, 9)}`,
      date,
      amount: diff,
      timestamp: now.getTime(),
    }
    setHistory((prev) => [...prev, entry])
    setCount((prev) => prev + diff)
  }, [history])

  const deleteDay = useCallback((date: string) => {
    const dayEntries = history.filter((e) => e.date === date)
    const dayTotal = dayEntries.reduce((sum, e) => sum + e.amount, 0)

    setHistory((prev) => prev.filter((e) => e.date !== date))
    setCount((prev) => Math.max(0, prev - dayTotal))
  }, [history])

  const updateSettings = useCallback((newSettings: Partial<ProstrationSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings }

      // If initialCount changed, adjust the total count
      if (newSettings.initialCount !== undefined && newSettings.initialCount !== prev.initialCount) {
        const diff = newSettings.initialCount - prev.initialCount
        setCount((c) => Math.max(0, c + diff))
      }

      return updated
    })
  }, [])

  const getActualCount = useCallback((): number => {
    return count
  }, [count])

  const getPracticeCount = useCallback((): number => {
    // Count excluding initial count
    return Math.max(0, count - settings.initialCount)
  }, [count, settings.initialCount])

  return {
    count,
    history,
    settings,
    isLoaded,
    addOne,
    addAmount,
    undoLast,
    setManualCount,
    reset,
    getDailyStats,
    getAverageDaily,
    getCompletionEstimate,
    getLastEntry,
    updateDayTotal,
    deleteDay,
    updateSettings,
    getActualCount,
    getPracticeCount,
  }
}
