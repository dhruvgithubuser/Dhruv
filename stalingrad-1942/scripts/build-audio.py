"""Original score and sound effects for "How 22,000 Americans Held Bastogne at Christmas (1944)".
Everything here is synthesized in code (no samples, no licensed music). Most cues are read from src/Scenes.tsx
(stamps, counters, pins, documents, day strips) so every hit lands on its graphic.
"""
import json
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

ROOT = Path(__file__).resolve().parent.parent
SR = 48000
rng = np.random.default_rng(1876)
TL = json.loads((ROOT / "src" / "data" / "timeline.json").read_text())
PH = TL["phrases"]
DUR = float(np.ceil(TL["duration"]))
OUT = ROOT / "public" / "assets" / "sound"
MUS = ROOT / "public" / "assets" / "music"
OUT.mkdir(parents=True, exist_ok=True); MUS.mkdir(parents=True, exist_ok=True)


def ph(n):
    return [p for p in PH if p["scene"] == n]


S = {1: 0.0}
for n in range(2, max(p["scene"] for p in PH) + 1):
    S[n] = ph(n)[0]["start"] - 0.3


def word_t(scene, word, nth=0):
    ws = [w for p in ph(scene) for w in p.get("words", [])]
    hits = [w for w in ws if "".join(c for c in w["w"].lower() if c.isalnum()) == word]
    return hits[min(nth, len(hits) - 1)]["start"] if hits else S[scene]


t_ = lambda n: np.arange(n) / SR
lp = lambda x, f: sosfilt(butter(2, f, "lowpass", fs=SR, output="sos"), x)
hp = lambda x, f: sosfilt(butter(2, f, "highpass", fs=SR, output="sos"), x)
bp = lambda x, a, b: sosfilt(butter(2, [a, b], "bandpass", fs=SR, output="sos"), x)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)


def env(n, a, r):
    e = np.ones(n)
    na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e


def reverb(x, secs=3.5, decay=1.4, wet=0.35):
    n = int(secs * SR)
    ir = lp(rng.standard_normal(n) * np.exp(-t_(n) / decay), 5000)
    ir /= np.sqrt((ir ** 2).sum())
    return x + wet * fftconvolve(x, ir)[: len(x)]


def place(bus, sig, at, g=1.0):
    i = int(at * SR)
    j = min(len(bus), i + len(sig))
    if i < len(bus): bus[i:j] += g * sig[: j - i]


def piano(m, length=4.0):
    n = int(length * SR); t = t_(n); f = hz(m)
    x = sum(a * np.sin(2 * np.pi * f * k * (1 + 0.0003 * k * k) * t) * np.exp(-t * (0.8 + 0.5 * k)) for k, a in ((1, 1), (2, .4), (3, .15), (4, .06)))
    return x * (1 - np.exp(-t / 0.004))


def pad(ms, length, cutoff=900):
    n = int(length * SR); x = np.zeros(n)
    for m in ms:
        for d in (-0.08, 0, 0.08):
            ph0 = rng.random()
            x += 2 * ((hz(m) * 2 ** (d / 12) * t_(n) + ph0) % 1) - 1
    return lp(x, cutoff) / (len(ms) * 3) ** 0.5 * env(n, 1.5, 2.0)





# ---------------------------------------------------------------- instruments
def strings(ms, length, cutoff=1400):
    n = int(length * SR); x = np.zeros(n); t = t_(n)
    vib = 1 + 0.003 * np.sin(2 * np.pi * 5.0 * t)
    for m in ms:
        for d in (-0.07, 0, 0.07):
            x += 2 * ((np.cumsum(hz(m) * 2 ** (d / 12) * vib) / SR + rng.random()) % 1) - 1
    return lp(x, cutoff) / (len(ms) * 3) ** 0.5 * env(n, 1.4, 2.0)


def kick(g=1.0):
    m = int(0.4 * SR); tm = t_(m)
    return np.sin(2 * np.pi * (44 + 50 * np.exp(-tm / 0.03)) * tm) * np.exp(-tm / 0.15) * g


def snare(g=1.0):
    m = int(0.18 * SR); tm = t_(m)
    return (bp(rng.standard_normal(m), 1500, 7000) * np.exp(-tm / 0.03) + np.sin(2 * np.pi * 200 * tm) * np.exp(-tm / 0.02) * 0.4) * g


def march_drum(length):
    n = int(length * SR); x = np.zeros(n); tt = 0.0; k = 0
    pat = [1, 0, 0.5, 0.5, 1, 0, 0.5, 0]
    while tt < length - 0.2:
        g = pat[k % 8]
        if g: place(x, snare(0.5 * g), tt)
        tt += 0.25; k += 1
    return x * env(n, 1.0, 1.5)


# ---------------------------------------------------------------- score
BEAT = 60 / 84


def pluck(m, length=0.9, g=1.0):
    n = int(length * SR); t = t_(n); f = hz(m)
    x = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (6 + 3 * k)) for k, a in ((1, 1), (2, .5), (3, .2)))
    return lp(x, 3500) * (1 - np.exp(-t / 0.002)) * g


def hat(g=1.0):
    m = int(0.06 * SR); return hp(rng.standard_normal(m), 7000) * np.exp(-t_(m) / 0.012) * g


def brass(ms, length, cutoff=700):
    n = int(length * SR); x = np.zeros(n)
    for m in ms:
        for d in (-0.06, 0.06):
            x += 2 * ((hz(m) * 2 ** (d / 12) * t_(n) + rng.random()) % 1) - 1
    swell = np.minimum(1, t_(n) / (length * 0.6))
    return (lp(x, cutoff) * (1 - swell) + lp(x, cutoff + 900) * swell) / len(ms) * env(n, min(0.6, length * 0.3), min(1.4, length * 0.5)) * (0.5 + 0.5 * swell)


