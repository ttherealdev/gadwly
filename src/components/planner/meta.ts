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
  PRAYER: "border-2 border-ink bg-prayer text-white",
  LESSON: "border-2 border-ink bg-secondary text-night",
  SUBJECT: "border-2 border-ink bg-primary text-night",
  HABIT: "border-2 border-ink bg-accent text-night",
  TASK: "border-2 border-ink bg-success text-night",
};

/** Tailwind classes per plan color (kept literal so Tailwind can see them). */
export const PLAN_COLOR: Record<PlanColor, { bg: string; text: string; soft: string; ring: string }> = {
  blue: { bg: "bg-[#4d7cff]", text: "text-foreground", soft: "bg-[#4d7cff]", ring: "ring-ink" },
  green: { bg: "bg-[#2fd48a]", text: "text-foreground", soft: "bg-[#2fd48a]", ring: "ring-ink" },
  violet: { bg: "bg-[#cbbcff]", text: "text-foreground", soft: "bg-[#cbbcff]", ring: "ring-ink" },
  amber: { bg: "bg-[#ffe14d]", text: "text-foreground", soft: "bg-[#ffe14d]", ring: "ring-ink" },
  rose: { bg: "bg-[#ff8fab]", text: "text-foreground", soft: "bg-[#ff8fab]", ring: "ring-ink" },
  cyan: { bg: "bg-[#5ce1e6]", text: "text-foreground", soft: "bg-[#5ce1e6]", ring: "ring-ink" },
};

export const EMOJIS = ["📚", "🕌", "🎯", "🧠", "📝", "🏃", "📖", "💻", "🌙", "⭐", "🔥", "✅"];
