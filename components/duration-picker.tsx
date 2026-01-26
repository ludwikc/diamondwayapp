"use client"

import { useRef, useEffect } from "react"
import { durationOptions } from "@/lib/meditations"
import { cn } from "@/lib/utils"

interface DurationPickerProps {
  value: number
  onChange: (value: number) => void
}

export function DurationPicker({ value, onChange }: DurationPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<Map<number, HTMLButtonElement>>(new Map())

  useEffect(() => {
    const selectedItem = itemRefs.current.get(value)
    if (selectedItem && containerRef.current) {
      const container = containerRef.current
      const scrollTop = selectedItem.offsetTop - container.offsetHeight / 2 + selectedItem.offsetHeight / 2
      container.scrollTo({ top: scrollTop, behavior: "smooth" })
    }
  }, [])

  const handleScroll = () => {
    if (!containerRef.current) return

    const container = containerRef.current
    const containerCenter = container.scrollTop + container.offsetHeight / 2

    let closestOption = durationOptions[0]
    let closestDistance = Infinity

    itemRefs.current.forEach((element, option) => {
      const elementCenter = element.offsetTop + element.offsetHeight / 2
      const distance = Math.abs(containerCenter - elementCenter)
      if (distance < closestDistance) {
        closestDistance = distance
        closestOption = option
      }
    })

    if (closestOption !== value) {
      onChange(closestOption)
    }
  }

  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-14 bg-primary/10 rounded-xl pointer-events-none z-0" />
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="h-[280px] overflow-y-auto scroll-smooth snap-y snap-mandatory hide-scrollbar"
        style={{
          maskImage: "linear-gradient(to bottom, transparent 0%, black 30%, black 70%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 30%, black 70%, transparent 100%)",
        }}
      >
        <div className="py-[112px]">
          {durationOptions.map((option) => (
            <button
              key={option}
              ref={(el) => {
                if (el) itemRefs.current.set(option, el)
              }}
              onClick={() => onChange(option)}
              className={cn(
                "w-full h-14 flex items-center justify-center snap-center",
                "text-2xl font-medium transition-all duration-200",
                option === value
                  ? "text-primary scale-110"
                  : "text-muted-foreground/60 scale-90"
              )}
            >
              {option} min
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
