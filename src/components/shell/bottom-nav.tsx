"use client";

import { useTranslations } from "next-intl";
import { LayoutGrid } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/components/ui/sidebar";
import { NAV_ITEMS, isActive } from "./nav-items";

/** Phone tab bar: four main tabs; "More" opens the full sidebar sheet. */
export function BottomNav() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const main = NAV_ITEMS.filter((i) => i.mobile);
  const moreActive = NAV_ITEMS.some((i) => !i.mobile && isActive(pathname, i.href));

  const tab = "flex flex-1 flex-col items-center justify-center gap-1 py-1 text-[11px] font-black";
  const pill = (active: boolean) =>
    cn("grid h-8 w-12 place-items-center rounded-md border-2 transition-colors", active ? "border-ink bg-secondary shadow-brutal-sm" : "border-transparent");

  return (
    <nav aria-label={t("label")} className="pb-safe fixed inset-x-0 bottom-0 z-40 flex border-t-[2.5px] border-ink bg-card px-1 pt-1.5 md:hidden">
      {main.map(({ key, href, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link key={key} href={href} className={tab} aria-current={active ? "page" : undefined}>
            <span className={pill(active)}>
              <Icon className="size-5" strokeWidth={2.4} />
            </span>
            {t(key)}
          </Link>
        );
      })}
      <button type="button" onClick={() => setOpenMobile(true)} className={tab}>
        <span className={pill(moreActive)}>
          <LayoutGrid className="size-5" strokeWidth={2.4} />
        </span>
        {t("more")}
      </button>
    </nav>
  );
}
