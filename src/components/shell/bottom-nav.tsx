"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { LayoutGrid } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { NAV_ITEMS, isActive } from "./nav-items";

/** Phone navigation: four main tabs + "More" sheet for the rest. */
export function BottomNav() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [more, setMore] = useState(false);
  const main = NAV_ITEMS.filter((i) => i.mobile);
  const rest = NAV_ITEMS.filter((i) => !i.mobile);
  const moreActive = rest.some((i) => isActive(pathname, i.href));

  const tab = (active: boolean) =>
    cn(
      "flex flex-1 flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-semibold transition-colors",
      active ? "text-primary" : "text-muted-foreground",
    );

  return (
    <>
      <nav
        aria-label={t("label")}
        className="pb-safe fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-card/95 px-1 pt-1 backdrop-blur-md lg:hidden"
      >
        {main.map(({ key, href, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link key={key} href={href} className={tab(active)} aria-current={active ? "page" : undefined}>
              <span className={cn("grid h-7 w-12 place-items-center rounded-full transition-colors", active && "bg-primary/12")}>
                <Icon className="size-5" strokeWidth={active ? 2.4 : 2} />
              </span>
              {t(key)}
            </Link>
          );
        })}
        <button type="button" onClick={() => setMore(true)} className={tab(moreActive)}>
          <span className={cn("grid h-7 w-12 place-items-center rounded-full", moreActive && "bg-primary/12")}>
            <LayoutGrid className="size-5" />
          </span>
          {t("more")}
        </button>
      </nav>

      <Dialog open={more} onOpenChange={setMore}>
        <DialogContent>
          <DialogTitle className="mb-4">{t("more")}</DialogTitle>
          <div className="grid grid-cols-2 gap-3">
            {rest.map(({ key, href, icon: Icon }) => (
              <Link
                key={key}
                href={href}
                onClick={() => setMore(false)}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border border-border p-4 font-semibold transition-colors hover:bg-muted",
                  isActive(pathname, href) && "border-primary bg-primary/8 text-primary",
                )}
              >
                <Icon className="size-5" />
                {t(key)}
              </Link>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
