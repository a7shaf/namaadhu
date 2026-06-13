import { PrayerDashboard } from "@/components/prayer-dashboard"

export default function Page() {
  return (
    <div className="relative min-h-dvh bg-background">
      {/* Subtle ocean ambiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-80 bg-gradient-to-b from-primary/10 to-transparent"
      />
      <PrayerDashboard />
    </div>
  )
}
