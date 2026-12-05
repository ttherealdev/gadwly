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
    <div className="mb-6">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{t(`greet.${part}`, { name })}</h1>
      <p className="mt-1.5 text-muted-foreground">{t("subtitle")}</p>
    </div>
  );
}
