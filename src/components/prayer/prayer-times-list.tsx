"use client";

import { useLocale, useTranslations } from "next-intl";
import { Sunrise } from "lucide-react";
import { cn } from "@/lib/utils";
import { TIME_KEYS, formatClock, type DayTimes, type PrayerKey } from "@/shared/prayer";

/** Vertical list of the day's times with the next prayer highlighted and past ones dimmed. */
export function PrayerTimesList({
  times,
  next,
  now,
  className,
}: {
  times: DayTimes;
  next: PrayerKey | null;
  now: Date;
  className?: string;
}) {
  const tp = useTranslations("prayers");
  const locale = useLocale();
  return (
    <ul className={cn("space-y-1.5", className)}>
      {TIME_KEYS.map((key) => {
        const isNext = key === next;
        const past = times[key].getTime() <= now.getTime() && !isNext;
        return (
          <li
            key={key}
            className={cn(
              "flex items-center justify-between rounded-lg border-2 px-3.5 py-2.5 text-sm font-bold transition-colors",
              isNext ? "border-ink bg-secondary text-night shadow-brutal-sm" : "border-ink/15 bg-card",
              past && "opacity-55",
              key === "Sunrise" && !isNext && "border-dashed bg-transparent",
            )}
          >
            <span className="flex items-center gap-2 font-semibold">
              {key === "Sunrise" && <Sunrise className="size-4" />}
              {tp(key)}
            </span>
            <span className="tabular font-black">{formatClock(times[key], locale)}</span>
          </li>
        );
      })}
    </ul>
  );
}
