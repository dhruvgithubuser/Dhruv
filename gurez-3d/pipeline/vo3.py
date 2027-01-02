"""Film narration: same narrator throughout. Reuses the clean takes of cut 2, adds two original-take lines and four new ones. Writes src/vo.json + audio/l00..l16.wav"""
import json, os, subprocess, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
G = '../gurez-documentary/'; V2 = json.load(open(G + 'src/vo2-lines.json')); GAP = .24
OLD = [4.91102,9.090612,3.866122,4.440816,7.079184,4.362449,1.724082,5.720816,5.720816,4.91102,7.47102,7.967347,2.76898,4.519184]; OC = np.r_[0, np.cumsum(OLD)]; NEW = [0, 8.907755, 13.505306, 18.494694, 22.047]
SRC = [('v', 0), ('v', 1), ('v', 2), ('v', 3), ('v', 4), ('v', 5), ('n', 3), ('o', 5), ('v', 7), ('n', 2), ('o', 8), ('v', 10), ('v', 11), ('n', 0), ('v', 13), ('n', 1), ('v', 14)]
rd = lambda p: (lambda x, r: (x if x.ndim == 1 else x.mean(1), r))(*sf.read(p, dtype='float32')); xn, sr = rd('audio/new.wav'); xo, so = rd(G + 'audio/vo/raw.wav'); print(sr, so, len(xn) / sr)
m = WhisperModel('Systran/faster-whisper-small.en', device='cpu', compute_type='int8', cpu_threads=4); env = lambda z: np.sqrt(np.convolve(z ** 2, np.ones(720) / 720, 'same')); out = []
rms = lambda z: np.sqrt((z[np.abs(z) > .02] ** 2).mean())
def runs(q): d = np.diff(np.r_[0, q.astype(int), 0]); return list(zip(np.nonzero(d == 1)[0], np.nonzero(d == -1)[0]))
for L, (k, i) in enumerate(SRC):
    dst = f'audio/l{L:02d}.wav'
    if k == 'v': z, r = rd(G + f'audio/vo2/l{i:02d}.wav'); sf.write(dst, z, r); out.append(dict(dur=len(z) / r, words=V2[i]['words'])); continue
    a, r = (xn[int(NEW[i] * sr):int(NEW[i + 1] * sr)], sr) if k == 'n' else (xo[int(OC[i] * so):int(OC[i + 1] * so)], so)
    e = env(a); th = .035 * np.percentile(e, 97); on = np.nonzero(e > th)[0]; keep = np.ones(len(a), bool); keep[:max(0, on[0] - int(.04 * r))] = False; keep[on[-1] + int(.16 * r):] = False
    for j, h in runs(e < th):
        if h - j > GAP * r and j > on[0] and h < on[-1]: c = j + int(.15 * r); keep[c:c + int(h - j - GAP * r)] = False
    z = a[keep].copy(); q = int(.012 * r)
    for cut in np.nonzero(np.diff(np.nonzero(keep)[0]) > 1)[0]: z[max(0, cut - q):cut] *= np.linspace(1, 0, min(q, cut)); z[cut:cut + q] *= np.linspace(0, 1, q)
    sf.write(dst, z, r)
    if k == 'n': subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', dst, '-af', 'rubberband=tempo=1.06:pitchq=quality:transients=smooth', 'audio/t.wav'], check=True); os.replace('audio/t.wav', dst); z, r = rd(dst)
    n = int(len(z) * 16000 / r); W = [[w.word.strip(), float(w.start), float(w.end)] for s in m.transcribe(np.interp(np.arange(n) * r / 16000, np.arange(len(z)), z).astype('float32'), word_timestamps=True)[0] for w in s.words]
    e = env(z); th = .035 * np.percentile(e, 97)
    for j, h in runs(e < th):  # snap phrase starts to the waveform
        if h - j > .1 * r and j > 0 and h < len(z) - .1 * r: w = min(W[1:], key=lambda w: abs(w[1] - h / r)); w[1] = h / r if abs(w[1] - h / r) < .35 else w[1]
    W[0][1] = .03; out.append(dict(dur=len(z) / r, words=W))
for L, o in enumerate(out): o['dur'] = round(o['dur'], 3); o['words'] = [[a, round(b, 3), round(c, 3)] for a, b, c in o['words']]; print(L, SRC[L], o['dur'], ' '.join(f'{n}:{w[0]}@{w[1]:.2f}' for n, w in enumerate(o['words'])))
json.dump(out, open('src/vo.json', 'w')); print('speech', round(sum(o['dur'] for o in out), 1))
