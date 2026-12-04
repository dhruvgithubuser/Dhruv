#!/usr/bin/env python3
"""Evil-eye bracelet UGC ad (9:16, 16 s): native caption boxes, beat cuts, DM CTA.

Usage: python3 ugc.py <src_dir> <out_dir> [--handle @urvlifestylestore] [--preview]
  src_dir must contain v0.mp4 (wrist), v1.mp4 (display card, landscape), v2.mp4 (wrist hero)
"""
import argparse, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 1080, 1920, 30
BEAT = 0.5                                     # 120 BPM: every cut lands on a beat
DUR = 16.0
FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"
FONT_XB = "/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf"
EMOJI = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"

def clamp01(x): return min(max(x, 0.0), 1.0)
def ease_out(x): x = clamp01(x); return 1 - (1 - x) ** 3
def back_out(x, s=2.2): x = clamp01(x) - 1; return 1 + (s + 1) * x ** 3 + s * x ** 2

# ------------------------------------------------------------------ footage
GRADE = ("colorbalance=rs=-0.02:gs=0.015:bs=0.0:rm=-0.03:gm=0.03:bm=-0.03,"
         "eq=contrast=1.05:saturation=1.06:gamma=1.02,unsharp=5:5:0.6")

def read(path, vf, w=W, h=H):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", vf, "-f", "rawvideo",
                          "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)

class Clip:
    """A source range played over a shot's duration (slow-mo with frame blending, optional reverse)."""
    def __init__(self, src, t0, t1, crop, pre="", reverse=False):
        x, y, cw, ch = crop
        vf = f"{pre}trim={t0}:{t1},setpts=PTS-STARTPTS,crop={cw}:{ch}:{x}:{y},scale={W}:{H}:flags=lanczos,{GRADE}"
        self.fr = read(src, vf).astype(np.float32)
        if reverse: self.fr = self.fr[::-1]
    def at(self, u):                       # u in [0,1] across the shot
        n = len(self.fr); p = clamp01(u) * (n - 1); i = int(p); a = p - i; j = min(i + 1, n - 1)
        return self.fr[i] * (1 - a) + self.fr[j] * a

# ------------------------------------------------------------------ captions
def is_emoji(ch): return ord(ch) >= 0x2600 or ch == "️"

def runs(s):
    out = []
    for ch in s:
        e = is_emoji(ch)
        if out and out[-1][0] == e: out[-1][1] += ch
        else: out.append([e, ch])
    return out

def line_img(text, size, fg=(0, 0, 0), font=FONT):
    f = ImageFont.truetype(font, size * 3)
    ef = ImageFont.truetype(EMOJI, 109)
    parts = []
    for emo, s in runs(text):
        if emo:
            for ch in s.replace("️", ""):
                im = Image.new("RGBA", (150, 150)); ImageDraw.Draw(im).text((75, 75), ch, font=ef, embedded_color=True, anchor="mm")
                im = im.crop(im.getbbox()); e = round(size * 3 * 0.95)
                parts.append(("e", im.resize((round(im.width * e / im.height), e), Image.LANCZOS)))
        else:
            parts.append(("t", s))
    asc, desc = f.getmetrics()
    d = ImageDraw.Draw(Image.new("L", (1, 1)))
    widths = [d.textlength(p, font=f) if k == "t" else p.width + size * 0.25 for k, p in parts]
    im = Image.new("RGBA", (int(sum(widths)) + 10, asc + desc), fg + (0,))
    dr = ImageDraw.Draw(im); x = 0
    for (k, p), w in zip(parts, widths):
        if k == "t": dr.text((x, 0), p, font=f, fill=fg + (255,))
        else: im.alpha_composite(p, (int(x + size * 0.12), int((asc + desc - p.height) / 2 + size * 0.15)))
        x += w
    im = im.crop(im.getbbox())
    return im.resize((round(im.width / 3), round(im.height / 3)), Image.LANCZOS)

