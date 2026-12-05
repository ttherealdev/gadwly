"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { NextPrayerCard } from "@/components/prayer/next-prayer-card";
import { LogoMark } from "./logo";
import { NAV_GROUPS, isActive } from "./nav-items";

/** App navigation built on shadcn's Sidebar: collapses to icons on desktop, a sheet on phones. */
export function AppSidebar() {
  const t = useTranslations("nav");
  const tApp = useTranslations("app");
  const locale = useLocale();
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar side={locale === "ar" ? "right" : "left"} collapsible="icon">
      <SidebarHeader className="border-b-[2.5px] border-sidebar-border p-3">
        <Link href="/gadwly" className="flex items-center gap-3 overflow-hidden" onClick={() => setOpenMobile(false)}>
          <LogoMark className="size-10 shrink-0 rounded-lg border-2 border-ink shadow-brutal-sm" />
          <div className="leading-tight group-data-[collapsible=icon]:hidden">
            <div className="font-display text-2xl">{tApp("name")}</div>
            <div className="text-[11px] font-bold text-muted-foreground">{tApp("tagline")}</div>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="gap-1 py-2">
        {NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.key}>
            <SidebarGroupLabel className="text-[11px] font-black tracking-wide text-muted-foreground uppercase">
              {t(`groups.${group.key}`)}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1.5">
                {group.items.map(({ key, href, icon: Icon }) => (
                  <SidebarMenuItem key={key}>
                    <SidebarMenuButton
                      isActive={isActive(pathname, href)}
                      tooltip={t(key)}
                      render={<Link href={href} onClick={() => setOpenMobile(false)} />}
                    >
                      <Icon />
                      <span>{t(key)}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-3 group-data-[collapsible=icon]:hidden">
        <NextPrayerCard compact />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
