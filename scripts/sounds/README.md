# Ambient sound tooling

- `synth.py` — procedural **rain** and **fire** (needs numpy + scipy):
  `python synth.py rain 64 rain.wav` / `python synth.py fire 64 fire.wav`
- `loop.sh <in> <out.m4a> <start> <length> [fade]` — trims, crossfades the tail into
  the head for a seamless loop, loudness-normalizes and encodes AAC. Env: `CH=2` for
  stereo, `BR=128k` bitrate.

After replacing a file in `public/sounds/ambient/` (and `mobile/assets/sounds/ambient/`),
bump `SOUND_VERSION` in `src/shared/ambient.ts` so browsers drop the cached copy.
