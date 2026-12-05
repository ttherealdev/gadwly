"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useTRPC, type RouterOutputs } from "@/lib/trpc";

export type PlanData = RouterOutputs["planner"]["get"];
export type PlanRowData = PlanData["rows"][number];

export function usePlan(id: string) {
  const trpc = useTRPC();
  return useQuery(trpc.planner.get.queryOptions({ id }));
}

/** All plan mutations, with an optimistic cell update so ticking feels instant. */
export function usePlanMutations(planId: string) {
  const trpc = useTRPC();
  const qc = useQueryClient();
  const t = useTranslations("common");
  const key = trpc.planner.get.queryKey({ id: planId });
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: key });
    void qc.invalidateQueries({ queryKey: trpc.planner.list.pathKey() });
    void qc.invalidateQueries({ queryKey: trpc.planner.today.pathKey() });
  };
  const onError = () => toast.error(t("saveFailed"));

  const setEntry = useMutation(
    trpc.planner.setEntry.mutationOptions({
      onMutate: async ({ rowId, slot, value }) => {
        await qc.cancelQueries({ queryKey: key });
        const prev = qc.getQueryData(key);
        qc.setQueryData(key, (old) =>
          old
            ? {
                ...old,
                rows: old.rows.map((r) => {
                  if (r.id !== rowId) return r;
                  const rest = r.entries.filter((e) => e.slot !== slot);
                  return { ...r, entries: value ? [...rest, { slot, value }] : rest };
                }),
              }
            : old,
        );
        return { prev };
      },
      onError: (_e, _v, ctx) => {
        if (ctx?.prev) qc.setQueryData(key, ctx.prev);
        onError();
      },
      onSettled: () => {
        void qc.invalidateQueries({ queryKey: trpc.planner.list.pathKey() });
        void qc.invalidateQueries({ queryKey: trpc.planner.today.pathKey() });
      },
    }),
  );

  return {
    setEntry,
    addRow: useMutation(trpc.planner.addRow.mutationOptions({ onSuccess: invalidate, onError })),
    updateRow: useMutation(trpc.planner.updateRow.mutationOptions({ onSuccess: invalidate, onError })),
    deleteRow: useMutation(trpc.planner.deleteRow.mutationOptions({ onSuccess: invalidate, onError })),
    reorderRows: useMutation(trpc.planner.reorderRows.mutationOptions({ onSuccess: invalidate, onError })),
    addPrayerRows: useMutation(trpc.planner.addPrayerRows.mutationOptions({ onSuccess: invalidate, onError })),
    updatePlan: useMutation(trpc.planner.update.mutationOptions({ onSuccess: invalidate, onError })),
  };
}
