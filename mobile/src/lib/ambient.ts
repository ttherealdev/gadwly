import { useCallback, useEffect, useState } from "react";
import { setAudioModeAsync, useAudioPlayer } from "expo-audio";
import * as SecureStore from "expo-secure-store";
import { DEFAULT_VOLUME, SOUND_NAMES, gainOf, type SoundName } from "@shared/ambient";

export { SOUND_NAMES, type SoundName };

const KEY = "gadwly.soundVolumes";

/* eslint-disable @typescript-eslint/no-require-imports */
const SOURCES: Record<SoundName, number> = {
  rain: require("../../assets/sounds/ambient/rain.m4a"),
  fire: require("../../assets/sounds/ambient/fire.m4a"),
  river: require("../../assets/sounds/ambient/river.m4a"),
  coffee: require("../../assets/sounds/ambient/coffee.m4a"),
  transport: require("../../assets/sounds/ambient/transport.m4a"),
  nature: require("../../assets/sounds/ambient/nature.m4a"),
  city: require("../../assets/sounds/ambient/city.m4a"),
  space: require("../../assets/sounds/ambient/space.m4a"),
};

/**
 * Same ambient loops as the website, bundled in the app (work offline).
 * One looping native player per sound so any mix can play at once; keeps
 * playing with the screen off / app in background.
 */
export function useAmbient() {
  // Fixed list → hooks are always called in the same order.
  const players = {
    rain: useAudioPlayer(SOURCES.rain),
    fire: useAudioPlayer(SOURCES.fire),
    river: useAudioPlayer(SOURCES.river),
    coffee: useAudioPlayer(SOURCES.coffee),
    transport: useAudioPlayer(SOURCES.transport),
    nature: useAudioPlayer(SOURCES.nature),
    city: useAudioPlayer(SOURCES.city),
    space: useAudioPlayer(SOURCES.space),
  };
  const [enabled, setEnabled] = useState<Record<SoundName, boolean>>(
    () => Object.fromEntries(SOUND_NAMES.map((n) => [n, false])) as Record<SoundName, boolean>,
  );
  const [volume, setVolumeState] = useState<Record<SoundName, number>>(DEFAULT_VOLUME);

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: "mixWithOthers" });
    void SecureStore.getItemAsync(KEY).then((raw) => {
      if (raw) setVolumeState((v) => ({ ...v, ...(JSON.parse(raw) as Partial<Record<SoundName, number>>) }));
    });
  }, []);

  useEffect(() => {
    for (const n of SOUND_NAMES) {
      players[n].loop = true;
      players[n].volume = gainOf(volume[n]);
    }
  });

  const toggle = useCallback(
    (n: SoundName) => {
      setEnabled((s) => {
        const on = !s[n];
        const p = players[n];
        if (on) {
          p.loop = true;
          p.volume = gainOf(volume[n]);
          p.play();
        } else p.pause();
        return { ...s, [n]: on };
      });
    },
    // players are stable per hook instance
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [volume],
  );

  const setVolume = useCallback((n: SoundName, v: number) => {
    setVolumeState((s) => {
      const next = { ...s, [n]: v };
      void SecureStore.setItemAsync(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const stopAll = useCallback(() => {
    for (const n of SOUND_NAMES) players[n].pause();
    setEnabled(Object.fromEntries(SOUND_NAMES.map((n) => [n, false])) as Record<SoundName, boolean>);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { enabled, volume, toggle, setVolume, stopAll };
}
