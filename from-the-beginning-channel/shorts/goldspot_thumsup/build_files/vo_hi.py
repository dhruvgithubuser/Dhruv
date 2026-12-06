import sys, json, numpy as np, soundfile as sf
sys.path.insert(0, '.')
from script_hi import CHUNKS
from kokoro_onnx import Kokoro
k = Kokoro('/root/.hds/kokoro/kokoro-v1.0.onnx', '/root/.hds/kokoro/voices-v1.0.bin')
VOICE, SPEED = sys.argv[1] if len(sys.argv) > 1 else 'hm_psi', float(sys.argv[2]) if len(sys.argv) > 2 else 1.05
GAP = {2: 0.5, 5: 0.2, 8: 0.2, 11: 0.35, 12: 0.3}   # extra pause after chunk index
sr = 24000; parts = []; t = 0.25; parts.append(np.zeros(int(0.25 * sr), np.float32)); cues = []
for ci, ch in enumerate(CHUNKS):
    text = ' '.join(c[0] for c in ch)
    a, sr = k.create(text, voice=VOICE, speed=SPEED, lang='hi')
    # trim leading/trailing silence
    nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 400): nz[-1] + 1200]
    dur = len(a) / sr
    w = [len(c[0].replace(' ', '')) + 2 for c in ch]; tot = sum(w); s = t
    for c, wi in zip(ch, w):
        e = s + dur * wi / tot; cues.append(dict(start=round(s, 3), end=round(e, 3), text=c[1], key=c[2], chunk=ci)); s = e
    parts.append(a); t += dur
    g = 0.12 + GAP.get(ci, 0.0); parts.append(np.zeros(int(g * sr), np.float32)); t += g
audio = np.concatenate(parts); sf.write('vo.wav', audio, sr)
json.dump(cues, open('cues.json', 'w'), ensure_ascii=False, indent=0)
print('duration', round(len(audio) / sr, 2), 'cues', len(cues))
