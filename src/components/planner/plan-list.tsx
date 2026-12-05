"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, CalendarDays, ListChecks, Plus } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { useTRPC } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { ProgressBar, ProgressRing } from "@/components/ui/progress-ring";
import { PageHeader } from "@/components/shell/page-header";
import { dateOfSlot, toYmd } from "@/shared/planner";
import { PLAN_COLOR } from "./meta";
import { PlanFormDialog } from "./plan-form-dialog";

export function PlanList() {
  const t = useTranslations("planner");
  const locale = useLocale();
  const router = useRouter();
  const trpc = useTRPC();
  const qc = useQueryClient();
  const [archived, setArchived] = useState(false);
  const [creating, setCreating] = useState(false);
  const today = toYmd(new Date());
  const { data: plans, isLoading } = useQuery(trpc.planner.list.queryOptions({ today, archived }));
  const create = useMutation(
    trpc.planner.create.mutationOptions({
      onSuccess: (res) => {
        void qc.invalidateQueries({ queryKey: trpc.planner.list.pathKey() });
        router.push(`/gadwly/planner/${res.id}`);
      },
    }),
  );
  const L = locale === "ar" ? "ar" : "en-US";
  const fmt = new Intl.DateTimeFormat(L, { day: "numeric", month: "short", timeZone: "UTC" });

  return (
    <>
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        actions={
          <>
            <Segmented
              size="sm"
              value={archived ? "archived" : "active"}
              onChange={(v) => setArchived(v === "archived")}
              options={[
                { value: "active", label: t("active") },
                { value: "archived", label: <><Archive className="size-3.5" />{t("archived")}</> },
              ]}
            />
            <Button onClick={() => setCreating(true)}>
              <Plus /> {t("newPlan")}
            </Button>
          </>
        }
      />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => <div key={i} className="h-48 animate-pulse rounded-2xl bg-muted" />)}
        </div>
      ) : !plans?.length ? (
        <div className="grid place-items-center rounded-xl border-[2.5px] border-dashed border-ink/40 border-border px-6 py-16 text-center">
          <div className="grid size-16 place-items-center rounded-xl border-2 border-ink bg-primary text-primary-foreground shadow-brutal-sm">
            <ListChecks className="size-8" />
          </div>
          <h2 className="mt-5 text-3xl">{archived ? t("noArchived") : t("emptyTitle")}</h2>
          {!archived && (
            <>
              <p className="mt-2 max-w-md text-muted-foreground">{t("emptyDesc")}</p>
              <Button size="lg" className="mt-6" onClick={() => setCreating(true)}>
                <Plus /> {t("createFirst")}
              </Button>
            </>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {plans.map((p) => {
            const color = PLAN_COLOR[p.color as keyof typeof PLAN_COLOR] ?? PLAN_COLOR.blue;
            const ended = p.dayIndex >= p.weeks * 7;
            const notStarted = p.dayIndex < 0;
            const overall = p.overall.total ? p.overall.done / p.overall.total : 0;
            const week = p.thisWeek.total ? p.thisWeek.done / p.thisWeek.total : 0;
            return (
              <Link
                key={p.id}
                href={`/gadwly/planner/${p.id}`}
                className="group relative overflow-hidden rounded-xl border-[2.5px] border-ink bg-card p-5 pt-7 shadow-brutal transition-[transform,box-shadow] hover:-translate-y-1 hover:shadow-brutal-lg"
              >
                <div className={cn("absolute inset-x-0 top-0 h-3 border-b-2 border-ink", color.bg)} />
                <div className="flex items-start gap-3">
                  <div className={cn("grid size-12 shrink-0 place-items-center rounded-lg border-2 border-ink text-2xl shadow-brutal-sm", color.soft)}>{p.emoji ?? "📚"}</div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-xl font-black">{p.title}</h3>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                      <CalendarDays className="size-3.5" />
                      {fmt.format(dateOfSlot(p.startDate, 0))} – {fmt.format(dateOfSlot(p.startDate, p.weeks * 7 - 1))}
                    </p>
                  </div>
                  <ProgressRing value={overall} size={48} stroke={5} className={color.text}>
                    <span className="tabular text-[11px] font-bold">{Math.round(overall * 100)}%</span>
                  </ProgressRing>
                </div>
                <div className="mt-5 flex items-center justify-between text-sm">
                  <span className="font-semibold">
                    {notStarted ? t("startsSoon") : ended ? t("ended") : t("weekOf", { n: p.currentWeek + 1, total: p.weeks })}
                  </span>
                  <span className="text-xs text-muted-foreground">{t("rowsCount", { n: p.rowCount })}</span>
                </div>
                {!notStarted && !ended && (
                  <>
                    <ProgressBar value={week} className="mt-2" barClassName="bg-success" />
                    <p className="mt-1.5 text-xs text-muted-foreground">{t("doneOf", { done: p.thisWeek.done, total: p.thisWeek.total })}</p>
                  </>
                )}
              </Link>
            );
          })}
        </div>
      )}

      <PlanFormDialog
        mode="create"
        open={creating}
        onOpenChange={setCreating}
        pending={create.isPending}
        onSubmit={(v) => create.mutate({ ...v, locale: locale as "ar" | "en" })}
      />
    </>
  );
}
