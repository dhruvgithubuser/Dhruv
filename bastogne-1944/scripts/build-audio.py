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
    """Original score, D minor, 84 BPM. Cold open: drone, clock-like plucks, heartbeat. Seven roads: suspense plucks.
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
    # cold open (1-7): drone, heartbeat, ticking plucks; brass swell on "one word"; hit on the title
    place(X, drone(S[8] + 2, 38, 0.55), 0.0); heart(0.4, S[5], 0.35)
    plucks(0.4, S[4], [74, 74, 74, 74], 0.25, 0.5)
    hit(w(1, "surrender"), 1.2); hit(w(2, "surrounded"), 1.0); hit(w(2, "outnumbered"), 1.0)
    place(X, brass([38, 45, 50], 4.0, 900), S[4], 0.3); place(X, timpani(26, 1.0), w(4, "mcauliffe"))
    place(X, snare_roll(1.4, 0.05, 0.7), w(5, "one") - 1.4); hit(w(5, "word"), 1.5)
    pads(S[6], S[8], Dm, 0.2, 1300, 4 * BEAT); place(X, brass([50, 57, 62], 3.5, 1800), S[6], 0.25); hit(S[6] + 0.25, 1.4)
    # part 1 seven roads (8-18): suspense plucks over low strings; timpani on Bastogne
    pads(S[8], S[19], low, 0.18, 800, 4 * BEAT); plucks(S[8], S[17], [62, 65, 69, 67, 65, 64, 62, 57])
    place(X, timpani(26, 1.0), w(11, "code")); hit(w(12, "fourteen"), 1.0); hit(S[17] + 0.2, 1.6)
    place(X, brass([38, 45, 50, 53], S[19] - S[17], 1000), S[17], 0.3)
    # part 2 the storm (19-28): war drums + low brass; strings for the 28th
    hit(S[19], 1.4); drums(S[20], S[24], [(0, 1.0), (0.75, 0.5), (1.5, 0.6), (2, 0.95), (2.75, 0.5), (3, 0.7), (3.5, 0.6)], 0.5)
    brassline(S[20], S[24], [[38, 45, 50], [34, 41, 46]], 0.22, 4 * BEAT, 1200); hit(w(23, "surprise"), 1.4)
    pads(S[24], S[29], Dm, 0.17, 1100); heart(S[24], S[29], 0.3)
    # part 3 the race (29-43): cello ostinato + snare march; hits on Noville, roads cut, surrounded
    hit(S[29], 1.3); ostinato(S[30], S[43], [38, 34, 36, 33], 0.5); march(S[31], S[36], 0.35)
    pads(S[30], S[43], Dm, 0.13, 1200); drums(S[37], S[40], [(0, 1.0), (2, 0.8)], 0.45)
    hit(w(39, "lost"), 1.1); hit(w(42, "cut"), 1.3); place(X, snare_roll(1.3, 0.05, 0.9), S[43] - 1.3); hit(w(43, "surrounded"), 1.8)
    # part 4 inside the ring (44-55): cold piano + strings, heartbeat
    pianoline(S[44], S[53], [62, 65, 69, 64, 62, 57, 58, 57], 0.22); pads(S[44], S[56], low, 0.17, 800); heart(S[47], S[56], 0.25, 4)
    hit(w(48, "medical"), 0.9); place(X, brass([38, 45, 50], 4, 800), S[53], 0.25)
    # part 5 the demand (56-70): tension plucks + heartbeat, drop out before NUTS, then the big hit
    hit(S[56], 1.2); plucks(S[57], S[64], [62, 63, 62, 63, 62, 63, 65, 63], 0.32, 0.3); heart(S[59], S[64], 0.35); pads(S[57], S[66], low, 0.16, 700)
    hit(w(62, "fire"), 1.3); place(X, timpani(26, 0.9), w(64, "crumples")); place(X, snare_roll(1.2, 0.05, 0.6), w(67, "nuts") - 1.2)
    hit(w(67, "nuts"), 2.0); place(X, brass([50, 57, 62, 65], 4.0, 2400), w(67, "nuts"), 0.35)
    pads(S[68], S[71], Dm, 0.15, 1100); hit(w(69, "hell"), 1.3); drums(S[70], S[71], [(0, 1.0), (1, 0.6), (2, 0.9), (3, 0.6)], 0.45)
    # part 6 the sky opens (71-77): strings lift to F major, brass rise on the C-47s
    pads(S[71], S[78], F_maj, 0.22, 1800, 4 * BEAT); place(X, brass([41, 48, 53, 57], 4.0, 2200), w(73, "transport") - 0.5, 0.3)
    brassline(S[74], S[78], [[53, 57, 60], [58, 62, 65], [60, 64, 67]], 0.2, 4 * BEAT, 2400); hit(w(73, "c47s"), 1.2)
    # part 7 christmas (78-92): bombing drums; lament for the nurses; assault drums; bells under the letter
    hit(S[78], 1.2); drums(S[79], S[81], [(0, 1.0), (0.5, 0.6), (1, 0.9), (2, 1.0), (3, 0.7)], 0.55)
    pads(S[81], S[84], [[38, 45, 50, 53, 57], [34, 41, 46, 50, 53], [36, 43, 48, 52], [33, 40, 45, 49]], 0.22, 1000, 4 * BEAT)
    pianoline(S[81], S[84], [69, 67, 65, 64, 65, 62, 64, 61], 0.2, BEAT * 1.5)
    hit(S[84], 1.3); drums(S[84] + 2, S[87], [(0, 1.0), (0.75, 0.5), (1.5, 0.6), (2, 0.95), (3, 0.7)], 0.55); brassline(S[84] + 2, S[87], [[38, 45, 50], [36, 43, 48]], 0.22)
    hit(w(85, "break"), 1.5); hit(w(86, "destroyed"), 1.3)
    pads(S[87], S[93], F_maj, 0.18, 1400); bells(S[88], S[93], [77, 76, 74, 72, 74, 76, 77, 81, 79, 77, 76, 74], 0.13, BEAT)
    # part 8 the relief (93-102): snare march + ostinato, brass build; major hit on Cobra King
    march(S[93], S[100], 0.4); ostinato(S[94], S[100], [38, 41, 36, 33], 0.42); pads(S[93], S[100], Dm, 0.14, 1200)
    hit(w(96, "fortyeight"), 1.3); brassline(S[98], S[100], [[50, 53, 57], [48, 52, 55]], 0.2)
    hit(S[99], 1.3); place(X, snare_roll(2.0, 0.05, 0.9), w(100, "cobra") - 2.0)
    hit(w(100, "cobra"), 1.8); brassline(w(100, "cobra"), S[103], [[50, 54, 57, 62], [55, 59, 62, 67], [57, 61, 64, 69], [50, 54, 57, 62]], 0.28, 4 * BEAT, 2800)
    pads(w(100, "cobra"), S[103], [[50, 54, 57, 62], [55, 59, 62, 67]], 0.2, 1800); hit(w(102, "broken"), 1.6)
    # part 9 the argument and the cost (103-112): reflective strings, piano; hit on the nickname
    pads(S[103], S[113], Dm, 0.17, 1100, 4 * BEAT); pianoline(S[107], S[111], [62, 57, 58, 57, 55, 53, 52, 50], 0.22, BEAT * 1.5)
    place(X, timpani(26, 0.9), w(109, "killed")); hit(w(112, "nuts"), 1.4)
    # ending (113-116 + end screen): the hook's drone, heartbeat, a last hit on "word", strings to the end
    place(X, drone(E - S[113], 38, 0.5), S[113]); heart(S[114], S[115], 0.35)
    place(X, snare_roll(1.0, 0.05, 0.7), w(115, "word") - 1.0); hit(w(115, "word"), 1.9)
    pads(S[116], E, F_maj, 0.2, 1500, 4 * BEAT); place(X, brass([41, 48, 53, 57], 6.0, 1800), S[116], 0.25)
    x = reverb(X, 3.2, 1.6, 0.32)[: int(E * SR)]
    fade = int(5.0 * SR); x[-fade:] *= np.linspace(1, 0, fade) ** 1.5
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


def main():
    """Sound effects (already synthesized in public/assets/sound) are re-made, then the original score and the cue list."""
    files = {"paper.wav": paper(), "impact.wav": impact(), "whoosh.wav": whoosh(), "stamp.wav": stamp(), "ticks.wav": ticks(), "marker.wav": marker(),
             "clock.wav": clock(4.0), "wind.wav": wind(7.0), "rumble.wav": rumble(4.0), "explosion.wav": explosion(), "flyby.wav": plane_flyby(4.0),
             "fire.wav": fire(8.0), "type.wav": typewriter(2.5), "cannon.wav": cannon()}
    for k, v in files.items():
        save(k, v)
    mus = score(); mus = mus / (np.abs(mus).max() + 1e-9) * 0.9
    sf.write(MUS / "score.wav", np.stack([mus, mus], 1).astype(np.float32), SR)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(MUS / "score.wav"), "-af", "loudnorm=I=-20:TP=-2:LRA=11", "-ar", "48000",
                    "-c:a", "libmp3lame", "-b:a", "192k", str(MUS / "score.mp3")], check=True)
    w = word_t
    cues = auto_cues()
    cues += [("wind.wav", 0.0, 0.25), ("clock.wav", 0.2, 0.25), ("rumble.wav", w(1, "fire"), 0.35), ("cannon.wav", w(1, "fire") + 0.1, 0.35),
             ("wind.wav", S[3], 0.3), ("flyby.wav", S[3] + 0.5, 0.15), ("paper.wav", w(5, "crumples"), 0.35), ("whoosh.wav", S[6], 0.3), ("impact.wav", S[6] + 0.25, 0.4), ("wind.wav", S[6], 0.25),
             ("wind.wav", S[15], 0.25)]
    cues += [("explosion.wav", S[20] + h / 30, 0.42) for h in (8, 20, 31, 44, 57, 70, 84, 97, 110)] + [("cannon.wav", S[20] + 0.1, 0.4), ("rumble.wav", S[20], 0.4)]
    cues += [("wind.wav", S[21], 0.25), ("impact.wav", w(23, "surprise"), 0.4), ("flyby.wav", S[31], 0.0), ("rumble.wav", S[32], 0.25), ("wind.wav", S[32], 0.2),
             ("rumble.wav", S[35], 0.3), ("wind.wav", S[36] + 1.5, 0.2)]
    cues += [("explosion.wav", S[38] + h / 30, 0.38) for h in (20, 52, 80, 120, 150)] + [("fire.wav", S[38], 0.3)]
    cues += [("impact.wav", w(42, "cut"), 0.35), ("impact.wav", w(43, "surrounded"), 0.45), ("wind.wav", S[47], 0.35), ("wind.wav", S[53], 0.3), ("wind.wav", S[57], 0.3),
             ("type.wav", S[58] + 0.3, 0.25), ("type.wav", S[59], 0.22), ("type.wav", S[60], 0.22), ("clock.wav", S[61], 0.3), ("type.wav", S[62], 0.2),
             ("rumble.wav", w(62, "fire"), 0.35), ("cannon.wav", w(62, "fire") + 0.05, 0.35), ("paper.wav", w(64, "crumples"), 0.4), ("paper.wav", w(64, "throws"), 0.3),
             ("type.wav", S[66], 0.3), ("type.wav", S[67], 0.25), ("impact.wav", w(67, "nuts"), 0.5), ("wind.wav", S[68], 0.2)]
    cues += [("explosion.wav", S[70] + h / 30, 0.25) for h in (34, 42, 50)]
    cues += [("flyby.wav", S[73], 0.4), ("flyby.wav", S[74], 0.35), ("flyby.wav", S[76], 0.45), ("explosion.wav", S[76] + 1.0, 0.45), ("flyby.wav", S[77], 0.35),
             ("flyby.wav", S[79], 0.35), ("rumble.wav", S[79], 0.3), ("explosion.wav", w(80, "bombs") + 4 / 30, 0.55), ("explosion.wav", w(80, "bombs") + 18 / 30, 0.45), ("fire.wav", w(80, "bombs") + 0.4, 0.35),
             ("rumble.wav", S[84] + 2, 0.3), ("impact.wav", w(85, "break") + 0.2, 0.4), ("explosion.wav", w(86, "destroyed") - 0.1, 0.4), ("explosion.wav", w(86, "hold"), 0.3),
             ("rumble.wav", S[98], 0.3), ("explosion.wav", S[98] + 40 / 30, 0.3), ("explosion.wav", S[98] + 110 / 30, 0.28), ("rumble.wav", w(100, "cobra") - 0.3, 0.35),
             ("impact.wav", w(100, "cobra"), 0.4), ("wind.wav", S[107], 0.2), ("wind.wav", S[113], 0.2), ("clock.wav", S[114], 0.3), ("impact.wav", w(115, "word"), 0.5)]
    cues = sorted([c for c in cues if c[2] > 0], key=lambda c: c[1])
    (ROOT / "src" / "data" / "sfx-cues.json").write_text(json.dumps([{"file": f, "at": round(a, 3), "volume": v} for f, a, v in cues], indent=1))
    print("sfx", len(files), "cues", len(cues), "+ original score")


if __name__ == "__main__":
    main()
