import type { RowCadence, RowGroup, RowKind } from "./planner";

export type TemplateRow = {
  label: { ar: string; en: string };
  kind: RowKind;
  group: RowGroup;
  cadence?: RowCadence;
  target?: number;
  unit?: { ar: string; en: string };
  prayer?: string;
  focusLabel?: string;
};

export const TEMPLATE_IDS = ["routine", "prayers", "study", "blank"] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

const PRAYER_ROWS: TemplateRow[] = [
  { label: { ar: "صلاة الفجر", en: "Fajr prayer" }, kind: "CHECK", group: "PRAYER", prayer: "Fajr" },
  { label: { ar: "صلاة الظهر", en: "Dhuhr prayer" }, kind: "CHECK", group: "PRAYER", prayer: "Dhuhr" },
  { label: { ar: "صلاة العصر", en: "Asr prayer" }, kind: "CHECK", group: "PRAYER", prayer: "Asr" },
  { label: { ar: "صلاة المغرب", en: "Maghrib prayer" }, kind: "CHECK", group: "PRAYER", prayer: "Maghrib" },
  { label: { ar: "صلاة العشاء", en: "Isha prayer" }, kind: "CHECK", group: "PRAYER", prayer: "Isha" },
];

export const TEMPLATES: Record<TemplateId, TemplateRow[]> = {
  routine: [
    ...PRAYER_ROWS,
    { label: { ar: "أذكار الصباح والمساء", en: "Morning & evening adhkar" }, kind: "CHECK", group: "HABIT" },
    { label: { ar: "ورد القرآن", en: "Quran reading" }, kind: "NUMBER", group: "HABIT", target: 5, unit: { ar: "صفحات", en: "pages" } },
    { label: { ar: "حصة / سنتر", en: "Lesson / class" }, kind: "TEXT", group: "LESSON" },
    { label: { ar: "مذاكرة", en: "Study" }, kind: "NUMBER", group: "SUBJECT", target: 120, unit: { ar: "دقيقة", en: "min" }, focusLabel: "*" },
    { label: { ar: "رياضة", en: "Exercise" }, kind: "CHECK", group: "HABIT" },
    { label: { ar: "مراجعة الأسبوع", en: "Weekly review" }, kind: "CHECK", group: "TASK", cadence: "WEEKLY" },
  ],
  prayers: [
    ...PRAYER_ROWS,
    { label: { ar: "السنن الرواتب", en: "Sunnah prayers" }, kind: "CHECK", group: "PRAYER" },
    { label: { ar: "قيام الليل / الوتر", en: "Night prayer / Witr" }, kind: "CHECK", group: "PRAYER" },
    { label: { ar: "ورد القرآن", en: "Quran reading" }, kind: "NUMBER", group: "HABIT", target: 5, unit: { ar: "صفحات", en: "pages" } },
    { label: { ar: "أذكار الصباح والمساء", en: "Morning & evening adhkar" }, kind: "CHECK", group: "HABIT" },
  ],
  study: [
    { label: { ar: "حصص اليوم", en: "Today's lessons" }, kind: "TEXT", group: "LESSON" },
    { label: { ar: "رياضيات", en: "Math" }, kind: "CHECK", group: "SUBJECT" },
    { label: { ar: "فيزياء", en: "Physics" }, kind: "CHECK", group: "SUBJECT" },
    { label: { ar: "عربي", en: "Arabic" }, kind: "CHECK", group: "SUBJECT" },
    { label: { ar: "إنجليزي", en: "English" }, kind: "CHECK", group: "SUBJECT" },
    { label: { ar: "حل واجبات", en: "Homework" }, kind: "CHECK", group: "TASK" },
    { label: { ar: "ساعات المذاكرة", en: "Study hours" }, kind: "NUMBER", group: "HABIT", target: 4, unit: { ar: "ساعات", en: "h" }, focusLabel: "*" },
    { label: { ar: "امتحان تجريبي", en: "Practice exam" }, kind: "TEXT", group: "TASK", cadence: "WEEKLY" },
  ],
  blank: [],
};