def snare_roll(length, g0=0.2, g1=1.0):
    n = int(length * SR); x = np.zeros(n); tt = 0.0; k = 0
    while tt < length:
        m = int(0.05 * SR); tm = t_(m)
        hit = bp(rng.standard_normal(m), 1800, 7000) * np.exp(-tm / 0.012) + np.sin(2 * np.pi * 190 * tm) * np.exp(-tm / 0.02) * 0.5
        place(x, hit * (g0 + (g1 - g0) * tt / length) * (1.0 if k % 2 else 0.75), tt)
        tt += 0.065; k += 1
    return x


def timpani(m=38, g=1.0, length=2.2):
    n = int(length * SR); tm = t_(n); f0 = hz(m)
    body = sum(a * np.sin(2 * np.pi * f0 * k * (1 + 0.004 * np.exp(-tm / 0.05)) * tm) * np.exp(-tm / d) for k, a, d in ((1, 1, 0.9), (1.5, 0.35, 0.5), (1.98, 0.2, 0.35)))
    thud = lp(rng.standard_normal(n), 300) * np.exp(-tm / 0.03) * 0.6
    return (body + thud) * g


def cello(m, length=0.3, g=1.0):
    n = int(length * SR); tm = t_(n); x = np.zeros(n)
    for d in (-0.05, 0.05):
        x += 2 * ((hz(m) * 2 ** (d / 12) * tm + rng.random()) % 1) - 1
    return lp(x, 900) * env(n, 0.012, 0.08) * g * 0.5


def march(start, end, g=0.5):
    """Military snare: 2/4 march with flams and a roll every 4 bars."""
    bar = 4 * BEAT; tt = start; k = 0
    while tt < end - 0.1:
        b = k % 4
        place(X, snare(0.55 * g), tt); place(X, snare(0.3 * g), tt + BEAT); place(X, snare(0.35 * g), tt + 1.5 * BEAT)
        place(X, snare(0.5 * g), tt + 2 * BEAT); place(X, snare(0.28 * g), tt + 3 * BEAT); place(X, snare(0.3 * g), tt + 3.5 * BEAT)
        if b == 3: place(X, snare_roll(BEAT * 1.6, 0.15 * g, 0.6 * g), tt + 2.3 * BEAT)
        tt += bar; k += 1


def ostinato(start, end, roots, g=0.5):
    tt = start; k = 0
    while tt < end - 0.05:
        r = roots[int((tt - start) / (8 * BEAT)) % len(roots)]
        m = r + (0, 0, 7, 0, 12, 0, 7, 3)[k % 8]
        place(X, cello(m, BEAT * 0.45, g * (1.0 if k % 2 == 0 else 0.7)), tt)
        tt += BEAT / 2; k += 1


X = None


def war_drum(g=1.0):
    """Big cinematic war drum: pitched body + skin slap + room."""
    n = int(1.6 * SR); tm = t_(n)
    body = np.sin(2 * np.pi * (48 + 50 * np.exp(-tm / 0.06)) * tm) * np.exp(-tm / 0.45)
    slap = bp(rng.standard_normal(n), 300, 2500) * np.exp(-tm / 0.03) * 0.5
    return (body + slap) * g


def pipes(start, tune, g=0.2, drone=45, step=0.36):
    """Synth Highland pipes: two drones (A) under a nasal chanter line. `tune` is a list of (midi, beats)."""
    total = sum(b for _, b in tune) * step + 0.6
    n = int(total * SR); tm = t_(n)
    d = sum(np.sign(np.sin(2 * np.pi * hz(drone + o) * tm)) * w for o, w in ((0, 0.5), (12, 0.35)))
    d = lp(d, 1200) * 0.35
    ch = np.zeros(n); tt = 0.0
    for m, beats in tune:
        k0 = int(tt * SR); k1 = min(n, int((tt + beats * step) * SR)); tk = t_(k1 - k0)
        saw = 2 * ((hz(m) * tk) % 1) - 1
        ch[k0:k1] += saw * env(k1 - k0, 0.008, 0.02)
        tt += beats * step
    ch = bp(ch, 600, 4200) * 0.8
    sig = (d + ch) * env(n, 0.2, 0.5)
    place(X, sig, start, g)



def drone(length, root=38, g=1.0):
    """Low string drone: root, fifth and octave, slowly beating."""
    n = int(length * SR); tm = t_(n); x = np.zeros(n)
    for m, w in ((root, 1.0), (root + 7, 0.6), (root + 12, 0.5), (root - 12, 0.6)):
        for d in (-0.04, 0.04):
            x += w * (2 * ((hz(m) * 2 ** (d / 12) * tm + rng.random()) % 1) - 1)
    x = lp(x, 900) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.2 * tm))
    return x / 6 * env(n, 2.0, 2.0) * g


def bell_tone(m, length=5.0, g=1.0):
    """Soft celesta/bell: inharmonic partials, long decay (the Christmas colour)."""
    n = int(length * SR); tm = t_(n); f = hz(m)
    x = sum(a * np.sin(2 * np.pi * f * k * tm) * np.exp(-tm * dcy) for k, a, dcy in ((1, 1, 1.2), (2.76, 0.35, 2.5), (5.4, 0.15, 4.0), (2.0, 0.25, 1.8)))
    return x * (1 - np.exp(-tm / 0.003)) * g


