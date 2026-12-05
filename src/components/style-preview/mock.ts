/** Static sample data shared by the three style previews (/styles/a|b|c). */
export const NAV = ["الرئيسية", "المخطط", "التركيز", "الصلاة", "الجدول", "الامتحانات", "الإحصائيات"];

export const PRAYERS = [
  { name: "الفجر", time: "5:04 ص", done: true },
  { name: "الشروق", time: "6:36 ص", done: true, sunrise: true },
  { name: "الظهر", time: "11:47 ص", done: true },
  { name: "العصر", time: "2:36 م", next: true },
  { name: "المغرب", time: "4:55 م" },
  { name: "العشاء", time: "6:17 م" },
];

export const TODAY = [
  { label: "صلاة الفجر", sub: "5:04 ص", kind: "check", value: true },
  { label: "صلاة الظهر", sub: "11:47 ص", kind: "check", value: true },
  { label: "صلاة العصر", sub: "2:36 م", kind: "check", value: false },
  { label: "ورد القرآن", sub: "الهدف 5 صفحات", kind: "number", value: "3" },
  { label: "حصة فيزياء", sub: "سنتر الأستاذ", kind: "text", value: "الباب الثالث" },
  { label: "مذاكرة رياضيات", sub: "تفاضل", kind: "check", value: false },
] as const;

export const DAYS = ["سبت", "أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة"];
export const TODAY_INDEX = 3;

/** Week grid rows: 1 = done, 0 = missed, null = future/empty, strings/numbers = values. */
export const GRID: { label: string; group: string; cells: (number | string | null)[] }[] = [
  { label: "صلاة الفجر", group: "الصلوات", cells: [1, 1, 0, 1, null, null, null] },
  { label: "صلاة العصر", group: "الصلوات", cells: [1, 1, 1, 0, null, null, null] },
  { label: "ورد القرآن", group: "العادات", cells: ["5", "4", "5", "3", null, null, null] },
  { label: "حصة / سنتر", group: "الحصص", cells: ["عربي", null, "فيزياء", "كيمياء", null, null, null] },
  { label: "رياضة", group: "العادات", cells: [1, 0, 1, 0, null, null, null] },
];

export const WEEKS = [
  { n: 1, pct: 92 },
  { n: 2, pct: 78 },
  { n: 3, pct: 45, current: true },
  { n: 4, pct: 0 },
];

export const STATS = { focusMin: 95, goalMin: 120, streak: 6, examDays: 18, examName: "فيزياء" };
