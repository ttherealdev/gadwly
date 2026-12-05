"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { isActiveWeekday, isFilled } from "@/shared/planner";
import { PlanCell } from "./cells";
import { entryMap, groupRows } from "./grid-helpers";
import { GROUP_ICON, GROUP_TINT } from "./meta";
import type { PlanData } from "./use-plan";

/**
 * "Week 1, Week 2, …" matrix: one column per week. DAILY rows show how many
 * due days were done that week (heat-tinted); WEEKLY rows are editable cells
 * (✓ / text / number) right in the overview.
 */
export function OverviewGrid({
  plan,
  today,
  onSet,
  onOpenWeek,
}: {
  plan: PlanData;
  today: number;
  onSet: (rowId: string, slot: number, value: string | null) => void;
  onOpenWeek: (w: number) => void;
}) {
  const t = useTranslations("planner");
  const tg = useTranslations("planner.groups");
  const weeks = Array.from({ length: plan.weeks }, (_, i) => i);
  const currentWeek = Math.floor(today / 7);

  return (
    <div className="overflow-x-auto rounded-xl border-[2.5px] border-ink bg-card shadow-brutal">
      <table className="w-full border-separate border-spacing-0 text-sm" style={{ minWidth: 260 + plan.weeks * 84 }}>
        <thead>
          <tr>
            <th className="sticky start-0 z-20 w-60 border-b border-border bg-card px-4 py-3 text-start text-xs font-bold text-muted-foreground">
              {t("item")}
            </th>
            {weeks.map((w) => (
              <th key={w} className="border-b border-border px-1 py-2">
                <button
                  type="button"
                  onClick={() => onOpenWeek(w)}
                  className={cn(
                    "mx-auto block w-[4.5rem] rounded-xl py-1.5 text-xs font-bold transition-colors hover:bg-muted",
                    w === currentWeek && "border-2 border-ink bg-secondary text-night shadow-brutal-sm",
                  )}
                >
                  {t("weekN", { n: w + 1 })}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {groupRows(plan.rows).map(({ group, rows }) => {
            const Icon = GROUP_ICON[group];
            return [
              <tr key={`g-${group}`}>
                <td colSpan={plan.weeks + 1} className="sticky start-0 border-y-2 border-ink bg-muted px-4 py-2">
                  <span className="flex items-center gap-2 text-xs font-bold">
                    <span className={cn("grid size-6 place-items-center rounded-lg", GROUP_TINT[group])}>
                      <Icon className="size-3.5" />
                    </span>
                    {tg(group)}
                  </span>
                </td>
              </tr>,
              ...rows.map((row) => {
                const map = entryMap(row);
                return (
                  <tr key={row.id}>
                    <td className="sticky start-0 z-10 border-b border-border/60 bg-card px-4 py-2.5 font-semibold">
                      <div className="truncate">{row.label}</div>
                    </td>
                    {weeks.map((w) => {
                      if (row.cadence === "WEEKLY") {
                        return (
                          <td key={w} className="border-b border-border/60 px-1 py-2 text-center">
                            <div className="flex justify-center">
                              <PlanCell
                                kind={row.kind}
                                value={map.get(w) ?? null}
                                target={row.target}
                                unit={row.unit}
                                label={`${row.label} · ${t("weekN", { n: w + 1 })}`}
                                onChange={(v) => onSet(row.id, w, v)}
                              />
                            </div>
                          </td>
                        );
                      }
                      let due = 0;
                      let done = 0;
                      for (let d = 0; d < 7; d++) {
                        const s = w * 7 + d;
                        if (!isActiveWeekday(row.weekdays, d)) continue;
                        due++;
                        if (isFilled(row.kind, map.get(s), row.target)) done++;
                      }
                      const ratio = due ? done / due : 0;
                      const future = w * 7 > today;
                      return (
                        <td key={w} className="border-b border-border/60 px-1 py-2 text-center">
                          <button
                            type="button"
                            onClick={() => onOpenWeek(w)}
                            className={cn(
                              "tabular mx-auto grid h-9 w-[4.5rem] place-items-center rounded-md border-2 text-xs font-black transition-transform hover:-translate-y-0.5",
                              future
                                ? "border-dashed border-ink/30 text-muted-foreground"
                                : ratio >= 1
                                  ? "border-ink bg-success text-night shadow-brutal-sm"
                                  : ratio >= 0.6
                                    ? "border-ink bg-success/50 text-night"
                                    : ratio > 0
                                      ? "border-ink bg-secondary text-night"
                                      : "border-ink bg-destructive/30 text-night",
                            )}
                          >
                            {done}/{due}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              }),
            ];
          })}
        </tbody>
      </table>
    </div>
  );
}
