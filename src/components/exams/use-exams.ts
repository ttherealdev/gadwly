"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTRPC } from "@/lib/trpc";

export function useExams() {
  const trpc = useTRPC();
  const qc = useQueryClient();
  const list = useQuery(trpc.exams.list.queryOptions());
  const invalidate = () => qc.invalidateQueries({ queryKey: trpc.exams.list.queryKey() });
  const upsert = useMutation(trpc.exams.upsert.mutationOptions({ onSuccess: invalidate }));
  const remove = useMutation(trpc.exams.delete.mutationOptions({ onSuccess: invalidate }));
  return { list, upsert, remove };
}

export function countdownParts(target: Date, now: Date) {
  const ms = target.getTime() - now.getTime();
  if (ms <= 0) return null;
  const s = Math.floor(ms / 1000);
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}
