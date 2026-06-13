"use client"

import { Sunrise, Sun, Sunset, Moon, CloudSun, Stars } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { ApiPrayer } from "@/lib/use-prayer-times"
import { to12Hour } from "@/lib/date-utils"
import { cn } from "@/lib/utils"

const ICONS: Record<string, LucideIcon> = {
  fajr: CloudSun,
  sunrise: Sunrise,
  dhuhr: Sun,
  asr: Sunset,
  maghrib: Moon,
  isha: Stars,
}

export function PrayerList({
  times,
  nextKey,
  currentKey,
}: {
  times: ApiPrayer[]
  nextKey?: string
  currentKey?: string
}) {
  return (
    <ul className="grid gap-3" aria-label="Today's prayer times">
      {times.map((p) => {
        const Icon = ICONS[p.key] ?? Sun
        const { time, period } = to12Hour(p.time)
        const isNext = p.key === nextKey
        const isCurrent = p.key === currentKey
        return (
          <li
            key={p.key}
            className={cn(
              "flex items-center justify-between rounded-2xl border px-5 py-4 transition-colors",
              isNext
                ? "border-primary/40 bg-primary/10"
                : "border-border bg-card",
            )}
          >
            <div className="flex items-center gap-4">
              <span
                className={cn(
                  "flex size-11 items-center justify-center rounded-full",
                  isNext ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground",
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col">
                <span className="font-serif text-lg leading-tight">{p.label}</span>
                {isNext ? (
                  <span className="text-xs font-medium uppercase tracking-wide text-primary">
                    Next prayer
                  </span>
                ) : isCurrent ? (
                  <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Current
                  </span>
                ) : null}
              </div>
            </div>
            <div className="flex items-baseline gap-1.5 font-mono">
              <span className="text-2xl font-semibold tabular-nums">{time}</span>
              <span className="text-sm text-muted-foreground">{period}</span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
