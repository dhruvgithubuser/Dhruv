"""Sound effects and the ORIGINAL score for Buried Chronicles Episode 001 (ALSIB) (Netflix style). No third-party music.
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
    if not hits: print("MISSING WORD", scene, word)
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
BEAT = 60 / 96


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


def tabla(m=62, g=1.0, bend=True):
    """Tabla-like stroke: a pitched membrane with a downward bend and a short slap."""
    n = int(0.5 * SR); tm = t_(n); f = hz(m) * (1 + (0.25 * np.exp(-tm / 0.04) if bend else 0))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tm / 0.14)
    slap = bp(rng.standard_normal(n), 800, 4000) * np.exp(-tm / 0.01) * 0.4
    return (body + slap) * g


def bayan(g=1.0):
    """Low tabla (bayan) with the characteristic pitch swoop."""
    n = int(0.7 * SR); tm = t_(n); f = 70 * (1 + 0.6 * np.exp(-tm / 0.09))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tm / 0.3) * g


def drone(length, root=38, g=1.0):
    """Tanpura-like drone: root, fifth and octave, bright saw tones slowly beating."""
    n = int(length * SR); tm = t_(n); x = np.zeros(n)
    for m, w in ((root, 1.0), (root + 7, 0.6), (root + 12, 0.7), (root - 12, 0.5)):
        for d in (-0.04, 0.04):
            x += w * (2 * ((hz(m) * 2 ** (d / 12) * tm + rng.random()) % 1) - 1)
    x = lp(x, 2200) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.25 * tm))
    return x / 6 * env(n, 1.0, 1.5) * g


def score():
    """Original score for the Trenton Short (Buried Chronicles), fife-and-drum colour over cold strings, D minor, 96 BPM. Cold open: low drone, heartbeat
    timpani and a "braaam" hit on the twist. Market Garden: a string ostinato that builds. The SS charge: war drums and
    brass. Surrounded: drums drop to a heartbeat. Day two / day three: near silence. Day four: low brass and a rumble.
    The truce: solemn strings. The legacy line: a rising brass chord that resolves on the bridge's name."""
    global X
    n = int((DUR + 3.6) * SR); X = np.zeros(n)
    def pads(start, end, chords, g=0.16, cutoff=1400, step=8 * BEAT):
        tt, k = start, 0
        while tt < end - 0.5:
            place(X, strings(chords[k % len(chords)], min(step + 1.5, end - tt + 1), cutoff), tt, g); tt += step; k += 1
    def drums(start, end, pattern, g=0.6):
        tt = start
        while tt < end - 0.3:
            for off, acc in pattern:
                if tt + off * BEAT < end: place(X, war_drum(g * acc), tt + off * BEAT)
            tt += 4 * BEAT
    def heart(start, end, g=0.45, step=2 * BEAT):
        tt = start
        while tt < end - 0.4: place(X, timpani(26, g, 1.4), tt); place(X, timpani(26, g * 0.6, 1.2), tt + 0.32); tt += step
    def ost(start, end, notes, g=0.35, step=BEAT / 2):
        k = 0
        while start + k * step < end - 0.2: place(X, cello(notes[k % len(notes)], 0.28, 0.9), start + k * step, g); k += 1
    braam = lambda at, g=0.5: (place(X, brass([26, 33, 38, 45], 2.6, 700), at, g), place(X, timpani(26, 1.4, 2.4), at))
    hit = lambda at, g=1.3: (place(X, war_drum(g), at), place(X, timpani(26, g * 0.7), at))
    low = [[26, 33, 38, 41], [22, 29, 34, 38], [24, 31, 36, 40], [21, 28, 33, 37]]
    Dm = [[50, 53, 57, 62], [46, 50, 53, 58], [48, 52, 55, 60], [45, 49, 52, 57]]
    w = word_t
    # Trenton, Christmas 1776: original fife-and-drum colour over cold strings (D minor), battle drums + brass, quiet answer
    def fife(start, tune, g=0.16, step=BEAT / 2):
        tt = start
        for m, beats in tune:
            L = beats * step; nn = int((L + 0.15) * SR); tm = t_(nn)
            f0 = hz(m) * (1 + 0.006 * np.sin(2 * np.pi * 5.5 * tm) * np.clip(tm / 0.2, 0, 1))
            ph_ = 2 * np.pi * np.cumsum(f0) / SR
            tone = np.sin(ph_) + 0.18 * np.sin(2 * ph_) + 0.06 * np.sin(3 * ph_)
            breath = bp(rng.standard_normal(nn), 2500, 7000) * 0.05
            place(X, (tone + breath) * env(nn, 0.03, 0.08), tt, g); tt += L
    def snare_pat(start, end, g=0.25):
        tt = start
        while tt < end - 0.2:
            for off, acc in ((0, 1.0), (0.75, 0.45), (1, 0.7), (2, 0.9), (2.5, 0.5), (3, 0.7), (3.5, 0.55)):
                if tt + off * BEAT < end: place(X, snare(g * acc), tt + off * BEAT)
            tt += 4 * BEAT
    TUNE = [(74, 2), (77, 1), (76, 1), (74, 2), (69, 2), (70, 2), (72, 1), (70, 1), (69, 4), (74, 2), (77, 1), (79, 1), (81, 3), (79, 1), (77, 2), (76, 2), (74, 4)]
    # 1 hook: wind drone, heartbeat, braam on "password"
    place(X, drone(S[2] + 1, 38, 0.42), 0.0); heart(0.4, S[2] - 0.4, 0.33); braam(w(1, "password") - 0.05, 0.5)
    # 2 setting: low strings, distant snare, the fife tune (original)
    pads(S[2], S[4], low, 0.2, 900, 4 * BEAT); snare_pat(S[2] + 0.2, S[3], 0.16); fife(S[2] + 0.4, TUNE, 0.12)
    hit(w(2, "jersey"), 0.9)
    # 3 Trenton: cold sustained strings, a hit on "trenton"
    hit(w(3, "trenton"), 1.1)
    # 4 the crossing: cello ostinato + snare roll building; storm swell at "rain"
    ost(S[4], S[5], [38, 45, 50, 45, 41, 45, 50, 53], 0.3); place(X, snare_roll(w(4, "rain") - S[4], 0.1, 0.6), S[4], 0.5)
    pads(S[4], S[6], Dm, 0.18, 1500, 4 * BEAT); hit(w(4, "2400"), 1.2); braam(w(4, "rain") - 0.05, 0.35)
    # 5 two columns fail; he marches on: march drums enter
    drums(w(5, "marches") - 0.1, S[6], [(0, 1.0), (1, 0.55), (2, 0.85), (3, 0.55)], 0.42); hit(w(5, "anyway"), 1.2)
    # 6 the attack: war drums + brass, hits on the beats of the story
    drums(S[6], S[7], [(0, 1.0), (0.5, 0.5), (1, 0.7), (2, 1.0), (2.5, 0.5), (3, 0.7)], 0.5)
    place(X, brass([38, 45, 50, 53], S[7] - S[6], 1500), S[6], 0.26); hit(w(6, "trenton"), 1.5); hit(w(6, "rall"), 1.2); hit(w(6, "896"), 1.5)
    # 7 the cost: drop to strings; a warm chord on "president"
    pads(S[7], S[8], [[38, 45, 50, 53, 57], [41, 48, 53, 57, 60]], 0.22, 1300, 4 * BEAT); place(X, brass([50, 57, 62, 66], 2.5, 2200), w(7, "president") - 0.05, 0.22)
    # 8 the answer: near silence, solo fife phrase, then the full chord on "victory"
    fife(S[8] + 0.2, TUNE[:5], 0.1); place(X, drone(w(8, "victory") - S[8], 33, 0.3), S[8])
    place(X, brass([38, 45, 50, 54, 57], 3.2, 2600), w(8, "victory") - 0.05, 0.36); place(X, timpani(38, 1.3, 2.4), w(8, "victory") - 0.05); hit(w(8, "death"), 1.4)
    brand = DUR + 1.2; place(X, brass([50, 57, 62, 66], 2.2, 2600), brand, 0.26); place(X, timpani(38, 0.9, 2.0), brand)
    x = reverb(X, 3.0, 1.4, 0.3)[: int((DUR + 3.6) * SR)]
    fade = int(0.8 * SR); x[-fade:] *= np.linspace(1, 0, fade) ** 1.5
    return x