def score():
    """Original score for Stalingrad (Buried Chronicles), D minor, 84 BPM: one continuous bed; see the chapter comments below. (Old Bastogne notes follow.) Cold open: drone, clock-like plucks, heartbeat. Seven roads: suspense plucks.
    The storm: war drums and low brass. The race: driving cello ostinato and a snare march. Inside the ring: cold
    piano and strings. The demand: tension, silence, one big hit on NUTS. The sky opens: strings lift to F major.
    Christmas: bombing drums, a lament for the nurses, bells under the letter. The relief: snare march and brass,
    a major-key hit on Cobra King. The argument and the cost: solemn strings and piano. Ending: the hook's drone and a last hit."""
    global X
    n = int((DUR + 14) * SR); X = np.zeros(n)
    w = word_t
    def pads(start, end, chords, g=0.16, cutoff=1100, step=8 * BEAT):
        tt, k = start, 0
        while tt < end - 0.5:
            place(X, strings(chords[k % len(chords)], min(step + 1.5, end - tt + 1), cutoff), tt, g); tt += step; k += 1
    def drums(start, end, pattern, g=0.6):
        tt = start
        while tt < end - 0.3:
            for off, acc in pattern:
                if tt + off * BEAT < end: place(X, war_drum(g * acc), tt + off * BEAT)
            tt += 4 * BEAT
    def brassline(start, end, chords, g=0.2, step=4 * BEAT, cutoff=1600):
        tt, k = start, 0
        while tt < end - 0.5:
            place(X, brass(chords[k % len(chords)], min(step + 1.0, end - tt + 1), cutoff), tt, g); tt += step; k += 1
    def heart(start, end, g=0.45, step=2):
        tt = start
        while tt < end - 0.4: place(X, timpani(26, g, 1.4), tt); place(X, timpani(26, g * 0.6, 1.2), tt + 0.32); tt += step * BEAT
    def plucks(start, end, notes, g=0.4, step=0.36):
        k = 0
        while start + k * step < end - 0.3: place(X, pluck(notes[k % len(notes)], 0.5, 0.5), start + k * step, g); k += 1
    def pianoline(start, end, notes, g=0.3, step=2 * BEAT):
        k = 0
        while start + k * step < end - 0.5: place(X, piano(notes[k % len(notes)], 4.0), start + k * step, g); k += 1
    def bells(start, end, notes, g=0.18, step=BEAT):
        k = 0
        while start + k * step < end - 0.5: place(X, bell_tone(notes[k % len(notes)], 4.0), start + k * step, g); k += 1
    hit = lambda at, g=1.3: (place(X, war_drum(g), at), place(X, timpani(26, g * 0.7), at))
    Dm = [[50, 53, 57, 62], [46, 50, 53, 58], [48, 52, 55, 60], [45, 49, 52, 57]]
    low = [[26, 33, 38, 41], [22, 29, 34, 38], [24, 31, 36, 40], [21, 28, 33, 37]]
    F_maj = [[53, 57, 60, 65], [46, 53, 58, 62], [48, 55, 60, 64], [50, 57, 62, 65]]
    E = DUR + 12
    # Stalingrad, original score in D minor, 84 BPM. One continuous bed under the whole film (no gaps, no hard stops):
    # a low string drone runs end to end; each chapter adds its own layer and crossfades into the next.
    Am = [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 56]]
    lament = [[38, 45, 50, 53, 57], [34, 41, 46, 50, 53], [36, 43, 48, 52], [33, 40, 45, 49]]
    place(X, drone(E, 26, 0.22), 0.0)                       # the continuous cold bed
    pads(0.0, E, low, 0.08, 600, 8 * BEAT)                  # very low strings under everything
    # 1 cold open: wind drone, heartbeat, hits on 48 km and "said no", brass + hit on the title
    place(X, drone(S[8] + 3, 38, 0.5), 0.0); heart(0.5, S[6], 0.34)
    hit(S[3] + 0.4, 1.0); hit(S[4] + 2.2, 1.3); pads(S[5], S[8] + 2, lament, 0.2, 1100, 4 * BEAT)
    place(X, snare_roll(1.4, 0.05, 0.8), S[7] - 1.2); hit(S[7] + 0.2, 1.8); place(X, brass([38, 45, 50, 53], 5.0, 1400), S[7] + 0.2, 0.32)
    # 2 the city on the Volga: cello ostinato + war drums for the street fighting; drop to drone for Chuikov
    ostinato(S[8], S[14], [38, 41, 36, 33], 0.42); pads(S[8], S[17], Dm, 0.14, 1100)
    drums(S[10], S[14], [(0, 1.0), (0.75, 0.5), (1.5, 0.6), (2, 0.95), (2.75, 0.5), (3, 0.7), (3.5, 0.6)], 0.46)
    brassline(S[10], S[14], [[38, 45, 50], [34, 41, 46]], 0.18, 4 * BEAT, 1200); hit(S[10] + 1.0, 1.3)
    heart(S[14], S[17], 0.28, 4); plucks(S[15], S[17], [62, 65, 69, 67, 65, 64, 62, 57], 0.3)
    # 3 Operation Uranus: tension plucks + heartbeat, then war drums and brass; the ring snaps shut
    plucks(S[17], S[20], [62, 63, 62, 63, 62, 63, 65, 63], 0.3, 0.3); heart(S[17], S[20], 0.32)
    place(X, snare_roll(1.6, 0.05, 0.9), S[20] - 1.4); hit(S[20] + 0.2, 1.7)
    drums(S[20] + 0.5, S[23], [(0, 1.0), (0.5, 0.6), (1, 0.85), (2, 1.0), (2.5, 0.6), (3, 0.85)], 0.55)
    brassline(S[20] + 0.5, S[23], [[38, 45, 50, 53], [36, 43, 48], [34, 41, 46, 50]], 0.25, 4 * BEAT, 1600)
    hit(S[22] + 2.5, 1.9); place(X, brass([26, 33, 38, 45], 5.0, 800), S[22] + 2.5, 0.35); pads(S[23], S[25], low, 0.2, 800)
    # 4 why Hitler refused: cold piano + strings; hits on "no" and on the airlift shortfall
    pianoline(S[25], S[33], [62, 65, 69, 64, 62, 57, 58, 57], 0.2); pads(S[25], S[33], Am, 0.15, 1000, 4 * BEAT)
    hit(S[26] + 0.6, 1.3); heart(S[29], S[32], 0.25, 4); hit(S[30] + 1.0, 1.4)
    # 5 Winter Storm: hopeful snare march + ostinato, then the refusal, tension, Little Saturn drums, fade to Christmas
    march(S[33], S[35], 0.34); ostinato(S[33], S[35], [38, 41, 43, 45], 0.38); pads(S[33], S[35], F_maj, 0.15, 1500)
    hit(S[35] + 5.5, 1.5); plucks(S[36], S[38], [62, 63, 62, 63, 62, 63, 65, 63], 0.28, 0.3); heart(S[36], S[38], 0.3)
    drums(S[38], S[40], [(0, 1.0), (1, 0.6), (2, 0.9), (3, 0.6)], 0.48); brassline(S[38], S[40], [[38, 45, 50], [36, 43, 48]], 0.2)
    pads(S[40], S[41] + 2, lament, 0.2, 1000, 4 * BEAT)
    # 6 Christmas in the pocket: quiet piano lament, then bells under the Madonna; soft strings
    pianoline(S[41], S[43], [69, 67, 65, 64, 65, 62, 64, 61], 0.18, BEAT * 1.5); pads(S[41], S[48], lament, 0.17, 900, 4 * BEAT)
    bells(S[43], S[46], [77, 76, 74, 72, 74, 76, 77, 81, 79, 77, 76, 74], 0.11, BEAT); pads(S[43], S[46], F_maj, 0.12, 1400)
    pianoline(S[46], S[48], [62, 57, 58, 57, 55, 53, 52, 50], 0.17, BEAT * 1.5)
    # 7 Operation Ring and the surrender: heavy drums + brass, tension, the surrender hit, a slow string elegy
    hit(S[49] + 0.4, 1.7); drums(S[49] + 0.4, S[52], [(0, 1.0), (0.5, 0.55), (1, 0.85), (2, 1.0), (2.5, 0.55), (3, 0.85), (3.5, 0.6)], 0.55)
    brassline(S[49] + 0.4, S[52], [[38, 45, 50, 53], [34, 41, 46, 50]], 0.24, 4 * BEAT, 1500); hit(S[51] + 0.3, 1.4)
    plucks(S[52], S[53], [62, 63, 62, 63], 0.26, 0.32); heart(S[52], S[53], 0.3); hit(S[53] + 2.6, 1.6)
    pads(S[53], S[57], lament, 0.2, 1000, 4 * BEAT); place(X, brass([38, 45, 50, 54], 4.0, 1200), S[54] + 0.5, 0.22)
    pads(S[56], S[57] + 2, [[50, 53, 57, 62], [48, 52, 55, 60]], 0.16, 1300, 8 * BEAT)
    # 8 the prisoners, the five mistakes, the cost, the Madonna reprise, brand
    pianoline(S[57], S[60], [62, 57, 58, 57, 55, 53, 52, 50], 0.18, BEAT * 1.5); pads(S[57], S[60], lament, 0.16, 900, 4 * BEAT)
    hit(S[60] + 0.2, 1.5); ostinato(S[61], S[65], [38, 41, 36, 33], 0.32); heart(S[61], S[65], 0.22, 4); pads(S[60], S[65], Dm, 0.14, 1200)
    for k in (61, 62, 63): hit(S[k] + 0.2, 1.0)
    place(X, brass([38, 45, 50, 53], S[67] - S[65], 1800), S[65], 0.26); pads(S[65], S[68], Dm, 0.17, 1500, 4 * BEAT)
    brassline(S[67], S[68] + 1, [[50, 57, 62], [53, 57, 60], [55, 59, 62]], 0.2, 4 * BEAT, 2200)
    bells(S[68], S[69] + 1, [77, 76, 74, 72, 74, 76, 77, 81], 0.1, BEAT); pads(S[68], E, F_maj, 0.18, 1500, 4 * BEAT)
    hit(S[69] + 0.2, 1.3); place(X, brass([41, 48, 53, 57], 7.0, 1800), S[69] + 0.2, 0.24)
    x = reverb(X, 3.2, 1.6, 0.32)[: int(E * SR)]
    fade = int(6.0 * SR); x[-fade:] *= np.linspace(1, 0, fade) ** 1.5
    return x


