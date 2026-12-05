"use client";

import { useSyncExternalStore } from "react";

/**
 * One shared clock for the whole app (instead of a setInterval per widget).
 * Ticks every second while the tab is visible and pauses when hidden.
 */
let now = 0; // set on first subscribe (never read the clock at module load: breaks prerendering)
const subs = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;

function tick() {
  now = Date.now();
  subs.forEach((s) => s());
}
function start() {
  if (timer || typeof document === "undefined" || document.visibilityState !== "visible") return;
  tick();
  timer = setInterval(tick, 1000);
}
function stop() {
  if (timer) clearInterval(timer);
  timer = null;
}
function onVisibility() {
  if (document.visibilityState === "visible") start();
  else stop();
}

function subscribe(cb: () => void) {
  subs.add(cb);
  if (subs.size === 1) {
    document.addEventListener("visibilitychange", onVisibility);
    start();
  }
  return () => {
    subs.delete(cb);
    if (subs.size === 0) {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    }
  };
}

/** Current time, re-rendering every `granularityMs` (rounded so consumers re-render only when it matters). */
export function useNow(granularityMs = 1000): Date {
  const t = useSyncExternalStore(
    subscribe,
    () => Math.floor(now / granularityMs) * granularityMs,
    () => 0,
  );
  // 0 only during SSR/hydration; client components gate on useMounted().
  return new Date(t);
}

/** False during SSR/hydration, true after mount — for rendering client-only values. */
export function useMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
