"""AudioTimeline: narration + synthesized score + sound design, keyed to the same word times as the picture.
   python3 pipeline/mix.py -> public/audio/mix.wav (48 kHz stereo, -14 LUFS, peaks <= -1 dBTP). Nothing here is authentic field or radio audio."""
import json, re, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve, resample_poly
SR = 48000; tl = open('src/timeline.ts').read(); CUT = json.load(open('src/cut.json')); DUR = CUT['duration']; LS = json.loads(re.search(r'LINE_START = (\[.*?\])', tl)[1]); VO = json.load(open('src/vo-lines.json'))
_st = np.array(CUT['stage']); _i0 = int(CUT['cutB'] * 30) + 1; F = lambda x: np.interp(x, _st[_i0:], np.arange(_i0, len(_st)) / 30)  # stage time -> film time
VN = json.load(open('src/vo2-lines.json')); w = lambda i, j: LS[i] + VO[i]['words'][j][1]
N = int(DUR * SR); T = np.arange(N) / SR; R = np.random.default_rng(7)
bus = lambda: np.zeros((N, 2)); vo, mus, fx, amb = bus(), bus(), bus(), bus()
db = lambda x: 10 ** (x / 20)
def filt(x, kind, f, o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x, axis=0)
def env(pts, raw=False): a = np.array(pts, float); a[:, 0] = a[:, 0] if raw else F(a[:, 0]); return np.interp(T, a[:, 0], a[:, 1])
def load(p):
    x, r = sf.read(p, always_2d=True)
    if r != SR: x = resample_poly(x, SR, r, axis=0)
    return np.repeat(x, 2, 1) if x.shape[1] == 1 else x[:, :2]
