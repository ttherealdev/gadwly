"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { LogoMark } from "./logo";
import { NAV_ITEMS, isActive } from "./nav-items";
import { NextPrayerCard } from "@/components/prayer/next-prayer-card";

export function Sidebar() {
  const t = useTranslations("nav");
  const tApp = useTranslations("app");
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-e border-border bg-sidebar lg:flex">
      <Link href="/gadwly" className="flex h-16 items-center gap-3 px-5">
        <LogoMark />
        <div className="leading-tight">
          <div className="text-lg font-extrabold">{tApp("name")}</div>
          <div className="text-[11px] text-muted-foreground">{tApp("tagline")}</div>
        </div>
      </Link>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4" aria-label={t("label")}>
        {NAV_ITEMS.map(({ key, href, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={key}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors",
                active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="size-5 shrink-0" strokeWidth={active ? 2.25 : 2} />
              {t(key)}
            </Link>
          );
        })}
      </nav>

      <div className="p-3">
        <NextPrayerCard compact />
      </div>
    </aside>
  );
}
