"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { MapPin, MoonStar } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { usePrayer } from "@/hooks/use-prayer";
import { useMounted } from "@/hooks/use-now";
import { cn, formatCountdown } from "@/lib/utils";
import { formatClock } from "@/shared/prayer";
import { LocationDialog } from "./location-dialog";

/** Small pill for the mobile top bar: "العصر · 01:12:09". */
export function NextPrayerChip() {
  const tp = useTranslations("prayers");
  const { next, now } = usePrayer();
  const mounted = useMounted();
  if (!mounted || !next) return null;
  return (
    <Link
      href="/gadwly/prayer"
      className="flex h-9 items-center gap-1.5 rounded-md border-2 border-ink bg-prayer px-2.5 text-xs font-black text-white shadow-brutal-sm"
    >
      <MoonStar className="size-3.5" />
      {tp(next.key)}
      <span className="tabular font-mono" dir="ltr">
        {formatCountdown(next.at.getTime() - now.getTime())}
      </span>
    </Link>
  );
}

/** Sidebar footer card: next prayer + live countdown (or a "set location" prompt). */
export function NextPrayerCard({ compact }: { compact?: boolean }) {
  const t = useTranslations("prayer");
  const tp = useTranslations("prayers");
  const locale = useLocale();
  const mounted = useMounted();
  const { next, now, settings, loading, cityLabel } = usePrayer();
  const [open, setOpen] = useState(false);

  if (!mounted || loading) return <div className={cn("h-28 animate-pulse rounded-xl bg-muted", compact && "h-24")} />;

  if (!settings) {
    return (
      <>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex w-full items-center gap-3 rounded-xl border-2 border-dashed border-ink bg-prayer-soft p-3 text-start text-sm font-bold transition-colors hover:bg-secondary"
        >
          <MapPin className="size-5 shrink-0" />
          <span className="font-semibold">{t("setLocation")}</span>
        </button>
        <LocationDialog open={open} onOpenChange={setOpen} />
      </>
    );
  }

  return (
    <Link
      href="/gadwly/prayer"
      className="relative block overflow-hidden rounded-xl border-[2.5px] border-ink bg-prayer p-4 text-white shadow-brutal brutal-press"
    >
      <MoonStar className="absolute -end-3 -top-3 size-20 opacity-20" aria-hidden />
      <div className="inline-block rounded border-2 border-ink bg-white px-1.5 text-[11px] font-black text-night">{t("next")}</div>
      <div className="mt-0.5 flex items-baseline justify-between gap-2">
        <span className="font-display text-3xl">{tp(next!.key)}</span>
        <span className="text-sm opacity-90">{formatClock(next!.at, locale)}</span>
      </div>
      <div className="tabular mt-1 inline-block rounded-md border-2 border-ink bg-night px-2 font-mono text-2xl font-bold tracking-wide text-secondary" dir="ltr">
        {formatCountdown(next!.at.getTime() - now.getTime())}
      </div>
      {!compact && cityLabel && (
        <div className="mt-2 flex items-center gap-1 text-xs opacity-85">
          <MapPin className="size-3" />
          {cityLabel}
        </div>
      )}
    </Link>
  );
}
