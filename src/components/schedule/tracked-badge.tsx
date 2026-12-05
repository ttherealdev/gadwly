"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { ListChecks } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useTRPC } from "@/lib/trpc";
import { scheduleKeyOf } from "@/shared/planner";

/** Small chip next to a timetable class showing which plan tracks it. */
export function TrackedBadge({ title }: { title: string }) {
  const t = useTranslations("schedule.link");
  const trpc = useTRPC();
  const { data } = useQuery({ ...trpc.planner.scheduleLinks.queryOptions(), staleTime: 60_000 });
  const plans = data?.[scheduleKeyOf(title)];
  if (!plans?.length) return null;
  return (
    <Link
      href={`/gadwly/planner/${plans[0].id}`}
      title={t("trackedIn", { plans: plans.map((p) => p.title).join("، ") })}
      className="ms-1.5 inline-flex shrink-0 items-center gap-1 rounded border-2 border-ink bg-success px-1 py-px align-middle text-[10px] font-black text-night"
    >
      <ListChecks className="size-3" />
      {plans.length > 1 ? plans.length : plans[0].emoji ?? "✓"}
    </Link>
  );
}
