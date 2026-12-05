import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { I18nManager } from "react-native";
import * as SecureStore from "expo-secure-store";
import { getLocales } from "expo-localization";

export type Lang = "ar" | "en";
const KEY = "gadwly.lang";

const ar = {
  appName: "جدولي",
  tagline: "خطّط · صلِّ · ركّز",
  tabs: { today: "اليوم", planner: "المخطط", prayer: "الصلاة", focus: "التركيز", more: "المزيد", settings: "الإعدادات" },
  login: {
    title: "أسبوعك كله… في جدول واحد",
    subtitle: "خطّط لدروسك ومذاكرتك، تابع صلواتك يومًا بيوم، وركّز بلا تشتيت.",
    google: "المتابعة باستخدام Google",
    loading: "جارٍ تسجيل الدخول…",
    failed: "تعذّر تسجيل الدخول. تأكد من الاتصال وحاول مرة أخرى.",
    notice: "نستخدم اسمك وبريدك الإلكتروني فقط لإنشاء حسابك.",
    features: ["مخطط أسبوعي بعلامات ✓ وملاحظات وأرقام", "مواقيت دقيقة وأذان حتى والتطبيق مغلق", "مؤقت بومودورو مع إحصائيات"],
  },
  greet: { morning: "صباح الخير", afternoon: "مساء النور", evening: "مساء الخير", night: "ليلة هادئة" },
  today: {
    plan: "خطة اليوم",
    empty: "لا توجد بنود مستحقة اليوم.",
    noPlans: "لم تنشئ أي خطة بعد. أنشئ خطتك الأولى من الموقع أو من تبويب المخطط.",
    done: "أنجزت {done} من {total}",
    focus: "تركيز اليوم",
    minutes: "{n} دقيقة",
  },
  prayers: { Fajr: "الفجر", Sunrise: "الشروق", Dhuhr: "الظهر", Asr: "العصر", Maghrib: "المغرب", Isha: "العشاء" },
  prayer: {
    title: "مواقيت الصلاة",
    next: "الصلاة القادمة",
    remaining: "متبقٍ على الأذان",
    setLocation: "حدّد موقعك",
    needLocation: "نحتاج موقعك لحساب المواقيت واتجاه القبلة على جهازك.",
    useGps: "استخدم موقعي الحالي",
    locating: "جارٍ تحديد الموقع…",
    denied: "تم رفض إذن الموقع. فعّله من إعدادات الهاتف.",
    qibla: "اتجاه القبلة",
    qiblaHint: "أدِر الهاتف حتى يشير السهم إلى الأعلى",
    facing: "أنت تواجه القبلة ✓",
    preview: "استمع إلى الأذان",
    stop: "إيقاف الأذان",
    week: "مواقيت الأسبوع",
    todayShort: "اليوم",
    updated: "تم تحديث الموقع",
  },
  planner: {
    title: "خططي",
    empty: "لا توجد خطط بعد",
    emptyHint: "أنشئ خطة جديدة من قالب جاهز وابدأ المتابعة.",
    newPlan: "خطة جديدة",
    week: "الأسبوع {n}",
    of: "من {total}",
    templates: { routine: "روتين متكامل", prayers: "متابعة الصلاة", study: "خطة مذاكرة", blank: "خطة فارغة" },
    planName: "اسم الخطة",
    weeks: "عدد الأسابيع",
    create: "إنشاء",
    cancel: "إلغاء",
    save: "حفظ",
    clear: "مسح",
    goal: "الهدف: {target} {unit}",
    groups: { PRAYER: "الصلوات", LESSON: "الحصص والدروس", SUBJECT: "المواد", HABIT: "العادات", TASK: "المهام" },
    weekly: "مرة أسبوعيًا",
    notePlaceholder: "اكتب ملاحظة…",
    addPrayers: "إضافة الصلوات الخمس",
  },
  focus: {
    title: "مؤقت التركيز",
    focus: "تركيز",
    short: "استراحة قصيرة",
    long: "استراحة طويلة",
    start: "ابدأ",
    pause: "إيقاف مؤقت",
    resume: "استئناف",
    reset: "إعادة",
    skip: "تخطٍّ",
    label: "على ماذا تعمل الآن؟",
    doneFocus: "أحسنت! انتهت جلسة التركيز 🎉",
    doneBreak: "انتهت الاستراحة، لنعد للتركيز 💪",
    todayMin: "{n} دقيقة اليوم",
    sounds: "أصوات محيطة",
    soundsHint: "شغّل أكثر من صوت معًا واضبط مستوى كل منها؛ تستمر مع إغلاق الشاشة.",
    soundNames: { rain: "مطر", fire: "مدفأة", river: "نهر", coffee: "مقهى", transport: "قطار", nature: "طبيعة", city: "مدينة", space: "فضاء" },
  },
  settings: {
    title: "الإعدادات",
    account: "الحساب",
    language: "اللغة",
    languageRestart: "سيُعاد تشغيل التطبيق لتطبيق اتجاه اللغة.",
    notifications: "إشعارات الأذان",
    notificationsHint: "تُجدول على جهازك وتعمل حتى والتطبيق مغلق ودون إنترنت.",
    enable: "تفعيل الإشعارات",
    permissionDenied: "الإشعارات معطّلة من إعدادات الهاتف.",
    openSettings: "فتح الإعدادات",
    adhanSound: "صوت الأذان",
    reminder: "تذكير قبل الصلاة",
    off: "معطّل",
    minBefore: "{n} د",
    location: "الموقع",
    method: "طريقة الحساب",
    test: "إشعار تجريبي",
    testBody: "هكذا سيصلك الأذان ✓",
    scheduled: "{n} إشعارًا مجدولًا",
    signOut: "تسجيل الخروج",
    theme: "المظهر",
    madhab: "حساب العصر",
    madhabs: { Shafi: "الجمهور", Hanafi: "حنفي" },
    goal: "هدف التركيز اليومي",
    prayer: "الصلاة",
    methods: { Egyptian: "الهيئة المصرية العامة للمساحة", UmmAlQura: "أم القرى (مكة)", MuslimWorldLeague: "رابطة العالم الإسلامي", Karachi: "جامعة العلوم الإسلامية، كراتشي", Dubai: "دبي", Kuwait: "الكويت", Qatar: "قطر", MoonsightingCommittee: "لجنة رؤية الهلال", NorthAmerica: "أمريكا الشمالية (ISNA)", Singapore: "سنغافورة", Turkey: "تركيا (ديانت)", Tehran: "طهران" },
    web: "فتح الموقع",
    version: "الإصدار",
  },
  adhan: { title: "حان الآن موعد أذان {prayer}", reminder: "بقي {n} دقيقة على صلاة {prayer}" },
  more: {
    title: "المزيد",
    timetable: "الجدول الأسبوعي",
    timetableHint: "حصصك ومواعيدك الثابتة",
    exams: "الامتحانات",
    examsHint: "عدّ تنازلي لكل امتحان",
    stats: "الإحصائيات",
    statsHint: "تقدّمك خلال الأسبوع",
    settings: "الإعدادات",
    settingsHint: "المظهر واللغة والإشعارات",
    website: "فتح الموقع",
    appearance: "المظهر",
  },
  theme: { light: "فاتح", dark: "داكن", system: "تلقائي" },
  days: { SAT: "السبت", SUN: "الأحد", MON: "الإثنين", TUE: "الثلاثاء", WED: "الأربعاء", THU: "الخميس", FRI: "الجمعة" },
  daysShort: { SAT: "سبت", SUN: "أحد", MON: "إثنين", TUE: "ثلاثاء", WED: "أربعاء", THU: "خميس", FRI: "جمعة" },
  categories: { CENTER: "حصة / سنتر", STUDY: "مذاكرة", PROJECT: "مشروع", SPORT: "رياضة", REST: "راحة" },
  timetable: {
    title: "الجدول الأسبوعي",
    empty: "لا توجد أنشطة في هذا اليوم",
    add: "إضافة نشاط",
    edit: "تعديل النشاط",
    name: "المادة / النشاط",
    namePlaceholder: "مثال: حصة فيزياء",
    day: "اليوم",
    category: "النوع",
    from: "من",
    to: "إلى",
    notes: "ملاحظات",
    save: "حفظ",
    delete: "حذف",
    track: "تتبّع في المخطط",
    tracked: "مُتتبَّع في {plan}",
    linked: "تم الربط بالخطة",
    pickPlan: "اختر خطة",
  },
  exams: {
    title: "الامتحانات",
    empty: "لا توجد امتحانات قادمة",
    add: "إضافة امتحان",
    edit: "تعديل الامتحان",
    name: "اسم الامتحان",
    date: "التاريخ",
    time: "الوقت",
    days: "يوم",
    hours: "ساعة",
    minutes: "دقيقة",
    past: "امتحانات انتهت",
    duplicate: "يوجد امتحان بنفس الاسم والموعد",
  },
  stats: {
    title: "الإحصائيات",
    week: "تركيز الأسبوع",
    today: "تركيز اليوم",
    streak: "أيام متتالية",
    plans: "تقدّم الخطط",
    chart: "دقائق التركيز يوميًا",
    top: "أكثر ما ذاكرته",
    none: "لا توجد بيانات بعد",
  },
  row: {
    add: "إضافة بند",
    edit: "تعديل البند",
    label: "الاسم",
    kind: "نوع الخانة",
    kinds: { CHECK: "صح / خطأ", TEXT: "نص", NUMBER: "رقم" },
    group: "القسم",
    cadence: "التكرار",
    daily: "يومي",
    weekly: "أسبوعي",
    target: "الهدف",
    unit: "الوحدة",
    link: "ربط بحصة من الجدول",
    none: "بدون",
    focus: "احتساب جلسات التركيز",
    focusAll: "كل الجلسات",
    delete: "حذف البند",
    moveUp: "تحريك لأعلى",
    moveDown: "تحريك لأسفل",
    views: { day: "اليوم", weeks: "كل الأسابيع" },
    hint: "اضغط مطولًا على أي بند لتعديله أو حذفه أو ترتيبه",
  },
  attendance: { title: "هل حضرت؟", yes: "حضرت", no: "غبت" },
  location: { title: "تحديد الموقع", gps: "استخدم موقعي الحالي", search: "ابحث عن مدينة…", saved: "تم حفظ الموقع" },
  common: { retry: "إعادة المحاولة", error: "حدث خطأ، حاول مرة أخرى.", loading: "جارٍ التحميل…" },
};