# ---------------------------------------------------------------- sfx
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


def blip(n=3, gap=0.9):
    """Radar return pings: short sine chirps with a long tail."""
    out = np.zeros(int((n * gap + 1.5) * SR))
    for k in range(n):
        m = int(0.35 * SR); tm = t_(m)
        x = np.sin(2 * np.pi * 1180 * tm) * np.exp(-tm / 0.07)
        i = int(k * gap * SR); out[i:i + m] += x
    return reverb(out / (np.abs(out).max() + 1e-9), 1.2, 1.6, 0.3)


def ring(length=2.4):
    """1940s field-telephone ring: two bells at ~20 Hz tremolo."""
    tm = t_(int(length * SR))
    x = (np.sin(2 * np.pi * 950 * tm) + 0.6 * np.sin(2 * np.pi * 1420 * tm)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 20 * tm)))
    gate = ((tm % 1.2) < 0.8).astype(float)
    return x * gate * np.exp(-tm / 3) * 0.6


def mg_burst(length=0.9, rate=13.0):
    """.50-cal machine-gun burst: rapid sharp cracks with a short tail."""
    n = int((length + 0.6) * SR); out = np.zeros(n)
    for k in range(int(length * rate)):
        m = int(0.09 * SR); tm = t_(m)
        crack = bp(rng.standard_normal(m), 400, 6000) * np.exp(-tm / 0.012) + 0.6 * np.sin(2 * np.pi * 90 * tm) * np.exp(-tm / 0.03)
        i = int(k / rate * SR); j = min(n, i + m); out[i:j] += crack[: j - i] * (0.8 + 0.2 * rng.random())
    return reverb(out / (np.abs(out).max() + 1e-9), 0.8, 2.0, 0.2)


