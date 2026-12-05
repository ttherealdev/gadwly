"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useTRPC, type RouterInputs } from "@/lib/trpc";

export function usePreferences() {
  const trpc = useTRPC();
  return useQuery({ ...trpc.preferences.get.queryOptions(), staleTime: 5 * 60_000 });
}

/** Optimistic preference updates (switches feel instant; rolled back on error). */
export function useUpdatePreferences() {
  const trpc = useTRPC();
  const qc = useQueryClient();
  const t = useTranslations("common");
  const key = trpc.preferences.get.queryKey();
  return useMutation(
    trpc.preferences.update.mutationOptions({
      onMutate: async (patch: RouterInputs["preferences"]["update"]) => {
        await qc.cancelQueries({ queryKey: key });
        const prev = qc.getQueryData(key);
        qc.setQueryData(key, (old) => (old ? { ...old, ...patch } : old));
        return { prev };
      },
      onError: (_e, _v, ctx) => {
        if (ctx?.prev) qc.setQueryData(key, ctx.prev);
        toast.error(t("saveFailed"));
      },
      onSettled: () => qc.invalidateQueries({ queryKey: key }),
    }),
  );
}
