"use client";

import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, CalendarCheck, X } from "lucide-react";
import { useTRPC } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useMounted, useNow } from "@/hooks/use-now";
import { toMinutes } from "@/lib/utils";
import { MISSED, toYmd } from "@/shared/planner";

/**
 * After a linked timetable class ends, ask "did you attend?" once and write
 * ✓ / ✗ straight into the planner — attendance tracks itself.
 */
export function AttendancePrompt() {
  const t = useTranslations("dashboard.attendance");
  const trpc = useTRPC();
  const qc = useQueryClient();
  const mounted = useMounted();
  const now = useNow(60_000);
  const today = toYmd(now.getTime() ? now : new Date(0));
  const key = trpc.planner.today.queryKey({ today });
  const { data } = useQuery({ ...trpc.planner.today.queryOptions({ today }), enabled: mounted });
  const setEntry = useMutation(
    trpc.planner.setEntry.mutationOptions({
      onMutate: async ({ rowId, value }) => {
        await qc.cancelQueries({ queryKey: key });
        qc.setQueryData(key, (old) => old?.map((p) => ({ ...p, rows: p.rows.map((r) => (r.id === rowId ? { ...r, value } : r)) })));
      },
      onSettled: () => qc.invalidateQueries({ queryKey: trpc.planner.pathKey() }),
    }),
  );

  if (!mounted) return null;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const pending =
    data?.flatMap((p) =>
      p.rows
        .filter((r) => r.kind === "CHECK" && r.scheduleKey && r.time && r.value == null && toMinutes(r.time.endTime) <= nowMin)
        .map((r) => ({ ...r, planTitle: p.title })),
    ) ?? [];
  if (!pending.length) return null;

  return (
    <Card tone="secondary" className="p-5">
      <div className="mb-3 flex items-center gap-2">
        <CalendarCheck className="size-5" />
        <h2 className="text-2xl">{t("title")}</h2>
      </div>
      <ul className="space-y-2">
        {pending.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-lg border-2 border-ink bg-card p-3 text-foreground">
            <div className="min-w-0 flex-1">
              <div className="truncate font-black">{r.label}</div>
              <div className="text-xs font-bold text-muted-foreground" dir="auto">
                <span dir="ltr">{r.time!.startTime}–{r.time!.endTime}</span> · {r.planTitle}
              </div>
            </div>
            <Button size="sm" variant="success" onClick={() => setEntry.mutate({ rowId: r.id, slot: r.slot, value: "1" })}>
              <Check /> {t("attended")}
            </Button>
            <Button size="sm" variant="destructive" onClick={() => setEntry.mutate({ rowId: r.id, slot: r.slot, value: MISSED })}>
              <X /> {t("missed")}
            </Button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
