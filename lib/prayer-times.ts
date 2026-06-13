import { DEFAULT_ISLAND_ID } from "./islands"

export type PrayerKey = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha"

export type DayTimes = {
  day: number
  month: number
  fajr: string
  sunrise: string
  dhuhr: string
  asr: string
  maghrib: string
  isha: string
}

export const PRAYER_ORDER: { key: PrayerKey; label: string }[] = [
  { key: "fajr", label: "Fajr" },
  { key: "sunrise", label: "Sunrise" },
  { key: "dhuhr", label: "Dhuhr" },
  { key: "asr", label: "Asr" },
  { key: "maghrib", label: "Maghrib" },
  { key: "isha", label: "Isha" },
]

const BASE_URL = "https://raw.githubusercontent.com/WovenCoast/prayertimes-db/main/csv"

function parseCsv(text: string): DayTimes[] {
  const rows: DayTimes[] = []
  for (const line of text.split("\n")) {
    const parts = line.trim().split(",")
    if (parts.length < 8) continue
    const [day, month, fajr, sunrise, dhuhr, asr, maghrib, isha] = parts
    const d = Number(day)
    const m = Number(month)
    if (!Number.isFinite(d) || !Number.isFinite(m)) continue
    rows.push({ day: d, month: m, fajr, sunrise, dhuhr, asr, maghrib, isha })
  }
  return rows
}

export async function fetchIslandYear(islandId: number): Promise<DayTimes[]> {
  const urls = [`${BASE_URL}/${islandId}.csv`]
  if (islandId !== DEFAULT_ISLAND_ID) urls.push(`${BASE_URL}/${DEFAULT_ISLAND_ID}.csv`)

  for (const url of urls) {
    try {
      const res = await fetch(url, { next: { revalidate: 86400 } })
      if (!res.ok) continue
      const text = await res.text()
      const rows = parseCsv(text)
      if (rows.length > 0) return rows
    } catch {
      // try next url
    }
  }
  return []
}

export function findDay(rows: DayTimes[], day: number, month: number): DayTimes | undefined {
  return rows.find((r) => r.day === day && r.month === month)
}
