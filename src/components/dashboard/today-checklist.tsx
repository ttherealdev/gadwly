"use client";

import { useLocale, useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ListChecks, Plus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useTRPC } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { ProgressRing } from "@/components/ui/progress-ring";
import { PlanCell } from "@/components/planner/cells";
import { usePrayer } from "@/hooks/use-prayer";
import { isFilled, toYmd } from "@/shared/planner";
import { formatClock, type PrayerKey } from "@/shared/prayer";

/** Today's due planner rows across all active plans, tickable in place. */
export function TodayChecklist() {
  const t = useTranslations("dashboard");
  const locale = useLocale();
  const trpc = useTRPC();
  const qc = useQueryClient();
  const today = toYmd(new Date());
  const key = trpc.planner.today.queryKey({ today });
  const { data, isLoading } = useQuery(trpc.planner.today.queryOptions({ today }));
  const { times } = usePrayer();
  const setEntry = useMutation(
    trpc.planner.setEntry.mutationOptions({
      onMutate: async ({ rowId, value }) => {
        await qc.cancelQueries({ queryKey: key });
        const prev = qc.getQueryData(key);
        qc.setQueryData(key, (old) =>
          old?.map((p) => ({ ...p, rows: p.rows.map((r) => (r.id === rowId ? { ...r, value } : r)) })),
        );
        return { prev };
      },
      onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(key, ctx.prev),
      onSettled: () => {
        void qc.invalidateQueries({ queryKey: trpc.planner.get.pathKey() });
        void qc.invalidateQueries({ queryKey: trpc.planner.list.pathKey() });
      },
    }),
  );

  const rows = data?.flatMap((p) => p.rows.map((r) => ({ ...r, plan: p }))) ?? [];
  const done = rows.filter((r) => isFilled(r.kind, r.value, r.target)).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <ListChecks className="size-5" />
          {t("todayPlan")}
        </CardTitle>
        {rows.length > 0 && (
          <div className="flex items-center gap-2 text-sm">
            <span className="tabular rounded-md border-2 border-ink bg-secondary px-2 font-black">{done}/{rows.length}</span>
            <ProgressRing value={done / rows.length} size={28} stroke={4} className="text-success" />
          </div>
        )}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">{[0, 1, 2, 3].map((i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-muted" />)}</div>
        ) : rows.length === 0 ? (
          <div className="rounded-lg border-2 border-dashed border-ink/40 p-6 text-center">
            <p className="text-sm text-muted-foreground">{data?.length ? t("nothingToday") : t("noPlans")}</p>
            <Link href="/gadwly/planner" className={cn(buttonVariants({ size: "sm" }), "mt-3")}>
              <Plus /> {data?.length ? t("openPlanner") : t("createPlan")}
            </Link>
          </div>
        ) : (
          <ul className="space-y-1">
            {rows.map((r) => {
              const filled = isFilled(r.kind, r.value, r.target);
              return (
                <li key={`${r.plan.id}:${r.id}`} className="flex items-center gap-3 border-b-2 border-ink/10 px-1 py-2.5 last:border-0">
                  <div className="min-w-0 flex-1">
                    <div className={cn("truncate text-sm font-semibold", filled && "text-muted-foreground line-through decoration-2")}>{r.label}</div>
                    <div className="truncate text-[11px] text-muted-foreground">
                      {r.plan.emoji} {r.plan.title}
                      {r.prayer && times && <span className="ms-1.5 font-black text-prayer">· {formatClock(times[r.prayer as PrayerKey], locale)}</span>}
                      {r.time && <span className="ms-1.5 font-black" dir="ltr">· {r.time.startTime}–{r.time.endTime}</span>}
                    </div>
                  </div>
                  <div className={cn(r.kind === "TEXT" && "w-32")}>
                    <PlanCell
                      kind={r.kind}
                      value={r.value}
                      target={r.target}
                      unit={r.unit}
                      label={r.label}
                      onChange={(value) => setEntry.mutate({ rowId: r.id, slot: r.slot, value })}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {rows.length > 0 && (
          <Link href="/gadwly/planner" className="mt-3 inline-flex items-center gap-1 text-sm font-black underline decoration-2 underline-offset-4 hover:decoration-primary">
            {t("openPlanner")} <ArrowLeft className="size-4 ltr:rotate-180" />
          </Link>
        )}
      </CardContent>
    </Card>
  );
}
