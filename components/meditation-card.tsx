"use client"

import { Meditation } from "@/lib/meditations"
import { cn } from "@/lib/utils"

interface MeditationCardProps {
  meditation: Meditation
  isSelected: boolean
  onSelect: () => void
  isLocked?: boolean
}

export function MeditationCard({ meditation, isSelected, onSelect, isLocked = false }: MeditationCardProps) {
  return (
    <button
      onClick={onSelect}
      className={cn(
        "w-full text-left p-6 rounded-2xl transition-all duration-300",
        "border-2 hover:shadow-lg relative",
        isLocked && "opacity-50",
        isSelected
          ? "border-primary bg-primary/5 shadow-lg"
          : "border-border bg-card hover:border-primary/50"
      )}
    >
      <div className="flex items-start gap-4">
        <div
          className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
            "transition-colors duration-300",
            isSelected ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
          )}
        >
          <DiamondIcon className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className={cn(
            "font-semibold text-lg text-card-foreground",
            isSelected && "text-primary"
          )}>
            {meditation.name}
          </h3>
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
            {meditation.description}
          </p>
        </div>
        {isLocked ? (
          <div className="w-6 h-6 flex items-center justify-center shrink-0">
            <LockIcon className="w-5 h-5 text-muted-foreground" />
          </div>
        ) : isSelected ? (
          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center shrink-0">
            <CheckIcon className="w-4 h-4 text-primary-foreground" />
          </div>
        ) : null}
      </div>
    </button>
  )
}

function DiamondIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M6 3h12l4 6-10 13L2 9z" />
      <path d="M11 3L8 9l4 13 4-13-3-6" />
      <path d="M2 9h20" />
    </svg>
  )
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  )
}