def caption(lines, size=52, box=(255, 255, 255), fg=(0, 0, 0)):
    """Instagram-style: one white rounded box per line, centred, boxes touching."""
    imgs = [line_img(l, size, fg) for l in lines]
    px, py, r = 26, 16, 18
    lh = size + 2 * py
    w = max(i.width for i in imgs) + 2 * px; h = lh * len(imgs)
    out = Image.new("RGBA", (w + 40, h + 40), (0, 0, 0, 0))
    sh = Image.new("L", out.size, 0); sd = ImageDraw.Draw(sh)
    d = ImageDraw.Draw(out)
    for k, im in enumerate(imgs):
        bw = im.width + 2 * px; x0 = 20 + (w - bw) / 2; y0 = 20 + k * lh
        sd.rounded_rectangle([x0, y0 + 4, x0 + bw, y0 + lh + 4], r, fill=70)
    shadow = Image.new("RGBA", out.size, (0, 0, 0, 255)); shadow.putalpha(sh.filter(ImageFilter.GaussianBlur(8)))
    out.alpha_composite(shadow)
    for k, im in enumerate(imgs):
        bw = im.width + 2 * px; x0 = 20 + (w - bw) / 2; y0 = 20 + k * lh
        d.rounded_rectangle([x0, y0, x0 + bw, y0 + lh], r, fill=box + (255,))
    for k, im in enumerate(imgs):
        bw = im.width + 2 * px; x0 = 20 + (w - bw) / 2; y0 = 20 + k * lh
        out.alpha_composite(im, (int(x0 + px), int(y0 + (lh - im.height) / 2)))
    return out

def paste(frame, im, cx, cy, alpha=1.0, scale=1.0):
    if alpha <= 0.003 or scale <= 0.01: return
    if abs(scale - 1) > 1e-3:
        im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.BICUBIC)
    if alpha < 1:
        im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * alpha)))
    frame.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))