def paper():
    m = int(0.5 * SR); tm = t_(m)
    return bp(rng.standard_normal(m), 1500, 9000) * np.exp(-tm / 0.12) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 23 * tm)))


def quill(length=1.6):
    n = int(length * SR); x = bp(rng.standard_normal(n), 3000, 9000) * 0.3
    return x * (0.4 + 0.6 * (np.sin(2 * np.pi * 3.3 * t_(n)) > 0)) * env(n, 0.05, 0.3)


def impact():
    m = int(1.6 * SR); tm = t_(m)
    return reverb(np.sin(2 * np.pi * (38 + 40 * np.exp(-tm / 0.05)) * tm) * np.exp(-tm / 0.5) + bp(rng.standard_normal(m), 100, 1200) * np.exp(-tm / 0.05) * 0.4, 2, 1.0, 0.3)


def musket():
    n = int(2.6 * SR); tt = t_(n)
    crack = bp(rng.standard_normal(n), 300, 7000) * np.exp(-tt / 0.03)
    boom = np.sin(2 * np.pi * (50 + 80 * np.exp(-tt / 0.02)) * tt) * np.exp(-tt / 0.25)
    return reverb(crack * 1.2 + boom, 2.5, 1.2, 0.5)


def volley(k=6, spread=0.5):
    x = np.zeros(int((spread + 3) * SR))
    for i in range(k): place(x, musket() * (0.6 + 0.4 * rng.random()), spread * rng.random())
    return x


def forest(length):
    n = int(length * SR); tt = t_(n)
    x = lp(rng.standard_normal(n), 900) * 0.25
    for k in range(int(length * 0.8)):
        at = rng.random() * (length - 1); m = int(0.35 * SR); tm = t_(m)
        f0 = 2400 + 1600 * rng.random()
        chirp = np.sin(2 * np.pi * np.cumsum(f0 + 600 * np.sin(2 * np.pi * 9 * tm)) / SR) * np.exp(-((tm - 0.12) ** 2) / 0.004)
        place(x, chirp * 0.25, at)
    return x * env(n, 2.0, 2.0)


def rain(length):
    n = int(length * SR)
    x = bp(rng.standard_normal(n), 800, 8000) * 0.5 + lp(rng.standard_normal(n), 300) * 0.4
    for k in range(int(length * 20)): place(x, bp(rng.standard_normal(200), 2000, 9000) * 0.6, rng.random() * length)
    return x * env(n, 1.5, 2.0)


