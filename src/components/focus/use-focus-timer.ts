"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type Phase = "focus" | "short" | "long";

export type FocusSettings = {
  focusMin: number;
  shortMin: number;
  longMin: number;
  longEvery: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  chime: boolean;
};

export const DEFAULT_SETTINGS: FocusSettings = {
  focusMin: 25,
  shortMin: 5,
  longMin: 15,
  longEvery: 4,
  autoStartBreaks: true,
  autoStartFocus: false,
  chime: true,
};

type Persisted = {
  settings: FocusSettings;
  phase: Phase;
  cycle: number; // focus sessions finished in the current set
  label: string;
  sessionId: string | null;
  endAt: number | null; // running when set
  remaining: number | null; // paused when set (seconds)
};

const KEY = "gadwly:focus:v2";
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, Math.round(n || 0)));

function load(): Persisted {
  const base: Persisted = { settings: DEFAULT_SETTINGS, phase: "focus", cycle: 0, label: "", sessionId: null, endAt: null, remaining: null };
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Persisted> | null;
    if (!p) return base;
    const s = { ...DEFAULT_SETTINGS, ...p.settings };
    return {
      ...base,
      ...p,
      settings: {
        ...s,
        focusMin: clamp(s.focusMin, 1, 240),
        shortMin: clamp(s.shortMin, 1, 60),
        longMin: clamp(s.longMin, 1, 60),
        longEvery: clamp(s.longEvery, 2, 8),
      },
    };
  } catch {
    return base;
  }
}

export function phaseSeconds(s: FocusSettings, phase: Phase) {
  return (phase === "focus" ? s.focusMin : phase === "short" ? s.shortMin : s.longMin) * 60;
}

/**
 * Wall-clock based timer (survives reloads, background tabs and sleep):
 * we store the end timestamp, not a decrementing counter.
 */
export function useFocusTimer(handlers: {
  onFocusStart: (id: string, label: string, s: FocusSettings) => void;
  onFocusEnd: (id: string, completed: boolean) => void;
  onPhaseComplete: (finished: Phase, next: Phase) => void;
}) {
  const [state, setState] = useState<Persisted | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const h = useRef(handlers);
  useEffect(() => {
    h.current = handlers;
  });

  // Hydrate from storage after mount (localStorage isn't available during SSR).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(load());
  }, []);

  useEffect(() => {
    if (state) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  const running = state?.endAt != null;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [running]);

  const total = state ? phaseSeconds(state.settings, state.phase) : 25 * 60;
  const secondsLeft = !state
    ? total
    : state.endAt != null
      ? Math.max(0, Math.ceil((state.endAt - now) / 1000))
      : (state.remaining ?? total);

  const ref = useRef<Persisted | null>(null);
  const commit = useCallback((next: Persisted | null) => {
    ref.current = next;
    setState(next);
  }, []);
  useEffect(() => {
    ref.current = state;
  }, [state]);

  /** After focus: short break, or long break every `longEvery` sessions. After any break: focus. */
  const advance = useCallback((s: Persisted, completed: boolean, autoStart: boolean): Persisted => {
    if (s.sessionId) h.current.onFocusEnd(s.sessionId, completed);
    let phase: Phase;
    let cycle = s.cycle;
    if (s.phase === "focus") {
      cycle = completed ? s.cycle + 1 : s.cycle;
      phase = completed && cycle >= s.settings.longEvery ? "long" : "short";
    } else {
      phase = "focus";
      if (s.phase === "long") cycle = 0;
    }
    const next: Persisted = { ...s, phase, cycle, sessionId: null, endAt: null, remaining: null };
    if (autoStart) {
      if (phase === "focus") {
        next.sessionId = crypto.randomUUID();
        h.current.onFocusStart(next.sessionId, s.label, s.settings);
      }
      next.endAt = Date.now() + phaseSeconds(s.settings, phase) * 1000;
    }
    return next;
  }, []);

  const start = useCallback(() => {
    const s = ref.current;
    if (!s || s.endAt != null) return;
    let sessionId = s.sessionId;
    if (s.phase === "focus" && !sessionId) {
      sessionId = crypto.randomUUID();
      h.current.onFocusStart(sessionId, s.label, s.settings);
    }
    const secs = s.remaining ?? phaseSeconds(s.settings, s.phase);
    setNow(Date.now());
    commit({ ...s, sessionId, endAt: Date.now() + secs * 1000, remaining: null });
  }, [commit]);

  const pause = useCallback(() => {
    const s = ref.current;
    if (s && s.endAt != null) commit({ ...s, remaining: Math.max(0, Math.ceil((s.endAt - Date.now()) / 1000)), endAt: null });
  }, [commit]);

  // Completion: fire once when the clock hits zero.
  useEffect(() => {
    const s = ref.current;
    if (!s || s.endAt == null || now < s.endAt) return;
    const finished = s.phase;
    const nextIsFocus = finished !== "focus";
    const next = advance(s, finished === "focus", nextIsFocus ? s.settings.autoStartFocus : s.settings.autoStartBreaks);
    commit(next);
    h.current.onPhaseComplete(finished, next.phase);
  }, [now, advance, commit]);

  const skip = useCallback(() => {
    const s = ref.current;
    if (s) commit(advance(s, false, false));
  }, [advance, commit]);

  const reset = useCallback(() => {
    const s = ref.current;
    if (!s) return;
    if (s.sessionId) h.current.onFocusEnd(s.sessionId, false);
    commit({ ...s, sessionId: null, endAt: null, remaining: null });
  }, [commit]);

  const setPhase = useCallback((phase: Phase) => {
    const s = ref.current;
    if (!s || s.phase === phase) return;
    if (s.sessionId) h.current.onFocusEnd(s.sessionId, false);
    commit({ ...s, phase, sessionId: null, endAt: null, remaining: null });
  }, [commit]);

  const setLabel = useCallback((label: string) => {
    const s = ref.current;
    if (s) commit({ ...s, label });
  }, [commit]);
  const setSettings = useCallback((patch: Partial<FocusSettings>) => {
    const s = ref.current;
    if (s) commit({ ...s, settings: { ...s.settings, ...patch }, remaining: s.endAt == null ? null : s.remaining });
  }, [commit]);

  return {
    ready: state != null,
    phase: state?.phase ?? "focus",
    cycle: state?.cycle ?? 0,
    label: state?.label ?? "",
    settings: state?.settings ?? DEFAULT_SETTINGS,
    running,
    paused: state?.endAt == null && state?.remaining != null,
    secondsLeft,
    total,
    start,
    pause,
    skip,
    reset,
    setPhase,
    setLabel,
    setSettings,
  };
}
