"""Isandlwana eclipse Short narration: Kokoro-82M ONNX, deep American male (am_michael/am_onyx blend).

    python scripts/voiceover_kokoro.py <kokoro_dir> [--whisper]

<kokoro_dir> holds model.onnx and am_michael.bin / am_onyx.bin from
huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX. Synthesizes the script phrase by phrase with
deliberate dramatic pauses, then (with --whisper) gets word timestamps from faster-whisper so the
on-screen captions follow the voice word by word.

Writes public/audio/voiceover.wav + voiceover.mp3 and src/timeline.json
(phrases with start/end seconds, scene ids, and word timings).
"""
import difflib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly, butter, sosfilt

ROOT = Path(__file__).resolve().parent.parent
KDIR = Path(sys.argv[1])
SR = 48000
SPEED = 1.06
PAUSE_SCALE = 0.95
LEAD = 0.08  # the hook starts almost on frame 0

# (scene, spoken text (what the TTS reads), caption text (exact script wording), pause after in s)
PHRASES = [
    (1, "P.O.V. It's two-thirty P.M., you're surrounded, and something is eating the sun.", "POV: It's 2:30 PM, you're surrounded, and something is eating the sun.", 0.25, 1.15),
    (2, "January twenty-second, eighteen seventy-nine. A British camp in Zululand, below a hill called Isandlwana.", "January 22, 1879. A British camp in Zululand, below a hill called Isandlwana.", 0.35),
    (3, "Before dawn, Lord Chelmsford marches out with much of the army, hunting the Zulus.", "Before dawn, Lord Chelmsford marches out with much of the army, hunting the Zulus.", 0.3),
    (4, "The camp holds about eighteen hundred men. No trenches. No laager.", "The camp holds about 1,800 men. No trenches. No laager.", 0.3),
    (5, "But the Zulu army isn't where he's looking. Around twenty thousand warriors are hiding, just seven miles away.", "But the Zulu army isn't where he's looking. Around 20,000 warriors are hiding, just seven miles away.", 0.3),
    (6, "Late that morning, British scouts stumble right onto them.", "Late that morning, British scouts stumble right onto them.", 0.3),
    (7, "They attack in the horns of the buffalo. The chest charges in. The horns race around both sides.", "They attack in the horns of the buffalo. The chest charges in. The horns race around both sides.", 0.3),
    (8, "The British firing line is stretched thin. It falls back. And breaks.", "The British firing line is stretched thin. It falls back. And breaks.", 0.35),
    (9, "Then, at about two-thirty, the moon slides across the sun. A partial eclipse.", "Then, at about 2:30, the moon slides across the sun. A partial eclipse.", 0.35),
    (10, "One Zulu warrior remembered: The sun turned black in the middle of the battle.", "One Zulu warrior remembered: \"The sun turned black in the middle of the battle.\"", 0.35),
    (11, "In the half-light, the horns close. The camp is surrounded.", "In the half-light, the horns close. The camp is surrounded.", 0.3),
    (12, "Of about eighteen hundred men in the camp, more than thirteen hundred are killed.", "Of about 1,800 men in the camp, more than 1,300 are killed.", 0.3),
    (13, "One of the worst defeats in British colonial history.", "One of the worst defeats in British colonial history.", 0.3),
    (14, "And it was fought while something was eating the sun.", "And it was fought while something was eating the sun.", 0.0),
]
TAIL = 0.15  # the last line runs straight back into the first (replay loop)


def voice_style():
    m = np.fromfile(KDIR / "am_michael.bin", dtype=np.float32).reshape(-1, 1, 256)
    o = np.fromfile(KDIR / "am_onyx.bin", dtype=np.float32).reshape(-1, 1, 256)
    return (0.8 * m + 0.2 * o).astype(np.float32)  # clear American documentary male, a touch of depth


def warm(x):
    """Broadcast clarity chain: high-pass, de-mud, presence and air lift, gentle compression, peak-safe."""
    x = sosfilt(butter(2, 75, "highpass", fs=SR, output="sos"), x)
    mud = sosfilt(butter(2, [180, 420], "bandpass", fs=SR, output="sos"), x)
    pres = sosfilt(butter(2, [2200, 5500], "bandpass", fs=SR, output="sos"), x)
    air = sosfilt(butter(2, 9000, "highpass", fs=SR, output="sos"), x)
    x = x - 0.30 * mud + 0.55 * pres + 0.20 * air
    # soft-knee compression on a smoothed envelope (about 3:1 above -18 dBFS)
    env = np.sqrt(sosfilt(butter(1, 12, "lowpass", fs=SR, output="sos"), x * x) + 1e-9)
    thr = 10 ** (-18 / 20) * np.abs(x).max()
    gain = np.where(env > thr, (thr / env) ** (2 / 3), 1.0)
    x = x * gain
    return x / (np.abs(x).max() + 1e-9) * 0.89


