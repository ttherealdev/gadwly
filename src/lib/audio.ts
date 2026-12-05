"use client";

import { useSyncExternalStore } from "react";

/**
 * Tiny audio manager for the adhan and UI chimes. Browsers block audio until
 * the user has interacted with the page, so we "unlock" one shared element on
 * the first pointer/key event, then reuse it.
 */
type Listener = (playing: boolean) => void;

let adhan: HTMLAudioElement | null = null;
let unlocked = false;
const listeners = new Set<Listener>();

function el() {
  if (!adhan) {
    adhan = new Audio("/sounds/adhan.mp3");
    adhan.preload = "auto";
    adhan.addEventListener("ended", () => emit(false));
    adhan.addEventListener("pause", () => emit(false));
    adhan.addEventListener("play", () => emit(true));
  }
  return adhan;
}
function emit(p: boolean) {
  listeners.forEach((l) => l(p));
}

export function installAudioUnlock() {
  if (typeof window === "undefined" || unlocked) return () => {};
  const unlock = () => {
    const a = el();
    a.muted = true;
    a.play()
      .then(() => {
        a.pause();
        a.currentTime = 0;
        a.muted = false;
        unlocked = true;
        window.removeEventListener("pointerdown", unlock);
        window.removeEventListener("keydown", unlock);
      })
      .catch(() => {
        a.muted = false;
      });
  };
  window.addEventListener("pointerdown", unlock);
  window.addEventListener("keydown", unlock);
  return () => {
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
  };
}

/** Plays the adhan. Resolves false if the browser blocked autoplay. */
export async function playAdhan(volume = 1): Promise<boolean> {
  const a = el();
  a.volume = Math.min(1, Math.max(0, volume));
  a.currentTime = 0;
  try {
    await a.play();
    return true;
  } catch {
    return false;
  }
}

export function stopAdhan() {
  if (adhan && !adhan.paused) {
    adhan.pause();
    adhan.currentTime = 0;
  }
}

export function isAdhanPlaying() {
  return Boolean(adhan && !adhan.paused);
}

export function onAdhanChange(l: Listener) {
  // (used with useSyncExternalStore via useAdhanPlaying)
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function playChime(volume = 0.7) {
  const a = new Audio("/sounds/chime.mp3");
  a.volume = volume;
  void a.play().catch(() => {});
}

/** Re-renders when the adhan starts/stops. */
export function useAdhanPlaying() {
  return useSyncExternalStore(onAdhanChange, isAdhanPlaying, () => false);
}