type Dict = typeof ar;

const en: Dict = {
  appName: "Gadwly",
  tagline: "Plan · Pray · Focus",
  tabs: { today: "Today", planner: "Planner", prayer: "Prayer", focus: "Focus", more: "More", settings: "Settings" },
  login: {
    title: "Your whole week, in one planner",
    subtitle: "Plan lessons and study, track every prayer day by day, and focus without distractions.",
    google: "Continue with Google",
    loading: "Signing in…",
    failed: "Sign-in failed. Check your connection and try again.",
    notice: "We only use your name and email to create your account.",
    features: ["Weekly planner with ✓, notes and numbers", "Accurate prayer times & adhan, even when closed", "Pomodoro focus timer with stats"],
  },
  greet: { morning: "Good morning", afternoon: "Good afternoon", evening: "Good evening", night: "Good night" },
  today: {
    plan: "Today's plan",
    empty: "Nothing due today.",
    noPlans: "No plans yet. Create your first plan on the website or in the Planner tab.",
    done: "{done} of {total} done",
    focus: "Focus today",
    minutes: "{n} min",
  },
  prayers: { Fajr: "Fajr", Sunrise: "Sunrise", Dhuhr: "Dhuhr", Asr: "Asr", Maghrib: "Maghrib", Isha: "Isha" },
  prayer: {
    title: "Prayer times",
    next: "Next prayer",
    remaining: "until the adhan",
    setLocation: "Set your location",
    needLocation: "We need your location to calculate prayer times and the Qibla on your device.",
    useGps: "Use my current location",
    locating: "Locating…",
    denied: "Location permission denied. Enable it in phone settings.",
    qibla: "Qibla direction",
    qiblaHint: "Rotate your phone until the arrow points up",
    facing: "You're facing the Qibla ✓",
    preview: "Listen to the adhan",
    stop: "Stop adhan",
    week: "This week",
    todayShort: "Today",
    updated: "Location updated",
  },
  planner: {
    title: "My plans",
    empty: "No plans yet",
    emptyHint: "Create a plan from a template and start tracking.",
    newPlan: "New plan",
    week: "Week {n}",
    of: "of {total}",
    templates: { routine: "Full routine", prayers: "Prayer tracker", study: "Study plan", blank: "Blank plan" },
    planName: "Plan name",
    weeks: "Weeks",
    create: "Create",
    cancel: "Cancel",
    save: "Save",
    clear: "Clear",
    goal: "Goal: {target} {unit}",
    groups: { PRAYER: "Prayers", LESSON: "Lessons", SUBJECT: "Subjects", HABIT: "Habits", TASK: "Tasks" },
    weekly: "Once a week",
    notePlaceholder: "Write a note…",
    addPrayers: "Add the five prayers",
  },
  focus: {
    title: "Focus timer",
    focus: "Focus",
    short: "Short break",
    long: "Long break",
    start: "Start",
    pause: "Pause",
    resume: "Resume",
    reset: "Reset",
    skip: "Skip",
    label: "What are you working on?",
    doneFocus: "Nice work! Focus session complete 🎉",
    doneBreak: "Break's over — back to focus 💪",
    todayMin: "{n} min today",
    sounds: "Ambient sounds",
    soundsHint: "Mix several sounds and set each volume; they keep playing with the screen off.",
    soundNames: { rain: "Rain", fire: "Fireplace", river: "River", coffee: "Café", transport: "Train", nature: "Nature", city: "City", space: "Deep space" },
  },
  settings: {
    title: "Settings",
    account: "Account",
    language: "Language",
    languageRestart: "The app will restart to apply the text direction.",
    notifications: "Adhan notifications",
    notificationsHint: "Scheduled on your phone — they work even when the app is closed and offline.",
    enable: "Enable notifications",
    permissionDenied: "Notifications are disabled in phone settings.",
    openSettings: "Open settings",
    adhanSound: "Adhan sound",
    reminder: "Reminder before prayer",
    off: "Off",
    minBefore: "{n} min",
    location: "Location",
    method: "Calculation method",
    test: "Test notification",
    testBody: "This is how the adhan will reach you ✓",
    scheduled: "{n} scheduled",
    signOut: "Sign out",
    theme: "Theme",
    madhab: "Asr calculation",
    madhabs: { Shafi: "Standard", Hanafi: "Hanafi" },
    goal: "Daily focus goal",
    prayer: "Prayer",
    methods: { Egyptian: "Egyptian General Authority", UmmAlQura: "Umm al-Qura (Makkah)", MuslimWorldLeague: "Muslim World League", Karachi: "Univ. of Islamic Sciences, Karachi", Dubai: "Dubai", Kuwait: "Kuwait", Qatar: "Qatar", MoonsightingCommittee: "Moonsighting Committee", NorthAmerica: "North America (ISNA)", Singapore: "Singapore", Turkey: "Turkey (Diyanet)", Tehran: "Tehran" },
    web: "Open website",
    version: "Version",
  },
  adhan: { title: "It's time for {prayer}", reminder: "{prayer} in {n} minutes" },
  more: {
    title: "More",
    timetable: "Timetable",
    timetableHint: "Your fixed weekly classes",
    exams: "Exams",
    examsHint: "A countdown for every exam",
    stats: "Stats",
    statsHint: "Your progress this week",
    settings: "Settings",
    settingsHint: "Appearance, language, notifications",
    website: "Open website",
    appearance: "Appearance",
  },
  theme: { light: "Light", dark: "Dark", system: "Auto" },
  days: { SAT: "Saturday", SUN: "Sunday", MON: "Monday", TUE: "Tuesday", WED: "Wednesday", THU: "Thursday", FRI: "Friday" },
  daysShort: { SAT: "Sat", SUN: "Sun", MON: "Mon", TUE: "Tue", WED: "Wed", THU: "Thu", FRI: "Fri" },
  categories: { CENTER: "Class", STUDY: "Study", PROJECT: "Project", SPORT: "Sport", REST: "Rest" },
  timetable: {
    title: "Timetable",
    empty: "Nothing on this day",
    add: "Add activity",
    edit: "Edit activity",
    name: "Subject / activity",
    namePlaceholder: "e.g. Physics class",
    day: "Day",
    category: "Type",
    from: "From",
    to: "To",
    notes: "Notes",
    save: "Save",
    delete: "Delete",
    track: "Track in planner",
    tracked: "Tracked in {plan}",
    linked: "Linked to the plan",
    pickPlan: "Choose a plan",
  },
  exams: {
    title: "Exams",
    empty: "No upcoming exams",
    add: "Add exam",
    edit: "Edit exam",
    name: "Exam name",
    date: "Date",
    time: "Time",
    days: "days",
    hours: "hours",
    minutes: "min",
    past: "Past exams",
    duplicate: "An exam with the same name and date exists",
  },
  stats: {
    title: "Stats",
    week: "Focus this week",
    today: "Focus today",
    streak: "Day streak",
    plans: "Plan progress",
    chart: "Focus minutes per day",
    top: "Top subjects",
    none: "No data yet",
  },
  row: {
    add: "Add item",
    edit: "Edit item",
    label: "Name",
    kind: "Cell type",
    kinds: { CHECK: "True / false", TEXT: "Text", NUMBER: "Number" },
    group: "Section",
    cadence: "Repeat",
    daily: "Daily",
    weekly: "Weekly",
    target: "Goal",
    unit: "Unit",
    link: "Link to a timetable class",
    none: "None",
    focus: "Count focus sessions",
    focusAll: "All sessions",
    delete: "Delete item",
    moveUp: "Move up",
    moveDown: "Move down",
    views: { day: "Day", weeks: "All weeks" },
    hint: "Long-press an item to edit, delete or reorder it",
  },
  attendance: { title: "Did you attend?", yes: "Attended", no: "Missed" },
  location: { title: "Set location", gps: "Use my current location", search: "Search cities…", saved: "Location saved" },
  common: { retry: "Retry", error: "Something went wrong. Please try again.", loading: "Loading…" },
};

