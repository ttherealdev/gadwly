"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, ListChecks } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useTRPC } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toYmd } from "@/shared/planner";

/**
 * Turns timetable classes into planner rows (one ✓ attendance row per class).
 * Linked rows follow the timetable's days and times automatically.
 */
export function LinkPlannerDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const t = useTranslations("schedule.link");
  const trpc = useTRPC();
  const qc = useQueryClient();
  const { data: plans = [] } = useQuery({ ...trpc.planner.list.queryOptions({ today: toYmd(new Date()), archived: false }), enabled: open });
  const { data: classes = [] } = useQuery({ ...trpc.planner.scheduleOptions.queryOptions(), enabled: open });
  const { data: links = {} } = useQuery({ ...trpc.planner.scheduleLinks.queryOptions(), enabled: open });
  const [planId, setPlanId] = useState<string | null>(null);
  const [picked, setPicked] = useState<Set<string> | null>(null);
  const plan = planId ?? plans[0]?.id ?? null;

  // Default selection: classes not yet tracked by the chosen plan.
  const linkedHere = new Set(Object.entries(links).filter(([, ps]) => ps.some((p) => p.id === plan)).map(([k]) => k));
  const selected = picked ?? new Set(classes.filter((c) => !linkedHere.has(c.key)).map((c) => c.key));

  const link = useMutation(
    trpc.planner.linkSchedule.mutationOptions({
      onSuccess: (res) => {
        toast.success(t("done", { n: res.added }));
        void qc.invalidateQueries({ queryKey: trpc.planner.pathKey() });
        setPicked(null);
        onOpenChange(false);
      },
    }),
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>

        {plans.length === 0 ? (
          <div className="rounded-lg border-2 border-dashed border-ink/40 p-6 text-center text-sm font-bold">
            {t("noPlans")}
            <Link href="/gadwly/planner" className={cn(buttonVariants({ size: "sm" }), "mt-3")}>{t("createPlan")}</Link>
          </div>
        ) : classes.length === 0 ? (
          <p className="rounded-lg border-2 border-dashed border-ink/40 p-6 text-center text-sm font-bold">{t("noClasses")}</p>
        ) : (
          <div className="space-y-5">
            <div className="space-y-2">
              <Label>{t("plan")}</Label>
              <div className="flex flex-wrap gap-2">
                {plans.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => { setPlanId(p.id); setPicked(null); }}
                    className={cn(
                      "rounded-md border-2 px-3 py-1.5 text-sm font-black transition-colors",
                      p.id === plan ? "border-ink bg-secondary text-night shadow-brutal-sm" : "border-ink/30 hover:border-ink",
                    )}
                  >
                    {p.emoji} {p.title}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>{t("classes")}</Label>
              <ul className="max-h-64 space-y-1.5 overflow-y-auto">
                {classes.map((c) => {
                  const on = selected.has(c.key);
                  const already = linkedHere.has(c.key);
                  return (
                    <li key={c.key}>
                      <button
                        type="button"
                        disabled={already}
                        onClick={() => {
                          const next = new Set(selected);
                          if (on) next.delete(c.key);
                          else next.add(c.key);
                          setPicked(next);
                        }}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-md border-2 px-3 py-2 text-start text-sm font-bold transition-colors disabled:opacity-60",
                          on ? "border-ink bg-card shadow-brutal-sm" : "border-ink/25",
                        )}
                      >
                        <span className={cn("grid size-6 place-items-center rounded border-2 border-ink", (on || already) && "bg-success text-night")}>
                          {(on || already) && <Check className="size-4" strokeWidth={3} />}
                        </span>
                        <span className="flex-1">{c.title}</span>
                        {already && <span className="text-xs text-muted-foreground">{t("already")}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>{t("cancel")}</Button>
          <Button
            disabled={!plan || selected.size === 0 || link.isPending}
            onClick={() =>
              plan &&
              link.mutate({ planId: plan, titles: classes.filter((c) => selected.has(c.key)).map((c) => c.title) })
            }
          >
            <ListChecks /> {t("submit", { n: selected.size })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
