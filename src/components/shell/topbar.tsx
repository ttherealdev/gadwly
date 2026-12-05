"use client";

import { useTransition } from "react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Languages, LogOut, Monitor, Moon, Settings, Sun } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { signOut, useSession } from "@/lib/auth-client";
import { useTheme, type Theme } from "@/components/theme/theme";
import { useMounted, useNow } from "@/hooks/use-now";
import { formatHijri } from "@/shared/prayer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserAvatar } from "@/components/user-avatar";
import { LogoMark } from "./logo";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { NextPrayerChip } from "@/components/prayer/next-prayer-card";

const THEME_ICON: Record<Theme, typeof Sun> = { light: Sun, dark: Moon, system: Monitor };
const NEXT_THEME: Record<Theme, Theme> = { light: "dark", dark: "system", system: "light" };

export function Topbar() {
  const t = useTranslations("topbar");
  const locale = useLocale();
  const format = useFormatter();
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const now = useNow(60_000);
  const [signingOut, startSignOut] = useTransition();
  const ThemeIcon = THEME_ICON[mounted ? theme : "system"];
  const user = session?.user;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b-[2.5px] border-ink bg-background px-4 sm:px-6">
      <SidebarTrigger aria-label={t("toggleSidebar")} className="hidden size-9 border-2 border-ink bg-card shadow-brutal-sm brutal-press hover:bg-secondary md:inline-flex" />
      <Link href="/gadwly" className="flex items-center gap-2 md:hidden" aria-label={t("home")}>
        <LogoMark className="size-9 rounded-lg border-2 border-ink" />
      </Link>

      <div className="hidden min-w-0 flex-1 leading-tight sm:block">
        {mounted && (
          <>
            <div className="truncate text-sm font-black">{format.dateTime(now, "long")}</div>
            <div className="truncate text-xs text-muted-foreground">{formatHijri(now, locale)}</div>
          </>
        )}
      </div>
      <div className="flex-1 sm:hidden" />

      <div className="md:hidden">
        <NextPrayerChip />
      </div>

      <button
        type="button"
        onClick={() => setTheme(NEXT_THEME[theme])}
        aria-label={t("theme")}
        title={t(`themes.${mounted ? theme : "system"}`)}
        className="grid size-9 place-items-center rounded-md border-2 border-ink bg-card shadow-brutal-sm brutal-press hover:bg-secondary"
      >
        <ThemeIcon className="size-[18px]" />
      </button>

      <button
        type="button"
        onClick={() => router.replace(pathname, { locale: locale === "ar" ? "en" : "ar" })}
        aria-label={t("switchLanguage")}
        className="hidden h-9 items-center gap-1.5 rounded-md border-2 border-ink bg-card px-2.5 text-xs font-black shadow-brutal-sm brutal-press hover:bg-secondary sm:flex"
      >
        <Languages className="size-4" />
        <span lang={locale === "ar" ? "en" : "ar"}>{locale === "ar" ? "English" : "العربية"}</span>
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              aria-label={t("account")}
              className="size-9 shrink-0 overflow-hidden rounded-md border-2 border-ink shadow-brutal-sm brutal-press"
            />
          }
        >
          <UserAvatar name={user?.name} image={user?.image} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={8} className="min-w-64 p-1.5">
          {user && (
            <DropdownMenuLabel className="px-3 py-2">
              <div className="truncate text-sm font-bold text-foreground">{user.name}</div>
              <div className="truncate text-xs font-normal text-muted-foreground">{user.email}</div>
            </DropdownMenuLabel>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem render={<Link href="/gadwly/settings" />} className="h-10 gap-3 rounded-xl px-3">
            <Settings className="size-4" />
            {t("settings")}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => router.replace(pathname, { locale: locale === "ar" ? "en" : "ar" })}
            className="h-10 gap-3 rounded-xl px-3 sm:hidden"
          >
            <Languages className="size-4" />
            {locale === "ar" ? "English" : "العربية"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={signingOut}
            onClick={() =>
              startSignOut(async () => {
                await signOut();
                router.replace("/login");
                router.refresh();
              })
            }
            className="h-10 gap-3 rounded-xl px-3 text-destructive"
          >
            <LogOut className="size-4" />
            {t("logout")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
