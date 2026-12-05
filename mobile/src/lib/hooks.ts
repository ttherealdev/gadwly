import { useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "./trpc";
import { useI18n } from "./i18n";
import { schedulePrayers } from "./notifications";
import { getCurrentPrayer, getDayTimes, getNextPrayer, type PrayerSettings } from "@shared/prayer";

export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

export function usePrefs() {
  const trpc = useTRPC();
  return useQuery({ ...trpc.preferences.get.queryOptions(), staleTime: 5 * 60_000 });
}

export function usePrayerSettings(): PrayerSettings | null {
  const { data: p } = usePrefs();
  return useMemo(
    () => (p?.latitude != null && p.longitude != null ? { latitude: p.latitude, longitude: p.longitude, method: p.calcMethod, madhab: p.madhab } : null),
    [p],
  );
}

export function usePrayer() {
  const settings = usePrayerSettings();
  const now = useNow(1000);
  const day = now.toDateString();
  const times = useMemo(() => (settings ? getDayTimes(settings, new Date(day)) : null), [settings, day]);
  return {
    settings,
    times,
    now,
    next: settings ? getNextPrayer(settings, now) : null,
    current: settings ? getCurrentPrayer(settings, now) : null,
  };
}

/** Keeps the device's local adhan schedule in sync with preferences (on change + when the app returns to foreground). */
export function usePrayerScheduler() {
  const { data: prefs } = usePrefs();
  const settings = usePrayerSettings();
  const { lang } = useI18n();
  const latest = useRef({ prefs, settings, lang });
  useEffect(() => {
    latest.current = { prefs, settings, lang };
  });

  useEffect(() => {
    if (!prefs) return;
    void schedulePrayers(settings, prefs, lang).catch((e) => console.warn("[notifications]", e));
  }, [prefs, settings, lang]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      const { prefs: p, settings: st, lang: l } = latest.current;
      if (s === "active" && p) void schedulePrayers(st, p, l).catch(() => {});
    });
    return () => sub.remove();
  }, []);
}

export function toYmd(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
