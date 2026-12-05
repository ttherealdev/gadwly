import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { upcomingPrayers, formatClock, type PrayerKey, type PrayerSettings } from "@shared/prayer";
import { translate, type Lang } from "./i18n";

/**
 * Prayer notifications are scheduled *locally* on the device: they fire on
 * time with the app closed, offline, and with the full custom adhan sound
 * (Android channel sound / iOS ≤30s sound). We keep a rolling window and
 * reschedule whenever the app opens or preferences change.
 */

export const CHANNELS = {
  adhan: "adhan_v2",
  silent: "adhan_silent_v2",
  reminder: "reminder_v2",
  focus: "focus_v2",
} as const;

const IOS_LIMIT = 60; // iOS keeps at most 64 pending; leave room for focus timers.
const DAYS_AHEAD = 6;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensureChannels(lang: Lang) {
  if (Platform.OS !== "android") return;
  const ar = lang === "ar";
  await Notifications.setNotificationChannelAsync(CHANNELS.adhan, {
    name: ar ? "الأذان" : "Adhan",
    description: ar ? "الأذان عند دخول وقت كل صلاة" : "The adhan at each prayer time",
    importance: Notifications.AndroidImportance.MAX,
    sound: "adhan.wav",
    vibrationPattern: [0, 400, 200, 400],
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    bypassDnd: false,
    audioAttributes: {
      usage: Notifications.AndroidAudioUsage.ALARM,
      contentType: Notifications.AndroidAudioContentType.SONIFICATION,
    },
  });
  await Notifications.setNotificationChannelAsync(CHANNELS.silent, {
    name: ar ? "الأذان (بدون صوت)" : "Adhan (silent)",
    importance: Notifications.AndroidImportance.HIGH,
    sound: null,
    vibrationPattern: [0, 250, 150, 250],
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  });
  await Notifications.setNotificationChannelAsync(CHANNELS.reminder, {
    name: ar ? "تذكير قبل الصلاة" : "Prayer reminders",
    importance: Notifications.AndroidImportance.HIGH,
    sound: "chime.wav",
  });
  await Notifications.setNotificationChannelAsync(CHANNELS.focus, {
    name: ar ? "مؤقت التركيز" : "Focus timer",
    importance: Notifications.AndroidImportance.HIGH,
    sound: "chime.wav",
  });
}

export async function getPermission() {
  const p = await Notifications.getPermissionsAsync();
  return p.granted || p.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
}

export async function requestPermission() {
  const p = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true, allowBadge: false },
  });
  if (Platform.OS === "android") {
    // Exact timing on Android 12+; Android 14 denies it by default.
    const exact = await Notifications.getExactAlarmPermissionsAsync().catch(() => null);
    if (exact && !exact.granted) await Notifications.requestExactAlarmPermissionsAsync().catch(() => null);
  }
  return p.granted;
}

export type PrayerPrefs = {
  prayerNotifyEnabled: boolean;
  notificationSoundOn: boolean;
  prayerReminderMin: number;
  notifyFajr: boolean;
  notifyDhuhr: boolean;
  notifyAsr: boolean;
  notifyMaghrib: boolean;
  notifyIsha: boolean;
};

const FIELD: Record<PrayerKey, keyof PrayerPrefs> = {
  Fajr: "notifyFajr",
  Dhuhr: "notifyDhuhr",
  Asr: "notifyAsr",
  Maghrib: "notifyMaghrib",
  Isha: "notifyIsha",
};

async function cancelKinds(kinds: string[]) {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    all
      .filter((n) => kinds.includes(String(n.content.data?.kind)))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
}

/** Replaces all scheduled prayer notifications. Returns how many were scheduled. */
export async function schedulePrayers(settings: PrayerSettings | null, prefs: PrayerPrefs | null, lang: Lang) {
  await cancelKinds(["adhan", "reminder"]);
  if (!settings || !prefs?.prayerNotifyEnabled) return 0;
  if (!(await getPermission())) return 0;
  await ensureChannels(lang);

  const t = (k: Parameters<typeof translate>[1], v?: Record<string, string | number>) => translate(lang, k, v);
  const now = Date.now();
  const items = upcomingPrayers(settings, DAYS_AHEAD).filter((p) => prefs[FIELD[p.key]]);
  const jobs: { at: Date; content: Notifications.NotificationContentInput; channel: string }[] = [];

  for (const p of items) {
    const name = t(`prayers.${p.key}` as never);
    jobs.push({
      at: p.at,
      channel: prefs.notificationSoundOn ? CHANNELS.adhan : CHANNELS.silent,
      content: {
        title: t("adhan.title", { prayer: name }),
        body: formatClock(p.at, lang),
        sound: prefs.notificationSoundOn ? "adhan.wav" : undefined,
        data: { kind: "adhan", prayer: p.key, url: "/(tabs)/prayer" },
        priority: Notifications.AndroidNotificationPriority.MAX,
      },
    });
    if (prefs.prayerReminderMin > 0) {
      const at = new Date(p.at.getTime() - prefs.prayerReminderMin * 60_000);
      if (at.getTime() > now) {
        jobs.push({
          at,
          channel: CHANNELS.reminder,
          content: {
            title: t("adhan.reminder", { prayer: name, n: prefs.prayerReminderMin }),
            body: formatClock(p.at, lang),
            sound: prefs.notificationSoundOn ? "chime.wav" : undefined,
            data: { kind: "reminder", prayer: p.key },
          },
        });
      }
    }
  }

  jobs.sort((a, b) => a.at.getTime() - b.at.getTime());
  const capped = Platform.OS === "ios" ? jobs.slice(0, IOS_LIMIT) : jobs;
  for (const j of capped) {
    await Notifications.scheduleNotificationAsync({
      content: j.content,
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: j.at, channelId: j.channel },
    });
  }
  return capped.length;
}

/** Fires a focus-timer notification at `at` (so it rings with the app backgrounded). */
export async function scheduleFocusEnd(at: Date, title: string, body?: string) {
  await cancelKinds(["focus"]);
  if (!(await getPermission())) return;
  await Notifications.scheduleNotificationAsync({
    content: { title, body, sound: "chime.wav", data: { kind: "focus" } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNELS.focus },
  });
}

export function cancelFocusEnd() {
  return cancelKinds(["focus"]);
}

export async function sendTest(lang: Lang) {
  await ensureChannels(lang);
  await Notifications.scheduleNotificationAsync({
    content: {
      title: translate(lang, "adhan.title", { prayer: translate(lang, "prayers.Maghrib") }),
      body: translate(lang, "settings.testBody"),
      sound: "adhan.wav",
      data: { kind: "test" },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 3, channelId: CHANNELS.adhan },
  });
}

export async function countScheduled() {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  return all.filter((n) => n.content.data?.kind === "adhan").length;
}
