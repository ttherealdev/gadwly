"use client";

import { useLocale, useTranslations } from "next-intl";
import { ArrowDown, ArrowUp, CalendarClock, Clock, MoreVertical, Pencil, Timer, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatClock, type DayTimes, type PrayerKey } from "@/shared/prayer";
import type { PlanRowData } from "./use-plan";

/** Row title with a muted second line: prayer time ("الفجر · ٤:٥٢ ص"), target, or "weekly". */
export function RowLabel({
  row,
  times,
  streak,
  onEdit,
  onDelete,
  onMove,
  canUp,
  canDown,
  compact,
}: {
  row: PlanRowData;
  times: DayTimes | null;
  streak?: number;
  onEdit?: () => void;
  onDelete?: () => void;
  onMove?: (dir: -1 | 1) => void;
  canUp?: boolean;
  canDown?: boolean;
  compact?: boolean;
}) {
  const t = useTranslations("planner");
  const locale = useLocale();
  const prayerTime = row.prayer && times ? formatClock(times[row.prayer as PrayerKey], locale) : null;

  const slots = row.schedule ?? [];
  const sameTime = slots.length > 0 && slots.every((x) => x.startTime === slots[0].startTime && x.endTime === slots[0].endTime);
  const classTime = slots.length ? (sameTime ? `${slots[0].startTime}–${slots[0].endTime}` : t("linkedDays", { n: slots.length })) : null;
  const sub: string[] = [];
  if (row.cadence === "WEEKLY") sub.push(t("weekly"));
  if (row.kind === "NUMBER" && row.target) sub.push(t("targetShort", { target: row.target, unit: row.unit ?? "" }));

  return (
    <div className="group/label flex min-w-0 items-center gap-1">
      <div className="min-w-0 flex-1">
        <div className={cn("truncate font-semibold", compact ? "text-sm" : "text-sm")}>{row.label}</div>
        {(prayerTime || classTime || row.focusLabel || sub.length > 0 || (streak ?? 0) > 1) && (
          <div className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-muted-foreground">
            {prayerTime && (
              <span className="inline-flex items-center gap-1 font-semibold text-prayer">
                <Clock className="size-3" />
                {prayerTime}
              </span>
            )}
            {classTime && (
              <span className="inline-flex items-center gap-1 rounded border border-ink bg-secondary px-1 font-black text-night" title={t("linkedHint")}>
                <CalendarClock className="size-3" />
                <span dir="ltr">{classTime}</span>
              </span>
            )}
            {row.focusLabel && (
              <span className="inline-flex items-center gap-0.5 font-bold" title={t("focusLinkedHint")}>
                <Timer className="size-3" />
                {row.focusLabel === "*" ? t("focusAuto") : row.focusLabel}
              </span>
            )}
            {sub.length > 0 && <span className="truncate">{sub.join(" · ")}</span>}
            {(streak ?? 0) > 1 && <span className="font-semibold text-amber-600 dark:text-amber-400">🔥 {streak}</span>}
          </div>
        )}
      </div>
      {onEdit && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label={t("rowActions")}
                className="grid size-7 shrink-0 place-items-center rounded-lg text-muted-foreground opacity-60 transition hover:bg-muted hover:opacity-100 group-hover/label:opacity-100"
              />
            }
          >
            <MoreVertical className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-44 rounded-xl p-1">
            <DropdownMenuItem onClick={onEdit} className="gap-2 rounded-lg">
              <Pencil className="size-4" /> {t("editRow")}
            </DropdownMenuItem>
            <DropdownMenuItem disabled={!canUp} onClick={() => onMove?.(-1)} className="gap-2 rounded-lg">
              <ArrowUp className="size-4" /> {t("moveUp")}
            </DropdownMenuItem>
            <DropdownMenuItem disabled={!canDown} onClick={() => onMove?.(1)} className="gap-2 rounded-lg">
              <ArrowDown className="size-4" /> {t("moveDown")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onDelete} className="gap-2 rounded-lg text-destructive">
              <Trash2 className="size-4" /> {t("deleteRow")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