def engine(length=6.0):
    """Radial-engine drone: low rumble with a propeller beat."""
    tm = t_(int(length * SR))
    x = 0.6 * np.sin(2 * np.pi * 62 * tm) * (0.7 + 0.3 * np.sin(2 * np.pi * 18 * tm)) + 0.3 * bp(rng.standard_normal(len(tm)), 60, 400)
    return x / (np.abs(x).max() + 1e-9) * 0.8


def typing(length=1.6, rate=11):
    """Typewriter: irregular key strikes (a short noise click + a low thunk), then a carriage bell."""
    x = np.zeros(int((length + 0.8) * SR)); tt = 0.0; k = 0
    while tt < length:
        m = int(0.03 * SR); tm = t_(m)
        click = bp(rng.standard_normal(m), 1800, 7000) * np.exp(-tm / 0.004)
        thunk = np.sin(2 * np.pi * (140 + 40 * rng.random()) * tm) * np.exp(-tm / 0.012) * 0.6
        place(x, (click + thunk) * (0.7 + 0.3 * rng.random()), tt); tt += (1 / rate) * (0.6 + 0.8 * rng.random()); k += 1
    place(x, bell() * 0.35, length + 0.05)
    return x


def radio(length=2.5):
    """Radio static: band-limited noise with crackle bursts and a faint carrier whine."""
    n = int(length * SR); tm = t_(n)
    base = bp(rng.standard_normal(n), 900, 3800) * (0.35 + 0.25 * np.sin(2 * np.pi * 3.1 * tm) ** 2)
    crack = np.zeros(n)
    for k in range(int(length * 9)):
        m = int(0.012 * SR); place(crack, bp(rng.standard_normal(m), 2000, 7000) * rng.random(), rng.random() * length)
    whine = np.sin(2 * np.pi * 1450 * tm) * 0.04
    return (base + crack * 0.8 + whine) * env(n, 0.15, 0.4)


