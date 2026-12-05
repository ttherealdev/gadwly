/**
 * Planner date math, shared by server, web and mobile. A plan starts on a
 * date (Week 1, day 1) and runs `weeks` weeks. DAILY rows store one entry per
 * day ("slot" = day index from start), WEEKLY rows one per week.
 */

export const PLAN_COLORS = ["blue", "green", "violet", "amber", "rose", "cyan"] as const;
export type PlanColor = (typeof PLAN_COLORS)[number];

export const ROW_KINDS = ["CHECK", "TEXT", "NUMBER"] as const;
export const ROW_GROUPS = ["PRAYER", "LESSON", "SUBJECT", "HABIT", "TASK"] as const;
export const ROW_CADENCES = ["DAILY", "WEEKLY"] as const;
export type RowKind = (typeof ROW_KINDS)[number];
export type RowGroup = (typeof ROW_GROUPS)[number];
export type RowCadence = (typeof ROW_CADENCES)[number];

export const ALL_DAYS_MASK = 0b1111111;

/** "YYYY-MM-DD" for a Date's local calendar day. */
export function toYmd(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Parse "YYYY-MM-DD" (or a Date stored as UTC midnight) into a UTC-midnight timestamp. */
function utcDay(v: string | Date) {
  if (typeof v === "string") {
    const [y, m, d] = v.slice(0, 10).split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  }
  return Date.UTC(v.getUTCFullYear(), v.getUTCMonth(), v.getUTCDate());
}

/** Whole days from the plan's start to `ymd` (negative before the start). */
export function dayIndex(startDate: string | Date, ymd: string) {
  return Math.round((utcDay(ymd) - utcDay(startDate)) / 86_400_000);
}

/** The calendar date (UTC midnight) of a given day index. */
export function dateOfSlot(startDate: string | Date, slot: number) {
  return new Date(utcDay(startDate) + slot * 86_400_000);
}

export function weekOfDay(day: number) {
  return Math.floor(day / 7);
}

/** Is a DAILY row active on the n-th day of its week (0..6)? */
export function isActiveWeekday(mask: number, dayOfWeek: number) {
  return (mask & (1 << dayOfWeek)) !== 0;
}

export function isFilled(kind: RowKind, value: string | undefined | null, target?: number | null) {
  if (value == null || value === "") return false;
  if (kind === "CHECK") return value === "1";
  if (kind === "NUMBER") {
    const n = Number(value);
    return Number.isFinite(n) && (target ? n >= target : n > 0);
  }
  return value.trim().length > 0;
}

type RowLike = { id: string; kind: RowKind; cadence: RowCadence; weekdays: number; target: number | null };
type EntryLike = { rowId: string; slot: number; value: string };

/**
 * Completion for one week of a plan, as { done, total }. Only counts cells
 * that are due (active weekdays, and not in the future when `uptoDay` is set).
 */
export function weekProgress(rows: RowLike[], entries: EntryLike[], week: number, uptoDay?: number) {
  const byKey = new Map(entries.map((e) => [`${e.rowId}:${e.slot}`, e.value]));
  let done = 0;
  let total = 0;
  for (const row of rows) {
    if (row.cadence === "WEEKLY") {
      if (uptoDay != null && week * 7 > uptoDay) continue;
      total++;
      if (isFilled(row.kind, byKey.get(`${row.id}:${week}`), row.target)) done++;
      continue;
    }
    for (let d = 0; d < 7; d++) {
      const slot = week * 7 + d;
      if (uptoDay != null && slot > uptoDay) break;
      if (!isActiveWeekday(row.weekdays, d)) continue;
      total++;
      if (isFilled(row.kind, byKey.get(`${row.id}:${slot}`), row.target)) done++;
    }
  }
  return { done, total };
}

/** Consecutive days (ending today, or yesterday if today is still open) where a row was filled. */
export function rowStreak(row: RowLike, entries: EntryLike[], today: number) {
  if (row.cadence !== "DAILY") return 0;
  const filled = new Set(
    entries.filter((e) => e.rowId === row.id && isFilled(row.kind, e.value, row.target)).map((e) => e.slot),
  );
  let d = filled.has(today) ? today : today - 1;
  let streak = 0;
  while (d >= 0) {
    if (!isActiveWeekday(row.weekdays, d % 7)) {
      d--;
      continue;
    }
    if (!filled.has(d)) break;
    streak++;
    d--;
  }
  return streak;
}

/* ---------------- Timetable ↔ planner link ---------------- */

export const WEEKDAY_KEYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const; // JS getDay() order
export type WeekdayKey = (typeof WEEKDAY_KEYS)[number];

/** Normalized timetable title used as the link key ("  Physics " -> "physics"). */
export function scheduleKeyOf(title: string) {
  return title.trim().replace(/\s+/g, " ").toLowerCase();
}

/** JS weekday (0 = Sunday) of the n-th day of a plan week. */
export function jsWeekdayOfPlanDay(startDate: string | Date, dayOfWeek: number) {
  return dateOfSlot(startDate, dayOfWeek).getUTCDay();
}

/** Weekday bitmask (bit 0 = plan's first weekday) for the timetable days a class meets on. */
export function maskFromScheduleDays(startDate: string | Date, days: WeekdayKey[]) {
  let mask = 0;
  for (let d = 0; d < 7; d++) {
    if (days.includes(WEEKDAY_KEYS[jsWeekdayOfPlanDay(startDate, d)])) mask |= 1 << d;
  }
  return mask;
}

/** CHECK rows can also be explicitly marked "missed" (e.g. skipped class). */
export const MISSED = "0";
