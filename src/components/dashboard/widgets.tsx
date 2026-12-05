"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock, GraduationCap, Play, Timer } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useTRPC } from "@/lib/trpc";
import { cn, formatMinutes, toMinutes } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { ProgressRing } from "@/components/ui/progress-ring";
import { usePreferences } from "@/hooks/use-preferences";
import { useMounted, useNow } from "@/hooks/use-now";
import { usePrayer } from "@/hooks/use-prayer";
import { countdownParts } from "@/components/exams/use-exams";
import { PrayerTimesList } from "@/components/prayer/prayer-times-list";
import { NextPrayerCard } from "@/components/prayer/next-prayer-card";
import { CATEGORY_DOT, type Category } from "@/components/schedule/constants";

const DAY_KEYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;

export function FocusWidget() {
  const t = useTranslations("dashboard");
  const locale = useLocale();
  const trpc = useTRPC();
  const { data: prefs } = usePreferences();
  const { data: stats } = useQuery(trpc.pomodoro.stats.queryOptions({ tzOffset: new Date().getTimezoneOffset() }));
  const goal = prefs?.dailyFocusGoalMin ?? 120;
  const mins = stats?.todayMinutes ?? 0;
  return (
    <Card>
      <CardHeader>
        <CardTitle><Timer className="size-5 text-primary" />{t("focusToday")}</CardTitle>
      </CardHeader>
      <CardContent className="flex items-center gap-5">
        <ProgressRing value={mins / goal} size={84} stroke={8} className="text-primary">
          <span className="tabular text-lg font-extrabold">{Math.round((mins / goal) * 100)}%</span>
        </ProgressRing>
        <div className="min-w-0 flex-1">
          <div className="text-2xl font-extrabold">{formatMinutes(mins, locale)}</div>
          <div className="text-xs text-muted-foreground">{t("ofGoal", { goal: formatMinutes(goal, locale) })}</div>
          <Link href="/gadwly/focus" className={cn(buttonVariants({ size: "sm" }), "mt-3")}>
            <Play /> {t("startFocus")}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export function NextExamWidget() {
  const t = useTranslations("dashboard");
  const te = useTranslations("exams.units");
  const format = useFormatter();
  const trpc = useTRPC();
  const now = useNow(60_000);
  const mounted = useMounted();
  const { data } = useQuery(trpc.exams.list.queryOptions());
  const next = data?.find((e) => e.targetDate.getTime() > now.getTime());
  const parts = next && mounted ? countdownParts(next.targetDate, now) : null;
  return (
    <Card>
      <CardHeader>
        <CardTitle><GraduationCap className="size-5 text-amber-500" />{t("nextExam")}</CardTitle>
        <Link href="/gadwly/exams" className="text-xs font-semibold text-primary hover:underline">{t("all")}</Link>
      </CardHeader>
      <CardContent>
        {!next ? (
          <Link href="/gadwly/exams" className="block rounded-2xl bg-muted/50 p-4 text-center text-sm text-muted-foreground hover:bg-muted">
            {t("noExam")}
          </Link>
        ) : (
          <>
            <div className="font-bold">{next.label}</div>
            <div className="text-xs text-muted-foreground">{format.dateTime(next.targetDate, "long")}</div>
            <div className="mt-3 flex gap-2">
              {(["days", "hours", "minutes"] as const).map((k) => (
                <div key={k} className="flex-1 rounded-xl bg-amber-500/10 py-2 text-center">
                  <div className="tabular text-xl font-extrabold text-amber-600 dark:text-amber-400">{parts ? format.number(parts[k]) : "–"}</div>
                  <div className="text-[10px] text-muted-foreground">{te(k)}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export function PrayerWidget() {
  const t = useTranslations("dashboard");
  const { times, next, now, settings } = usePrayer();
  const mounted = useMounted();
  if (!mounted || !settings || !times) {
    return <NextPrayerCard />;
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("prayerTimes")}</CardTitle>
        <Link href="/gadwly/prayer" className="text-xs font-semibold text-primary hover:underline">{t("details")}</Link>
      </CardHeader>
      <CardContent className="space-y-3">
        <NextPrayerCard compact />
        <PrayerTimesList times={times} next={next?.key ?? null} now={now} />
      </CardContent>
    </Card>
  );
}

export function TodayTimetable() {
  const t = useTranslations("dashboard");
  const tc = useTranslations("schedule.category");
  const trpc = useTRPC();
  const now = useNow(60_000);
  const mounted = useMounted();
  const { data } = useQuery(trpc.schedule.list.queryOptions());
  const key = DAY_KEYS[now.getDay()];
  const items = (data ?? []).filter((i) => i.day === key);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  return (
    <Card>
      <CardHeader>
        <CardTitle><CalendarClock className="size-5 text-violet-500" />{t("todayTimetable")}</CardTitle>
        <Link href="/gadwly/schedule" className="text-xs font-semibold text-primary hover:underline">{t("all")}</Link>
      </CardHeader>
      <CardContent>
        {!mounted ? null : items.length === 0 ? (
          <p className="rounded-2xl bg-muted/50 p-4 text-center text-sm text-muted-foreground">{t("noTimetable")}</p>
        ) : (
          <ul className="space-y-2">
            {items.map((i) => {
              const live = toMinutes(i.startTime) <= nowMin && nowMin < toMinutes(i.endTime);
              const past = toMinutes(i.endTime) <= nowMin;
              return (
                <li key={i.id} className={cn("flex items-center gap-3 rounded-xl border border-border px-3 py-2", live && "border-primary bg-primary/5", past && "opacity-50")}>
                  <span className={cn("size-2.5 shrink-0 rounded-full", CATEGORY_DOT[i.category as Category])} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{i.title}</div>
                    <div className="text-[11px] text-muted-foreground">{tc(i.category)}</div>
                  </div>
                  <span className="tabular text-xs font-semibold text-muted-foreground" dir="ltr">{i.startTime}–{i.endTime}</span>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