# ------------------------------------------------------------------ music + sfx
def music(path, pops, whooshes):
    sr = 44100; n = int(sr * DUR); L = np.zeros(n, np.float32); R = np.zeros(n, np.float32)
    rng = np.random.default_rng(3)
    def add(sig, t0, pan=0.0):
        i0 = int(t0 * sr); m = min(len(sig), n - i0)
        if m <= 0: return
        L[i0:i0 + m] += sig[:m] * (1 - pan) * 0.5 * 1.4; R[i0:i0 + m] += sig[:m] * (1 + pan) * 0.5 * 1.4
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    def tone(f, dur, amp, dec, kind="pluck"):
        t = np.arange(int((dur + dec * 4) * sr)) / sr
        env = np.minimum(t / 0.004, 1) * np.exp(-t / dec)
        if kind == "pluck":
            s = np.sin(2 * np.pi * f * t + 1.2 * np.exp(-t / 0.08) * np.sin(2 * np.pi * 2 * f * t))
        elif kind == "saw":
            s = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 7)) * 0.6
        else:
            s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
        return s * env * amp
    bar = 4 * BEAT
    prog = [(60, [60, 64, 67, 72]), (55, [59, 62, 67, 71]), (57, [57, 60, 64, 69]), (53, [57, 60, 65, 69])]
    lead = [76, 79, 81, 79, 76, 74, 72, 74]
    for b in range(int(DUR / bar) + 1):
        t0 = b * bar; root, ch = prog[b % 4]
        if t0 >= DUR - 0.3: break
        for st in (0, 1.5, 2.5, 3.5):                       # off-beat chord stabs
            for k, m in enumerate(ch):
                add(tone(hz(m), 0.18, 0.05, 0.12, "saw"), t0 + st * BEAT, pan=(k - 1.5) * 0.3)
        for st, oct_ in ((0, 0), (0.75, 0), (1.5, 12), (2, 0), (3, 0), (3.5, 12)):   # bouncy bass
            add(tone(hz(root - 24 + oct_), 0.2, 0.30, 0.16, "bass"), t0 + st * BEAT)
        if b >= 1:
            for k, m in enumerate(lead):
                if k in (3, 7) and b % 2: continue
                add(tone(hz(m + (0 if b % 4 < 2 else -2)), 0.2, 0.06, 0.22), t0 + k * BEAT / 2, pan=0.3 if k % 2 else -0.3)
    def kick(t0, a=0.8):
        t = np.arange(int(0.3 * sr)) / sr; f = 50 + 110 * np.exp(-t / 0.03)
        add(np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t / 0.12) * a, t0)
    def clap(t0, a=0.22):
        t = np.arange(int(0.25 * sr)) / sr; s = rng.standard_normal(len(t))
        env = np.exp(-t / 0.06) * (1 + 0.6 * (np.exp(-((t - 0.012) / 0.003) ** 2) + np.exp(-((t - 0.024) / 0.003) ** 2)))
        add(s * env * a, t0)
    def hat(t0, a=0.06):
        t = np.arange(int(0.08 * sr)) / sr; s = np.diff(np.concatenate([[0], rng.standard_normal(len(t))]))
        add(s * np.exp(-t / 0.02) * a, t0, pan=0.3)
    t = 0.0
    while t < DUR - 0.6:
        k = round(t / BEAT)
        if t < 13.0 or k % 2 == 0: kick(t)
        if k % 2 == 1: clap(t)
        hat(t + BEAT / 2); hat(t, 0.03)
        t += BEAT
    for t0 in pops:                                          # caption pop
        tt = np.arange(int(0.09 * sr)) / sr; f = 900 + 900 * np.exp(-tt / 0.015)
        add(np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-tt / 0.025) * 0.22, t0)
    for t0 in whooshes:                                      # transition whoosh (lands on the cut)
        dur = 0.45; tt = np.arange(int(dur * sr)) / sr; s = rng.standard_normal(len(tt))
        S = np.fft.rfft(s); fr = np.fft.rfftfreq(len(s), 1 / sr)
        s = np.fft.irfft(S * np.exp(-((np.log(fr + 1) - 7.5) ** 2) / 2), len(s))
        env = np.sin(np.pi * tt / dur) ** 2
        add(s / np.abs(s).max() * env * 0.25, t0 - dur * 0.7)
    out = np.stack([L, R], 1)
    tall = np.arange(n) / sr; out *= (np.clip((DUR - tall) / 0.8, 0, 1))[:, None]
    out /= np.abs(out).max() * 1.1
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((out * 32767).astype("<i2").tobytes())

