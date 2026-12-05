"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_VOLUME, SOUND_NAMES, SOUND_VERSION, gainOf, type SoundName } from "@/shared/ambient";

export { SOUND_NAMES, type SoundName };

const VOLUME_KEY = "gadwly:sound-volumes:v2";

type Voice = { src: AudioBufferSourceNode; gain: GainNode };

/**
 * Real recorded ambient loops played through Web Audio: each file is decoded
 * once into an AudioBuffer and looped sample-accurately (no <audio loop> gap),
 * with its own GainNode so any mix of sounds can play at once.
 */
export function useAmbientSounds() {
  const [enabled, setEnabled] = useState<Record<SoundName, boolean>>(() =>
    Object.fromEntries(SOUND_NAMES.map((n) => [n, false])) as Record<SoundName, boolean>,
  );
  const [volume, setVolumeState] = useState<Record<SoundName, number>>(DEFAULT_VOLUME);
  const [loading, setLoading] = useState<Partial<Record<SoundName, boolean>>>({});
  const ctxRef = useRef<AudioContext | null>(null);
  const buffers = useRef(new Map<SoundName, Promise<AudioBuffer>>());
  const voices = useRef(new Map<SoundName, Voice>());
  const volumeRef = useRef(volume);
  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  // Restore saved volumes after mount (localStorage isn't available during SSR).
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(VOLUME_KEY) ?? "{}") as Partial<Record<SoundName, number>>;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVolumeState((v) => {
        const next = { ...v };
        for (const n of SOUND_NAMES) if (typeof saved[n] === "number") next[n] = Math.min(100, Math.max(0, saved[n]!));
        return next;
      });
    } catch {
      /* ignore */
    }
  }, []);

  const unlock = useCallback(() => {
    if (!ctxRef.current) {
      const Ctor: typeof AudioContext =
        window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctxRef.current = new Ctor();
    }
    if (ctxRef.current.state === "suspended") void ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  const load = useCallback((ctx: AudioContext, name: SoundName) => {
    let p = buffers.current.get(name);
    if (!p) {
      const get = (ext: "m4a" | "mp3") =>
        fetch(`/sounds/ambient/${name}.${ext}?v=${SOUND_VERSION}`)
          .then((r) => {
            if (!r.ok) throw new Error(`sound ${name}: ${r.status}`);
            return r.arrayBuffer();
          })
          .then((b) => ctx.decodeAudioData(b));
      // AAC loops seamlessly; some browser builds lack AAC, so fall back to MP3.
      p = get("m4a").catch(() => get("mp3"));
      buffers.current.set(name, p);
      p.catch(() => buffers.current.delete(name));
    }
    return p;
  }, []);

  const start = useCallback(
    async (name: SoundName) => {
      const ctx = unlock();
      setLoading((l) => ({ ...l, [name]: true }));
      try {
        const buf = await load(ctx, name);
        if (voices.current.has(name)) return;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(gainOf(volumeRef.current[name]), ctx.currentTime + 1.2); // gentle fade-in
        gain.connect(ctx.destination);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(gain);
        // Start each sound at a random point so stacked loops don't line up.
        src.start(0, Math.random() * buf.duration);
        voices.current.set(name, { src, gain });
      } catch (e) {
        console.error("[ambient]", e);
        setEnabled((s) => ({ ...s, [name]: false }));
      } finally {
        setLoading((l) => ({ ...l, [name]: false }));
      }
    },
    [load, unlock],
  );

  const stop = useCallback((name: SoundName) => {
    const v = voices.current.get(name);
    const ctx = ctxRef.current;
    if (!v || !ctx) return;
    voices.current.delete(name);
    v.gain.gain.cancelScheduledValues(ctx.currentTime);
    v.gain.gain.setValueAtTime(v.gain.gain.value, ctx.currentTime);
    v.gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
    v.src.stop(ctx.currentTime + 0.65);
  }, []);

  const toggle = useCallback(
    (name: SoundName) => {
      setEnabled((s) => {
        const on = !s[name];
        if (on) void start(name);
        else stop(name);
        return { ...s, [name]: on };
      });
    },
    [start, stop],
  );

  const setVolume = useCallback((name: SoundName, v: number) => {
    setVolumeState((s) => {
      const next = { ...s, [name]: v };
      try {
        localStorage.setItem(VOLUME_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
    const voice = voices.current.get(name);
    const ctx = ctxRef.current;
    if (voice && ctx) voice.gain.gain.setTargetAtTime(gainOf(v), ctx.currentTime, 0.05);
  }, []);

  /** Short two-tone chime for session end (synthesized, no file). */
  const chime = useCallback(() => {
    const ctx = unlock();
    const t = ctx.currentTime;
    [880, 1318.5].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = f;
      g.gain.setValueAtTime(0, t + i * 0.18);
      g.gain.linearRampToValueAtTime(0.3, t + i * 0.18 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.18 + 1.2);
      osc.connect(g).connect(ctx.destination);
      osc.start(t + i * 0.18);
      osc.stop(t + i * 0.18 + 1.3);
    });
  }, [unlock]);

  // Stop everything when leaving the page.
  useEffect(() => {
    const vs = voices.current;
    return () => {
      for (const v of vs.values()) {
        try {
          v.src.stop();
        } catch {}
      }
      vs.clear();
      void ctxRef.current?.close();
    };
  }, []);

  return { enabled, volume, loading, toggle, setVolume, unlock, chime };
}
