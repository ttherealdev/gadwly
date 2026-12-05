"""Procedural rain & fire (stereo, 44.1 kHz). No samples, no voices."""
import numpy as np, scipy.signal as sg, scipy.io.wavfile as wav, sys
SR = 44100
rng = np.random.default_rng(7)

def bp(x, lo, hi, order=2):
    return sg.sosfilt(sg.butter(order, [lo, hi], "bandpass", fs=SR, output="sos"), x)
def lp(x, f, order=2):
    return sg.sosfilt(sg.butter(order, f, "lowpass", fs=SR, output="sos"), x)
def hp(x, f, order=2):
    return sg.sosfilt(sg.butter(order, f, "highpass", fs=SR, output="sos"), x)

def pink(n):
    X = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); f[0] = f[1]
    y = np.fft.irfft(X / np.sqrt(f), n); return y / np.abs(y).max()
def brown(n):
    y = np.cumsum(rng.standard_normal(n)); y = hp(y, 20); return y / np.abs(y).max()
def smooth_rand(n, rate_hz, lo, hi):
    """Slowly wandering envelope between lo..hi."""
    k = max(2, int(n / SR * rate_hz) + 2)
    pts = rng.uniform(lo, hi, k); xs = np.linspace(0, n, k)
    env = np.interp(np.arange(n), xs, pts); return lp(env, max(rate_hz, 0.2), 1)

def scatter(n, rate, kernel_fn, amp_fn):
    """Poisson events: each adds kernel_fn() scaled by amp_fn() at a random time; returns (L,R)."""
    out = np.zeros((2, n + SR))
    count = rng.poisson(rate * n / SR)
    for t in rng.integers(0, n, count):
        k = kernel_fn(); a = amp_fn(); pan = rng.uniform(0.15, 0.85)
        out[0, t:t + len(k)] += k * a * np.sqrt(1 - pan)
        out[1, t:t + len(k)] += k * a * np.sqrt(pan)
    return out[:, :n]

def burst(ms_lo, ms_hi, decay_ms_lo, decay_ms_hi):
    L = int(SR * rng.uniform(ms_lo, ms_hi) / 1000)
    t = np.arange(L) / SR
    return rng.standard_normal(L) * np.exp(-t / (rng.uniform(decay_ms_lo, decay_ms_hi) / 1000))

def rain(dur):
    n = int(SR * dur)
    gust = smooth_rand(n, 0.15, 0.82, 1.0)
    bed = np.stack([bp(pink(n), 250, 9000), bp(pink(n), 250, 9000)]) * 0.55 * gust
    # Tiny drops: dense ticks -> the "shhh" texture of rain on surfaces.
    ticks = scatter(n, 1400, lambda: burst(1, 4, 0.4, 1.5), lambda: rng.exponential(0.06))
    ticks = np.stack([hp(c, 2500) for c in ticks]) * gust
    # Medium drops: audible individual hits, spread in stereo.
    def drop():
        k = burst(6, 30, 3, 12); f = rng.uniform(1200, 4200)
        return bp(k, f * 0.7, min(f * 1.4, 16000))
    drops = scatter(n, 28, drop, lambda: rng.lognormal(-2.2, 0.5))
    rumble = np.stack([lp(brown(n), 180), lp(brown(n), 180)]) * 0.18
    mix = bed + ticks * 2.2 + drops * 1.3 + rumble
    return lp(mix, 11000)

def fire(dur):
    n = int(SR * dur)
    flick = smooth_rand(n, 1.8, 0.55, 1.0)
    roar = np.stack([lp(brown(n), 380), lp(brown(n), 380)]) * 0.9 * flick
    body = np.stack([bp(pink(n), 350, 1400), bp(pink(n), 350, 1400)]) * 0.12 * flick
    hiss = np.stack([bp(pink(n), 3500, 9000), bp(pink(n), 3500, 9000)]) * 0.025 * smooth_rand(n, 0.5, 0.5, 1.0)
    # Crackles come in clusters, like wood splitting.
    out = np.zeros((2, n + SR))
    for t0 in rng.integers(0, n, rng.poisson(4.5 * dur)):
        pan = rng.uniform(0.2, 0.8); base = rng.lognormal(-1.4, 0.6)
        for _ in range(rng.integers(1, 9)):
            t = t0 + rng.integers(0, int(0.16 * SR))
            if t >= n: continue
            k = hp(burst(0.3, 2.5, 0.15, 0.8), rng.uniform(1500, 4000)) * base * rng.uniform(0.3, 1.0)
            out[0, t:t + len(k)] += k * np.sqrt(1 - pan); out[1, t:t + len(k)] += k * np.sqrt(pan)
    crackle = out[:, :n]
    # Occasional bigger pops with a little thump.
    def pop():
        k = burst(5, 14, 1.5, 4); return lp(k, 4500) + lp(k, 250) * 1.5
    pops = scatter(n, 0.35, pop, lambda: rng.lognormal(-0.9, 0.4))
    return roar + body + hiss + crackle * 1.1 + pops

which, dur, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
x = (rain if which == "rain" else fire)(dur)
x = x / np.abs(x).max() * 0.9
wav.write(out, SR, (x.T * 32767).astype(np.int16))
print(which, "ok", x.shape)
