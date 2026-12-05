"use client";

import { useLocale, useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Clock, Flame, ListChecks, Target } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useTRPC } from "@/lib/trpc";
import { formatMinutes } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-ring";
import { PageHeader } from "@/components/shell/page-header";
import { useMounted } from "@/hooks/use-now";
import { toYmd } from "@/shared/planner";
import { PLAN_COLOR } from "@/components/planner/meta";

function Stat({ icon: Icon, label, value, tint }: { icon: typeof Clock; label: string; value: React.ReactNode; tint: string }) {
  return (
    <Card className="p-5" interactive>
      <div className={`grid size-10 place-items-center rounded-md border-2 border-ink shadow-brutal-sm ${tint}`}>
        <Icon className="size-5" />
      </div>
      <div className="mt-4 font-display text-4xl">{value}</div>
      <div className="text-sm font-bold text-muted-foreground">{label}</div>
    </Card>
  );
}

export function StatsPage() {
  const t = useTranslations("stats");
  const locale = useLocale();
  const trpc = useTRPC();
  const mounted = useMounted();
  const { data: stats } = useQuery(trpc.pomodoro.stats.queryOptions({ tzOffset: new Date().getTimezoneOffset() }));
  const { data: plans } = useQuery(trpc.planner.list.queryOptions({ today: toYmd(new Date()), archived: false }));
  const L = locale === "ar" ? "ar" : "en-US";
  const fmtDay = new Intl.DateTimeFormat(L, { weekday: "short" });
  const chart = (stats?.days ?? []).map((d) => ({ day: fmtDay.format(new Date(d.date)), minutes: d.minutes }));
  const streak = (() => {
    const days = stats?.days ?? [];
    let n = 0;
    for (let i = days.length - 1; i >= 0; i--) {
      if (days[i].minutes > 0) n++;
      else if (i !== days.length - 1) break;
    }
    return n;
  })();
  const weekDone = plans?.reduce((a, p) => a + p.thisWeek.done, 0) ?? 0;
  const weekTotal = plans?.reduce((a, p) => a + p.thisWeek.total, 0) ?? 0;

  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat icon={Clock} label={t("weekFocus")} value={formatMinutes(stats?.weekMinutes ?? 0, locale)} tint="bg-primary text-night" />
        <Stat icon={Target} label={t("todayFocus")} value={formatMinutes(stats?.todayMinutes ?? 0, locale)} tint="bg-success text-night" />
        <Stat icon={Flame} label={t("streak")} value={t("days", { n: streak })} tint="bg-secondary text-night" />
        <Stat icon={ListChecks} label={t("planWeek")} value={weekTotal ? `${Math.round((weekDone / weekTotal) * 100)}%` : "–"} tint="bg-accent text-night" />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader><CardTitle>{t("focusChart")}</CardTitle></CardHeader>
          <CardContent className="h-72" dir="ltr">
            {mounted && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={locale === "ar" ? [...chart].reverse() : chart} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--ink)" strokeOpacity={0.12} />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
                  <Tooltip
                    cursor={{ fill: "var(--muted)" }}
                    formatter={(v) => [formatMinutes(Number(v), locale), t("minutes")]}
                    contentStyle={{ borderRadius: 8, border: "2.5px solid var(--ink)", boxShadow: "4px 4px 0 var(--ink)", background: "var(--popover)", color: "var(--popover-foreground)", fontWeight: 700 }}
                  />
                  <Bar dataKey="minutes" fill="var(--primary)" stroke="var(--ink)" strokeWidth={2.5} radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>{t("topSubjects")}</CardTitle></CardHeader>
          <CardContent>
            {!stats?.topLabels.length ? (
              <p className="text-sm text-muted-foreground">{t("noSubjects")}</p>
            ) : (
              <ul className="space-y-3">
                {stats.topLabels.map((l) => (
                  <li key={l.label}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="font-semibold">{l.label}</span>
                      <span className="text-muted-foreground">{formatMinutes(l.minutes, locale)}</span>
                    </div>
                    <ProgressBar value={l.minutes / stats.topLabels[0].minutes} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-5">
        <CardHeader><CardTitle>{t("plans")}</CardTitle></CardHeader>
        <CardContent>
          {!plans?.length ? (
            <p className="text-sm text-muted-foreground">{t("noPlans")}</p>
          ) : (
            <ul className="space-y-4">
              {plans.map((p) => {
                const c = PLAN_COLOR[p.color as keyof typeof PLAN_COLOR] ?? PLAN_COLOR.blue;
                return (
                  <li key={p.id}>
                    <Link href={`/gadwly/planner/${p.id}`} className="block">
                      <div className="mb-1.5 flex justify-between text-sm">
                        <span className="font-semibold">{p.emoji} {p.title}</span>
                        <span className="tabular text-muted-foreground">
                          {p.overall.total ? Math.round((p.overall.done / p.overall.total) * 100) : 0}%
                        </span>
                      </div>
                      <ProgressBar value={p.overall.total ? p.overall.done / p.overall.total : 0} barClassName={c.bg} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  );
}
