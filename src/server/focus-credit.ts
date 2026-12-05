import "server-only";
import type { Context } from "./context";
import { dayIndex, scheduleKeyOf } from "@/shared/planner";

type Db = Context["db"];

/** "YYYY-MM-DD" of `now` in an IANA zone (falls back to UTC). */
function ymdIn(timeZone: string | null | undefined, now = new Date()) {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: timeZone ?? "UTC", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

const HOURS_UNIT = /ساع|hour|^h(rs?)?$/i;

/**
 * A completed focus session adds its minutes to every matching NUMBER row in
 * the user's active plans: rows whose focusLabel is "*" or equals the session
 * label, or rows linked to a timetable class with that name.
 * Returns the rows credited (for the UI toast).
 */
export async function creditFocusSession(db: Db, userId: string, sessionId: string) {
  const session = await db.pomodoroSession.findFirst({
    where: { id: sessionId, userId, completed: true },
    select: { label: true, focusMin: true },
  });
  if (!session) return [];
  const label = session.label ? scheduleKeyOf(session.label) : null;

  const [prefs, rows] = await Promise.all([
    db.userPreference.findUnique({ where: { userId }, select: { timezone: true } }),
    db.planRow.findMany({
      where: { kind: "NUMBER", focusLabel: { not: null }, plan: { userId, archived: false } },
      select: {
        id: true,
        label: true,
        unit: true,
        cadence: true,
        focusLabel: true,
        scheduleKey: true,
        plan: { select: { startDate: true, weeks: true } },
      },
    }),
  ]);
  const today = ymdIn(prefs?.timezone);

  const matches = rows.filter((r) => {
    if (r.focusLabel === "*") return true;
    if (!label) return false;
    return scheduleKeyOf(r.focusLabel!) === label || r.scheduleKey === label;
  });

  const credited: string[] = [];
  for (const r of matches) {
    const day = dayIndex(r.plan.startDate, today);
    if (day < 0 || day >= r.plan.weeks * 7) continue;
    const slot = r.cadence === "WEEKLY" ? Math.floor(day / 7) : day;
    const add = r.unit && HOURS_UNIT.test(r.unit.trim()) ? session.focusMin / 60 : session.focusMin;
    const current = await db.planEntry.findUnique({ where: { rowId_slot: { rowId: r.id, slot } }, select: { value: true } });
    const next = Math.round(((Number(current?.value) || 0) + add) * 100) / 100;
    await db.planEntry.upsert({
      where: { rowId_slot: { rowId: r.id, slot } },
      create: { rowId: r.id, slot, value: String(next) },
      update: { value: String(next) },
    });
    credited.push(r.label);
  }
  return credited;
}
