// Hijri date formatting using the Intl Islamic (Umm al-Qura) calendar.
export function formatHijriDate(date: Date): string {
  try {
    return new Intl.DateTimeFormat("en-TN-u-ca-islamic-umalqura", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Indian/Maldives",
    }).format(date)
  } catch {
    return ""
  }
}

export function formatGregorianDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Indian/Maldives",
  }).format(date)
}

// Converts "HH:MM" (24h) to a 12h display string, e.g. "04:57 AM".
export function to12Hour(time: string): { time: string; period: string } {
  const [hStr, mStr] = time.split(":")
  let h = Number(hStr)
  const m = mStr ?? "00"
  const period = h >= 12 ? "PM" : "AM"
  h = h % 12
  if (h === 0) h = 12
  return { time: `${h}:${m.padStart(2, "0")}`, period }
}