def main():
    """Sound effects plus the original score (public/assets/music/score.wav, encoded by scripts/make-score.sh)."""
    files = {"paper.wav": paper(), "impact.wav": impact(), "whoosh.wav": whoosh(0.8, 200, 3000), "stamp.wav": stamp(),
             "ticks.wav": ticks(1.0, 14), "rumble.wav": rumble(6.0), "drum.wav": reverb(war_drum(), 2.5, 1.2, 0.3) / 1.4,
             "explosion.wav": explosion(), "flyby.wav": plane_flyby(4.0), "mg.wav": mg_burst(0.9), "engine.wav": engine(6.0),
             "fire.wav": fire(6.0), "waves.wav": waves(6.0), "splash.wav": splash(), "clock.wav": clock(4.0), "pop.wav": pop(), "type.wav": typing(1.6), "wind.wav": wind(7.0), "radio.wav": radio(2.5), "ice.wav": ice(3.0), "volley.wav": volley(), "cannon.wav": cannon(), "musket.wav": musket(), "quill.wav": quill(1.8), "rain.wav": rain(5.0), "marker.wav": marker(0.45)}
    for k, v in files.items():
        save(k, v)
    mus = score(); mus = mus / (np.abs(mus).max() + 1e-9) * 0.9
    sf.write(MUS / "score.wav", np.stack([mus, mus], 1).astype(np.float32), SR)
    w = word_t
    cues = [("wind.wav", 0.0, 0.5), ("ice.wav", 0.6, 0.3), ("waves.wav", 0.3, 0.22), ("impact.wav", w(1, "password"), 0.4),
            ("whoosh.wav", S[2] - 0.1, 0.3), ("paper.wav", S[2] + 0.1, 0.35), ("marker.wav", S[2] + 0.4, 0.3), ("stamp.wav", S[2] + 0.25, 0.3), ("type.wav", w(2, "enlistments") - 0.1, 0.35),
            ("whoosh.wav", S[3] - 0.1, 0.3), ("stamp.wav", w(3, "trenton"), 0.45), ("wind.wav", S[3] + 0.5, 0.4),
            ("whoosh.wav", S[4] - 0.1, 0.3), ("splash.wav", S[4] + 0.5, 0.3), ("ice.wav", S[4] + 0.8, 0.4), ("splash.wav", S[4] + 1.6, 0.25), ("marker.wav", S[4] + 1.1, 0.3),
            ("impact.wav", w(4, "2400"), 0.4), ("whoosh.wav", w(4, "rain") - 0.25, 0.35), ("rain.wav", w(4, "rain") - 0.2, 0.45), ("wind.wav", w(4, "snow"), 0.5),
            ("ice.wav", S[5], 0.35), ("stamp.wav", w(5, "columns"), 0.4), ("stamp.wav", w(5, "columns") + 0.25, 0.35), ("marker.wav", w(5, "marches"), 0.3),
            ("volley.wav", w(6, "trenton") - 0.05, 0.45), ("cannon.wav", w(6, "trenton") + 0.4, 0.4), ("musket.wav", w(6, "hessian") , 0.3), ("whoosh.wav", w(6, "colonel") - 0.3, 0.3),
            ("impact.wav", w(6, "rall"), 0.35), ("volley.wav", w(6, "wounded") + 0.2, 0.25), ("impact.wav", w(6, "896"), 0.45), ("ticks.wav", w(6, "896") + 0.1, 0.25),
            ("wind.wav", S[7], 0.35), ("impact.wav", w(7, "two"), 0.35), ("whoosh.wav", w(7, "monroe") - 0.35, 0.3), ("impact.wav", w(7, "president"), 0.3),
            ("whoosh.wav", S[8] - 0.1, 0.3), ("paper.wav", w(8, "note") - 0.1, 0.4), ("quill.wav", w(8, "victory") - 0.1, 0.5), ("impact.wav", w(8, "death"), 0.5), ("impact.wav", DUR + 1.2, 0.4)]
    cues = [c for c in cues if c[2] > 0]
    (ROOT / "src" / "data" / "sfx-cues.json").write_text(json.dumps([{"file": f, "at": round(a, 3), "volume": v} for f, a, v in cues], indent=1))
    print("sfx", len(files), "cues", len(cues), "+ original score.wav")


if __name__ == "__main__":
    main()
