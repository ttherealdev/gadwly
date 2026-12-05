/**
 * Prayer-time engine shared by the web app, the server cron and the mobile
 * app. Pure TypeScript on top of adhan-js: no network, works offline.
 * Keep this file free of Next.js / React Native imports.
 */
import {
  CalculationMethod,
  Coordinates,
  Madhab,
  PrayerTimes,
  Qibla,
  type CalculationParameters,
} from "adhan";

export const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
export type PrayerKey = (typeof PRAYERS)[number];
export type TimeKey = PrayerKey | "Sunrise";
export const TIME_KEYS: readonly TimeKey[] = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];

export const CALC_METHODS = [
  "Egyptian",
  "UmmAlQura",
  "MuslimWorldLeague",
  "Karachi",
  "Dubai",
  "Kuwait",
  "Qatar",
  "MoonsightingCommittee",
  "NorthAmerica",
  "Singapore",
  "Turkey",
  "Tehran",
] as const;
export type CalcMethod = (typeof CALC_METHODS)[number];

export const MADHABS = ["Shafi", "Hanafi"] as const;
export type MadhabName = (typeof MADHABS)[number];

export type PrayerSettings = {
  latitude: number;
  longitude: number;
  method?: string | null;
  madhab?: string | null;
};

export type DayTimes = Record<TimeKey, Date>;

function params(method?: string | null, madhab?: string | null): CalculationParameters {
  const name = (CALC_METHODS as readonly string[]).includes(method ?? "")
    ? (method as CalcMethod)
    : "Egyptian";
  const p = CalculationMethod[name]();
  p.madhab = madhab === "Hanafi" ? Madhab.Hanafi : Madhab.Shafi;
  return p;
}

/**
 * Prayer times for the calendar day that contains `date` *at the given
 * coordinates*. adhan uses the date's local Y/M/D, so pass a Date whose
 * local calendar day is the day you want.
 */
export function getDayTimes(s: PrayerSettings, date = new Date()): DayTimes {
  const pt = new PrayerTimes(new Coordinates(s.latitude, s.longitude), date, params(s.method, s.madhab));
  return {
    Fajr: pt.fajr,
    Sunrise: pt.sunrise,
    Dhuhr: pt.dhuhr,
    Asr: pt.asr,
    Maghrib: pt.maghrib,
    Isha: pt.isha,
  };
}

/** Same as getDayTimes, but for a Y/M/D given explicitly (server side, any time zone). */
export function getTimesForYmd(s: PrayerSettings, y: number, m: number, d: number): DayTimes {
  return getDayTimes(s, new Date(y, m - 1, d, 12));
}

/** The next prayer strictly after `now`, rolling over to tomorrow's Fajr after Isha. */
export function getNextPrayer(s: PrayerSettings, now = new Date()): { key: PrayerKey; at: Date } {
  const today = getDayTimes(s, now);
  for (const key of PRAYERS) {
    if (today[key].getTime() > now.getTime()) return { key, at: today[key] };
  }
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return { key: "Fajr", at: getDayTimes(s, tomorrow).Fajr };
}

/** The prayer whose time has most recently started (null before today's Fajr). */
export function getCurrentPrayer(s: PrayerSettings, now = new Date()): PrayerKey | null {
  const t = getDayTimes(s, now);
  let current: PrayerKey | null = null;
  for (const key of PRAYERS) if (t[key].getTime() <= now.getTime()) current = key;
  return current;
}

/** Degrees clockwise from true north towards the Kaaba. */
export function getQibla(latitude: number, longitude: number): number {
  return Qibla(new Coordinates(latitude, longitude));
}

/** Every prayer instant in the next `days` days (used to schedule local notifications). */
export function upcomingPrayers(s: PrayerSettings, days = 7, from = new Date()) {
  const out: { key: PrayerKey; at: Date }[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(from);
    d.setDate(d.getDate() + i);
    const t = getDayTimes(s, d);
    for (const key of PRAYERS) if (t[key].getTime() > from.getTime()) out.push({ key, at: t[key] });
  }
  return out;
}

export function formatClock(date: Date, locale: string, timeZone?: string) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar" : "en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  }).format(date);
}

/** Hijri date string, e.g. "١٤ جمادى الآخرة ١٤٤٨ هـ". */
export function formatHijri(date: Date, locale: string) {
  try {
    return new Intl.DateTimeFormat(locale === "ar" ? "ar-u-ca-islamic-umalqura" : "en-u-ca-islamic-umalqura", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  } catch {
    return "";
  }
}

export const PRAYER_LABELS: Record<"ar" | "en", Record<TimeKey, string>> = {
  ar: { Fajr: "الفجر", Sunrise: "الشروق", Dhuhr: "الظهر", Asr: "العصر", Maghrib: "المغرب", Isha: "العشاء" },
  en: { Fajr: "Fajr", Sunrise: "Sunrise", Dhuhr: "Dhuhr", Asr: "Asr", Maghrib: "Maghrib", Isha: "Isha" },
};
