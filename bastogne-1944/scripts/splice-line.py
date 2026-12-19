"""Re-voice one phrase in place (same voice and processing), keeping every other timing unchanged.

    python scripts/splice-line.py <kokoro_dir> <phrase_index> "<spoken text>" "<caption text>"

The new take must fit in the old phrase's slot plus the pause after it; the rest of the slot becomes silence.
Word times for the new phrase are spread by character length (no whisper pass needed for one short line).
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly

sys.argv, ARGS = sys.argv[:2], sys.argv[2:]
import voiceover_kokoro as V  # noqa: E402  (reads KDIR from argv[1])

ROOT = Path(__file__).resolve().parent.parent
i, spoken, caption = int(ARGS[0]), ARGS[1], ARGS[2]
tl = json.loads((ROOT / "src/data/timeline.json").read_text())
ph = tl["phrases"]
old = ph[i]
limit = (ph[i + 1]["start"] - 0.15) if i + 1 < len(ph) else tl["duration"]
npz = V.KDIR / "voices_zulu.npz"
np.savez(npz, narrator=V.voice_style())
tts = Kokoro(str(V.KDIR / "model.onnx"), str(npz))
audio, sr = tts.create(spoken, voice="narrator", speed=V.SPEED, lang="en-us")
a = resample_poly(audio.astype(np.float64), V.SR, sr)
env = np.abs(a); idx = np.where(env > env.max() * 10 ** (-42 / 20))[0]
a = a[max(0, idx[0] - int(0.03 * V.SR)): idx[-1] + int(0.06 * V.SR)]
a = V.warm(a)
wav, SR = sf.read(ROOT / "public/assets/sound/voiceover.wav")
s0, s1 = int(old["start"] * SR), int(limit * SR)
rms_old = np.sqrt(np.mean(wav[s0:int(old["end"] * SR)] ** 2)); a = a * rms_old / (np.sqrt(np.mean(a ** 2)) + 1e-9)
assert len(a) <= s1 - s0, f"new take {len(a)/SR:.2f}s does not fit {(s1-s0)/SR:.2f}s"
wav[s0:s1] = 0; wav[s0:s0 + len(a)] = a
sf.write(ROOT / "public/assets/sound/voiceover.wav", wav.astype(np.float32), SR, subtype="PCM_24")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(ROOT / "public/assets/sound/voiceover.wav"), "-c:a", "libmp3lame", "-b:a", "192k", str(ROOT / "public/assets/sound/voiceover.mp3")], check=True)
end = old["start"] + len(a) / SR
words = caption.split(); tot = sum(len(w) + 1 for w in words); t = old["start"] + 0.03; out = []
for w in words:
    d = (len(w) + 1) / tot * (end - old["start"] - 0.1); out.append({"w": w, "start": round(t, 3), "end": round(t + d, 3)}); t += d
ph[i] = {**old, "text": caption, "end": round(end, 3), "words": out}
(ROOT / "src/data/timeline.json").write_text(json.dumps(tl, indent=1))
print(f"phrase {i}: {old['text']!r} -> {caption!r}, {old['start']:.2f}-{end:.2f}s (slot ends {limit:.2f}s)")
