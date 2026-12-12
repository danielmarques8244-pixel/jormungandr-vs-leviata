"""Synthesize all SFX for Loki vs Hermes from scratch (numpy/scipy).
No third-party samples: 100% original, free to use (CC0).
Output: sfx/*.wav, 44.1 kHz, stereo, 16-bit.
"""
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
import os

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "sfx")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)


def stereo(x):
    x = np.clip(x, -1, 1)
    y = np.stack([x, x], axis=1)
    return (y * 32767).astype(np.int16)


def save(name, x):
    wavfile.write(os.path.join(OUT, name), SR, stereo(x))
    print(name, f"{len(x) / SR:.2f}s")


def lowpass(x, cutoff):
    sos = butter(4, cutoff, btype="lowpass", fs=SR, output="sos")
    return sosfilt(sos, x)


def highpass(x, cutoff):
    sos = butter(4, cutoff, btype="highpass", fs=SR, output="sos")
    return sosfilt(sos, x)


def bandpass(x, low, high):
    sos = butter(4, [low, high], btype="bandpass", fs=SR, output="sos")
    return sosfilt(sos, x)


def env(n, attack, decay, shape=2.0):
    t = np.arange(n) / SR
    a = np.minimum(1.0, t / max(attack, 1e-4))
    d = np.exp(-((t - attack) / max(decay, 1e-4)) ** shape) if decay > 0 else np.ones(n)
    d[t < attack] = 1.0
    return a * d


def noise(n):
    return rng.standard_normal(n)


# --- zap: lightning crack (0.4 s): sharp noise crack + crackle pops ---
n = int(0.4 * SR)
x = highpass(noise(n), 2500) * env(n, 0.002, 0.05)
for t0 in (0.05, 0.11, 0.19):
    i = int(t0 * SR)
    m = min(int(0.03 * SR), n - i)
    x[i:i + m] += highpass(noise(m), 3500) * 0.8 * np.exp(-np.arange(m) / (0.008 * SR))
save("zap.wav", x * 0.9)

# --- thunder: deep rumble (3.0 s): brown noise, lowpassed, slow swell ---
n = int(3.0 * SR)
brown = np.cumsum(noise(n))
brown /= np.max(np.abs(brown))
x = lowpass(brown, 110) * env(n, 0.25, 1.4)
x += lowpass(noise(n), 60) * 0.4 * env(n, 0.4, 1.8)
save("thunder.wav", x * 0.95)

# --- explosion: big blast (2.0 s): noise sweep + sub thump + crack ---
n = int(2.0 * SR)
t = np.arange(n) / SR
x = lowpass(noise(n), 2500) * env(n, 0.005, 0.5)
x += np.sin(2 * np.pi * 55 * t) * env(n, 0.01, 0.6) * 0.9
x += highpass(noise(n), 3000) * env(n, 0.001, 0.03) * 0.7
save("explosion.wav", x * 0.95)

# --- dagger: Loki's dagger slice (0.6 s): air swoosh + metal slice ---
n = int(0.6 * SR)
t = np.arange(n) / SR
swoosh = bandpass(noise(n), 900, 3200) * env(n, 0.08, 0.25)
m = int(0.3 * SR)
tt = np.arange(m) / SR
partials = [2093, 2637, 3520]
clang = sum(np.sin(2 * np.pi * p * tt) * np.exp(-tt * 22) / (i + 1)
            for i, p in enumerate(partials))
x = swoosh * 0.7
x[int(0.3 * SR):int(0.3 * SR) + m] += clang * 0.7
save("dagger.wav", x * 0.9)

# --- fire: green fire crackle (1.5 s): filtered noise + random pops ---
n = int(1.5 * SR)
x = bandpass(noise(n), 300, 1800) * env(n, 0.1, 0.9) * 0.6
for t0 in (0.15, 0.4, 0.55, 0.8, 1.0, 1.25):
    i = int(t0 * SR)
    m = min(int(0.04 * SR), n - i)
    x[i:i + m] += highpass(noise(m), 2000) * 0.9 * np.exp(-np.arange(m) / (0.01 * SR))
save("fire.wav", x * 0.85)

# --- shimmer: Loki's illusion (1.0 s): rising glissando arpeggio + sparkle ---
n = int(1.0 * SR)
t = np.arange(n) / SR
x = np.zeros(n)
for j, f0 in enumerate((880, 1108, 1318, 1760)):
    i = int((j * 0.12) * SR)
    m = int(0.5 * SR)
    tt = np.arange(m) / SR
    f = f0 * (1 + tt * 0.6)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 6)
    x[i:i + m] += tone * 0.5
x += highpass(noise(n), 5000) * (rng.random(n) > 0.99) * env(n, 0.05, 0.5) * 0.5
save("shimmer.wav", x * 0.8)

# --- whoosh: Hermes's speed (0.5 s): fast air rush, band sweep up ---
n = int(0.5 * SR)
t = np.arange(n) / SR
x = bandpass(noise(n), 400, 2400) * env(n, 0.05, 0.2)
x += bandpass(noise(n), 1500, 4500) * env(n, 0.15, 0.12) * 0.6
save("whoosh.wav", x * 0.9)

# --- chime: caduceus sleep chime (1.2 s): soft descending bells ---
n = int(1.2 * SR)
t = np.arange(n) / SR
x = np.zeros(n)
for j, f0 in enumerate((1046, 880, 659, 523)):
    i = int((j * 0.22) * SR)
    m = min(int(0.6 * SR), n - i)
    tt = np.arange(m) / SR
    bell = (np.sin(2 * np.pi * f0 * tt) * 0.6
            + np.sin(2 * np.pi * f0 * 2.76 * tt) * 0.2) * np.exp(-tt * 5)
    x[i:i + m] += bell * 0.55
save("chime.wav", x * 0.85)

# --- hum: magic charge, rising (2.5 s): 120 Hz + harmonics + crackle ---
n = int(2.5 * SR)
t = np.arange(n) / SR
rise = np.minimum(1.0, t / 2.0)
x = (np.sin(2 * np.pi * 120 * t) * 0.5 + np.sin(2 * np.pi * 240 * t) * 0.25
     + np.sin(2 * np.pi * 360 * t) * 0.12) * rise
crackle = highpass(noise(n), 3000) * (rng.random(n) > 0.985) * rise
x += crackle * 0.6
save("hum.wav", x * 0.8)

# --- impact: punch thud "CRASH!" (0.45 s) ---
n = int(0.45 * SR)
t = np.arange(n) / SR
x = np.sin(2 * np.pi * 90 * t) * env(n, 0.005, 0.12) * 0.9
x += highpass(noise(n), 1500) * env(n, 0.001, 0.03) * 0.6
x += lowpass(noise(n), 300) * env(n, 0.005, 0.15) * 0.5
save("impact.wav", x * 0.95)

print("done")
