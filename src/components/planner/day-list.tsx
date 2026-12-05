"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { dateOfSlot, isActiveWeekday, isFilled } from "@/shared/planner";
import { getDayTimes, type PrayerSettings } from "@/shared/prayer";
import { PlanCell } from "./cells";
import { RowLabel } from "./row-label";
import { GROUP_ICON, GROUP_TINT } from "./meta";
import { entryMap, groupRows } from "./grid-helpers";
import type { PlanData, PlanRowData } from "./use-plan";

/** Phone view: pick a day of the week, then a big-tap-target checklist for that day. */
export function DayList({
  plan,
  week,
  day,
  onDayChange,
  today,
  prayer,
  onSet,
  onEditRow,
  onDeleteRow,
  onMoveRow,
}: {
  plan: PlanData;
  week: number;
  day: number; // 0..6 within the week
  onDayChange: (d: number) => void;
  today: number;
  prayer: PrayerSettings | null;
  onSet: (rowId: string, slot: number, value: string | null) => void;
  onEditRow: (row: PlanRowData) => void;
  onDeleteRow: (row: PlanRowData) => void;
  onMoveRow: (row: PlanRowData, dir: -1 | 1) => void;
}) {
  const tg = useTranslations("planner.groups");
  const t = useTranslations("planner");
  const locale = useLocale();
  const L = locale === "ar" ? "ar" : "en-US";
  const fmtDay = new Intl.DateTimeFormat(L, { weekday: "short", timeZone: "UTC" });
  const fmtNum = new Intl.DateTimeFormat(L, { day: "numeric", timeZone: "UTC" });
  const slot = week * 7 + day;
  const date = dateOfSlot(plan.startDate, slot);
  const dateMs = date.getTime();
  const times = useMemo(() => {
    if (!prayer) return null;
    const d = new Date(dateMs);
    return getDayTimes(prayer, new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12));
  }, [prayer, dateMs]);
  const groups = useMemo(() => groupRows(plan.rows), [plan.rows]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: 7 }, (_, i) => {
          const s = week * 7 + i;
          const d = dateOfSlot(plan.startDate, s);
          const due = plan.rows.filter((r) => r.cadence === "DAILY" && isActiveWeekday(r.weekdays, i));
          const done = due.filter((r) => isFilled(r.kind, entryMap(r).get(s), r.target)).length;
          const active = i === day;
          return (
            <button
              key={i}
              type="button"
              onClick={() => onDayChange(i)}
              className={cn(
                "relative flex flex-col items-center rounded-lg border-2 py-2 transition-colors",
                active ? "border-ink bg-ink text-background shadow-brutal-sm" : "border-ink/25 bg-card text-foreground",
                s === today && !active && "border-ink bg-secondary",
              )}
            >
              <span className={cn("text-[11px]", active ? "opacity-85" : "text-muted-foreground")}>{fmtDay.format(d)}</span>
              <span className="text-base font-bold">{fmtNum.format(d)}</span>
              <span
                className={cn("mt-1 h-1 w-6 rounded-full", due.length && done === due.length ? "bg-success" : done ? "bg-warning" : active ? "bg-white/30" : "bg-muted")}
              />
            </button>
          );
        })}
      </div>

      {groups.map(({ group, rows }) => {
        const Icon = GROUP_ICON[group];
        return (
          <section key={group} className="rounded-xl border-[2.5px] border-ink bg-card shadow-brutal">
            <header className="flex items-center gap-2 border-b-2 border-ink bg-muted px-4 py-2.5">
              <span className={cn("grid size-6 place-items-center rounded-lg", GROUP_TINT[group])}>
                <Icon className="size-3.5" />
              </span>
              <span className="text-sm font-black">{tg(group)}</span>
            </header>
            <ul className="divide-y divide-border/60">
              {rows.map((row) => {
                const s = row.cadence === "WEEKLY" ? week : slot;
                const off = row.cadence === "DAILY" && !isActiveWeekday(row.weekdays, day);
                const idx = plan.rows.indexOf(row);
                return (
                  <li key={row.id} className={cn("flex items-center gap-3 px-4 py-3", off && "opacity-40")}>
                    <div className="min-w-0 flex-1">
                      <RowLabel
                        row={row}
                        times={times}
                        onEdit={() => onEditRow(row)}
                        onDelete={() => onDeleteRow(row)}
                        onMove={(dir) => onMoveRow(row, dir)}
                        canUp={idx > 0}
                        canDown={idx < plan.rows.length - 1}
                      />
                    </div>
                    <div className={cn(row.kind === "TEXT" ? "w-36" : "")}>
                      <PlanCell
                        kind={row.kind}
                        size="lg"
                        value={entryMap(row).get(s) ?? null}
                        target={row.target}
                        unit={row.unit}
                        disabled={off}
                        label={row.cadence === "WEEKLY" ? `${row.label} · ${t("weekN", { n: week + 1 })}` : row.label}
                        onChange={(v) => onSet(row.id, s, v)}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
