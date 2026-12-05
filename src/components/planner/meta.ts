import { BookOpen, CheckSquare, GraduationCap, MoonStar, Repeat, type LucideIcon } from "lucide-react";
import type { PlanColor, RowGroup } from "@/shared/planner";

export const GROUP_ICON: Record<RowGroup, LucideIcon> = {
  PRAYER: MoonStar,
  LESSON: GraduationCap,
  SUBJECT: BookOpen,
  HABIT: Repeat,
  TASK: CheckSquare,
};

export const GROUP_TINT: Record<RowGroup, string> = {
  PRAYER: "text-prayer bg-prayer-soft",
  LESSON: "text-amber-600 bg-amber-500/12 dark:text-amber-300",
  SUBJECT: "text-primary bg-primary/10",
  HABIT: "text-violet-600 bg-violet-500/12 dark:text-violet-300",
  TASK: "text-rose-600 bg-rose-500/12 dark:text-rose-300",
};

/** Tailwind classes per plan color (kept literal so Tailwind can see them). */
export const PLAN_COLOR: Record<PlanColor, { bg: string; text: string; soft: string; ring: string }> = {
  blue: { bg: "bg-[#4263eb]", text: "text-[#4263eb] dark:text-[#91a7ff]", soft: "bg-[#4263eb]/10", ring: "ring-[#4263eb]" },
  green: { bg: "bg-[#2f9e6e]", text: "text-[#2f9e6e] dark:text-[#63e6be]", soft: "bg-[#2f9e6e]/10", ring: "ring-[#2f9e6e]" },
  violet: { bg: "bg-[#7048e8]", text: "text-[#7048e8] dark:text-[#b197fc]", soft: "bg-[#7048e8]/10", ring: "ring-[#7048e8]" },
  amber: { bg: "bg-[#f08c00]", text: "text-[#e67700] dark:text-[#ffd43b]", soft: "bg-[#f08c00]/12", ring: "ring-[#f08c00]" },
  rose: { bg: "bg-[#e64980]", text: "text-[#d6336c] dark:text-[#faa2c1]", soft: "bg-[#e64980]/10", ring: "ring-[#e64980]" },
  cyan: { bg: "bg-[#1098ad]", text: "text-[#0c8599] dark:text-[#66d9e8]", soft: "bg-[#1098ad]/10", ring: "ring-[#1098ad]" },
};

export const EMOJIS = ["📚", "🕌", "🎯", "🧠", "📝", "🏃", "📖", "💻", "🌙", "⭐", "🔥", "✅"];
