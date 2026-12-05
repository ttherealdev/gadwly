import "server-only";
import webpush from "web-push";
import { db } from "@/lib/db";

const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;

/** web-push only accepts https: or mailto: subjects; fall back to the production site otherwise. */
function vapidSubject() {
  const s = process.env.VAPID_SUBJECT ?? "";
  return /^(https:|mailto:)/.test(s) ? s : "https://gadwly.vercel.app";
}

let configured: boolean | null = null;
/** Configured lazily (not at import) so a bad VAPID value can never break every tRPC route. */
function ensureConfigured() {
  if (configured !== null) return configured;
  try {
    if (!publicKey || !privateKey) throw new Error("VAPID keys missing");
    webpush.setVapidDetails(vapidSubject(), publicKey, privateKey);
    configured = true;
  } catch (e) {
    console.warn("[push] disabled:", (e as Error).message);
    configured = false;
  }
  return configured;
}

export type PushPayload = {
  title: string;
  body?: string;
  tag?: string;
  url?: string;
  silent?: boolean;
  /** Tells the service worker / open tab to play the adhan. */
  kind?: "adhan" | "reminder" | "focus" | "test";
  prayer?: string;
};

/** Sends to every browser the user subscribed; prunes dead endpoints. Returns the number delivered. */
export async function sendPushToUser(userId: string, payload: PushPayload): Promise<number> {
  if (!ensureConfigured()) return 0;
  const subs = await db.pushSubscription.findMany({ where: { userId } });
  const body = JSON.stringify(payload);
  const results = await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          body,
          { TTL: 60 * 30, urgency: "high", topic: payload.tag?.slice(0, 32).replace(/[^\w-]/g, "") },
        );
        return true;
      } catch (err) {
        const status = (err as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          await db.pushSubscription.delete({ where: { id: sub.id } }).catch(() => {});
        } else {
          console.error("[push] send failed:", status, (err as Error).message);
        }
        return false;
      }
    }),
  );
  return results.filter(Boolean).length;
}
