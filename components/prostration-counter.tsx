"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { cn } from "@/lib/utils"
import { useProstrations, DailyStats, ProstrationSettings } from "@/hooks/use-prostrations"
import { useWakeLock } from "@/hooks/use-wake-lock"

interface ProstrationCounterProps {
  onClose: () => void
}

type Tab = "counter" | "calendar"

export function ProstrationCounter({ onClose }: ProstrationCounterProps) {
  const {
    count,
    isLoaded,
    settings,
    addOne,
    addAmount,
    undoLast,
    setManualCount,
    getDailyStats,
    getCompletionEstimate,
    getLastEntry,
    updateDayTotal,
    deleteDay,
    updateSettings,
  } = useProstrations()
  const { requestWakeLock, releaseWakeLock } = useWakeLock()
  const [activeTab, setActiveTab] = useState<Tab>("counter")
  const [showCustomInput, setShowCustomInput] = useState(false)
  const [showManualEdit, setShowManualEdit] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [customValue, setCustomValue] = useState("")
  const [manualValue, setManualValue] = useState("")
  const [isPressed, setIsPressed] = useState(false)
  const [editingDay, setEditingDay] = useState<string | null>(null)
  const [editDayValue, setEditDayValue] = useState("")
  
  // Session state
  const [isSessionActive, setIsSessionActive] = useState(false)
  const [sessionCount, setSessionCount] = useState(0)
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null)
  const [sessionElapsed, setSessionElapsed] = useState(0)
  
  // Animated count display
  const [displayCount, setDisplayCount] = useState(count)
  const animationRef = useRef<number | null>(null)

  // Request wake lock only during active session
  useEffect(() => {
    if (isSessionActive) {
      requestWakeLock()
    } else {
      releaseWakeLock()
    }
    return () => {
      releaseWakeLock()
    }
  }, [isSessionActive, requestWakeLock, releaseWakeLock])

  // Session timer
  useEffect(() => {
    if (!isSessionActive || !sessionStartTime) return
    
    const interval = setInterval(() => {
      setSessionElapsed(Math.floor((Date.now() - sessionStartTime.getTime()) / 1000))
    }, 1000)
    
    return () => clearInterval(interval)
  }, [isSessionActive, sessionStartTime])

  // Animate count on session end
  useEffect(() => {
    if (displayCount === count) return
    
    const diff = count - displayCount
    const duration = Math.min(1500, Math.max(500, diff * 10))
    const startTime = Date.now()
    const startValue = displayCount
    
    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const easeOut = 1 - Math.pow(1 - progress, 3)
      const current = Math.round(startValue + diff * easeOut)
      
      setDisplayCount(current)
      
      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate)
      }
    }
    
    animationRef.current = requestAnimationFrame(animate)
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [count, displayCount])

  const startSession = useCallback(() => {
    setSessionCount(0)
    setSessionStartTime(new Date())
    setSessionElapsed(0)
    setIsSessionActive(true)
  }, [])

  const endSession = useCallback(() => {
    if (sessionCount > 0) {
      addAmount(sessionCount)
    }
    setIsSessionActive(false)
    setSessionCount(0)
    setSessionStartTime(null)
    setSessionElapsed(0)
  }, [sessionCount, addAmount])

  const addSessionProstration = useCallback(() => {
    setSessionCount((prev) => prev + 1)
  }, [])

  const formatSessionTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handleAddCustom = () => {
    const value = parseInt(customValue, 10)
    if (!isNaN(value) && value > 0) {
      addAmount(value)
      setCustomValue("")
      setShowCustomInput(false)
    }
  }

  const handleManualEdit = () => {
    const value = parseInt(manualValue, 10)
    if (!isNaN(value) && value >= 0) {
      setManualCount(value)
      setManualValue("")
      setShowManualEdit(false)
    }
  }

  const handleEditDay = (date: string, currentTotal: number) => {
    setEditingDay(date)
    setEditDayValue(currentTotal.toString())
  }

  const handleSaveDayEdit = () => {
    if (!editingDay) return
    const value = parseInt(editDayValue, 10)
    if (!isNaN(value) && value >= 0) {
      updateDayTotal(editingDay, value)
      setEditingDay(null)
      setEditDayValue("")
    }
  }

  const handleDeleteDay = (date: string) => {
    if (window.confirm(`Czy na pewno chcesz usunąć wszystkie wpisy z dnia ${formatDate(date)}?`)) {
      deleteDay(date)
    }
  }

  const handleOpenSettings = () => {
    setShowSettings(true)
  }

  const handleCloseSettings = () => {
    setShowSettings(false)
  }

  const progress = Math.min((count / 111111) * 100, 100)
  const lastEntry = getLastEntry()
  const completionEstimate = getCompletionEstimate()
  const dailyStats = getDailyStats()

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("pl-PL", {
      weekday: "short",
      day: "numeric",
      month: "long",
      year: "numeric",
    })
  }

  const formatEstimatedDate = (date: Date) => {
    return date.toLocaleDateString("pl-PL", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
  }

  if (!isLoaded) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col">
      {/* Header */}
      <header className="shrink-0 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-lg mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground hover:bg-secondary/80 transition-colors"
            >
              <ChevronLeftIcon className="w-5 h-5" />
            </button>
            <div className="flex-1">
              <h1 className="font-semibold text-lg text-foreground">Praktyka Pokłonów</h1>
              <p className="text-xs text-muted-foreground">Ngöndro</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => setActiveTab("counter")}
              className={cn(
                "flex-1 py-2.5 rounded-xl text-sm font-medium transition-all",
                activeTab === "counter"
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              )}
            >
              Licznik
            </button>
            <button
              onClick={() => setActiveTab("calendar")}
              className={cn(
                "flex-1 py-2.5 rounded-xl text-sm font-medium transition-all",
                activeTab === "calendar"
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              )}
            >
              Kalendarz
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      {activeTab === "counter" ? (
        <CounterTab
          count={displayCount}
          progress={progress}
          lastEntry={lastEntry}
          completionEstimate={completionEstimate}
          addAmount={addAmount}
          undoLast={undoLast}
          setShowCustomInput={setShowCustomInput}
          setShowManualEdit={setShowManualEdit}
          setManualValue={setManualValue}
          onStartSession={startSession}
        />
      ) : (
        <CalendarTab
          dailyStats={dailyStats}
          count={count}
          settings={settings}
          completionEstimate={completionEstimate}
          formatDate={formatDate}
          formatEstimatedDate={formatEstimatedDate}
          onEditDay={handleEditDay}
          onOpenSettings={handleOpenSettings}
        />
      )}

      {/* Custom Input Modal */}
      {showCustomInput && (
        <InputModal
          title="Wpisz liczbę pokłonów"
          placeholder="np. 54"
          value={customValue}
          onChange={setCustomValue}
          onSubmit={handleAddCustom}
          onCancel={() => {
            setShowCustomInput(false)
            setCustomValue("")
          }}
          submitLabel="Dodaj"
          min={1}
        />
      )}

      {/* Manual Edit Modal */}
      {showManualEdit && (
        <InputModal
          title="Ustaw całkowitą liczbę"
          placeholder={count.toString()}
          value={manualValue}
          onChange={setManualValue}
          onSubmit={handleManualEdit}
          onCancel={() => {
            setShowManualEdit(false)
            setManualValue("")
          }}
          submitLabel="Zapisz"
          min={0}
        />
      )}

      {/* Session Modal */}
      {isSessionActive && (
        <SessionModal
          sessionCount={sessionCount}
          sessionElapsed={sessionElapsed}
          formatSessionTime={formatSessionTime}
          onAddProstration={addSessionProstration}
          onEndSession={endSession}
        />
      )}

      {/* Edit Day Modal */}
      {editingDay && (
        <InputModal
          title="Edytuj dzień"
          placeholder={editDayValue}
          value={editDayValue}
          onChange={setEditDayValue}
          onSubmit={handleSaveDayEdit}
          onCancel={() => {
            setEditingDay(null)
            setEditDayValue("")
          }}
          submitLabel="Zapisz"
          min={0}
        />
      )}

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal
          settings={settings}
          onSave={updateSettings}
          onClose={handleCloseSettings}
        />
      )}
    </div>
  )
}