const DICTS: Record<Lang, Dict> = { ar, en };

type Path<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : T[K] extends readonly string[] ? never : Path<T[K], `${P}${K}.`>;
}[keyof T & string];
export type TKey = Path<Dict>;

function lookup(d: Dict, key: string): unknown {
  return key.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], d);
}

export function translate(lang: Lang, key: TKey, vars?: Record<string, string | number>) {
  const raw = (lookup(DICTS[lang], key) as string | undefined) ?? key;
  if (!vars) return raw;
  const nf = new Intl.NumberFormat(lang === "ar" ? "ar" : "en-US");
  return raw.replace(/\{(\w+)\}/g, (_, k) => {
    const v = vars[k];
    return typeof v === "number" ? nf.format(v) : String(v ?? "");
  });
}

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => Promise<boolean>;
  t: (key: TKey, vars?: Record<string, string | number>) => string;
  dict: Dict;
  ready: boolean;
};
const I18nCtx = createContext<Ctx | null>(null);

/**
 * Arabic is the default. Text direction follows the language; flipping it
 * needs an app restart on native, so setLang reports whether one is needed.
 */
export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ar");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void (async () => {
      const saved = (await SecureStore.getItemAsync(KEY)) as Lang | null;
      const device = getLocales()[0]?.languageCode === "en" ? "en" : "ar";
      const l: Lang = saved ?? (device === "en" ? "en" : "ar");
      const rtl = l === "ar";
      I18nManager.allowRTL(true);
      if (I18nManager.isRTL !== rtl) I18nManager.forceRTL(rtl);
      setLangState(l);
      setReady(true);
    })();
  }, []);

  const setLang = useCallback(async (l: Lang) => {
    await SecureStore.setItemAsync(KEY, l);
    setLangState(l);
    const rtl = l === "ar";
    if (I18nManager.isRTL !== rtl) {
      I18nManager.forceRTL(rtl);
      return true;
    }
    return false;
  }, []);

  const value = useMemo<Ctx>(
    () => ({ lang, setLang, t: (k, v) => translate(lang, k, v), dict: DICTS[lang], ready }),
    [lang, setLang, ready],
  );
  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}

export function useI18n() {
  const c = useContext(I18nCtx);
  if (!c) throw new Error("useI18n outside I18nProvider");
  return c;
}
