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
type Item = { key: NavKey; href: string; icon: LucideIcon; mobile?: boolean };

export const NAV_GROUPS: { key: "plan" | "worship" | "more"; items: Item[] }[] = [
  {
    key: "plan",
    items: [
      { key: "home", href: "/gadwly", icon: House, mobile: true },
      { key: "planner", href: "/gadwly/planner", icon: ListChecks, mobile: true },
      { key: "timetable", href: "/gadwly/schedule", icon: CalendarClock },
      { key: "exams", href: "/gadwly/exams", icon: GraduationCap },
    ],
  },
  {
    key: "worship",
    items: [
      { key: "prayer", href: "/gadwly/prayer", icon: MoonStar, mobile: true },
      { key: "focus", href: "/gadwly/focus", icon: Timer, mobile: true },
    ],
  },
  {
    key: "more",
    items: [
      { key: "stats", href: "/gadwly/stats", icon: BarChart3 },
      { key: "settings", href: "/gadwly/settings", icon: Settings },
    ],
  },
];

export const NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export function isActive(pathname: string, href: string) {
  return href === "/gadwly" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}