def put(b, x, t, g=0., pan=0., rate=1., fo=0., raw=False):
    t = t if raw else float(F(t))
    if x.ndim == 1: x = np.stack([x, x], 1)
    if rate != 1: n = int(len(x) / rate); x = np.stack([np.interp(np.arange(n) * rate, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    x = x * db(g) * np.array([min(1, 1 - pan), min(1, 1 + pan)]); i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:N - i].copy(); k = int(fo * SR)
    if k: k = min(k, len(x)); x[-k:] *= np.linspace(1, 0, k)[:, None]
    b[i:i + len(x)] += x
S = {k: load(f'audio/sfx/{k}.wav') for k in 'boom1 whoosh1 whoosh2 whoosh3 wind1 wind2 paper1 paper2 steps static riser ice1 ice2 phone heart'.split()}
def noise_st(n=N): return R.standard_normal((n, 2))
def loop(x, xf=1.0):  # seamless bed
    k = int(xf * SR); body = x.copy(); body[:k] = body[:k] * np.sin(np.linspace(0, np.pi / 2, k))[:, None] + x[-k:] * np.cos(np.linspace(0, np.pi / 2, k))[:, None]; body = body[:-k]
    return np.tile(body, (N // len(body) + 1, 1))[:N]
# ---- narration: gentle voice chain
for i, t in enumerate(CUT['starts']):  # clean take: rumble filter, a little less box, a little more consonant, light levelling. No saturation.
    x = load(f'audio/vo2/l{i:02d}.wav'); x = filt(x, 'highpass', 75); x = x - .16 * filt(x, 'bandpass', [260, 420], 1) + .30 * filt(x, 'bandpass', [2400, 5200], 1) + .14 * filt(x, 'highpass', 8000, 1)
    lv = np.sqrt(sosfiltfilt(butter(1, 3, 'lowpass', fs=SR, output='sos'), (x ** 2).mean(1)).clip(1e-9)); ref = np.sqrt((x ** 2)[np.abs(x).max(1) > .02].mean()); x *= ((ref / lv.clip(ref * .45, ref * 2.5)) ** .35)[:, None]
    x *= db(-17) / np.sqrt((x ** 2)[np.abs(x).max(1) > .02].mean()); put(vo, x, t, raw=True)
# ---- ambience: wind that follows the picture; almost nothing after the slide
GO = w(6, 1)
amb += filt(loop(S['wind1']), 'lowpass', 3800) * env([(0, .0), (.8, .8), (6, .55), (7, .10), (15.3, .10), (17, .5), (19.5, .7), (23.5, .75), (24, .26), (28.6, .26), (29, .7), (34, .5), (36, .8), (46, .8), (47.5, .05), (53.4, .07), (54, .5), (58.6, .55), (60.5, .75), (65, .5), (66, .06), (72.5, .06), (73.5, .25), (77, .4), (83, .35), (86, 0)])[:, None] * .75
amb += filt(loop(S['wind2']), 'highpass', 250) * env([(0, 0), (2, .35), (6.5, 0), (18, 0), (20, .4), (23.5, .5), (24, .08), (29, .3), (34.3, .1), (38, .9), (45.5, 1), (47.2, .0), (56, .1), (60.5, .6), (65, .1), (66, 0), (86, 0)])[:, None] * .7
amb += filt(noise_st(), 'bandpass', [5200, 11000], 1) * env([(0, .004), (6, .003), (7, 0), (17, .003), (40, .006), (46, .01), (47, .0012), (65, .002), (66, 0), (76, .002), (86, 0)])[:, None]
# ---- score: D minor, low strings + sparse felt piano; it stops dead for the silence
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def strings(m, a, b, g, at=1.2, rl=1.5, cut=700):
    a0, a, b = a, float(F(a)), float(F(b))
    n = int((b - a + rl) * SR); t = np.arange(n) / SR; e = np.minimum(1, t / at) * np.clip((b - a + rl - t) / rl, 0, 1); e = e * e * (3 - 2 * e); o = np.zeros((n, 2))
    for k, d in enumerate([-.09, -.04, .03, .08]):
        f = hz(m + d) * (1 + .0016 * np.sin(2 * np.pi * (4.6 + .2 * k) * t + k)); ph = 2 * np.pi * np.cumsum(f) / SR + k * 1.9; s = sum(np.sin(h * ph) / h ** 1.25 for h in range(1, 13) if hz(m) * h < 9000); o[:, k % 2] += s; o[:, 1 - k % 2] += .45 * s
    put(mus, filt(o, 'lowpass', cut, 1) * e[:, None] * .10, a, g, raw=True)
def piano(m, t0, g, pan=0., raw=False):
    n = int(5 * SR); t = np.arange(n) / SR; f = hz(m); s = sum(np.sin(2 * np.pi * f * h * (1 + .00035 * h * h) * t) * np.exp(-t * (.55 + .42 * h) * (f / 260) ** .5) / h ** 1.5 for h in range(1, 9)); s += filt(R.standard_normal(n), 'lowpass', 900) * np.exp(-t * 60) * .15; put(mus, s * np.minimum(1, t / .005) * .22, t0, g, pan, raw=raw)
for a, b, ch in [(0, 7.2, [38, 50, 57]), (7.2, 10.9, [34, 50, 58]), (10.9, 15.2, [41, 53, 57]), (15.2, 19.6, [36, 48, 55, 60]), (19.6, 23.7, [38, 50, 53]), (23.7, 28.5, [34, 46, 50, 53]), (28.5, 33.9, [33, 45, 50, 52])]:
    for m in ch: strings(m, a, b, -5 if m < 42 else -9)
for a, n in [(7.3, 62), (T_ := w(1, 2), 65), (w(1, 7), 69), (w(1, 10), 70), (w(1, 13), 72), (w(1, 18), 74), (w(2, 5), 69), (w(2, 5) + .5, 74)]: piano(n, a, -4, .2); piano(n - 12, a, -9, -.2)
for k in range(16): piano(38 if k % 2 == 0 else 45, float(F(7.6)) + k * .5, -9, raw=True)  # quiet pulse pushes the map chain
for k in range(9): piano(50, float(F(24)) + k * .6, -12 + .4 * k, raw=True)  # night clock
strings(26, 30.5, 35.8, -3, 3.5, .1, 260); strings(63, 31.5, 35.85, -14, 3.5, .08, 2400); strings(62, 31.5, 35.85, -14, 3.5, .08, 2400)  # dread, cut on the release
for m, g in [(26, 0), (38, -3), (45, -6), (51, -8)]: strings(m, 36.0, 45.0, g, 1.0, 1.4, 900)
# aftermath: single notes, then a slow lift for the search and the boy
for t, m in [(50.1, 57), (51.4, 62), (54.0, 65), (55.6, 64), (w(9, 11), 69), (w(9, 11) + .45, 74)]: piano(m, t, -5)
for a, b, ch in [(54, 58.6, [38, 57]), (58.6, 62, [34, 46, 53]), (62, 65.5, [41, 48, 57]), (65.8, 72.5, [38, 50]), (72.8, 76.3, [34, 46, 53, 62]), (76.3, 80.3, [36, 48, 55, 64]), (80.3, 84.3, [38, 50, 57, 65])]:
    for m in ch: strings(m, a, b, -7 if m < 42 else -11, 1.3, 1.8)
for t, m in [(w(11, 4), 62), (w(11, 6), 57), (w(11, 9), 53), (73.0, 65), (74.2, 69), (75.2, 70), (76.5, 69), (78.0, 67), (79.4, 65), (80.6, 62), (82.2, 57)]: piano(m, t, -3); piano(m - 12, t, -9)
for k in range(13): piano(38, float(F(w(10, 5))) + k * .5, -10, raw=True)  # the walk
# ---- cold open: phone finds a bar, then the white field
cA, cB = CUT['cutA'], CUT['cutB']
amb += filt(loop(S['wind1']), 'lowpass', 3800) * env([(0, 0), (.5, .5), (cA, .6), (cA + .4, .12), (cB, .15), (cB + .8, 0), (DUR, 0)], True)[:, None] * .75
def hold(m, a, b, g): n = int((b - a) * SR); u = np.arange(n) / SR; z = sum(np.sin(2 * np.pi * hz(m) * h * u) / h ** 1.6 for h in range(1, 7)); put(mus, z * np.minimum(1, u / .6) * np.minimum(1, (b - a - u) / .8) * .12, a, g, raw=True)
for m in (38, 45, 53): hold(m, 0, cA + .5, -6 if m < 42 else -12)
for m in (34, 46): hold(m, cA, cB + .6, -6 if m < 42 else -12)
piano(69, .45, -5, raw=True); piano(74, .9, -7, raw=True); piano(57, cA + .2, -3, raw=True); put(fx, S['phone'], .35, -17, raw=True); put(fx, S['whoosh1'], cA - .5, -11, raw=True); put(fx, S['boom1'], cA, -7, rate=.7, raw=True); put(fx, S['whoosh3'], cB - .7, -12, raw=True)
# ---- sound design
put(fx, S['whoosh1'], .1, -14); put(fx, S['whoosh3'], w(0, 3) - .5, -13)
put(fx, S['paper1'], 5.95, -7); put(fx, S['paper2'], 6.6, -6)
for t in [w(1, 2) + .1, w(1, 7) + .2, w(1, 10) + .15, w(1, 13) + .2]: put(fx, S['whoosh2'], t, -11); put(fx, S['whoosh1'], t - .1, -19, fo=1)
def tick(t, g=-14): n = int(.09 * SR); u = np.arange(n) / SR; put(fx, np.sin(2 * np.pi * 190 * u) * np.exp(-u * 60) + .4 * np.sin(2 * np.pi * 1300 * u) * np.exp(-u * 140), t, g)
for t in [w(1, 2), w(1, 7), w(1, 10), w(1, 13), w(1, 18), w(2, 1)]: tick(t)
def sub(t, g, f0=70, f1=30, d=1.6): n = int(d * SR); u = np.arange(n) / SR; put(fx, np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-u * 9)) / SR) * np.exp(-u * 3.2) * np.minimum(1, u / .003), t, g)
put(fx, S['whoosh3'], 15.4, -12); sub(w(2, 5), -12); sub(w(3, 0) + .1, -9); put(fx, S['whoosh2'], w(3, 4) - .15, -11); put(fx, S['whoosh2'], w(3, 6) - .15, -11); put(fx, S['static'], w(3, 6), -19, fo=.5, rate=1.6)
put(fx, S['whoosh3'], w(4, 7) - .1, -15); put(fx, S['whoosh1'], 28.5, -16); put(fx, S['heart'], 30.9, -9); put(fx, S['whoosh2'], w(5, 1) - .2, -14)
# fracture: cracks, then the release
for k, (t, g) in enumerate([(34.35, -5), (34.62, -10), (34.85, -7), (35.08, -9), (35.25, -4), (35.42, -7), (35.55, -3)]): put(fx, S['ice1'], t, g, (-1) ** k * .35, .7 + .12 * k)
put(fx, S['ice2'][:int(3 * SR)], 34.3, 2, fo=1.); put(fx, S['riser'], GO - 2.72, -13)
rum = filt(noise_st(), 'lowpass', 75, 4) * 9; roar = filt(noise_st(), 'bandpass', [60, 520], 1) * 1.5; hiss = filt(noise_st(), 'bandpass', [900, 6000], 1) * .6
roar_gain = 1
lf = lambda f, s: 1 + .35 * np.interp(T, np.arange(0, DUR + 1, 1 / f), np.random.default_rng(s).uniform(-1, 1, int((DUR + 1) * f) + 1)[:len(np.arange(0, DUR + 1, 1 / f))])
er = env([(0, 0), (33.6, 0), (35.6, .10), (GO + .15, .42), (37.5, .6), (39.5, .95), (39.85, .62), (41.5, .65), (43.2, .85), (44.6, 1), (45.6, .75), (46.5, .10), (47.1, 0), (86, 0)])
fx += .30 * (rum * (er ** .8)[:, None] + roar * (er ** 1.2 * lf(7, 1))[:, None] + hiss * (er ** 1.9 * lf(11, 2))[:, None])
put(fx, S['boom1'], GO, 0); sub(GO, 0, 95, 26, 2.4); put(fx, S['boom1'], w(6, 2), -3, rate=.8); sub(w(6, 2), -2, 80, 24, 2.4)
put(fx, S['whoosh3'], 39.1, -5)
for t in [w(7, 0), w(7, 0) + .25, w(7, 1), w(7, 2), w(7, 2) + .45, w(7, 3), w(7, 3) + .45]: put(fx, S['boom1'], t, -8, R.uniform(-.4, .4), R.uniform(.55, .85)); sub(t, -11, 60, 28, 1.)
sub(w(7, 4) + .1, -6)
# the silence: one tone dying away, one tick per day
n = int(5 * SR); u = np.arange(n) / SR; put(fx, np.sin(2 * np.pi * 3100 * u) * np.exp(-u * 1.1) * .018, 46.5)
DAY0, DAYLEN = w(8, 2) - .15, .62  # same as scenes/aftermath.ts
for k in range(1, 5): tick(DAY0 + k * DAYLEN, -10)
put(fx, S['steps'][:int(3.2 * SR)], 53.9, -3, fo=.6); put(fx, S['phone'], w(9, 11) - .05, -15); put(fx, S['static'], w(9, 9), -22, fo=.6, rate=1.6)
ch = int(SR / 5.2); rot = filt(noise_st(), 'lowpass', 260) * (np.maximum(0, np.sin(2 * np.pi * 9.5 * T)) ** 3)[:, None]; fx += rot * env([(0, 0), (58.6, 0), (59.0, .55), (59.9, .5), (w(10, 5) - .2, 0), (86, 0)])[:, None] * 1.1  # rotor winding down
sub(w(10, 2) + .1, -8); put(fx, S['steps'], w(10, 5), -2, -.15, fo=1.); put(fx, S['steps'], w(10, 5) + .23, -7, .35, .92, fo=1.); sub(w(10, 8), -10)
for t in [w(10, 9), w(10, 11)]: put(fx, S['whoosh2'], t - .2, -14)
for t in [w(11, 4), w(11, 6), w(11, 9)]: tick(t, -10); sub(t, -15)
put(fx, S['steps'], 76.6, -10, .1, .9, fo=2.)
# ---- reverb (synthetic valley), duck, master
ir = R.standard_normal((int(2.6 * SR), 2)) * np.exp(-np.arange(int(2.6 * SR)) / SR * 2.6)[:, None]; ir = filt(filt(ir, 'lowpass', 4200), 'highpass', 180); ir /= np.sqrt((ir ** 2).sum(0))
wet = lambda x: np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
mus = mus + .28 * wet(mus); fx = fx + .09 * wet(fx); voice = vo + .012 * wet(vo)
e = np.sqrt(np.maximum(0, sosfiltfilt(butter(2, 5, 'lowpass', fs=SR, output='sos'), (vo ** 2).mean(1)))); d = np.clip(e / .09, 0, 1)
bed = mus * .38 * (1 - .52 * d)[:, None] + fx * .60 * (1 - .74 * d)[:, None] + amb * .15 * (1 - .50 * d)[:, None]
mixd = filt(voice * 1.0 + bed, 'highpass', 24)
mixd *= env([(0, 0), (.15, 1), (DUR - 1.6, 1), (DUR - .1, 0), (DUR, 0)], True)[:, None]
import os; os.makedirs('public/audio', exist_ok=True); os.makedirs('out', exist_ok=True); tmp = 'out/mix_pre.wav'; sf.write(tmp, mixd * .5, SR, subtype='FLOAT')
L = lambda p: float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
g = -14 - L(tmp)
for _ in range(3):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', f'volume={g}dB,aresample=192000,alimiter=limit=0.84:attack=4:release=90:level=disabled,aresample={SR}', '-c:a', 'pcm_s16le', 'public/audio/mix.wav'], check=True); g += -14 - L('public/audio/mix.wav')
sp = lambda x: filt(x, 'bandpass', [300, 5000]); voice, bed = sp(voice), sp(bed)  # speech-band ratio is what decides intelligibility
r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
for i, t in enumerate(CUT['starts']): a, b = int(t * SR), int((t + VN[i]['dur']) * SR); print(f'line {i:2d} voice {r(voice[a:b]):6.1f}  bed {r(bed[a:b]):6.1f}  ratio {r(voice[a:b]) - r(bed[a:b]):5.1f} dB')
print('LUFS', L('public/audio/mix.wav'))
