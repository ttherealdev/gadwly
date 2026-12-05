"use client";

import { useTranslations } from "next-intl";
import { useMounted, useNow } from "@/hooks/use-now";

export function Greeting({ name }: { name: string }) {
  const t = useTranslations("dashboard");
  const now = useNow(60_000);
  const mounted = useMounted();
  const h = now.getHours();
  const part = !mounted ? "day" : h < 5 ? "night" : h < 12 ? "morning" : h < 17 ? "afternoon" : "evening";
  return (
    <div className="mb-8">
      <h1 className="font-display text-4xl leading-tight sm:text-6xl">{t(`greet.${part}`, { name })}</h1>
      <p className="mt-2 font-semibold text-muted-foreground">{t("subtitle")}</p>
    </div>
  );
}
