"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { GraduationCap, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shell/page-header";
import { DeleteDialog } from "@/components/common/delete-dialog";
import { useMounted, useNow } from "@/hooks/use-now";
import { cn } from "@/lib/utils";
import { countdownParts, useExams } from "./use-exams";
import { ExamDialog, type ExamItem } from "./exam-dialog";

export function ExamsPage() {
  const t = useTranslations("exams");
  const format = useFormatter();
  const now = useNow(1000);
  const mounted = useMounted();
  const { list, remove } = useExams();
  const [dialog, setDialog] = useState<{ open: boolean; exam?: ExamItem | null }>({ open: false });
  const [toDelete, setToDelete] = useState<ExamItem | null>(null);
  const exams = list.data ?? [];
  const upcoming = exams.filter((e) => e.targetDate.getTime() > now.getTime());
  const past = exams.filter((e) => e.targetDate.getTime() <= now.getTime());

  return (
    <>
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        actions={<Button onClick={() => setDialog({ open: true, exam: null })}><Plus />{t("add")}</Button>}
      />

      {list.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">{[0, 1].map((i) => <div key={i} className="h-44 animate-pulse rounded-2xl bg-muted" />)}</div>
      ) : exams.length === 0 ? (
        <div className="grid place-items-center rounded-xl border-[2.5px] border-dashed border-ink/40 border-border px-6 py-16 text-center">
          <div className="grid size-16 place-items-center rounded-xl border-2 border-ink bg-secondary shadow-brutal-sm"><GraduationCap className="size-8" /></div>
          <h2 className="mt-5 text-3xl">{t("emptyTitle")}</h2>
          <p className="mt-2 max-w-md text-muted-foreground">{t("emptyDesc")}</p>
          <Button size="lg" className="mt-6" onClick={() => setDialog({ open: true, exam: null })}><Plus />{t("add")}</Button>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {upcoming.map((e, i) => {
              const parts = mounted ? countdownParts(e.targetDate, now) : null;
              return (
                <div
                  key={e.id}
                  className={cn(
                    "group relative overflow-hidden rounded-xl border-[2.5px] border-ink bg-card p-5 shadow-brutal",
                    i === 0 && "bg-primary text-night",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-3xl">{e.label}</h3>
                      <p className={cn("text-xs font-bold", i === 0 ? "text-night/75" : "text-muted-foreground")}>
                        {format.dateTime(e.targetDate, { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })}
                      </p>
                    </div>
                    <div className="flex gap-1 opacity-70 transition group-hover:opacity-100">
                      <Button size="icon-sm" variant="ghost" className={i === 0 ? "hover:bg-ink/10" : ""} onClick={() => setDialog({ open: true, exam: e })} aria-label={t("edit")}>
                        <Pencil className="size-4" />
                      </Button>
                      <Button size="icon-sm" variant="ghost" className={i === 0 ? "hover:bg-ink/10" : "text-destructive"} onClick={() => setToDelete(e)} aria-label={t("delete")}>
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-5 grid grid-cols-4 gap-2 text-center">
                    {(["days", "hours", "minutes", "seconds"] as const).map((k) => (
                      <div key={k} className={cn("rounded-md border-2 border-ink py-2 shadow-brutal-sm", i === 0 ? "bg-card" : "bg-secondary")}>
                        <div className="tabular font-display text-3xl">{parts ? format.number(parts[k]) : "–"}</div>
                        <div className="text-[11px] font-bold text-night/70">{t(`units.${k}`)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          {past.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-bold text-muted-foreground">{t("past")}</h2>
              <ul className="divide-y divide-border rounded-xl border-[2.5px] border-ink bg-card shadow-brutal">
                {past.map((e) => (
                  <li key={e.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                    <span className="font-semibold line-through opacity-60">{e.label}</span>
                    <span className="text-xs text-muted-foreground">{format.dateTime(e.targetDate, "short")}</span>
                    <Button size="icon-sm" variant="ghost" className="text-destructive" onClick={() => setToDelete(e)} aria-label={t("delete")}>
                      <Trash2 className="size-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      <ExamDialog open={dialog.open} onOpenChange={(o) => setDialog((s) => ({ ...s, open: o }))} exam={dialog.exam} />
      <DeleteDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        label={toDelete?.label}
        isPending={remove.isPending}
        onConfirm={() => toDelete && remove.mutate({ id: toDelete.id }, { onSuccess: () => setToDelete(null) })}
      />
    </>
  );
}
