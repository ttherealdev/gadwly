"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Translated time picker (hour · minute · AM/PM) — the native
 * <input type="time"> renders AM/PM in the browser's language, not the app's.
 * Value is 24h "HH:mm".
 */
export function TimeField({
  value,
  onChange,
  id,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  id?: string;
  className?: string;
}) {
  const t = useTranslations("time");
  const [h24, m] = (value || "00:00").split(":").map(Number);
  const pm = h24 >= 12;
  const h12 = h24 % 12 || 12;
  // Keep off-grid minutes (e.g. 07) selectable.
  const minutes = MINUTES.includes(m) ? MINUTES : [...MINUTES, m].sort((a, b) => a - b);
  const emit = (h: number, min: number, isPm: boolean) => onChange(`${pad((h % 12) + (isPm ? 12 : 0))}:${pad(min)}`);
  const select =
    "h-10 appearance-none rounded-md border-2 border-ink bg-card px-2 text-center text-base font-black tabular outline-none focus-visible:ring-2 focus-visible:ring-secondary sm:text-sm";

  return (
    <div className={cn("flex items-center gap-1.5 rtl:justify-end", className)} dir="ltr">
      <select id={id} aria-label={t("hour")} className={cn(select, "w-14")} value={h12} onChange={(e) => emit(Number(e.target.value), m, pm)}>
        {HOURS.map((h) => (
          <option key={h} value={h}>{h}</option>
        ))}
      </select>
      <span className="font-black">:</span>
      <select aria-label={t("minute")} className={cn(select, "w-14")} value={m} onChange={(e) => emit(h12, Number(e.target.value), pm)}>
        {minutes.map((x) => (
          <option key={x} value={x}>{pad(x)}</option>
        ))}
      </select>
      <div role="radiogroup" className="ms-1 flex overflow-hidden rounded-md border-2 border-ink">
        {[false, true].map((isPm) => (
          <button
            key={String(isPm)}
            type="button"
            role="radio"
            aria-checked={pm === isPm}
            onClick={() => emit(h12, m, isPm)}
            className={cn("h-9 px-2.5 text-sm font-black", pm === isPm ? "bg-ink text-background" : "bg-card hover:bg-secondary")}
          >
            {isPm ? t("pm") : t("am")}
          </button>
        ))}
      </div>
    </div>
  );
}