# ------------------------------------------------------------------ edit
def build(src):
    v0, v1, v2 = (f"{src}/v{i}.mp4" for i in range(3))
    card = "transpose=1,"                                   # flat-lay card: rotate to portrait
    # (start, end, clip, push-in zoom from->to, caption lines)
    return [
        (0.0, 2.0, Clip(v2, 2.0, 3.1, (40, 0, 400, 711)), (1.00, 1.10),
         ["stop scrolling if you love", "evil eye jewellery 🧿"]),
        (2.0, 4.0, Clip(v0, 1.5, 2.4, (0, 20, 380, 676)), (1.06, 1.0),
         ["this dainty evil eye charm", "is everything ✨"]),
        (4.0, 5.5, Clip(v2, 2.5, 3.1, (34, 0, 256, 455)), (1.0, 1.08),
         ["look at that sparkle 😍"]),
        (5.5, 8.0, Clip(v1, 0.3, 2.8, (15, 70, 434, 772), pre=card), (1.0, 1.06),
         ["and there are SO many", "designs to choose from 🤭"]),
        (8.0, 9.0, Clip(v1, 4.0, 4.8, (20, 60, 420, 747), pre=card), (1.04, 1.0), None),
        (9.0, 11.0, Clip(v0, 3.2, 4.3, (0, 0, 470, 836)), (1.0, 1.06),
         ["light enough to wear", "every single day 🤍"]),
        (11.0, 13.0, Clip(v2, 2.0, 3.1, (0, 0, 477, 848), reverse=True), (1.08, 1.0),
         ["protection + style", "in one bracelet 🧿💛"]),
        (13.0, DUR, Clip(v2, 2.3, 3.1, (40, 0, 400, 711)), (1.0, 1.08), "CTA"),
    ]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("src"); ap.add_argument("out")
    ap.add_argument("--handle", default="@urvlifestylestore"); ap.add_argument("--preview", action="store_true")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    shots = build(a.src)

    caps = {}
    for s0, s1, _, _, cap in shots:
        if cap and cap != "CTA": caps[s0] = caption(cap)
    cta_main = caption(["DM to order 🛍️"], size=72)
    cta_handle = caption([a.handle], size=50, box=(20, 20, 22), fg=(255, 255, 255))
    cta_small = caption(["follow for new drops ✨"], size=40)
    pops = [s0 + 0.1 for s0 in caps] + [13.25, 13.75, 14.25]
    whooshes = [5.5, 13.0]

    def frame(t):
        for s0, s1, clip, (z0, z1), cap in shots:
            if s0 <= t < s1 or (s1 == DUR and t >= s0): break
        u = (t - s0) / (s1 - s0)
        z = z0 + (z1 - z0) * u
        z *= 1 + 0.05 * (1 - ease_out((t - s0) / 0.22))      # punch on every cut
        arr = clip.at(u)
        img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
        if abs(z - 1) > 1e-3:
            bw, bh = W / z, H / z
            img = img.resize((W, H), Image.BILINEAR, box=((W - bw) / 2, (H - bh) / 2, (W + bw) / 2, (H + bh) / 2))
        if cap == "CTA":
            k = ease_out((t - s0) / 0.4)
            img = Image.blend(img, img.filter(ImageFilter.GaussianBlur(6)), 0.6 * k)
            a_ = np.asarray(img, np.float32) * (1 - 0.35 * k); img = Image.fromarray(a_.astype(np.uint8))
        img = img.convert("RGBA")
        if cap == "CTA":
            for im, t0, y in ((cta_main, 13.25, 860), (cta_handle, 13.75, 1010), (cta_small, 14.25, 1130)):
                v = (t - t0) / 0.35
                paste(img, im, W / 2, y, alpha=ease_out(v * 2), scale=back_out(v))
        elif cap:
            v = (t - s0 - 0.1) / 0.3
            paste(img, caps[s0], W / 2, 1180, alpha=ease_out(v * 2), scale=back_out(v))
        elif s0 == 8.0:                                      # caption carries over the card close-up
            paste(img, caps[5.5], W / 2, 1180)
        if t < 0.12:                                         # tiny fade from black at the very top
            img = Image.fromarray((np.asarray(img.convert("RGB"), np.float32) * (t / 0.12)).astype(np.uint8)).convert("RGBA")
        return img.convert("RGB")

    if a.preview:
        ts = [0.5, 1.8, 2.6, 4.6, 6.5, 8.5, 9.8, 11.8, 13.2, 13.9, 14.6, 15.6]
        sheet = Image.new("RGB", (270 * 6, 480 * 2))
        for i, t in enumerate(ts): sheet.paste(frame(t).resize((270, 480)), ((i % 6) * 270, (i // 6) * 480))
        sheet.save(f"{a.out}/preview_sheet.png")
        for t in (1.8, 14.6): frame(t).save(f"{a.out}/frame_{t}.png")
        return

    wav = f"{a.out}/music.wav"; music(wav, pops, whooshes)
    silent = f"{a.out}/evil-eye-ugc-ad_no-music.mp4"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "17",
                          "-pix_fmt", "yuv420p", "-movflags", "+faststart", silent], stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)):
        p.stdin.write(frame(i / FPS).tobytes())
        if i % 60 == 0: print(f"frame {i}/{int(DUR * FPS)}", file=sys.stderr)
    p.stdin.close(); p.wait()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", silent, "-i", wav, "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100", "-c:a", "aac",
                    "-b:a", "192k", "-shortest", "-movflags", "+faststart", f"{a.out}/evil-eye-ugc-ad.mp4"], check=True)
    print("done")

if __name__ == "__main__":
    main()