def main():
    npz = KDIR / "voices_eclipse-short.npz"
    np.savez(npz, narrator=voice_style())
    tts = Kokoro(str(KDIR / "model.onnx"), str(npz))
    parts, phrases, t = [np.zeros(int(LEAD * SR))], [], LEAD
    for row in PHRASES:
        scene, spoken, caption, pause = row[:4]
        speed = row[4] if len(row) > 4 else SPEED  # the 1.5 s hook line runs faster
        audio, sr = tts.create(spoken, voice="narrator", speed=speed, lang="en-us")
        a = resample_poly(audio.astype(np.float64), SR, sr)
        env = np.abs(a)
        idx = np.where(env > env.max() * 10 ** (-42 / 20))[0]
        a = a[max(0, idx[0] - int(0.03 * SR)): idx[-1] + int(0.06 * SR)]
        start, end = t, t + len(a) / SR
        phrases.append({"scene": scene, "text": caption, "start": round(start, 3), "end": round(end, 3)})
        pause *= PAUSE_SCALE
        parts += [a, np.zeros(int(pause * SR))]
        t = end + pause
        print(f"S{scene:02d} {start:6.2f}-{end:6.2f}  {caption[:70]}")
    parts.append(np.zeros(int(TAIL * SR)))
    vo = warm(np.concatenate(parts))
    vo *= 10 ** (-1.5 / 20) / (np.abs(vo).max() + 1e-9)
    duration = len(vo) / SR
    out = ROOT / "public" / "assets" / "sound"
    sf.write(out / "voiceover.wav", vo.astype(np.float32), SR, subtype="PCM_24")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(out / "voiceover.wav"), "-c:a", "libmp3lame",
                    "-b:a", "192k", str(out / "voiceover.mp3")], check=True)

    if "--whisper" in sys.argv:
        add_words(vo, phrases)
    timeline = {"fps": 30, "duration": round(duration, 3), "voice": "kokoro am_michael/am_onyx blend (en-us)",
                "phrases": phrases}
    (ROOT / "src" / "data" / "timeline.json").write_text(json.dumps(timeline, indent=1))
    print(f"duration {duration:.2f}s -> public/audio/voiceover.mp3, src/timeline.json")


def norm(w):
    return re.sub(r"[^a-z0-9']", "", w.lower().replace("’", "'"))


def add_words(vo, phrases):
    """Word times from faster-whisper, mapped onto the exact script words of each phrase."""
    from faster_whisper import WhisperModel
    a16 = resample_poly(vo, 1, 3).astype(np.float32)
    model = WhisperModel("base.en", device="cpu", compute_type="int8")
    for p in phrases:
        t0 = max(0.0, p["start"] - 0.1)  # the hook starts at 0.08 s: never slice before 0
        seg = np.concatenate([np.zeros(8000, np.float32), a16[int(t0 * 16000): int((p["end"] + 0.15) * 16000)]])  # 0.5 s pad helps whisper on line 1
        segs, _ = model.transcribe(seg, word_timestamps=True, language="en")
        heard = [(w.word.strip(), max(0.0, w.start - 0.5) + t0, max(0.0, w.end - 0.5) + t0) for s in segs for w in s.words]
        script = p["text"].split()
        sm = difflib.SequenceMatcher(a=[norm(w) for w in script], b=[norm(h[0]) for h in heard], autojunk=False)
        times = [None] * len(script)
        for blk in sm.get_matching_blocks():
            for k in range(blk.size):
                times[blk.a + k] = heard[blk.b + k][1:]
        # fill gaps (numbers spoken as words, etc.) by interpolating inside the phrase
        known = [(i, tm) for i, tm in enumerate(times) if tm]
        anchors = [(-1, (p["start"], p["start"]))] + known + [(len(script), (p["end"], p["end"]))]
        for (i0, t0), (i1, t1) in zip(anchors, anchors[1:]):
            n = i1 - i0
            for k in range(1, n):
                s = t0[1] + (t1[0] - t0[1]) * (k - 1) / max(1, n - 1)
                e = t0[1] + (t1[0] - t0[1]) * k / max(1, n - 1)
                times[i0 + k] = (s, max(e, s + 0.12))
        p["words"] = [{"w": w, "start": round(tm[0], 3), "end": round(tm[1], 3)} for w, tm in zip(script, times)]
        print(f"  words S{p['scene']:02d}: {sum(1 for x in sm.get_matching_blocks() for _ in range(x.size))}/{len(script)} matched")


if __name__ == "__main__":
    main()
