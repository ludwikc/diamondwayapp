"use client"

import { cn } from "@/lib/utils"
import type { Practice } from "@/lib/meditations"

interface PracticeCardProps {
  practice: Practice
  onSelect: () => void
}

export function PracticeCard({ practice, onSelect }: PracticeCardProps) {
  return (
    <button
      onClick={onSelect}
      className={cn(
        "w-full text-left p-5 rounded-2xl",
        "bg-card border border-border",
        "hover:border-primary/50 hover:shadow-lg",
        "transition-all duration-200",
        "group"
      )}
    >
      <div className="flex items-center gap-4">
        <div
          className={cn(
            "w-14 h-14 rounded-xl",
            "bg-accent/20 flex items-center justify-center",
            "group-hover:bg-accent/30 transition-colors"
          )}
        >
          <ProstrationIcon className="w-7 h-7 text-accent" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-card-foreground group-hover:text-primary transition-colors">
            {practice.name}
          </h3>
          <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
            {practice.description}
          </p>
        </div>
        <ChevronRightIcon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
      </div>
    </button>
  )
}

function ProstrationIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 2v4" />
      <path d="M12 18v4" />
      <path d="M4.93 4.93l2.83 2.83" />
      <path d="M16.24 16.24l2.83 2.83" />
      <path d="M2 12h4" />
      <path d="M18 12h4" />
      <path d="M4.93 19.07l2.83-2.83" />
      <path d="M16.24 7.76l2.83-2.83" />
    </svg>
  )
}

function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M9 18l6-6-6-6" />
    </svg>
  )
}
