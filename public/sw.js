/* Gadwly service worker: web push (adhan / reminders / focus) + static asset cache. */
const CACHE = "gadwly-static-v4";
const PRECACHE = ["/sounds/adhan.mp3", "/sounds/adhan-short.mp3", "/sounds/chime.mp3", "/icons/icon-192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Cache-first for sounds/icons only; everything else goes to the network untouched.
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith("/sounds/") && !url.pathname.startsWith("/icons/")) return;
  event.respondWith(
    caches.match(event.request).then(
      (hit) =>
        hit ||
        fetch(event.request).then((res) => {
          if (res.ok && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(event.request, copy));
          }
          return res;
        }),
    ),
  );
});

self.addEventListener("push", (event) => {
  let data = { title: "جدولي", body: "" };
  try {
    if (event.data) data = { ...data, ...event.data.json() };
  } catch {
    if (event.data) data.body = event.data.text();
  }
  const isAdhan = data.kind === "adhan";

  event.waitUntil(
    (async () => {
      // If a tab is open, let it play the full adhan with sound.
      const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const c of clients) c.postMessage({ type: "push", payload: data });

      await self.registration.showNotification(data.title, {
        body: data.body,
        icon: "/icons/icon-192.png",
        badge: "/icons/icon-192.png",
        tag: data.tag,
        renotify: Boolean(data.tag),
        silent: data.silent ?? false,
        requireInteraction: isAdhan,
        vibrate: isAdhan ? [300, 150, 300, 150, 600] : [200],
        dir: "auto",
        data: { url: data.url ?? "/gadwly" },
      });
    })(),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url ?? "/gadwly", self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const c of clients) {
        if (c.url === target && "focus" in c) return c.focus();
      }
      const any = clients.find((c) => "focus" in c);
      if (any) return any.focus().then((c) => c.navigate?.(target));
      return self.clients.openWindow(target);
    }),
  );
});
