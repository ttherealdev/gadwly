import {
  BarChart3,
  CalendarClock,
  GraduationCap,
  House,
  ListChecks,
  MoonStar,
  Settings,
  Timer,
  type LucideIcon,
} from "lucide-react";

export type NavKey = "home" | "planner" | "timetable" | "focus" | "prayer" | "exams" | "stats" | "settings";

export const NAV_ITEMS: { key: NavKey; href: string; icon: LucideIcon; mobile?: boolean }[] = [
  { key: "home", href: "/gadwly", icon: House, mobile: true },
  { key: "planner", href: "/gadwly/planner", icon: ListChecks, mobile: true },
  { key: "focus", href: "/gadwly/focus", icon: Timer, mobile: true },
  { key: "prayer", href: "/gadwly/prayer", icon: MoonStar, mobile: true },
  { key: "timetable", href: "/gadwly/schedule", icon: CalendarClock },
  { key: "exams", href: "/gadwly/exams", icon: GraduationCap },
  { key: "stats", href: "/gadwly/stats", icon: BarChart3 },
  { key: "settings", href: "/gadwly/settings", icon: Settings },
];

export function isActive(pathname: string, href: string) {
  return href === "/gadwly" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}
