"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Archive,
  ArchiveRestore,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Copy,
  LayoutList,
  MoonStar,
  MoreHorizontal,
  Pencil,
  Plus,
  Rows3,
  Table2,
  Trash2,
} from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { useTRPC } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { ProgressBar, ProgressRing } from "@/components/ui/progress-ring";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DeleteDialog } from "@/components/common/delete-dialog";
import { usePrayerSettings } from "@/hooks/use-prayer";
import { dateOfSlot, dayIndex, toYmd, weekProgress, type RowGroup } from "@/shared/planner";
import { PLAN_COLOR } from "./meta";
import { usePlan, usePlanMutations, type PlanRowData } from "./use-plan";
import { WeekGrid } from "./week-grid";
import { DayList } from "./day-list";
import { OverviewGrid } from "./overview-grid";
import { RowDialog, type RowDraft } from "./row-dialog";
import { PlanFormDialog } from "./plan-form-dialog";

type View = "week" | "day" | "overview";

export function PlanView({ id }: { id: string }) {
  const t = useTranslations("planner");
  const locale = useLocale();
  const router = useRouter();
  const trpc = useTRPC();
  const qc = useQueryClient();
  const { data: plan, isLoading, error } = usePlan(id);
  const m = usePlanMutations(id);
  const { settings: prayer } = usePrayerSettings();

  const todayYmd = toYmd(new Date());
  const today = plan ? dayIndex(plan.startDate, todayYmd) : 0;
  const clampWeek = (w: number) => (plan ? Math.min(Math.max(w, 0), plan.weeks - 1) : 0);
  const [week, setWeek] = useState<number | null>(null);
  const [day, setDay] = useState<number | null>(null);
  const [view, setView] = useState<View | null>(null);
  const currentWeek = clampWeek(Math.floor(today / 7));
  const w = week ?? currentWeek;
  const d = day ?? (today >= w * 7 && today < w * 7 + 7 ? today - w * 7 : 0);

  // Phones default to the day checklist, larger screens to the week grid.
  const [isPhone, setIsPhone] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(max-width: 767px)");
    const on = () => setIsPhone(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const v: View = view ?? (isPhone ? "day" : "week");

  const [rowDialog, setRowDialog] = useState<{ open: boolean; row?: PlanRowData | null; group?: RowGroup }>({ open: false });
  const [deleteRow, setDeleteRow] = useState<PlanRowData | null>(null);
  const [editPlan, setEditPlan] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const tabsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    tabsRef.current?.querySelector<HTMLElement>(`[data-week="${w}"]`)?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [w, plan?.weeks]);

  const entriesFlat = useMemo(
    () => plan?.rows.flatMap((r) => r.entries.map((e) => ({ ...e, rowId: r.id }))) ?? [],
    [plan],
  );

  const deletePlan = useMutation(
    trpc.planner.delete.mutationOptions({
      onSuccess: () => {
        void qc.invalidateQueries({ queryKey: trpc.planner.list.pathKey() });
        router.replace("/gadwly/planner");
      },
    }),
  );
  const duplicate = useMutation(
    trpc.planner.duplicate.mutationOptions({
      onSuccess: (res) => {
        void qc.invalidateQueries({ queryKey: trpc.planner.list.pathKey() });
        toast.success(t("duplicated"));
        router.push(`/gadwly/planner/${res.id}`);
      },
    }),
  );

  if (isLoading) return <PlanSkeleton />;
  if (error || !plan) {
    return (
      <div className="py-20 text-center">
        <p className="text-muted-foreground">{t("notFound")}</p>
        <Link href="/gadwly/planner" className={cn(buttonVariants({ variant: "outline" }), "mt-4")}>{t("backToPlans")}</Link>
      </div>
    );
  }

  const color = PLAN_COLOR[(plan.color as keyof typeof PLAN_COLOR) ?? "blue"] ?? PLAN_COLOR.blue;
  const L = locale === "ar" ? "ar" : "en-US";
  const fmt = new Intl.DateTimeFormat(L, { day: "numeric", month: "short", timeZone: "UTC" });
  const start = dateOfSlot(plan.startDate, 0);
  const end = dateOfSlot(plan.startDate, plan.weeks * 7 - 1);
  const wp = weekProgress(plan.rows as never, entriesFlat, w, today);
  const onSet = (rowId: string, slot: number, value: string | null) => m.setEntry.mutate({ rowId, slot, value });

  const move = (row: PlanRowData, dir: -1 | 1) => {
    const ids = plan.rows.map((r) => r.id);
    const i = ids.indexOf(row.id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    qc.setQueryData(trpc.planner.get.queryKey({ id }), (old) =>
      old ? { ...old, rows: ids.map((rid) => old.rows.find((r) => r.id === rid)!) } : old,
    );
    m.reorderRows.mutate({ planId: id, ids });
  };

  const submitRow = (draft: RowDraft) => {
    const row = rowDialog.row;
    const done = () => setRowDialog({ open: false });
    if (row) m.updateRow.mutate({ id: row.id, ...draft }, { onSuccess: done });
    else m.addRow.mutate({ planId: id, ...draft }, { onSuccess: done });
  };

  const hasPrayers = plan.rows.some((r) => r.prayer);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start gap-4">
        <Link href="/gadwly/planner" className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "mt-1")} aria-label={t("backToPlans")}>
          <ChevronRight className="size-5 ltr:rotate-180" />
        </Link>
        <div className={cn("grid size-14 shrink-0 place-items-center rounded-lg border-[2.5px] border-ink text-3xl shadow-brutal-sm", color.soft)}>{plan.emoji ?? "📚"}</div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-4xl sm:text-5xl">{plan.title}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1"><CalendarDays className="size-4" />{fmt.format(start)} – {fmt.format(end)}</span>
            <span>{t("weeksCount", { n: plan.weeks })}</span>
            {plan.archived && <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold">{t("archived")}</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setRowDialog({ open: true, row: null })}>
            <Plus /> <span className="hidden sm:inline">{t("addRow")}</span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" size="icon" aria-label={t("planActions")} />}>
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-52 rounded-xl p-1">
              <DropdownMenuItem onClick={() => setEditPlan(true)} className="gap-2 rounded-lg"><Pencil className="size-4" />{t("editPlan")}</DropdownMenuItem>
              {!hasPrayers && (
                <DropdownMenuItem onClick={() => m.addPrayerRows.mutate({ planId: id, locale: locale as "ar" | "en" })} className="gap-2 rounded-lg">
                  <MoonStar className="size-4" />{t("addPrayers")}
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => duplicate.mutate({ id, startDate: toYmd(dateOfSlot(plan.startDate, plan.weeks * 7)) })} className="gap-2 rounded-lg">
                <Copy className="size-4" />{t("duplicate")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => m.updatePlan.mutate({ id, archived: !plan.archived })} className="gap-2 rounded-lg">
                {plan.archived ? <ArchiveRestore className="size-4" /> : <Archive className="size-4" />}
                {plan.archived ? t("unarchive") : t("archive")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setConfirmDelete(true)} className="gap-2 rounded-lg text-destructive"><Trash2 className="size-4" />{t("deletePlan")}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Week tabs */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon-sm" disabled={w === 0} onClick={() => { setWeek(w - 1); setDay(0); }} aria-label={t("prevWeek")}>
          <ChevronRight className="size-5 ltr:rotate-180" />
        </Button>
        <div ref={tabsRef} className="no-scrollbar flex flex-1 gap-2 overflow-x-auto py-1">
          {Array.from({ length: plan.weeks }, (_, i) => {
            const p = weekProgress(plan.rows as never, entriesFlat, i, today);
            const active = i === w && v !== "overview";
            const isCurrent = i === Math.floor(today / 7);
            return (
              <button
                key={i}
                data-week={i}
                type="button"
                onClick={() => { setWeek(i); setDay(null); if (v === "overview") setView(isPhone ? "day" : "week"); }}
                className={cn(
                  "min-w-[6.5rem] shrink-0 rounded-lg border-2 border-ink px-3 py-2 text-start transition-[transform,box-shadow,background-color]",
                  active ? "bg-ink text-background shadow-brutal-sm" : "bg-card hover:-translate-y-0.5 hover:bg-secondary hover:shadow-brutal-sm",
                )}
              >
                <div className="flex items-center justify-between gap-2 text-sm font-black">
                  {t("weekN", { n: i + 1 })}
                  {isCurrent && <span className={cn("size-2.5 rounded-full border-2 border-ink", active ? "bg-secondary" : "bg-primary")} />}
                </div>
                <ProgressBar
                  value={p.total ? p.done / p.total : 0}
                  className={cn("mt-1.5 h-2.5", active && "border-background bg-ink")}
                  barClassName={active ? "bg-secondary" : "bg-success"}
                />
              </button>
            );
          })}
        </div>
        <Button variant="ghost" size="icon-sm" disabled={w >= plan.weeks - 1} onClick={() => { setWeek(w + 1); setDay(0); }} aria-label={t("nextWeek")}>
          <ChevronLeft className="size-5 ltr:rotate-180" />
        </Button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          value={v}
          onChange={setView}
          options={[
            { value: "day", label: <><LayoutList className="size-4" />{t("views.day")}</> },
            { value: "week", label: <><Table2 className="size-4" />{t("views.week")}</> },
            { value: "overview", label: <><Rows3 className="size-4" />{t("views.overview")}</> },
          ]}
        />
        {v !== "overview" && (
          <div className="flex items-center gap-3 text-sm">
            <ProgressRing value={wp.total ? wp.done / wp.total : 0} size={36} stroke={4} className="text-success" />
            <div className="leading-tight">
              <div className="font-bold">{t("weekN", { n: w + 1 })}</div>
              <div className="text-xs text-muted-foreground">{t("doneOf", { done: wp.done, total: wp.total })}</div>
            </div>
          </div>
        )}
      </div>

      {plan.rows.length === 0 ? (
        <EmptyRows onAdd={() => setRowDialog({ open: true, row: null })} onPrayers={() => m.addPrayerRows.mutate({ planId: id, locale: locale as "ar" | "en" })} />
      ) : v === "overview" ? (
        <OverviewGrid plan={plan} today={today} onSet={onSet} onOpenWeek={(i) => { setWeek(i); setDay(null); setView(isPhone ? "day" : "week"); }} />
      ) : v === "day" ? (
        <DayList
          plan={plan}
          week={w}
          day={d}
          onDayChange={setDay}
          today={today}
          prayer={prayer}
          onSet={onSet}
          onEditRow={(row) => setRowDialog({ open: true, row })}
          onDeleteRow={setDeleteRow}
          onMoveRow={move}
        />
      ) : (
        <WeekGrid
          plan={plan}
          week={w}
          today={today}
          prayer={prayer}
          onSet={onSet}
          onEditRow={(row) => setRowDialog({ open: true, row })}
          onDeleteRow={setDeleteRow}
          onMoveRow={move}
          onAddRow={(group) => setRowDialog({ open: true, row: null, group })}
        />
      )}

      <RowDialog
        open={rowDialog.open}
        onOpenChange={(o) => setRowDialog((s) => ({ ...s, open: o }))}
        row={rowDialog.row}
        defaultGroup={rowDialog.group}
        startDate={plan.startDate}
        onSubmit={submitRow}
        pending={m.addRow.isPending || m.updateRow.isPending}
      />
      <DeleteDialog
        open={!!deleteRow}
        onOpenChange={(o) => !o && setDeleteRow(null)}
        label={deleteRow?.label}
        isPending={m.deleteRow.isPending}
        onConfirm={() => deleteRow && m.deleteRow.mutate({ id: deleteRow.id }, { onSuccess: () => setDeleteRow(null) })}
      />
      <DeleteDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        label={plan.title}
        isPending={deletePlan.isPending}
        onConfirm={() => deletePlan.mutate({ id })}
      />
      <PlanFormDialog
        mode="edit"
        open={editPlan}
        onOpenChange={setEditPlan}
        initial={{
          title: plan.title,
          emoji: plan.emoji,
          color: plan.color as never,
          startDate: dateOfSlot(plan.startDate, 0).toISOString().slice(0, 10),
          weeks: plan.weeks,
        }}
        pending={m.updatePlan.isPending}
        onSubmit={({ template: _t, ...vals }) => m.updatePlan.mutate({ id, ...vals }, { onSuccess: () => setEditPlan(false) })}
      />
    </div>
  );
}

function EmptyRows({ onAdd, onPrayers }: { onAdd: () => void; onPrayers: () => void }) {
  const t = useTranslations("planner");
  return (
    <div className="rounded-xl border-[2.5px] border-dashed border-ink/40 p-10 text-center">
      <p className="font-bold">{t("emptyRowsTitle")}</p>
      <p className="mt-1 text-sm text-muted-foreground">{t("emptyRowsDesc")}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Button onClick={onAdd}><Plus />{t("addRow")}</Button>
        <Button variant="prayer" onClick={onPrayers}><MoonStar />{t("addPrayers")}</Button>
      </div>
    </div>
  );
}

function PlanSkeleton() {
  return (
    <div className="space-y-5">
      <div className="flex gap-4">
        <div className="size-14 animate-pulse rounded-2xl bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="h-7 w-1/3 animate-pulse rounded-lg bg-muted" />
          <div className="h-4 w-1/4 animate-pulse rounded-lg bg-muted" />
        </div>
      </div>
      <div className="flex gap-2">{Array.from({ length: 5 }, (_, i) => <div key={i} className="h-14 w-28 animate-pulse rounded-2xl bg-muted" />)}</div>
      <div className="h-96 animate-pulse rounded-2xl bg-muted" />
    </div>
  );
}
