"use client";

import { useMemo } from "react";
import { usePreferences } from "./use-preferences";
import { useNow } from "./use-now";
import { getDayTimes, getNextPrayer, getCurrentPrayer, type PrayerSettings } from "@/shared/prayer";

export function usePrayerSettings(): { settings: PrayerSettings | null; loading: boolean; cityLabel: string | null } {
  const { data: prefs, isLoading } = usePreferences();
  const settings = useMemo<PrayerSettings | null>(
    () =>
      prefs?.latitude != null && prefs?.longitude != null
        ? { latitude: prefs.latitude, longitude: prefs.longitude, method: prefs.calcMethod, madhab: prefs.madhab }
        : null,
    [prefs],
  );
  return { settings, loading: isLoading, cityLabel: prefs?.cityLabel ?? null };
}

/** Today's times + next/current prayer, recomputed each second (cheap: pure math, no network). */
export function usePrayer() {
  const { settings, loading, cityLabel } = usePrayerSettings();
  const now = useNow(1000);
  const dayKey = now.toDateString();
  const times = useMemo(() => (settings ? getDayTimes(settings, new Date(dayKey)) : null), [settings, dayKey]);
  const next = settings ? getNextPrayer(settings, now) : null;
  const current = settings ? getCurrentPrayer(settings, now) : null;
  return { settings, loading, cityLabel, times, next, current, now };
}
