/** Ambient focus sounds, shared by the web app and the mobile app. Files: /sounds/ambient/<name>.m4a */
export const SOUND_NAMES = ["rain", "fire", "river", "coffee", "transport", "nature", "city", "space"] as const;
export type SoundName = (typeof SOUND_NAMES)[number];

/** Starting volume (0–100) per sound, tuned so the mix is balanced out of the box. */
export const DEFAULT_VOLUME: Record<SoundName, number> = {
  rain: 60,
  fire: 65,
  river: 50,
  coffee: 55,
  transport: 50,
  nature: 60,
  city: 45,
  space: 55,
};

/** Perceptual volume curve (0–100 slider -> 0–1 gain). */
export const gainOf = (v: number) => Math.pow(Math.min(100, Math.max(0, v)) / 100, 1.6);

/** Bump when any sound file changes — busts the service-worker and HTTP caches. */
export const SOUND_VERSION = 2;
