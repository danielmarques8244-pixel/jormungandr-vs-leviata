#!/usr/bin/env python3
"""SFX sintetizados CC0 (stdlib): splash, bite, roar, thunder, steam, coil."""
import math, os, random, struct, wave

SR = 44100
random.seed(10)
os.makedirs("sfx", exist_ok=True)

def save(name, samples):
    peak = max(1e-6, max(abs(s) for s in samples))
    with wave.open(f"sfx/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", int(32767 * 0.85 * s / peak)) for s in samples))
    print(name, round(len(samples) / SR, 2), "s")

def noise(dur, lp=0.2, env=lambda t, d: math.sin(math.pi * t / d) ** 2):
    out, last = [], 0.0
    for i in range(int(dur * SR)):
        last += lp * (random.uniform(-1, 1) - last)
        out.append(last * env(i / SR, dur))
    return out

def tone(dur, f0, f1, env=lambda t, d: math.sin(math.pi * t / d)):
    out, ph = [], 0.0
    for i in range(int(dur * SR)):
        t = i / SR; f = f0 + (f1 - f0) * t / dur; ph += 2 * math.pi * f / SR
        out.append((math.sin(ph) + 0.4 * math.sin(2 * ph)) * env(t, dur))
    return out

save("splash", noise(0.9, 0.12))
save("bite", [a + b for a, b in zip(noise(0.35, 0.5, lambda t, d: math.exp(-9 * t)),
                                   tone(0.35, 180, 60, lambda t, d: math.exp(-8 * t)))])
save("roar", tone(1.1, 90, 55, lambda t, d: math.sin(math.pi * t / d) ** 1.5))
save("thunder", noise(1.4, 0.04, lambda t, d: math.exp(-2.2 * t)))
save("steam", noise(1.6, 0.65, lambda t, d: math.sin(math.pi * t / d)))
save("coil", tone(0.9, 140, 90, lambda t, d: math.sin(math.pi * t / d) ** 2))
save("wave", noise(1.8, 0.07))
save("impact", tone(0.6, 120, 40, lambda t, d: math.exp(-6 * t)))
