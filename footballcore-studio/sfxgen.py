"""Generator efek suara bawaan (tanpa dependensi, hanya stdlib).

Membuat beberapa SFX untuk jeda antar video:
  boom_808.wav   - bass boom 45 Hz (paling mirip video referensi "FOOTBALL CORE")
  impact.wav     - pukulan + noise pendek
  whoosh.wav     - desiran transisi
  glitch.wav     - bunyi glitch digital
  riser_hit.wav  - naik lalu hantam
"""
import math
import os
import random
import struct
import wave

SR = 44100


def _write(path, samples):
    peak = max(1e-9, max(abs(s) for s in samples))
    g = 0.95 / peak
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        frames = bytearray()
        for s in samples:
            v = int(max(-1.0, min(1.0, s * g)) * 32767)
            frames += struct.pack("<hh", v, v)
        w.writeframes(bytes(frames))


def boom_808(dur=0.9):
    out, phase = [], 0.0
    n = int(SR * dur)
    for i in range(n):
        t = i / SR
        f = 45 + 110 * math.exp(-t * 28)  # pitch drop 155 Hz -> 45 Hz
        phase += 2 * math.pi * f / SR
        env = (min(1.0, t / 0.004)) * math.exp(-t * 2.6)
        s = math.sin(phase) * env
        s = math.tanh(s * 3.2)  # saturasi supaya "nendang" di speaker HP
        click = math.exp(-t * 400) * (random.random() * 2 - 1) * 0.35
        out.append(s + click)
    return out


def impact(dur=0.7):
    out, phase, lp = [], 0.0, 0.0
    for i in range(int(SR * dur)):
        t = i / SR
        phase += 2 * math.pi * (60 + 80 * math.exp(-t * 40)) / SR
        lp += 0.18 * ((random.random() * 2 - 1) - lp)
        s = math.sin(phase) * math.exp(-t * 6) + lp * 1.6 * math.exp(-t * 14)
        out.append(math.tanh(s * 2))
    return out


def whoosh(dur=0.8):
    out, lp, bp = [], 0.0, 0.0
    for i in range(int(SR * dur)):
        t = i / SR
        x = t / dur
        cut = 0.02 + 0.25 * math.sin(math.pi * x)
        nz = random.random() * 2 - 1
        lp += cut * (nz - lp)
        bp += 0.5 * (lp - bp)
        env = math.sin(math.pi * x) ** 2
        out.append(math.tanh((lp - bp * 0.5) * env * 6))
    return out


def glitch(dur=0.6):
    out = []
    seg = []
    while sum(seg) < dur:
        seg.append(random.uniform(0.02, 0.07))
    for k, d in enumerate(seg):
        f = random.choice([110, 220, 440, 880, 1760, 55])
        amp = random.uniform(0.4, 1.0)
        for i in range(int(SR * d)):
            t = i / SR
            sq = 1.0 if math.sin(2 * math.pi * f * t) > 0 else -1.0
            if k % 3 == 2:
                sq = random.random() * 2 - 1
            out.append(sq * amp * 0.6)
    return out[: int(SR * dur)]


def riser_hit(dur=1.0):
    out, phase = [], 0.0
    rise = 0.55
    for i in range(int(SR * dur)):
        t = i / SR
        if t < rise:
            x = t / rise
            phase += 2 * math.pi * (200 + 1800 * x * x) / SR
            s = (math.sin(phase) * 0.3 + (random.random() * 2 - 1) * 0.3) * x * x
        else:
            u = t - rise
            phase += 2 * math.pi * (50 + 90 * math.exp(-u * 30)) / SR
            s = math.tanh(math.sin(phase) * math.exp(-u * 4) * 3)
        out.append(s)
    return out


GENERATORS = {
    "boom_808.wav": boom_808,
    "impact.wav": impact,
    "whoosh.wav": whoosh,
    "glitch.wav": glitch,
    "riser_hit.wav": riser_hit,
}


def ensure_default_sfx(folder):
    os.makedirs(folder, exist_ok=True)
    random.seed(7)
    for name, fn in GENERATORS.items():
        p = os.path.join(folder, name)
        if not os.path.exists(p):
            _write(p, fn())


if __name__ == "__main__":
    ensure_default_sfx(os.path.join(os.path.dirname(__file__), "data", "sounds"))
    print("SFX dibuat.")
