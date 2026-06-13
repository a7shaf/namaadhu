import { NextResponse } from "next/server"
import { fetchIslandYear, findDay, PRAYER_ORDER } from "@/lib/prayer-times"
import { getIsland, DEFAULT_ISLAND_ID } from "@/lib/islands"

// Maldives Standard Time is UTC+5 (no DST).
function maldivesNow() {
  const now = new Date()
  const utc = now.getTime() + now.getTimezoneOffset() * 60000
  return new Date(utc + 5 * 3600000)
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const islandId = Number(searchParams.get("island")) || DEFAULT_ISLAND_ID
  const island = getIsland(islandId) ?? getIsland(DEFAULT_ISLAND_ID)!

  const mvNow = maldivesNow()
  const day = mvNow.getUTCDate()
  const month = mvNow.getUTCMonth() + 1

  const rows = await fetchIslandYear(island.id)
  const today = findDay(rows, day, month)

  if (!today) {
    return NextResponse.json({ error: "No data available" }, { status: 503 })
  }

  const times = PRAYER_ORDER.map(({ key, label }) => ({
    key,
    label,
    time: today[key],
  }))

  return NextResponse.json({
    island: { id: island.id, atoll: island.atoll, name: island.name },
    date: { day, month, iso: `${mvNow.getUTCFullYear()}-${month}-${day}` },
    times,
  })
}
