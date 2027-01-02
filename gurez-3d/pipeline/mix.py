"""Narration + synthesized score + sound design for the 3D film, keyed to src/clock.json (the same word times as the picture).
   python3 pipeline/mix.py -> out/mix.wav (48 kHz stereo, -14 LUFS, peaks <= -1 dBTP). Nothing here is field audio from the event."""
import json, re, subprocess, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve, resample_poly
SR = 48000; C = json.load(open('src/clock.json')); DUR = C['duration']; L_ = C['lines']; w = lambda i, j: L_[i]['at'] + L_[i]['words'][j][1]
N = int(DUR * SR); T = np.arange(N) / SR; R = np.random.default_rng(7); REL = w(8, 2) - .12; HIT = 58.9; GONE = w(10, 0) - .55
vo, mus, fx, amb = [np.zeros((N, 2)) for _ in range(4)]
db = lambda x: 10 ** (x / 20); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
filt = lambda x, kind, f, o=2: sosfilt(butter(o, f, kind, fs=SR, output='sos'), x, axis=0)
def env(p): a = np.array(p, float); assert (np.diff(a[:, 0]) >= 0).all(), p; return np.interp(T, a[:, 0], a[:, 1])[:, None]
def load(p):
    x, r = sf.read(p, always_2d=True); x = resample_poly(x, SR, r, axis=0) if r != SR else x
    return np.repeat(x, 2, 1) if x.shape[1] == 1 else x[:, :2]