def thunder():
    n = int(5 * SR); tt = t_(n)
    return reverb(lp(rng.standard_normal(n), 200) * np.exp(-tt / 1.6) * (1 + 0.6 * np.sin(2 * np.pi * 3 * tt)), 3, 1.6, 0.3)


def stinger():
    n = int(3.0 * SR); tt = t_(n)
    return reverb(kick(1.0)[: n] if False else np.concatenate([kick(1.0), np.zeros(n - int(0.4 * SR))]) + strings([38, 45, 50], 3.0, 900) * 0.6, 3, 1.5, 0.4)


def whoosh(length=1.4, f0=150, f1=2500):
    n = int(length * SR); x = rng.standard_normal(n); out = np.zeros(n)
    for b in range(40):
        i0, i1 = b * n // 40, (b + 1) * n // 40
        fc = f0 * (f1 / f0) ** (b / 40)
        out[i0:i1] = bp(x[i0:i1], max(30, fc * 0.6), min(20000, fc * 1.5))
    return out * np.sin(np.pi * t_(n) / length) ** 2


def save(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.7
    sf.write(OUT / name, x.astype(np.float32), SR, subtype="PCM_16")




def fire(length=6.0):
    n = int(length * SR); x = lp(rng.standard_normal(n), 500) * 0.35
    for k in range(int(length * 30)):
        m = int(0.012 * SR); place(x, bp(rng.standard_normal(m), 1500, 8000) * np.exp(-t_(m) / 0.003) * (0.3 + rng.random()), rng.random() * length)
    return x * env(n, 0.6, 1.2)


def pop():
    m = int(0.12 * SR); tm = t_(m)
    return np.sin(2 * np.pi * (300 + 500 * np.exp(-tm / 0.01)) * tm) * np.exp(-tm / 0.03) + bp(rng.standard_normal(m), 2000, 6000) * np.exp(-tm / 0.01) * 0.3


def marker(length=0.45):
    n = int(length * SR); tm = t_(n)
    return bp(rng.standard_normal(n), 2500, 6000) * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * tm)) * env(n, 0.03, 0.1)


def stamp():
    m = int(0.6 * SR); tm = t_(m)
    return np.sin(2 * np.pi * (70 + 60 * np.exp(-tm / 0.02)) * tm) * np.exp(-tm / 0.12) + bp(rng.standard_normal(m), 300, 3000) * np.exp(-tm / 0.02) * 0.6


def tick():
    m = int(0.03 * SR); return bp(rng.standard_normal(m), 3000, 9000) * np.exp(-t_(m) / 0.004)


def ticks(length=1.2, rate=18):
    x = np.zeros(int(length * SR))
    for k in range(int(length * rate)): place(x, tick(), k / rate, 0.5 + 0.5 * k / (length * rate))
    return x


