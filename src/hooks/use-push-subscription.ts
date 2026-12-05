"use client";

import { useCallback, useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocale } from "next-intl";
import { useTRPC } from "@/lib/trpc";

export type PushState = "checking" | "insecure" | "unsupported" | "denied" | "unsubscribed" | "subscribed";

function urlBase64ToUint8Array(base64Url: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64Url.length % 4)) % 4);
  const raw = atob((base64Url + padding).replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

async function readyRegistration(timeoutMs = 4000) {
  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise<never>((_, rej) => setTimeout(() => rej(new Error("sw-timeout")), timeoutMs)),
  ]);
}

export function usePushSubscription() {
  const trpc = useTRPC();
  const locale = useLocale();
  const [state, setState] = useState<PushState>("checking");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const subscribeM = useMutation(trpc.notifications.subscribe.mutationOptions());
  const unsubscribeM = useMutation(trpc.notifications.unsubscribe.mutationOptions());
  const testM = useMutation(trpc.notifications.sendTest.mutationOptions());

  const refresh = useCallback(async () => {
    if (!window.isSecureContext) return setState("insecure");
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || typeof Notification === "undefined") {
      return setState("unsupported");
    }
    if (Notification.permission === "denied") return setState("denied");
    try {
      const reg = await readyRegistration();
      const sub = await reg.pushManager.getSubscription();
      setState(sub ? "subscribed" : "unsubscribed");
    } catch {
      setState("unsupported");
    }
  }, []);

  useEffect(() => {
    // Reading browser APIs is the external-system sync this effect exists for.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  const subscribe = useCallback(async () => {
    setError(null);
    const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!key) return setError("missing-vapid-key");
    setBusy(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") return setState(permission === "denied" ? "denied" : "unsubscribed");
      const reg = await readyRegistration();
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(key) }));
      const json = sub.toJSON();
      await subscribeM.mutateAsync({
        endpoint: sub.endpoint,
        keys: { p256dh: json.keys!.p256dh!, auth: json.keys!.auth! },
        userAgent: navigator.userAgent.slice(0, 300),
      });
      setState("subscribed");
    } catch (e) {
      setError(e instanceof Error ? e.message : "subscribe-failed");
    } finally {
      setBusy(false);
    }
  }, [subscribeM]);

  const unsubscribe = useCallback(async () => {
    setBusy(true);
    try {
      const reg = await readyRegistration();
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await unsubscribeM.mutateAsync({ endpoint: sub.endpoint }).catch(() => {});
        await sub.unsubscribe();
      }
      setState("unsubscribed");
    } finally {
      setBusy(false);
    }
  }, [unsubscribeM]);

  const sendTest = useCallback(() => testM.mutateAsync({ locale: locale === "en" ? "en" : "ar" }), [testM, locale]);

  return { state, busy, error, subscribe, unsubscribe, sendTest, testing: testM.isPending, refresh };
}
