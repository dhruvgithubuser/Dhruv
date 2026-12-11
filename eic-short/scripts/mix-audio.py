"""Fast audio-only remix, matching the Remotion mix in src/Documentary.tsx exactly: voice at 1.0; score faded in over
6 frames at (0.95 - 0.55 * duck); each SFX cue at volume * (1 - 0.35 * duck). Used for v3 to swap the music under
v2's unchanged picture.   python scripts/mix-audio.py <vo.wav> <score.wav> <out.wav>"""
import json, sys
from pathlib import Path
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
SR = 48000
tl = json.loads((ROOT / "src/data/timeline.json").read_text())
DUR = int(np.ceil(tl["duration"]))
n = DUR * SR
t = np.arange(n) / SR
duck = np.zeros(n)
for p in tl["phrases"]:
    duck = np.maximum(duck, np.clip(np.minimum(t - (p["start"] - 0.3), p["end"] + 0.4 - t) / 0.3 + 1, 0, 1))

def load(f):
    x, sr = sf.read(f, always_2d=True); x = x.mean(1)
    assert sr == SR, (f, sr)
    out = np.zeros(n); out[: min(n, len(x))] = x[:n]; return out

vo, sc = load(sys.argv[1]), load(sys.argv[2])
mix = vo + sc * np.clip(t / 0.2, 0, 1) * (0.95 - 0.55 * duck)
for c in json.loads((ROOT / "src/data/sfx-cues.json").read_text()):
    x, sr = sf.read(ROOT / "public/assets/sound" / c["file"], always_2d=True); x = x.mean(1)
    i = max(0, round(c["at"] * 30)) * SR // 30; j = min(n, i + len(x))
    if i < n: mix[i:j] += x[: j - i] * c["volume"] * (1 - 0.35 * duck[i:j])
sf.write(sys.argv[3], mix.astype(np.float32), SR)
print("mixed", DUR, "s, peak", round(float(np.abs(mix).max()), 2))
