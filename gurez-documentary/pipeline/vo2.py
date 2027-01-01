"""Cut 2 narration. Unchanged lines: original take, unprocessed. Rewritten lines: new take, same voice. No pitch processing; only long pauses are shortened."""
import json, os, subprocess, numpy as np, soundfile as sf
P = 'audio/vo2/'; os.makedirs(P, exist_ok=True); GAP = .22
NEW = [0, 7.000816, 11.911837, 19.30449, 22.386939, 26.749388, 33.436735, 36.754286, 38.635102, 44.512653, 49.763265, 55.170612, 62.72, 70.687347, 73.456327, 77.662041]
OLD = [4.91102,9.090612,3.866122,4.440816,7.079184,4.362449,1.724082,5.720816,5.720816,4.91102,7.47102,7.967347,2.76898,4.519184]; OC = np.r_[0, np.cumsum(OLD)]
SRC = [('n', 0), ('o', 0), ('o', 1), ('o', 2), ('o', 3), ('o', 4), ('n', 6), ('o', 6), ('o', 7), ('n', 9), ('n', 10), ('o', 10), ('n', 12), ('o', 12), ('o', 13)]
rd = lambda p: (lambda x, r: (x if x.ndim == 1 else x.mean(1), r))(*sf.read(p, dtype='float32')); xn, sr = rd(P + 'raw.wav'); xo, so = rd('audio/vo/raw.wav'); print('rates', sr, so)
AL = {('o', a['i']): a['words'] for a in json.load(open('audio/vo/align.json'))}; f = P + 'align.json'
if os.path.exists(f): AN = json.load(open(f))
else:
    from faster_whisper import WhisperModel
    m = WhisperModel('Systran/faster-whisper-small.en', device='cpu', compute_type='int8', cpu_threads=4); AN = {}
    for k, i in SRC:
        if k == 'n': a = xn[int(NEW[i] * sr):int(NEW[i + 1] * sr)]; n = int(len(a) * 16000 / sr); AN[str(i)] = [(q.word.strip(), float(q.start), float(q.end)) for s in m.transcribe(np.interp(np.arange(n) * sr / 16000, np.arange(len(a)), a).astype('float32'), word_timestamps=True)[0] for q in s.words]
    json.dump(AN, open(f, 'w'))
PH = [[1,3,7],[4,8],[3,7,10,12,15,18],[5],[4,6],[3,8,10,13],[2],[],[3,4,7],[1,2,4],[2,4,6],[5,9,11,13],[2,5,7],[3],[4,7]]  # first word of each spoken phrase
env = lambda z: np.sqrt(np.convolve(z ** 2, np.ones(720) / 720, 'same'))
def runs(q):
    d = np.diff(np.r_[0, q.astype(int), 0]); return list(zip(np.nonzero(d == 1)[0], np.nonzero(d == -1)[0]))
out = []; tot = wc = 0
for L, (k, i) in enumerate(SRC):
    a = xn[int(NEW[i] * sr):int(NEW[i + 1] * sr)] if k == 'n' else xo[int(OC[i] * so):int(OC[i + 1] * so)]; W = AN[str(i)] if k == 'n' else AL[(k, i)]
    e = env(a); th = .035 * np.percentile(e, 97); on = np.nonzero(e > th)[0]; keep = np.ones(len(a), bool); keep[:max(0, on[0] - int(.04 * sr))] = False; keep[on[-1] + int(.16 * sr):] = False
    for j, h in runs(e < th):
        if h - j > GAP * sr and j > on[0] and h < on[-1]: c = j + int(.14 * sr); keep[c:c + int(h - j - GAP * sr)] = False
    c = np.cumsum(keep) / sr; T = 1.08 if k == 'n' else 1.0; g = lambda t: float(c[min(len(c) - 1, max(0, int(t * sr)))]) / T; z = a[keep].copy(); q = int(.012 * sr)
    for cut in np.nonzero(np.diff(np.nonzero(keep)[0]) > 1)[0]: z[max(0, cut - q):cut] *= np.linspace(1, 0, min(q, cut)); z[cut:cut + q] *= np.linspace(0, 1, q)
    z[:q] *= np.linspace(0, 1, q); z[-q:] *= np.linspace(1, 0, q); d = P + f'l{L:02d}.wav'; sf.write(d, z, sr)
    if T != 1: os.replace(d, P + 't.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', P + 't.wav', '-af', f'rubberband=tempo={T}:pitchq=quality:transients=smooth', d], check=True); os.remove(P + 't.wav'); z = sf.read(d, dtype='float32')[0]
    e = env(z); th = .035 * np.percentile(e, 97); ends = [0.04] + [h / sr for j, h in runs(e < th) if h - j > .07 * sr and h < len(z) - .1 * sr and j > 0]  # true phrase onsets
    words = [[t, g(b), g(x)] for t, b, x in W]; words[0][1] = .03; used = set()
    for o in ends[1:]:
        n = min(PH[L] or [1], key=lambda n: abs(words[n][1] - o))
        if n in PH[L] and abs(words[n][1] - o) < .33 and n not in used: words[n][1] = o; used.add(n)
    for n in range(1, len(words)): words[n][1] = max(words[n][1], words[n - 1][1] + .04)
    dur = len(z) / sr; tot += dur; wc += len(W); out.append(dict(i=L, src=k + str(i), dur=round(dur, 3), words=[[t, round(b, 3), round(x, 3)] for t, b, x in words])); print(L, k, round(dur, 2), ' '.join(f"{'*' if n in used else ''}{t}@{b:.2f}" for n, (t, b, _) in enumerate(words)))
json.dump(out, open('src/vo2-lines.json', 'w')); print('speech %.1f s, %d words, %.0f wpm' % (tot, wc, wc / tot * 60))