def wind(length=7.0):
    n = int(length * SR); tm = t_(n); x = rng.standard_normal(n)
    sweep = 450 + 220 * np.sin(2 * np.pi * 0.7 * tm) + 120 * np.sin(2 * np.pi * 2.3 * tm)
    out = np.zeros(n)
    for b in range(70):
        i0, i1 = b * n // 70, (b + 1) * n // 70
        fc = float(sweep[(i0 + i1) // 2]); out[i0:i1] = bp(x[i0:i1], fc * 0.5, fc * 1.6)
    return (out + lp(rng.standard_normal(n), 90) * 0.8) * env(n, 1.0, 1.5)


def clock(length=4.0):
    x = np.zeros(int(length * SR))
    for k in range(int(length * 2)): place(x, tick() * 1.5, k * 0.5)
    return x


def bell():
    m = int(1.2 * SR); tm = t_(m)
    return sum(np.sin(2 * np.pi * f0 * tm) * np.exp(-tm * d) * g for f0, d, g in ((2100, 5, 1), (2650, 7, .6), (4200, 9, .3)))


def hiss(length=1.4):
    n = int(length * SR); out = np.zeros(n); x = rng.standard_normal(n)
    for b in range(30):
        i0, i1 = b * n // 30, (b + 1) * n // 30; fc = 1500 + 4000 * b / 30
        out[i0:i1] = bp(x[i0:i1], fc * 0.6, min(18000, fc * 1.4))
    return out * env(n, 0.15, 0.25)


def morse(code="-.-. --.- -.. . ...- ..--- ...-- .-. -.. ...-- -....", unit=0.06):
    seq = []
    for ch in code:
        if ch == '.': seq += [(1, 1), (0, 1)]
        elif ch == '-': seq += [(1, 3), (0, 1)]
        else: seq += [(0, 3)]
    x = np.zeros(int(sum(d for _, d in seq) * unit * SR) + SR // 10); t0 = 0
    for on, d in seq:
        m = int(d * unit * SR)
        if on: x[t0:t0 + m] += np.sin(2 * np.pi * 720 * t_(m)) * env(m, 0.004, 0.004)
        t0 += m
    return x


def rumble(length=4.0):
    n = int(length * SR); tm = t_(n)
    eng = lp(rng.standard_normal(n), 120) * (1 + 0.5 * np.sin(2 * np.pi * 9 * tm)) + np.sin(2 * np.pi * 38 * tm) * 0.4
    clank = np.zeros(n)
    for k in range(int(length * 7)): place(clank, bp(rng.standard_normal(1200), 800, 3000) * np.exp(-t_(1200) / 0.01), k / 7 + 0.02 * rng.random(), 0.5)
    return bp(eng + clank, 60, 3500) * env(n, 0.4, 0.8)


def cannon():
    n = int(3.0 * SR); tt = t_(n)
    boom = np.sin(2 * np.pi * (35 + 60 * np.exp(-tt / 0.04)) * tt) * np.exp(-tt / 0.6)
    crack = bp(rng.standard_normal(n), 200, 5000) * np.exp(-tt / 0.05)
    return reverb(boom + crack * 0.8, 3, 1.6, 0.5)


def gallop(length=6.0):
    x = np.zeros(int(length * SR)); tt = 0.0
    while tt < length - 0.3:
        for d in (0, 0.09, 0.2):
            m = int(0.06 * SR); place(x, lp(rng.standard_normal(m), 400) * np.exp(-t_(m) / 0.015) * 0.8, tt + d)
        tt += 0.42
    return x * env(len(x), 1.0, 1.5)


def ice(length=3.0):
    n = int(length * SR); x = np.zeros(n)
    for k in range(25):
        m = int(0.02 * SR); place(x, bp(rng.standard_normal(m), 2000, 9000) * np.exp(-t_(m) / 0.004) * rng.random(), rng.random() * length)
    return x + lp(rng.standard_normal(n), 300) * 0.3 * env(n, 0.5, 1.0)


def gavel():
    out = np.zeros(int(1.2 * SR))
    for k, g in ((0, 1.0), (0.32, 0.8)):
        m = int(0.25 * SR); tm = t_(m)
        hit = (np.sin(2 * np.pi * 180 * tm) * 0.8 + np.sin(2 * np.pi * 410 * tm) * 0.4) * np.exp(-tm / 0.05) + bp(rng.standard_normal(m), 600, 3500) * np.exp(-tm / 0.012)
        place(out, hit * g, k)
    return reverb(out, 1.6, 1.0, 0.4)


def murmur(length=8.0):
    n = int(length * SR); x = np.zeros(n)
    for v in range(10):
        s = bp(rng.standard_normal(n), 250 + 40 * v, 900 + 60 * v) * (0.6 + 0.4 * np.sin(2 * np.pi * (0.4 + 0.13 * v) * t_(n) + v))
        x += s
    return x * 0.25 * env(n, 1.0, 1.5)


def bugle():
    out = np.zeros(int(2.6 * SR))
    for k, (m, d) in enumerate([(67, 0.18), (72, 0.18), (76, 0.18), (79, 0.7)]):
        place(out, brass([m], d + 0.15, 2400), sum(x[1] for x in [(67, 0.18), (72, 0.18), (76, 0.18), (79, 0.7)][:k]) * 1.1, 0.9)
    return reverb(out, 2.5, 1.4, 0.5)


def gavel():
    out = np.zeros(int(1.2 * SR))
    for k, g in ((0, 1.0), (0.32, 0.8)):
        m = int(0.25 * SR); tm = t_(m)
        hit = (np.sin(2 * np.pi * 180 * tm) * 0.8 + np.sin(2 * np.pi * 410 * tm) * 0.4) * np.exp(-tm / 0.05) + bp(rng.standard_normal(m), 600, 3500) * np.exp(-tm / 0.012)
        place(out, hit * g, k)
    return reverb(out, 1.6, 1.0, 0.4)


def murmur(length=8.0):
    n = int(length * SR); x = np.zeros(n)
    for v in range(10):
        s = bp(rng.standard_normal(n), 250 + 40 * v, 900 + 60 * v) * (0.6 + 0.4 * np.sin(2 * np.pi * (0.4 + 0.13 * v) * t_(n) + v))
        x += s
    return x * 0.25 * env(n, 1.0, 1.5)


def bugle():
    out = np.zeros(int(2.6 * SR))
    for k, (m, d) in enumerate([(67, 0.18), (72, 0.18), (76, 0.18), (79, 0.7)]):
        place(out, brass([m], d + 0.15, 2400), sum(x[1] for x in [(67, 0.18), (72, 0.18), (76, 0.18), (79, 0.7)][:k]) * 1.1, 0.9)
    return reverb(out, 2.5, 1.4, 0.5)


def dig(length=3.0):
    x = np.zeros(int(length * SR))
    for k in range(int(length * 1.6)):
        m = int(0.18 * SR); tm = t_(m)
        hit = lp(rng.standard_normal(m), 900) * np.exp(-tm / 0.04) + bp(rng.standard_normal(m), 1500, 5000) * np.exp(-tm / 0.015) * 0.4
        place(x, hit * (0.7 + 0.3 * rng.random()), k / 1.6 + 0.05 * rng.random())
    return reverb(x, 1.5, 1.0, 0.3)


def creak(length=1.2):
    n = int(length * SR); tm = t_(n)
    f0 = 140 + 60 * np.sin(2 * np.pi * 0.8 * tm)
    saw = (np.cumsum(f0) / SR) % 1.0 - 0.5
    grit = (rng.random(n) < 0.004) * 1.0
    return bp(saw + grit * 2, 300, 3000) * env(n, 0.05, 0.4) * 0.7


def explosion():
    n = int(3.5 * SR); tm = t_(n)
    boom = np.sin(2 * np.pi * (30 + 70 * np.exp(-tm / 0.05)) * tm) * np.exp(-tm / 0.9)
    crack = bp(rng.standard_normal(n), 300, 6000) * np.exp(-tm / 0.08)
    rumble = lp(rng.standard_normal(n), 140) * np.exp(-tm / 1.4) * 1.5
    return reverb(boom + crack * 0.9 + rumble, 3.0, 1.6, 0.45)


def plane_flyby(length=4.0):
    n = int(length * SR); tm = t_(n)
    f0 = 90 + 30 * np.tanh((tm - length / 2) * 1.5) * -1
    eng = np.sin(2 * np.pi * np.cumsum(f0) / SR) + 0.5 * np.sin(4 * np.pi * np.cumsum(f0) / SR)
    noise = bp(rng.standard_normal(n), 200, 2000) * 0.6
    amp = np.exp(-((tm - length / 2) ** 2) / 0.9)
    return (eng * 0.6 + noise) * amp


def waves(length=8.0):
    n = int(length * SR); tm = t_(n)
    sw = lp(rng.standard_normal(n), 900) * (0.55 + 0.45 * np.sin(2 * np.pi * tm / 3.1) ** 2)
    return sw * np.minimum(1, tm / 0.8) * np.minimum(1, (length - tm) / 1.0)


def splash():
    n = int(2.5 * SR); tm = t_(n)
    return (bp(rng.standard_normal(n), 300, 5000) * np.exp(-tm / 0.35) + lp(rng.standard_normal(n), 300) * np.exp(-tm / 0.8)) * 0.9


def arrow_sfx():
    n = int(0.9 * SR); tm = t_(n)
    swish = bp(rng.standard_normal(n), 1500, 7000) * np.exp(-((tm - 0.3) ** 2) / 0.01) * 0.8
    thud = lp(rng.standard_normal(n), 300) * np.exp(-np.maximum(0, tm - 0.55) / 0.05) * (tm > 0.55) * 1.4
    return swish + thud


def bowstring():
    n = int(0.6 * SR); tm = t_(n)
    return np.sin(2 * np.pi * 95 * tm) * np.exp(-tm / 0.12) * 0.8 + bp(rng.standard_normal(n), 800, 3000) * np.exp(-tm / 0.03) * 0.5


def shields(length=6.0, bpm=96):
    """Thousands of spears beaten on cowhide shields: layered low hide thumps on a steady pulse."""
    n = int(length * SR); out = np.zeros(n); beat = 60.0 / bpm
    for k in range(int(length / beat)):
        for layer in range(14):
            at = k * beat + rng.normal(0, 0.018)
            if at < 0:
                continue
            m = int(0.16 * SR); tm = t_(m)
            hit = bp(rng.standard_normal(m), 90, 900) * np.exp(-tm / 0.035) * (0.5 + 0.5 * rng.random())
            i = int(at * SR); j = min(n, i + m); out[i:j] += hit[: j - i]
    return reverb(out / (np.abs(out).max() + 1e-9), 1.6, 1.2, 0.25)


def ping(f0=1150.0):
    m = int(1.8 * SR); tm = t_(m)
    return reverb(np.sin(2 * np.pi * f0 * tm) * np.exp(-tm / 0.18) * 0.8, 2.5, 0.9, 0.5)


def typewriter(length=2.5):
    x = np.zeros(int(length * SR)); t = 0.0
    while t < length - 0.1:
        m = int(0.04 * SR); place(x, bp(rng.standard_normal(m), 1200, 7000) * np.exp(-t_(m) / 0.006) * (0.6 + 0.4 * rng.random()), t)
        t += 0.07 + 0.09 * rng.random()
    return x


def ring(length=1.6):
    x = np.zeros(int(length * SR))
    for k in range(int(length * 20)): place(x, bell() * 0.25, k / 20)
    return x * env(len(x), 0.01, 0.2)



def auto_cues():
    """Cues read from the scene code: <Stamp>/<Verdict> -> stamp, <Num> -> ticks, <Pin> -> marker,
    torn photos, prints, docs and boxes -> paper, day strips -> whoosh + paper, clock stamps -> clock."""
    import re
    src = (ROOT / "src" / "Scenes.tsx").read_text()
    blocks = re.split(r"\nS\[(\d+)\] = ", src)
    out = []
    kinds = {"Stamp": ("stamp.wav", 0.4), "I.Verdict": ("stamp.wav", 0.38), "Num": ("ticks.wav", 0.18),
             "Pin": ("marker.wav", 0.18), "Ph": ("paper.wav", 0.25), "Pr": ("paper.wav", 0.25), "Doc": ("paper.wav", 0.25), "NoteSheet": ("paper.wav", 0.25), "Box": ("paper.wav", 0.2),
             "ClockStamp": ("clock.wav", 0.15), "Calendar": ("paper.wav", 0.25), "DayStrip": ("whoosh.wav", 0.3), "Day": ("whoosh.wav", 0.3)}
    for i in range(1, len(blocks), 2):
        n, body = int(blocks[i]), blocks[i + 1]
        for m in re.finditer(r"<(Stamp|I\.Verdict|Num|Pin|Ph|Pr|Doc|NoteSheet|Box|ClockStamp|Calendar|DayStrip|Day)\b[^>]*?at=\{([^}]*)\}", body):
            kind, expr = m.group(1), m.group(2)
            wm = re.match(r"\s*wf\((\d+),\s*'([^']+)'(?:,\s*\d+)?\)\s*([+-]\s*\d+)?", expr)
            if wm:
                t = word_t(int(wm.group(1)), wm.group(2)) + (int(wm.group(3).replace(" ", "")) / 30 if wm.group(3) else 0)
            else:
                try:
                    v = float(eval(expr, {}))
                except Exception:
                    continue
                if v < 0 or v > 600:
                    continue
                t = S[n] + v / 30
            f, g = kinds[kind]
            out.append((f, max(0.0, t), g))
            if kind in ("DayStrip", "Day"):
                out.append(("paper.wav", t + 0.35, 0.3))
    out.sort(key=lambda c: c[1]); keep = []
    for c in out:
        if not any(k[0] == c[0] and abs(k[1] - c[1]) < 0.25 for k in keep[-6:]):
            keep.append(c)
    return keep


def radio_static(length=3.0):
    """Old radio: band-limited noise with crackle."""
    n = int(length * SR); x = np.zeros(n)
    try:
        x = np.random.default_rng(5).standard_normal(n)
        from scipy.signal import butter, sosfilt
        x = sosfilt(butter(4, [700, 3600], "bandpass", fs=SR, output="sos"), x) * 0.3
        k = np.random.default_rng(6).random(n) > 0.9993; x[k] += 0.9
    except Exception: pass
    return x * env(n, 0.2, 0.6)


def main():
    """Sound effects (already synthesized in public/assets/sound) are re-made, then the original score and the cue list."""
    files = {"paper.wav": paper(), "impact.wav": impact(), "whoosh.wav": whoosh(), "stamp.wav": stamp(), "ticks.wav": ticks(), "marker.wav": marker(),
             "clock.wav": clock(4.0), "wind.wav": wind(7.0), "rumble.wav": rumble(4.0), "explosion.wav": explosion(), "flyby.wav": plane_flyby(4.0),
             "fire.wav": fire(8.0), "type.wav": typewriter(2.5), "cannon.wav": cannon(), "radio.wav": radio_static(3.0)}
    for k, v in files.items():
        save(k, v)
    mus = score(); mus = mus / (np.abs(mus).max() + 1e-9) * 0.9
    sf.write(MUS / "score.wav", np.stack([mus, mus], 1).astype(np.float32), SR)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(MUS / "score.wav"), "-af", "loudnorm=I=-20:TP=-2:LRA=11", "-ar", "48000",
                    "-c:a", "libmp3lame", "-b:a", "192k", str(MUS / "score.mp3")], check=True)
    w = word_t
    cues = [("wind.wav", 0.0, 0.35), ("wind.wav", S[2], 0.3), ("impact.wav", S[3] + 0.4, 0.35), ("stamp.wav", S[4] + 2.2, 0.4), ("rumble.wav", S[5], 0.25),
            ("wind.wav", S[6], 0.3), ("impact.wav", S[7] + 0.2, 0.5), ("whoosh.wav", S[7], 0.3),
            ("paper.wav", S[8], 0.3), ("marker.wav", S[8] + 1.0, 0.25), ("type.wav", S[9] + 2.0, 0.22), ("flyby.wav", S[10], 0.4), ("explosion.wav", S[10] + 1.2, 0.45),
            ("explosion.wav", S[10] + 2.6, 0.35), ("fire.wav", S[10] + 1.5, 0.3), ("rumble.wav", S[11], 0.3), ("explosion.wav", S[11] + 2.0, 0.3), ("explosion.wav", S[12] + 1.0, 0.28),
            ("cannon.wav", S[13] + 1.0, 0.3), ("explosion.wav", S[13] + 3.0, 0.3), ("paper.wav", S[14], 0.3), ("wind.wav", S[15], 0.3), ("ticks.wav", S[16] + 1.0, 0.2),
            ("paper.wav", S[17], 0.3), ("marker.wav", S[17] + 2.0, 0.25), ("marker.wav", S[18] + 2.0, 0.25), ("paper.wav", S[19], 0.3), ("ticks.wav", S[19] + 4.0, 0.2),
            ("cannon.wav", S[20] + 0.2, 0.45), ("rumble.wav", S[20], 0.45), ("explosion.wav", S[20] + 1.0, 0.4), ("explosion.wav", S[20] + 2.3, 0.35), ("explosion.wav", S[20] + 3.4, 0.3),
            ("whoosh.wav", S[21], 0.35), ("rumble.wav", S[21] + 0.5, 0.3), ("impact.wav", S[22] + 2.5, 0.55), ("stamp.wav", S[22] + 2.6, 0.35), ("ticks.wav", S[23] + 1.0, 0.2),
            ("type.wav", S[24] + 0.4, 0.22), ("paper.wav", S[25], 0.25), ("type.wav", S[26] + 0.5, 0.3), ("stamp.wav", S[26] + 0.6, 0.35), ("paper.wav", S[27], 0.3),
            ("flyby.wav", S[28], 0.45), ("paper.wav", S[29], 0.25), ("ticks.wav", S[29] + 1.0, 0.2), ("impact.wav", S[30] + 1.0, 0.45), ("flyby.wav", S[31], 0.3), ("explosion.wav", S[31] + 1.2, 0.3),
            ("flyby.wav", S[32], 0.35), ("wind.wav", S[32], 0.25),
            ("type.wav", S[33] + 0.5, 0.25), ("rumble.wav", S[33] + 2.0, 0.35), ("marker.wav", S[33] + 3.0, 0.25), ("rumble.wav", S[34], 0.35), ("ticks.wav", S[34] + 4.0, 0.2),
            ("type.wav", S[35] + 1.0, 0.25), ("stamp.wav", S[35] + 5.5, 0.45), ("ticks.wav", S[36] + 1.0, 0.2), ("paper.wav", S[37], 0.3), ("cannon.wav", S[38] + 0.6, 0.35),
            ("explosion.wav", S[38] + 1.6, 0.35), ("paper.wav", S[39], 0.25), ("wind.wav", S[40], 0.4),
            ("wind.wav", S[41], 0.4), ("fire.wav", S[41] + 0.5, 0.18), ("paper.wav", S[42], 0.3), ("paper.wav", S[43], 0.3), ("wind.wav", S[44], 0.25), ("paper.wav", S[46], 0.3), ("ticks.wav", S[46] + 3.0, 0.2),
            ("paper.wav", S[47], 0.25), ("wind.wav", S[48], 0.3),
            ("cannon.wav", S[49] + 0.4, 0.45), ("rumble.wav", S[49] + 0.4, 0.45), ("explosion.wav", S[49] + 1.4, 0.4), ("explosion.wav", S[49] + 2.6, 0.35), ("explosion.wav", S[49] + 4.0, 0.3),
            ("marker.wav", S[50] + 2.0, 0.25), ("stamp.wav", S[50] + 6.0, 0.3), ("impact.wav", S[51] + 0.3, 0.4), ("type.wav", S[52] + 1.0, 0.25), ("stamp.wav", S[53] + 2.6, 0.45),
            ("type.wav", S[54] + 0.3, 0.25), ("ticks.wav", S[55] + 1.0, 0.2), ("radio.wav", S[56] + 0.2, 0.25), ("wind.wav", S[57], 0.3), ("ticks.wav", S[57] + 1.0, 0.2),
            ("paper.wav", S[58], 0.25), ("type.wav", S[59] + 1.0, 0.22), ("ticks.wav", S[59] + 4.0, 0.2), ("impact.wav", S[60] + 0.2, 0.45), ("whoosh.wav", S[60], 0.3)]
    cues += [("stamp.wav", S[k] + 0.2, 0.32) for k in (61, 62, 63)] + [("impact.wav", S[64] + 0.3, 0.3), ("ticks.wav", S[65] + 1.0, 0.2), ("paper.wav", S[66], 0.3),
             ("marker.wav", S[67] + 1.0, 0.25), ("wind.wav", S[68], 0.3), ("impact.wav", S[69] + 0.2, 0.4)]
    cues = sorted([c for c in cues if c[2] > 0], key=lambda c: c[1])
    (ROOT / "src" / "data" / "sfx-cues.json").write_text(json.dumps([{"file": f, "at": round(a, 3), "volume": v} for f, a, v in cues], indent=1))
    print("sfx", len(files), "cues", len(cues), "+ original score")


if __name__ == "__main__":
    main()
