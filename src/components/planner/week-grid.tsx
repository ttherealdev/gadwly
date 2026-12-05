"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { dateOfSlot, isActiveWeekday, isFilled, rowStreak } from "@/shared/planner";
import { getDayTimes, type PrayerSettings } from "@/shared/prayer";
import { PlanCell } from "./cells";
import { RowLabel } from "./row-label";
import { GROUP_ICON, GROUP_TINT } from "./meta";
import { entryMap, groupRows } from "./grid-helpers";
import type { PlanData, PlanRowData } from "./use-plan";
import type { RowGroup } from "@/shared/planner";

type Props = {
  plan: PlanData;
  week: number;
  today: number;
  prayer: PrayerSettings | null;
  onSet: (rowId: string, slot: number, value: string | null) => void;
  onEditRow: (row: PlanRowData) => void;
  onDeleteRow: (row: PlanRowData) => void;
  onMoveRow: (row: PlanRowData, dir: -1 | 1) => void;
  onAddRow: (group: RowGroup) => void;
};

/** Desktop/tablet: rows × 7 day columns for one week, grouped into sections. */
export function WeekGrid({ plan, week, today, prayer, onSet, onEditRow, onDeleteRow, onMoveRow, onAddRow }: Props) {
  const t = useTranslations("planner");
  const tg = useTranslations("planner.groups");
  const locale = useLocale();
  const fmtDay = new Intl.DateTimeFormat(locale === "ar" ? "ar" : "en-US", { weekday: "short", timeZone: "UTC" });
  const fmtDate = new Intl.DateTimeFormat(locale === "ar" ? "ar" : "en-US", { day: "numeric", month: "numeric", timeZone: "UTC" });
  const days = Array.from({ length: 7 }, (_, i) => week * 7 + i);
  const groups = useMemo(() => groupRows(plan.rows), [plan.rows]);
  const ordered = plan.rows;

  // Prayer times shown under prayer rows: today's if this week contains today, else the week's first day.
  const refSlot = today >= week * 7 && today < week * 7 + 7 ? today : week * 7;
  const refDate = dateOfSlot(plan.startDate, refSlot);
  const refMs = refDate.getTime();
  const times = useMemo(() => {
    if (!prayer) return null;
    const d = new Date(refMs);
    return getDayTimes(prayer, new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12));
  }, [prayer, refMs]);

  return (
    <div className="overflow-x-auto rounded-xl border-[2.5px] border-ink bg-card shadow-brutal">
      <table className="w-full min-w-[760px] border-separate border-spacing-0 text-sm">
        <thead>
          <tr>
            <th className="sticky start-0 z-20 w-60 border-b border-border bg-card px-4 py-3 text-start text-xs font-bold text-muted-foreground">
              {t("item")}
            </th>
            {days.map((slot) => {
              const d = dateOfSlot(plan.startDate, slot);
              const isToday = slot === today;
              return (
                <th key={slot} className="border-b border-border px-1 py-2 text-center">
                  <div className={cn("mx-auto w-14 rounded-md border-2 border-transparent py-1", isToday && "border-ink bg-secondary text-night shadow-brutal-sm")}>
                    <div className="text-xs font-black">{fmtDay.format(d)}</div>
                    <div className={cn("text-[11px]", isToday ? "opacity-85" : "text-muted-foreground")}>{fmtDate.format(d)}</div>
                  </div>
                </th>
              );
            })}
            <th className="w-16 border-b border-border px-2 text-center text-xs font-bold text-muted-foreground">{t("weekTotal")}</th>
          </tr>
        </thead>
        <tbody>
          {groups.map(({ group, rows }) => {
            const Icon = GROUP_ICON[group];
            return (
              <GroupRows key={group}>
                <tr>
                  <td colSpan={9} className="sticky start-0 border-y-2 border-ink bg-muted px-4 py-2">
                    <div className="flex items-center gap-2">
                      <span className={cn("grid size-6 place-items-center rounded-lg", GROUP_TINT[group])}>
                        <Icon className="size-3.5" />
                      </span>
                      <span className="text-sm font-black">{tg(group)}</span>
                      <button
                        type="button"
                        onClick={() => onAddRow(group)}
                        className="ms-auto flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-semibold text-muted-foreground hover:bg-card hover:text-foreground"
                      >
                        <Plus className="size-3.5" /> {t("add")}
                      </button>
                    </div>
                  </td>
                </tr>
                {rows.map((row) => {
                  const map = entryMap(row);
                  const idx = ordered.indexOf(row);
                  const filledCount =
                    row.cadence === "WEEKLY"
                      ? Number(isFilled(row.kind, map.get(week), row.target))
                      : days.filter((s) => isFilled(row.kind, map.get(s), row.target)).length;
                  const dueCount = row.cadence === "WEEKLY" ? 1 : days.filter((_, i) => isActiveWeekday(row.weekdays, i)).length;
                  return (
                    <tr key={row.id} className="group/row hover:bg-muted/30">
                      <td className="sticky start-0 z-10 border-b border-border/60 bg-card px-4 py-2 group-hover/row:bg-muted/30">
                        <RowLabel
                          row={row}
                          times={times}
                          streak={rowStreak(row as never, row.entries.map((e) => ({ ...e, rowId: row.id })), today)}
                          onEdit={() => onEditRow(row)}
                          onDelete={() => onDeleteRow(row)}
                          onMove={(dir) => onMoveRow(row, dir)}
                          canUp={idx > 0}
                          canDown={idx < ordered.length - 1}
                        />
                      </td>
                      {row.cadence === "WEEKLY" ? (
                        <td colSpan={7} className="border-b border-border/60 px-2 py-2">
                          <div className="flex justify-center">
                            <div className={cn(row.kind === "TEXT" && "w-full max-w-md [&>button]:max-w-none")}>
                              <PlanCell
                                kind={row.kind}
                                value={map.get(week) ?? null}
                                target={row.target}
                                unit={row.unit}
                                label={`${row.label} · ${t("weekN", { n: week + 1 })}`}
                                onChange={(v) => onSet(row.id, week, v)}
                              />
                            </div>
                          </div>
                        </td>
                      ) : (
                        days.map((slot, i) => (
                          <td key={slot} className={cn("border-b border-border/60 px-1 py-2 text-center", slot === today && "bg-secondary/25")}>
                            <div className="flex justify-center">
                              <PlanCell
                                kind={row.kind}
                                value={map.get(slot) ?? null}
                                target={row.target}
                                unit={row.unit}
                                isToday={slot === today}
                                disabled={!isActiveWeekday(row.weekdays, i)}
                                label={`${row.label} · ${fmtDay.format(dateOfSlot(plan.startDate, slot))}`}
                                onChange={(v) => onSet(row.id, slot, v)}
                              />
                            </div>
                          </td>
                        ))
                      )}
                      <td className="border-b border-border/60 px-2 text-center">
                        <span
                          className={cn(
                            "tabular text-xs font-bold",
                            filledCount >= dueCount && dueCount > 0 ? "rounded border-2 border-ink bg-success px-1 text-night" : "text-muted-foreground",
                          )}
                        >
                          {filledCount}/{dueCount}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </GroupRows>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function GroupRows({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
