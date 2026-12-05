import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type Locale = "ar" | "en";

/** "HH:mm" -> minutes since midnight. */
export function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** Human duration from minutes, localized ("ساعتان و١٥ دقيقة" / "2h 15m"). */
export function formatMinutes(total: number, locale: string) {
  const hrs = Math.floor(total / 60);
  const mins = Math.round(total % 60);
  if (locale === "ar") {
    const nf = new Intl.NumberFormat("ar");
    const parts: string[] = [];
    if (hrs) parts.push(hrs === 1 ? "ساعة" : hrs === 2 ? "ساعتان" : `${nf.format(hrs)} ${hrs <= 10 ? "ساعات" : "ساعة"}`);
    if (mins) parts.push(`${nf.format(mins)} دقيقة`);
    return parts.join(" و") || "0 دقيقة";
  }
  const parts: string[] = [];
  if (hrs) parts.push(`${hrs}h`);
  if (mins) parts.push(`${mins}m`);
  return parts.join(" ") || "0m";
}

export function formatDuration(start: string, end: string, locale: string) {
  let diff = toMinutes(end) - toMinutes(start);
  if (diff < 0) diff += 24 * 60;
  return formatMinutes(diff, locale);
}

/** Countdown like "02:14:09" (or "14:09" under an hour). */
export function formatCountdown(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${p(h)}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
}

export function humanTimeUntil(target: Date, now = new Date()) {
  const days = Math.ceil((target.getTime() - now.getTime()) / 86_400_000);
  if (days <= 0) return { unit: "today" as const };
  if (days <= 10) return { unit: "days" as const, value: days };
  if (days <= 45) return { unit: "weeks" as const, value: Math.round(days / 7) };
  const months = target.getMonth() - now.getMonth() + 12 * (target.getFullYear() - now.getFullYear());
  const dom = target.getDate();
  const half: "early" | "mid" | "late" = dom <= 10 ? "early" : dom <= 20 ? "mid" : "late";
  return { unit: "months" as const, value: months, half };
}

export function uuid() {
  return crypto.randomUUID();
}