interface CounterTabProps {
  count: number
  progress: number
  lastEntry: ReturnType<ReturnType<typeof useProstrations>["getLastEntry"]>
  completionEstimate: ReturnType<ReturnType<typeof useProstrations>["getCompletionEstimate"]>
  addAmount: (amount: number) => void
  undoLast: () => void
  setShowCustomInput: (value: boolean) => void
  setShowManualEdit: (value: boolean) => void
  setManualValue: (value: string) => void
  onStartSession: () => void
}

function CounterTab({
  count,
  progress,
  lastEntry,
  completionEstimate,
  addAmount,
  undoLast,
  setShowCustomInput,
  setShowManualEdit,
  setManualValue,
  onStartSession,
}: CounterTabProps) {
  return (
    <main className="flex-1 flex flex-col max-w-lg mx-auto w-full px-6 py-6 overflow-hidden">
      {/* Count Display */}
      <div className="text-center mb-2">
        <button
          onClick={() => {
            setManualValue(count.toString())
            setShowManualEdit(true)
          }}
          className="group inline-flex flex-col items-center"
        >
          <p className="text-6xl font-bold text-foreground tabular-nums group-hover:text-primary transition-colors">
            {count.toLocaleString("pl-PL")}
          </p>
          <p className="text-muted-foreground mt-2 flex items-center gap-1">
            pokłonów wykonanych
            <EditIcon className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
          </p>
        </button>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-sm text-muted-foreground mb-2">
          <span>Postęp do 111 111</span>
          <span>{progress.toFixed(2)}%</span>
        </div>
        <div className="h-2 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Undo Button */}
      {lastEntry && (
        <div className="flex justify-center mb-2">
          <button
            onClick={undoLast}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full text-sm",
              "bg-secondary text-muted-foreground",
              "hover:bg-destructive/10 hover:text-destructive",
              "transition-all"
            )}
          >
            <UndoIcon className="w-4 h-4" />
            Cofnij ostatni wpis (+{lastEntry.amount})
          </button>
        </div>
      )}

      {/* Start Session Button */}
      <div className="flex-1 flex items-center justify-center py-4">
        <button
          onClick={onStartSession}
          className={cn(
            "w-48 h-48 rounded-full",
            "bg-primary text-primary-foreground",
            "flex flex-col items-center justify-center gap-2",
            "shadow-xl hover:shadow-2xl",
            "transition-all duration-150",
            "active:scale-95"
          )}
        >
          <PlayIcon className="w-16 h-16" />
          <span className="text-lg font-semibold">Rozpocznij</span>
        </button>
      </div>

      {/* Quick Add Buttons */}
      <div className="shrink-0 space-y-4">
        <p className="text-sm text-muted-foreground text-center">Dodaj więcej naraz</p>

        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => addAmount(27)}
            className={cn(
              "py-4 rounded-xl font-semibold",
              "bg-secondary text-secondary-foreground",
              "hover:bg-secondary/80 active:scale-[0.98]",
              "transition-all duration-150"
            )}
          >
            +27
          </button>
          <button
            onClick={() => addAmount(108)}
            className={cn(
              "py-4 rounded-xl font-semibold",
              "bg-secondary text-secondary-foreground",
              "hover:bg-secondary/80 active:scale-[0.98]",
              "transition-all duration-150"
            )}
          >
            +108
          </button>
          <button
            onClick={() => setShowCustomInput(true)}
            className={cn(
              "py-4 rounded-xl font-semibold",
              "bg-secondary text-secondary-foreground",
              "hover:bg-secondary/80 active:scale-[0.98]",
              "transition-all duration-150"
            )}
          >
            Wpisz
          </button>
        </div>
      </div>

      {/* Completion Estimate */}
      {completionEstimate && completionEstimate.days > 0 && (
        <div className="mt-6 p-4 bg-secondary/50 rounded-xl text-center">
          <p className="text-sm text-muted-foreground">
            W tym tempie ukończysz praktykę za{" "}
            <span className="font-semibold text-foreground">{completionEstimate.days.toLocaleString("pl-PL")} dni</span>,
            tj.{" "}
            <span className="font-semibold text-foreground">
              {completionEstimate.date.toLocaleDateString("pl-PL", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </p>
        </div>
      )}
    </main>
  )
}

