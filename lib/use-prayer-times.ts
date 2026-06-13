'use client';

import { useState, useEffect } from 'react';
import { type DayTimes, type PrayerKey, PRAYER_ORDER } from './prayer-times';

function parseTimeToToday(timeStr: string): Date {
  const [time, modifier] = timeStr.split(' ');
  let [hoursStr, minutesStr] = time.split(':');
  let hours = parseInt(hoursStr, 10);
  const minutes = parseInt(minutesStr, 10);

  if (modifier === 'PM' && hours < 12) hours += 12;
  if (modifier === 'AM' && hours === 12) hours = 0;

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
}

export interface PrayerStatus {
  key: PrayerKey;
  label: string;
  timeString: string;
  isCurrent: boolean;
  isNext: boolean;
}

export function usePrayerTimes(prayerTimes: DayTimes | null) {
  const [currentPrayer, setCurrentPrayer] = useState<PrayerStatus | null>(null);
  const [nextPrayer, setNextPrayer] = useState<PrayerStatus | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<string>('00:00:00');

  useEffect(() => {
    if (!prayerTimes) return;

    const updateCountdown = () => {
      const now = new Date();
      let current: PrayerStatus | null = null;
      let next: PrayerStatus | null = null;

      // Map prayer times to actual local Date objects
      const calculatedTimes = PRAYER_ORDER.map((key) => ({
        key,
        label: key.charAt(0).toUpperCase() + key.slice(1),
        timeString: prayerTimes[key],
        date: parseTimeToToday(prayerTimes[key])
      }));

      // Find the active and upcoming prayer based on local client time
      for (let i = 0; i < calculatedTimes.length; i++) {
        const p = calculatedTimes[i];
        const nextP = calculatedTimes[(i + 1) % calculatedTimes.length];

        if (now >= p.date && (now < nextP.date || i === calculatedTimes.length - 1)) {
          current = { ...p, isCurrent: true, isNext: false };
          next = { ...nextP, isCurrent: false, isNext: true };
          break;
        }
      }

      // Fallback for before Fajr
      if (!current) {
        current = { ...calculatedTimes[calculatedTimes.length - 1], isCurrent: true, isNext: false };
        next = { ...calculatedTimes[0], isCurrent: false, isNext: true };
      }

      setCurrentPrayer(current);
      setNextPrayer(next);

      // Calculate time difference accurately using the local browser clock
      let targetTime = parseTimeToToday(next.timeString);
      if (targetTime < now) {
        targetTime.setDate(targetTime.getDate() + 1); // Target is tomorrow
      }

      const diffMs = targetTime.getTime() - now.getTime();
      const hrs = Math.floor(diffMs / 3600000).toString().padStart(2, '0');
      const mins = Math.floor((diffMs % 3600000) / 60000).toString().padStart(2, '0');
      const secs = Math.floor((diffMs % 60000) / 1000).toString().padStart(2, '0');

      setTimeRemaining(`${hrs}:${mins}:${secs}`);
    };

    updateCountdown();
    const intervalId = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(intervalId);
  }, [prayerTimes]);

  return { currentPrayer, nextPrayer, timeRemaining };
}
