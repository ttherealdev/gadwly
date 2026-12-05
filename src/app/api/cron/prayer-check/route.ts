import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { sendPushToUser } from "@/lib/push";
import { PRAYERS, PRAYER_LABELS, getTimesForYmd, type PrayerKey } from "@/shared/prayer";


/** How far back a missed prayer can still be announced (cron may run every 1–5 min). */
const WINDOW_MS = 10 * 60_000;

const FIELD: Record<PrayerKey, "notifyFajr" | "notifyDhuhr" | "notifyAsr" | "notifyMaghrib" | "notifyIsha"> = {
  Fajr: "notifyFajr",
  Dhuhr: "notifyDhuhr",
  Asr: "notifyAsr",
  Maghrib: "notifyMaghrib",
  Isha: "notifyIsha",
};

function authorized(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const provided = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? req.nextUrl.searchParams.get("secret");
  if (!secret || !provided) return false;
  const a = Buffer.from(secret);
  const b = Buffer.from(provided);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Y/M/D of `now` in an IANA zone. */
function ymdIn(timeZone: string, now: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  const [y, m, d] = parts.split("-").map(Number);
  return { y, m, d, key: parts };
}

/** Records `key` for the user; returns false if it was already sent. */
async function claim(userId: string, key: string) {
  try {
    await db.notificationLog.create({ data: { userId, key } });
    return true;
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const now = new Date();
  const prefs = await db.userPreference.findMany({
    where: {
      prayerNotifyEnabled: true,
      latitude: { not: null },
      longitude: { not: null },
      user: { pushSubscriptions: { some: {} } },
    },
    select: {
      userId: true, latitude: true, longitude: true, timezone: true, calcMethod: true, madhab: true, locale: true,
      prayerReminderMin: true, notificationSoundOn: true,
      notifyFajr: true, notifyDhuhr: true, notifyAsr: true, notifyMaghrib: true, notifyIsha: true,
    },
  });

  let sent = 0;
  await Promise.all(
    prefs.map(async (p) => {
      const tz = p.timezone ?? "Africa/Cairo";
      const { y, m, d, key: dayKey } = ymdIn(tz, now);
      const times = getTimesForYmd(
        { latitude: p.latitude!, longitude: p.longitude!, method: p.calcMethod, madhab: p.madhab },
        y, m, d,
      );
      const lang = p.locale === "en" ? "en" : "ar";
      const clock = (at: Date) =>
        new Intl.DateTimeFormat(lang === "ar" ? "ar" : "en-US", { hour: "numeric", minute: "2-digit", timeZone: tz }).format(at);

      for (const prayer of PRAYERS) {
        if (!p[FIELD[prayer]]) continue;
        const at = times[prayer].getTime();
        const name = PRAYER_LABELS[lang][prayer];

        // Heads-up N minutes before.
        if (p.prayerReminderMin > 0) {
          const remindAt = at - p.prayerReminderMin * 60_000;
          if (remindAt <= now.getTime() && now.getTime() - remindAt < WINDOW_MS && at > now.getTime()) {
            if (await claim(p.userId, `remind:${dayKey}:${prayer}`)) {
              sent += await sendPushToUser(p.userId, {
                title: lang === "ar" ? `اقترب موعد صلاة ${name}` : `${name} is coming up`,
                body: lang === "ar" ? `بعد ${p.prayerReminderMin} دقيقة · ${clock(times[prayer])}` : `In ${p.prayerReminderMin} min · ${clock(times[prayer])}`,
                tag: `remind-${prayer}`,
                url: "/gadwly/prayer",
                kind: "reminder",
                silent: !p.notificationSoundOn,
              });
            }
          }
        }

        // The adhan itself.
        if (at <= now.getTime() && now.getTime() - at < WINDOW_MS) {
          if (await claim(p.userId, `adhan:${dayKey}:${prayer}`)) {
            sent += await sendPushToUser(p.userId, {
              title: lang === "ar" ? `حان الآن موعد أذان ${name}` : `It's time for ${name}`,
              body: clock(times[prayer]),
              tag: `adhan-${prayer}`,
              url: "/gadwly/prayer",
              kind: "adhan",
              prayer,
              silent: !p.notificationSoundOn,
            });
          }
        }
      }
    }),
  );

  // Keep the dedup table small.
  await db.notificationLog.deleteMany({ where: { sentAt: { lt: new Date(now.getTime() - 3 * 86_400_000) } } });

  return NextResponse.json({ checked: prefs.length, sent });
}