interface CalendarTabProps {
  dailyStats: DailyStats[]
  count: number
  settings: ReturnType<ReturnType<typeof useProstrations>["settings"]>
  completionEstimate: ReturnType<ReturnType<typeof useProstrations>["getCompletionEstimate"]>
  formatDate: (dateStr: string) => string
  formatEstimatedDate: (date: Date) => string
  onEditDay: (date: string, currentTotal: number) => void
  onOpenSettings: () => void
}

type ExportFormat = "csv" | "markdown"

function CalendarTab({
  dailyStats,
  count,
  settings,
  completionEstimate,
  formatDate,
  formatEstimatedDate,
  onEditDay,
  onOpenSettings,
}: CalendarTabProps) {
  const [showExportMenu, setShowExportMenu] = useState(false)

  const generateExportData = (format: ExportFormat) => {
    // Calculate rolling totals
    const sortedStats = [...dailyStats].sort((a, b) => a.date.localeCompare(b.date))
    let rollingTotal = 0
    const rows = sortedStats.map((day) => {
      rollingTotal += day.total
      return {
        date: day.date,
        count: day.total,
        rollingTotal,
      }
    })

    if (format === "csv") {
      const header = "Data,Liczba pokłonów,Suma całkowita"
      const lines = rows.map((row) => `${row.date},${row.count},${row.rollingTotal}`)
      return [header, ...lines].join("\n")
    } else {
      const header = "| Data | Liczba pokłonów | Suma całkowita |"
      const separator = "|------|-----------------|----------------|"
      const lines = rows.map(
        (row) => `| ${row.date} | ${row.count.toLocaleString("pl-PL")} | ${row.rollingTotal.toLocaleString("pl-PL")} |`
      )
      return [
        "# Praktyka Pokłonów - Ngöndro",
        "",
        `Eksport z dnia: ${new Date().toLocaleDateString("pl-PL")}`,
        "",
        `Całkowita liczba pokłonów: **${count.toLocaleString("pl-PL")}**`,
        "",
        header,
        separator,
        ...lines,
      ].join("\n")
    }
  }

  const handleExport = (format: ExportFormat) => {
    const data = generateExportData(format)
    const extension = format === "csv" ? "csv" : "txt"
    const mimeType = format === "csv" ? "text/csv" : "text/plain"
    const filename = `poklony-ngondro-${new Date().toISOString().split("T")[0]}.${extension}`

    const blob = new Blob([data], { type: `${mimeType};charset=utf-8` })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    setShowExportMenu(false)
  }

  return (
    <main className="flex-1 flex flex-col max-w-lg mx-auto w-full overflow-hidden">
      {/* Stats Summary */}
      <div className="px-6 py-4 border-b border-border">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-secondary/50 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-foreground">{dailyStats.length}</p>
            <p className="text-xs text-muted-foreground mt-1">dni praktyki</p>
          </div>
          <div className="bg-secondary/50 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-foreground">
              {dailyStats.length > 0 ? Math.round(count / dailyStats.length) : 0}
            </p>
            <p className="text-xs text-muted-foreground mt-1">średnio dziennie</p>
          </div>
        </div>
      </div>

      {/* History List */}
      <div className="flex-1 overflow-y-auto">
        {/* Action Buttons */}
        {dailyStats.length > 0 && (
          <div className="px-6 py-3 border-b border-border">
            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <button
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  className={cn(
                    "w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium",
                    "bg-secondary text-secondary-foreground",
                    "hover:bg-secondary/80 transition-colors"
                  )}
                >
                  <ExportIcon className="w-4 h-4" />
                  Eksportuj
                </button>

              {/* Export Menu Dropdown */}
              {showExportMenu && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-lg overflow-hidden z-10">
                  <button
                    onClick={() => handleExport("csv")}
                    className="w-full px-4 py-3 text-left text-sm hover:bg-secondary/50 transition-colors flex items-center gap-3"
                  >
                    <FileIcon className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium text-foreground">CSV</p>
                      <p className="text-xs text-muted-foreground">Format arkusza kalkulacyjnego</p>
                    </div>
                  </button>
                  <button
                    onClick={() => handleExport("markdown")}
                    className="w-full px-4 py-3 text-left text-sm hover:bg-secondary/50 transition-colors flex items-center gap-3 border-t border-border"
                  >
                    <FileTextIcon className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium text-foreground">Markdown (TXT)</p>
                      <p className="text-xs text-muted-foreground">Tabela tekstowa</p>
                    </div>
                  </button>
                </div>
              )}
              </div>

              <button
                onClick={onOpenSettings}
                className={cn(
                  "flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium",
                  "bg-secondary text-secondary-foreground",
                  "hover:bg-secondary/80 transition-colors"
                )}
              >
                <SettingsIcon className="w-4 h-4" />
                Ustawienia
              </button>
            </div>
          </div>
        )}

        {dailyStats.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <CalendarIcon className="w-12 h-12 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">Brak wpisów</p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              Zacznij praktykę, aby zobaczyć historię
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {dailyStats.map((day) => {
              const isZeroDay = day.total === 0
              return (
                <div
                  key={day.date}
                  className={cn(
                    "px-6 py-4 group",
                    isZeroDay && "opacity-40"
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground">{formatDate(day.date)}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {day.entries.length} {day.entries.length === 1 ? "wpis" : day.entries.length < 5 ? "wpisy" : "wpisów"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={cn(
                        "text-xl font-bold tabular-nums",
                        isZeroDay ? "text-muted-foreground" : "text-primary"
                      )}>
                        {isZeroDay ? "0" : `+${day.total.toLocaleString("pl-PL")}`}
                      </p>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onEditDay(day.date, day.total)}
                        className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors"
                        title="Edytuj"
                      >
                        <EditIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Completion Estimate Footer */}
      {completionEstimate && completionEstimate.days > 0 && (
        <div className="shrink-0 px-6 py-4 border-t border-border bg-secondary/30">
          <p className="text-sm text-muted-foreground text-center">
            W tym tempie ukończysz praktykę za{" "}
            <span className="font-semibold text-foreground">{completionEstimate.days.toLocaleString("pl-PL")} dni</span>,
            tj.{" "}
            <span className="font-semibold text-foreground">{formatEstimatedDate(completionEstimate.date)}</span>
          </p>
        </div>
      )}
    </main>
  )
}

interface InputModalProps {
  title: string
  placeholder: string
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  onCancel: () => void
  submitLabel: string
  min: number
}

function InputModal({
  title,
  placeholder,
  value,
  onChange,
  onSubmit,
  onCancel,
  submitLabel,
  min,
}: InputModalProps) {
  return (
    <div className="fixed inset-0 z-60 bg-background/80 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="bg-card rounded-2xl p-6 w-full max-w-sm border border-border shadow-2xl">
        <h3 className="text-lg font-semibold text-card-foreground mb-4">{title}</h3>
        <input
          type="number"
          min={min}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoFocus
          className={cn(
            "w-full px-4 py-3 rounded-xl text-lg",
            "bg-input border border-border",
            "text-foreground placeholder:text-muted-foreground",
            "focus:outline-none focus:ring-2 focus:ring-primary",
            "transition-all"
          )}
        />
        <div className="flex gap-3 mt-4">
          <button
            onClick={onCancel}
            className={cn(
              "flex-1 py-3 rounded-xl font-medium",
              "bg-secondary text-secondary-foreground",
              "hover:bg-secondary/80 transition-colors"
            )}
          >
            Anuluj
          </button>
          <button
            onClick={onSubmit}
            disabled={!value || parseInt(value, 10) < min}
            className={cn(
              "flex-1 py-3 rounded-xl font-medium",
              "bg-primary text-primary-foreground",
              "hover:bg-primary/90 transition-colors",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

interface SessionModalProps {
  sessionCount: number
  sessionElapsed: number
  formatSessionTime: (seconds: number) => string
  onAddProstration: () => void
  onEndSession: () => void
}

function SessionModal({
  sessionCount,
  sessionElapsed,
  formatSessionTime,
  onAddProstration,
  onEndSession,
}: SessionModalProps) {
  const [isPressed, setIsPressed] = useState(false)

  return (
    <div className="fixed inset-0 z-[70] bg-background flex flex-col">
      {/* Session Timer */}
      <div className="shrink-0 pt-12 pb-4 text-center">
        <p className="text-sm text-muted-foreground mb-1">Czas sesji</p>
        <p className="text-2xl font-mono text-foreground tabular-nums">
          {formatSessionTime(sessionElapsed)}
        </p>
      </div>

      {/* Session Count */}
      <div className="shrink-0 text-center pb-8">
        <p className="text-8xl font-bold text-primary tabular-nums">
          {sessionCount}
        </p>
        <p className="text-muted-foreground mt-2">
          pokłonów w tej sesji
        </p>
      </div>

      {/* Big Plus Button */}
      <div className="flex-1 flex items-center justify-center">
        <button
          onMouseDown={() => setIsPressed(true)}
          onMouseUp={() => setIsPressed(false)}
          onMouseLeave={() => setIsPressed(false)}
          onTouchStart={() => setIsPressed(true)}
          onTouchEnd={() => setIsPressed(false)}
          onClick={onAddProstration}
          className={cn(
            "w-56 h-56 rounded-full",
            "bg-primary text-primary-foreground",
            "flex items-center justify-center",
            "shadow-2xl",
            "transition-all duration-100",
            "active:scale-95",
            isPressed && "scale-95 shadow-lg bg-primary/90"
          )}
        >
          <PlusIcon className="w-32 h-32" />
        </button>
      </div>

      {/* End Session Button */}
      <div className="shrink-0 px-6 pb-12 pt-4">
        <button
          onClick={onEndSession}
          className={cn(
            "w-full py-3 rounded-xl text-sm font-medium",
            "bg-secondary/50 text-muted-foreground",
            "hover:bg-secondary hover:text-secondary-foreground",
            "transition-all"
          )}
        >
          Zakończ sesję
        </button>
      </div>
    </div>
  )
}

// Icons
function ChevronLeftIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M15 18l-6-6 6-6" />
    </svg>
  )
}

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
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

function UndoIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M3 7v6h6" />
      <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
    </svg>
  )
}

function EditIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
      <path d="m15 5 4 4" />
    </svg>
  )
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
    </svg>
  )
}

function ExportIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  )
}

function FileIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    </svg>
  )
}

function FileTextIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </svg>
  )
}

function TrashIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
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

interface SettingsModalProps {
  settings: ProstrationSettings
  onSave: (settings: Partial<ProstrationSettings>) => void
  onClose: () => void
}

function SettingsModal({ settings, onSave, onClose }: SettingsModalProps) {
  const [startDate, setStartDate] = useState(settings.startDate || "")
  const [initialCount, setInitialCount] = useState(settings.initialCount.toString())
  const [showZeroDays, setShowZeroDays] = useState(settings.showZeroDays)

  const handleSave = () => {
    onSave({
      startDate: startDate || null,
      initialCount: parseInt(initialCount, 10) || 0,
      showZeroDays,
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[60] bg-background/80 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="bg-card rounded-2xl p-6 w-full max-w-md border border-border shadow-2xl">
        <h3 className="text-xl font-semibold text-card-foreground mb-6">Ustawienia kalendarza</h3>

        <div className="space-y-6">
          {/* Start Date */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Data rozpoczęcia praktyki
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={cn(
                "w-full px-4 py-3 rounded-xl",
                "bg-input border border-border",
                "text-foreground",
                "focus:outline-none focus:ring-2 focus:ring-primary",
                "transition-all"
              )}
            />
            <p className="text-xs text-muted-foreground mt-1.5">
              Wypełni dni bez wpisów od tej daty
            </p>
          </div>

          {/* Initial Count */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Początkowy stan licznika
            </label>
            <input
              type="number"
              min="0"
              value={initialCount}
              onChange={(e) => setInitialCount(e.target.value)}
              placeholder="0"
              className={cn(
                "w-full px-4 py-3 rounded-xl",
                "bg-input border border-border",
                "text-foreground placeholder:text-muted-foreground",
                "focus:outline-none focus:ring-2 focus:ring-primary",
                "transition-all"
              )}
            />
            <p className="text-xs text-muted-foreground mt-1.5">
              Jeśli importujesz dane z innego źródła
            </p>
          </div>

          {/* Show Zero Days */}
          <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-xl">
            <div>
              <p className="font-medium text-foreground">Wyświetlaj dni z 0 pokłonów</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {showZeroDays ? "Dni bez pokłonów będą wyszarzone" : "Ukryj puste dni"}
              </p>
            </div>
            <button
              onClick={() => setShowZeroDays(!showZeroDays)}
              className={cn(
                "relative w-11 h-6 rounded-full transition-colors",
                showZeroDays ? "bg-primary" : "bg-secondary"
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 left-0.5 w-5 h-5 bg-background rounded-full transition-transform",
                  showZeroDays && "translate-x-5"
                )}
              />
            </button>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className={cn(
              "flex-1 py-3 rounded-xl font-medium",
              "bg-secondary text-secondary-foreground",
              "hover:bg-secondary/80 transition-colors"
            )}
          >
            Anuluj
          </button>
          <button
            onClick={handleSave}
            className={cn(
              "flex-1 py-3 rounded-xl font-medium",
              "bg-primary text-primary-foreground",
              "hover:bg-primary/90 transition-colors"
            )}
          >
            Zapisz
          </button>
        </div>
      </div>
    </div>
  )
}
