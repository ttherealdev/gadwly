"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { MapPin, MoonStar, Pause, Play, Settings2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/shell/page-header";
import { usePrayer } from "@/hooks/use-prayer";
import { useMounted } from "@/hooks/use-now";
import { usePreferences, useUpdatePreferences } from "@/hooks/use-preferences";
import { playAdhan, stopAdhan, useAdhanPlaying } from "@/lib/audio";
import { cn, formatCountdown } from "@/lib/utils";
import { CALC_METHODS, MADHABS, PRAYERS, formatClock, formatHijri, getDayTimes, type CalcMethod, type MadhabName } from "@/shared/prayer";
import { LocationDialog } from "./location-dialog";
import { PrayerTimesList } from "./prayer-times-list";
import { QiblaCompass } from "./qibla-compass";

export function PrayerPage() {
  const t = useTranslations("prayer");
  const tp = useTranslations("prayers");
  const tm = useTranslations("settings.methods");
  const locale = useLocale();
  const mounted = useMounted();
  const { settings, times, next, current, now, cityLabel, loading } = usePrayer();
  const { data: prefs } = usePreferences();
  const update = useUpdatePreferences();
  const [locOpen, setLocOpen] = useState(false);
  const playing = useAdhanPlaying();

  const week = useMemo(() => {
    if (!settings) return [];
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      return { date: d, times: getDayTimes(settings, d) };
    });
  }, [settings]);

  if (!mounted || loading) return <div className="h-96 animate-pulse rounded-3xl bg-muted" />;

  if (!settings) {
    return (
      <>
        <PageHeader title={t("title")} description={t("subtitle")} />
        <div className="grid place-items-center rounded-3xl border-2 border-dashed border-prayer/40 bg-prayer-soft/40 px-6 py-16 text-center">
          <div className="grid size-16 place-items-center rounded-3xl bg-prayer text-white"><MapPin className="size-8" /></div>
          <h2 className="mt-5 text-xl font-extrabold">{t("needLocationTitle")}</h2>
          <p className="mt-2 max-w-md text-muted-foreground">{t("needLocationDesc")}</p>
          <Button variant="prayer" size="lg" className="mt-6" onClick={() => setLocOpen(true)}>
            <MapPin /> {t("setLocation")}
          </Button>
        </div>
        <LocationDialog open={locOpen} onOpenChange={setLocOpen} />
      </>
    );
  }

  const L = locale === "ar" ? "ar" : "en-US";
  const fmtDay = new Intl.DateTimeFormat(L, { weekday: "short", day: "numeric", month: "short" });

  return (
    <>
      <PageHeader
        title={t("title")}
        description={formatHijri(now, locale)}
        actions={
          <Button variant="outline" onClick={() => setLocOpen(true)}>
            <MapPin /> {cityLabel ?? t("myLocation")}
          </Button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        {/* Hero */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-prayer via-[oklch(0.52_0.11_195)] to-[oklch(0.42_0.1_240)] p-6 text-white shadow-lg sm:p-8">
          <MoonStar className="absolute -end-6 -top-6 size-48 opacity-10" aria-hidden />
          <div className="relative">
            <div className="text-sm opacity-85">{current ? t("currentIs", { prayer: tp(current) }) : t("next")}</div>
            <div className="mt-2 text-4xl font-extrabold sm:text-5xl">{tp(next!.key)}</div>
            <div className="mt-1 text-lg opacity-90">{formatClock(next!.at, locale)}</div>
            <div className="tabular mt-6 font-mono text-5xl font-bold tracking-wider sm:text-6xl" dir="ltr">
              {formatCountdown(next!.at.getTime() - now.getTime())}
            </div>
            <div className="mt-1 text-sm opacity-80">{t("remaining")}</div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button
                className="bg-white/15 text-white hover:bg-white/25"
                onClick={() => (playing ? stopAdhan() : void playAdhan())}
              >
                {playing ? <Pause /> : <Play />}
                {playing ? t("stopAdhan") : t("previewAdhan")}
              </Button>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t("today")}</CardTitle>
          </CardHeader>
          <CardContent>
            <PrayerTimesList times={times!} next={next!.key} now={now} />
          </CardContent>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>{t("thisWeek")}</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="text-xs text-muted-foreground">
                  <th className="py-2 text-start font-semibold">{t("day")}</th>
                  {PRAYERS.map((p) => <th key={p} className="py-2 text-center font-semibold">{tp(p)}</th>)}
                </tr>
              </thead>
              <tbody>
                {week.map(({ date, times: tt }, i) => (
                  <tr key={i} className={cn("border-t border-border/60", i === 0 && "font-bold text-prayer")}>
                    <td className="py-2.5">{i === 0 ? t("todayShort") : fmtDay.format(date)}</td>
                    {PRAYERS.map((p) => <td key={p} className="tabular py-2.5 text-center">{formatClock(tt[p], locale)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("qibla")}</CardTitle>
          </CardHeader>
          <CardContent>
            <QiblaCompass latitude={settings.latitude} longitude={settings.longitude} />
          </CardContent>
        </Card>
      </div>

      <Card className="mt-5">
        <CardHeader>
          <CardTitle><Settings2 className="size-4" />{t("calculation")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>{t("method")}</Label>
            <Select value={prefs?.calcMethod ?? "Egyptian"} onValueChange={(v) => update.mutate({ calcMethod: v as CalcMethod })}>
              <SelectTrigger><SelectValue>{(v: CalcMethod) => tm(v)}</SelectValue></SelectTrigger>
              <SelectContent>
                {CALC_METHODS.map((m) => <SelectItem key={m} value={m}>{tm(m)}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>{t("madhab")}</Label>
            <Select value={prefs?.madhab ?? "Shafi"} onValueChange={(v) => update.mutate({ madhab: v as MadhabName })}>
              <SelectTrigger><SelectValue>{(v: MadhabName) => t(`madhabs.${v}`)}</SelectValue></SelectTrigger>
              <SelectContent>
                {MADHABS.map((m) => <SelectItem key={m} value={m}>{t(`madhabs.${m}`)}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <LocationDialog open={locOpen} onOpenChange={setLocOpen} />
    </>
  );
}
