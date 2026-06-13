"use client"

import { useEffect, useMemo, useState } from "react"
import { IslandPicker } from "@/components/island-picker"
import { ThemeToggle } from "@/components/theme-toggle"
import { PrayerList } from "@/components/prayer-list"
import { Skeleton } from "@/components/ui/skeleton"
import { DEFAULT_ISLAND_ID } from "@/lib/islands"
import { formatHijriDate, formatGregorianDate } from "@/lib/date-utils"
import { usePrayerTimes } from "@/lib/use-prayer-times"
import { PRAYER_ORDER, type DayTimes, type PrayerKey } from "@/lib/prayer-times"

const STORAGE_KEY = "nv:island"

// Safely parses "HH:MM AM/PM" string into a local JavaScript Date object
function parseTimeToToday(timeStr: string, referenceDate: Date): Date {
  const [time, modifier] = timeStr.split(" ")
  let [hoursStr, minutesStr] = time.split(":")
  let hours = parseInt(hoursStr, 10)
  const minutes = parseInt(minutesStr, 10)

  if (modifier === "PM" && hours < 12) hours += 12
  if (modifier === "AM" && hours === 12) hours = 0

  const date = new Date(referenceDate)
  date.setHours(hours, minutes, 0, 0)
  return date
}

function computeNextPrayer(times: DayTimes, now: Date) {
  const calculatedTimes = PRAYER_ORDER.map((key) => ({
    key,
    label: key.charAt(0).toUpperCase() + key.slice(1),
    date: parseTimeToToday(times[key], now),
  }))

  let current: { key: PrayerKey; label: string; date: Date } | null = null
  let next: { key: PrayerKey; label: string; date: Date } | null = null
  let tomorrow = false

  for (let i = 0; i < calculatedTimes.length; i++) {
    const p = calculatedTimes[i]
    const nextP = calculatedTimes[(i + 1) % calculatedTimes.length]

    if (now >= p.date && (now < nextP.date || i === calculatedTimes.length - 1)) {
      current = p
      next = nextP
      if (i === calculatedTimes.length - 1) {
        tomorrow = true
      }
      break
    }
  }

  if (!current) {
    current = calculatedTimes[calculatedTimes.length - 1]
    next = calculatedTimes[0]
  }

  let targetTime = new Date(next.date)
  if (tomorrow || targetTime < now) {
    targetTime.setDate(targetTime.getDate() + 1)
  }

  const msUntilNext = targetTime.getTime() - now.getTime()

  return { current, next, msUntilNext, tomorrow }
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return "00:00:00"
  const hrs = Math.floor(ms / 3600000).toString().padStart(2, '0')
  const mins = Math.floor((ms % 3600000) / 60000).toString().padStart(2, '0')
  const secs = Math.floor((ms % 60000) / 1000).toString().padStart(2, '0')
  return `${hrs}:${mins}:${secs}`
}

export function PrayerDashboard() {
  const [islandId, setIslandId] = useState<number>(DEFAULT_ISLAND_ID)
  const [now, setNow] = useState<Date>(() => new Date())

  useEffect(() => {
    const saved = Number(localStorage.getItem(STORAGE_KEY))
    if (saved) setIslandId(saved)
  }, [])

  function handleChange(id: number) {
    setIslandId(id)
    localStorage.setItem(STORAGE_KEY, String(id))
  }

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(t)
  }, [])

  const { data, isLoading, error } = usePrayerTimes(islandId)

  const nextInfo = useMemo(
    () => (data ? computeNextPrayer(data.times, now) : null),
    [data, now],
  )

  const hijri = useMemo(() => formatHijriDate(now), [now])
  const gregorian = useMemo(() => formatGregorianDate(now), [now])

  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
      <header className="flex items-start justify-between gap-4">
        <div>
          <p className="font-serif text-xl leading-none text-primary">Namaadhu Vaguthu</p>
          <p className="mt-1 text-sm text-muted-foreground">Maldives Prayer Times</p>
        </div>
        <ThemeToggle />
      </header>

      <IslandPicker value={islandId} onChange={handleChange} />

      <section
        aria-label="Next prayer countdown"
        className="overflow-hidden rounded-3xl border border-primary/20 bg-card p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-col gap-1 text-center">
          <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
            {nextInfo?.tomorrow ? "Next prayer (tomorrow)" : "Time until"}
          </p>
          {isLoading || !nextInfo?.next ? (
            <Skeleton className="mx-auto mt-2 h-12 w-48" />
          ) : (
            <>
              <h1 className="font-serif text-4xl font-semibold text-foreground sm:text-5xl">
                {nextInfo.next.label}
              </h1>
              <p className="mt-3 font-mono text-5xl font-bold tabular-nums text-primary sm:text-6xl">
                {formatCountdown(nextInfo.msUntilNext)}
              </p>
            </>
          )}
        </div>

        <div className="mt-6 flex flex-col items-center gap-1 border-t border-border pt-5 text-center">
          <p className="font-serif text-lg text-foreground">{hijri}</p>
          <p className="text-sm text-muted-foreground">{gregorian}</p>
          {data && (
            <p className="mt-1 text-xs text-muted-foreground">
              {data.island.name} · {data.island.atoll}
            </p>
          )}
        </div>
      </section>

      <section aria-label="Prayer schedule" className="flex flex-col gap-3">
        {error ? (
          <p className="rounded-2xl border border-destructive/30 bg-destructive/10 px-5 py-4 text-sm text-foreground">
            Couldn&apos;t load prayer times for this island. Please try again.
          </p>
        ) : isLoading || !data || !nextInfo ? (
          <div className="grid gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[76px] w-full rounded-2xl" />
            ))}
          </div>
        ) : (
          <PrayerList
            times={data.times}
            nextKey={nextInfo.next?.key}
            currentKey={nextInfo.current?.key}
          />
        )}
      </section>

      <footer className="mt-auto pt-4 text-center text-xs text-muted-foreground">
        <p>Times follow the official Maldives Ministry of Islamic Affairs timetable.</p>
        <p className="mt-1">Maldives Standard Time (UTC+5)</p>
      </footer>
    </main>
  )
}
