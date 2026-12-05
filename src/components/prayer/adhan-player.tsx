"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { usePrayer } from "@/hooks/use-prayer";
import { usePreferences } from "@/hooks/use-preferences";
import { installAudioUnlock, playAdhan, stopAdhan } from "@/lib/audio";
import { PRAYERS, type PrayerKey } from "@/shared/prayer";

const FIELD = {
  Fajr: "notifyFajr",
  Dhuhr: "notifyDhuhr",
  Asr: "notifyAsr",
  Maghrib: "notifyMaghrib",
  Isha: "notifyIsha",
} as const;

/**
 * Lives in the app layout. While any page is open it:
 *  - plays the adhan at each enabled prayer time (and when a push arrives),
 *  - shows a sticky toast with a Stop button,
 *  - shows a heads-up toast N minutes before, if configured.
 * Closed-tab delivery is the server cron + web push (see /api/cron/prayer-check).
 */
export function AdhanPlayer() {
  const t = useTranslations("prayer");
  const tp = useTranslations("prayers");
  const { data: prefs } = usePreferences();
  const { times, now } = usePrayer();
  const fired = useRef(new Set<string>());
  const lastTick = useRef<number>(0);

  useEffect(() => installAudioUnlock(), []);

  const announce = useRef<(p: PrayerKey) => void>(() => {});
  useEffect(() => {
    announce.current = (prayer: PrayerKey) => {
      const key = `adhan:${new Date().toDateString()}:${prayer}`;
      if (fired.current.has(key)) return;
      fired.current.add(key);
      const name = tp(prayer);
      const sound = prefs?.notificationSoundOn ?? true;
      const show = (blocked: boolean) =>
        toast(t("adhanNow", { prayer: name }), {
          id: key,
          duration: blocked ? 30_000 : 180_000,
          description: blocked ? t("tapToPlay") : t("adhanPlaying"),
          action: blocked
            ? { label: t("play"), onClick: () => void playAdhan() }
            : { label: t("stop"), onClick: () => stopAdhan() },
          onDismiss: () => stopAdhan(),
        });
      if (sound) void playAdhan().then((ok) => show(!ok));
      else show(false);
    };
  });

  // Clock-driven: fire when a prayer instant is crossed between two ticks.
  useEffect(() => {
    if (!times || !prefs?.prayerNotifyEnabled) return;
    const n = now.getTime();
    const prev = lastTick.current || n;
    lastTick.current = n;
    for (const p of PRAYERS) {
      if (!prefs[FIELD[p]]) continue;
      const at = times[p].getTime();
      if (at > prev && at <= n && n - at < 60_000) announce.current(p);
      if (prefs.prayerReminderMin > 0) {
        const r = at - prefs.prayerReminderMin * 60_000;
        const key = `remind:${new Date().toDateString()}:${p}`;
        if (r > prev && r <= n && !fired.current.has(key)) {
          fired.current.add(key);
          toast.info(t("reminder", { prayer: tp(p), minutes: prefs.prayerReminderMin }), { duration: 15_000 });
        }
      }
    }
  }, [now, times, prefs, t, tp]);

  // Push-driven: the service worker forwards pushes to open tabs.
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const onMsg = (e: MessageEvent) => {
      const p = e.data?.payload;
      if (e.data?.type === "push" && p?.kind === "adhan" && PRAYERS.includes(p.prayer)) announce.current(p.prayer);
    };
    navigator.serviceWorker.addEventListener("message", onMsg);
    return () => navigator.serviceWorker.removeEventListener("message", onMsg);
  }, []);

  return null;
}