def put(b, x, t, g=0., pan=0., rate=1., fo=0.):
    if x.ndim == 1: x = np.stack([x, x], 1)
    if rate != 1: n = int(len(x) / rate); x = np.stack([np.interp(np.arange(n) * rate, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    x = x * db(g) * np.array([min(1, 1 - pan), min(1, 1 + pan)]); i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:N - i].copy(); k = min(int(fo * SR), len(x))
    if k: x[-k:] *= np.linspace(1, 0, k)[:, None]
    b[i:i + len(x)] += x
S = {f[:-4]: load('audio/sfx/' + f) for f in os.listdir('audio/sfx')}
noise = lambda: R.standard_normal((N, 2))
def loop(x, xf=1.0):
    k = int(xf * SR); u = np.linspace(0, np.pi / 2, k)[:, None]; b = x.copy(); b[:k] = b[:k] * np.sin(u) + x[-k:] * np.cos(u); b = b[:-k]; return np.tile(b, (N // len(b) + 1, 1))[:N]
# ---- narration: clean chain, no saturation
for i, l in enumerate(L_):
    x = filt(load(f'audio/l{i:02d}.wav'), 'highpass', 75); x = x - .16 * filt(x, 'bandpass', [260, 420], 1) + .30 * filt(x, 'bandpass', [2400, 5200], 1) + .14 * filt(x, 'highpass', 8000, 1)
    ref = np.sqrt((x ** 2)[np.abs(x).max(1) > .02].mean()); lv = np.sqrt(sosfiltfilt(butter(1, 3, 'lowpass', fs=SR, output='sos'), (x ** 2).mean(1)).clip(1e-9)); x *= ((ref / lv.clip(ref * .45, ref * 2.5)) ** .35)[:, None]
    x *= db(-17) / np.sqrt((x ** 2)[np.abs(x).max(1) > .02].mean()); put(vo, x, l['at'])
# ---- wind follows the picture: loud outside, thin in space and behind glass, gone after the slide
amb += filt(loop(S['wind1']), 'lowpass', 3800) * env([(0, 0), (.4, .8), (4.5, .8), (5.2, .4), (7.1, .4), (7.6, .9), (13.2, .8), (13.7, .04), (20.5, .06), (23, .5), (27, .7), (31.9, .85), (32.2, .25), (37.4, .25), (37.8, .6), (43.5, .5), (44, .4), (REL, .4), (HIT, .7), (62, .2), (GONE, .05), (68.6, .06), (69, .7), (74.5, .7), (78, .75), (82.6, .45), (83, .12), (91, .15), (91.6, .4), (100, .4), (105, .35), (DUR, 0)]) * .75
amb += filt(loop(S['wind2']), 'highpass', 250) * env([(0, .2), (4.6, .3), (5.2, .05), (7.2, .4), (13.2, .3), (13.7, 0), (22, 0), (26, .3), (31.9, .6), (32.3, .05), (39, .2), (44, .2), (REL, .2), (52, .6), (HIT, .9), (62, .05), (GONE, 0), (69, .25), (76, .6), (82.6, .3), (83, 0), (95, .2), (104, .1), (DUR, 0)]) * .7
# ---- score: D minor strings and sparse felt piano; it stops dead for the silence
def strings(m, a, b, g, at=1.2, rl=1.5, cut=700):
    n = int((b - a + rl) * SR); t = np.arange(n) / SR; e = np.minimum(1, t / at) * np.clip((b - a + rl - t) / rl, 0, 1); e = e * e * (3 - 2 * e); o = np.zeros((n, 2))
    for k, d in enumerate([-.09, -.04, .03, .08]):
        ph = 2 * np.pi * np.cumsum(hz(m + d) * (1 + .0016 * np.sin(2 * np.pi * (4.6 + .2 * k) * t + k))) / SR + k * 1.9; s = sum(np.sin(h * ph) / h ** 1.25 for h in range(1, 13) if hz(m) * h < 9000); o[:, k % 2] += s; o[:, 1 - k % 2] += .45 * s
    put(mus, filt(o, 'lowpass', cut, 1) * e[:, None] * .10, a, g)
def piano(m, t0, g, pan=0.):
    n = int(5 * SR); t = np.arange(n) / SR; f = hz(m); s = sum(np.sin(2 * np.pi * f * h * (1 + .00035 * h * h) * t) * np.exp(-t * (.55 + .42 * h) * (f / 260) ** .5) / h ** 1.5 for h in range(1, 9)); s += filt(R.standard_normal(n), 'lowpass', 900) * np.exp(-t * 60) * .15; put(mus, s * np.minimum(1, t / .005) * .22, t0, g, pan)
def chords(rows, lo=-5, hi=-9, **k):
    for a, b, ch in rows:
        for m in ch: strings(m, a, b, lo if m < 42 else hi, **k)
chords([(0, 4.6, [38, 45, 53]), (4.6, 7.2, [34, 46, 53]), (7.2, 10.6, [38, 50, 57, 62]), (10.6, 13.5, [34, 50, 58]), (13.5, 16.1, [41, 53, 57]), (16.1, 19.2, [36, 48, 55, 60]), (19.2, 22.2, [43, 50, 58]), (22.2, 27.2, [38, 50, 57]), (27.3, 32, [34, 46, 50, 53]), (32.1, 37.5, [43, 46, 50, 58]), (37.5, 43.7, [33, 45, 49, 52])])
for t, m in [(.5, 69), (.95, 74), (4.85, 57), (8.0, 62), (9.9, 65), (11.4, 69), (w(2, 2), 65), (w(2, 7), 69), (w(2, 10), 70), (w(2, 14), 72), (w(2, 18), 74), (w(3, 5), 69), (w(3, 5) + .5, 74), (w(4, 0), 62), (w(4, 4), 61), (w(4, 6), 58), (32.6, 65), (34.1, 62), (w(5, 8), 58), (w(5, 13), 57), (40.6, 52)]: piano(m, t, -4, .2); piano(m - 12, t, -9, -.2)
for k in range(17): piano(38 if k % 2 == 0 else 45, 13.9 + k * .5, -9)
for k in range(12): piano(50, 32.3 + k * .6, -12 + .3 * k)
strings(26, 42.5, REL, -3, 5, .1, 260); strings(63, 44.5, REL, -14, 5, .08, 2400); strings(62, 44.5, REL, -14, 5, .08, 2400)
for m, g in [(26, 0), (38, -3), (45, -6), (51, -8)]: strings(m, REL + .5, 60.5, g, 1.0, 1.6, 900)
for t, m in [(w(11, 0), 57), (w(11, 2), 62), (w(11, 6), 65), (w(11, 12), 69), (w(11, 12) + .45, 74), (w(13, 0), 62), (w(13, 6), 57), (w(13, 13), 53), (86.9, 58), (89.6, 57), (91.8, 65), (w(14, 4), 69), (w(14, 7), 74), (95.1, 70), (96.4, 69), (98.0, 67), (100.4, 65), (102.0, 62), (103.7, 57), (105.4, 62), (107.2, 50)]: piano(m, t, -3); piano(m - 12, t, -9)
chords([(69, 74.6, [38, 57]), (74.7, 77.6, [34, 46, 53]), (77.6, 82.6, [41, 48, 57]), (82.9, 87, [38, 50]), (87, 91.2, [34, 46, 50]), (91.3, 94.7, [41, 48, 57, 65]), (94.7, 99.8, [36, 48, 55, 64]), (99.9, 104, [34, 46, 53, 62]), (104, 109, [38, 50, 57])], -7, -11, at=1.3, rl=1.8)
for k in range(10): piano(38, w(12, 5) + k * .5, -10)
# ---- sound design
def sub(t, g, f0=70, f1=30, d=1.6): n = int(d * SR); u = np.arange(n) / SR; put(fx, np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-u * 9)) / SR) * np.exp(-u * 3.2) * np.minimum(1, u / .003), t, g)
def tick(t, g=-14): u = np.arange(int(.09 * SR)) / SR; put(fx, np.sin(2 * np.pi * 190 * u) * np.exp(-u * 60) + .4 * np.sin(2 * np.pi * 1300 * u) * np.exp(-u * 140), t, g)
put(fx, S['phone'], 1.15, -17); put(fx, S['whoosh1'], 4.15, -11); put(fx, S['boom1'], 4.72, -7, rate=.7); put(fx, S['whoosh3'], 6.7, -12)
put(fx, S['boom1'], w(1, 11), -6, rate=.6); sub(w(1, 11), -6)  # the door closes
put(fx, S['whoosh3'], 13.0, -11)
for j in (7, 10, 14, 18): put(fx, S['whoosh2'], w(2, j) - .25, -11); put(fx, S['whoosh1'], w(2, j) - .3, -19, fo=1); tick(w(2, j))
tick(w(2, 2)); put(fx, S['whoosh3'], 23.0, -11); sub(w(3, 5), -11); tick(w(3, 5), -10)
sub(w(4, 0) + .1, -9); put(fx, S['steps'][:int(1.2 * SR)], 27.3, -12, fo=.4); put(fx, S['whoosh2'], w(4, 4) - .1, -11); put(fx, S['whoosh2'], w(4, 6) - .15, -12); put(fx, S['static'], w(4, 7) - .1, -17, fo=.5, rate=1.6); tick(w(4, 8), -8)
put(fx, S['whoosh3'], 31.7, -15); put(fx, S['heart'], 35.3, -8); sub(w(5, 13), -10); put(fx, S['whoosh1'], 39.3, -13); sub(w(6, 8), -7, 60, 25, 2.2)
for k, (d, g) in enumerate([(-2.6, -8), (-2.1, -11), (-1.6, -7), (-1.2, -9), (-.85, -5), (-.55, -7), (-.25, -3)]): put(fx, S['ice1'], REL + d, g, (-1) ** k * .35, .7 + .12 * k)
put(fx, S['ice2'][:int(3 * SR)], REL - 2.7, 2, fo=1.); put(fx, S['riser'], REL - 2.72, -12)
rum = filt(noise(), 'lowpass', 75, 4) * 9; roar = filt(noise(), 'bandpass', [60, 520], 1) * 1.5; hiss = filt(noise(), 'bandpass', [900, 6000], 1) * .6
def lf(f, s): x = np.arange(0, DUR + 1, 1 / f); return 1 + .35 * np.interp(T, x, np.random.default_rng(s).uniform(-1, 1, len(x)))[:, None]
# far rumble, side-on, then the village: quiet for a breath, then it arrives
er = env([(0, 0), (REL - 3, 0), (REL - .1, .10), (REL + .1, .45), (REL + 1.6, .6), (52.5, .8), (54.9, .95), (55.1, .5), (56.6, .68), (57.8, .9), (HIT, 1.15), (60.2, .9), (61.4, .35), (GONE, .03), (GONE + .5, 0), (DUR, 0)])
fx += .30 * (rum * er ** .8 + roar * er ** 1.2 * lf(7, 1) + hiss * er ** 1.9 * lf(11, 2))
put(fx, S['boom1'], REL, 0); sub(REL, 0, 95, 26, 2.4); put(fx, S['whoosh3'], 54.5, -5); put(fx, S['whoosh3'], HIT - .9, -3); put(fx, S['boom1'], HIT, -1, rate=.65); sub(HIT, -1, 80, 24, 2.6)
for k in range(6): put(fx, S['boom1'], HIT + .15 + k * .24, -9 - k * .8, R.uniform(-.5, .5), R.uniform(.55, .85)); put(fx, S['ice1'], HIT + .1 + k * .27, -9, R.uniform(-.5, .5), R.uniform(.45, .7))
u = np.arange(int(5 * SR)) / SR; put(fx, np.sin(2 * np.pi * 3100 * u) * np.exp(-u * 1.1) * .018, GONE)
D0, D1 = w(10, 3) - .2, w(10, 7)
for k in range(5): tick(D0 + k * (D1 - D0) / 4, -10)
put(fx, S['steps'][:int(3.6 * SR)], 68.85, -2, fo=.6); put(fx, S['static'], w(11, 9), -21, fo=.6, rate=1.6); put(fx, S['phone'], w(11, 12), -14); put(fx, S['whoosh3'], w(11, 12) - .4, -16)
q = np.arange(N) / SR; rot = filt(noise(), 'lowpass', 260) * (np.maximum(0, np.sin(2 * np.pi * 9.5 * q)) ** 3)[:, None]; rot2 = filt(noise(), 'lowpass', 420) * (np.maximum(0, np.sin(2 * np.pi * 11.5 * q)) ** 3)[:, None]
fx += 1.1 * rot * env([(0, 0), (74.6, 0), (74.9, .55), (76.2, .45), (77.3, 0), (DUR, 0)]) + 1.15 * rot2 * env([(0, 0), (94.3, 0), (95.6, .6), (97.5, .8), (99.4, .55), (101.2, .08), (102.5, 0), (DUR, 0)])
sub(w(12, 2) + .1, -8); put(fx, S['steps'], w(12, 5), -2, -.15, fo=1.); put(fx, S['steps'], w(12, 5) + .23, -7, .35, .92, fo=1.); sub(w(12, 8), -10); put(fx, S['whoosh2'], w(12, 11) - .2, -14)
for t in (w(13, 0), w(13, 6), w(13, 12)): tick(t, -10); sub(t, -14)
put(fx, S['whoosh3'], w(13, 9) - .3, -17); put(fx, S['steps'], 91.5, -7, .1, .9, fo=1.); put(fx, S['steps'], 100.2, -13, -.2, .85, fo=2.); sub(w(16, 9), -9)
# ---- valley reverb, ducking, master
n = int(2.6 * SR); ir = R.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 2.6)[:, None]; ir = filt(filt(ir, 'lowpass', 4200), 'highpass', 180); ir /= np.sqrt((ir ** 2).sum(0)); wet = lambda x: np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
mus = mus + .28 * wet(mus); fx = fx + .09 * wet(fx); voice = vo + .012 * wet(vo)
d = np.clip(np.sqrt(np.maximum(0, sosfiltfilt(butter(2, 5, 'lowpass', fs=SR, output='sos'), (vo ** 2).mean(1)))) / .09, 0, 1)[:, None]
near = env([(0, 0), (55, 0), (55.6, 1), (60.4, 1), (61, 0), (DUR, 0)])
bed = mus * .38 * (1 - .52 * d) * (1 - .45 * near) + fx * .62 * (1 - .74 * d) * (1 - near * (.30 + .30 * d)) + amb * .15 * (1 - .5 * d) * (1 - .6 * near)
m = filt(voice + bed, 'highpass', 24) * env([(0, 0), (.15, 1), (DUR - 2, 1), (DUR - .1, 0), (DUR, 0)])
os.makedirs('out', exist_ok=True); sf.write('out/pre.wav', m * .5, SR, subtype='FLOAT')
L = lambda p: float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
g = -14 - L('out/pre.wav')
for _ in range(3):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'out/pre.wav', '-af', f'volume={g}dB,aresample=192000,alimiter=limit=0.84:attack=4:release=90:level=disabled,aresample={SR}', '-c:a', 'pcm_s16le', 'out/mix.wav'], check=True); g += -14 - L('out/mix.wav')
v, b = filt(voice, 'bandpass', [300, 5000]), filt(bed, 'bandpass', [300, 5000]); r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
for i, l in enumerate(L_): a, e = int(l['at'] * SR), int((l['at'] + l['words'][-1][1] + .4) * SR); print(f'line {i:2d} voice over bed {r(v[a:e]) - r(b[a:e]):5.1f} dB')
mx, _ = sf.read('out/mix.wav')
for a, e, k in [(44.2, 48, 'before'), (REL, 53, 'release'), (HIT, 60.5, 'impact'), (62.9, 63.15, 'silence')]: print(k, round(r(mx[int(a * SR):int(e * SR)]), 1), 'dBFS')
print('LUFS', L('out/mix.wav'))
