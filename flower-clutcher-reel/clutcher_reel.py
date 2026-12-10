#!/usr/bin/env python3
"""Flower mini hair clutcher reel (9:16, 17 s): framed shots on blurred satin, script + caps text, DM CTA.

Sources in <src_dir>: hero.jpg, real.jpg, studio.jpg, collage3.jpg (3 panels), collage5.jpg (5 panels).
Usage: python3 clutcher_reel.py <src_dir> <out_dir> [--handle @urvlifestylestore] [--preview]
"""
import argparse, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS, DUR, BEAT = 1080, 1920, 30, 17.0, 0.6
HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPT = f"{HERE}/fonts/GreatVibes-Regular.woff"
CAPS = f"{HERE}/fonts/Montserrat-SemiBold.woff"
EMOJI = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"
ROSE, PLUM, CREAM = (156, 40, 74), (96, 38, 54), (255, 248, 246)

def clamp01(x): return min(max(x, 0.0), 1.0)
def ease_out(x): x = clamp01(x); return 1 - (1 - x) ** 3
def ease_io(x): x = clamp01(x); return x * x * (3 - 2 * x)
def back_out(x, s=1.6): x = clamp01(x) - 1; return 1 + (s + 1) * x ** 3 + s * x ** 2

# ------------------------------------------------------------------ sources
CROPS = {  # (file, box) — collage panels located from their white gutters
    "hero": ("hero.jpg", None),
    "real": ("real.jpg", (400, 60, 1180, 840)),          # the actual card, square crop
    "studio": ("studio.jpg", (0, 120, 928, 1100)),
    "halfup": ("collage5.jpg", (650, 0, 1254, 656)),
    "stack": ("collage3.jpg", (0, 628, 621, 1254)),
    "bun": ("collage5.jpg", (0, 662, 458, 1254)),
    "quality": ("collage5.jpg", (465, 662, 865, 1254)),
    "flatlay": ("collage3.jpg", (0, 0, 1254, 619)),
}

def load(src, key):
    f, box = CROPS[key]; im = Image.open(f"{src}/{f}").convert("RGB")
    return im.crop(box) if box else im

def cover(im, w, h):
    s = max(w / im.width, h / im.height); im = im.resize((round(im.width * s) + 1, round(im.height * s) + 1), Image.LANCZOS)
    x0, y0 = (im.width - w) // 2, (im.height - h) // 2; return im.crop((x0, y0, x0 + w, y0 + h))

def make_bg(im):
    bg = cover(im, W // 4, H // 4).filter(ImageFilter.GaussianBlur(9)).resize((W, H), Image.BICUBIC)
    a = np.asarray(bg, np.float32)
    a = a * 0.55 + np.array([250, 228, 230]) * 0.45                 # soft blush wash
    yy = np.linspace(0, 1, H)[:, None, None]; a = a * (1 - 0.10 * yy) + 255 * 0.08 * (1 - yy)
    return np.clip(a, 0, 255)

# card geometry: max box for the framed photo
CX, CY, MAXW, MAXH = W / 2, 925, 940, 900

def card_size(im):
    s = min(MAXW / im.width, MAXH / im.height); return round(im.width * s), round(im.height * s)

def rounded_mask(w, h, r):
    m = Image.new("L", (w * 2, h * 2), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, w * 2 - 1, h * 2 - 1], r * 2, fill=255)
    return m.resize((w, h), Image.LANCZOS)

class Shot:
    def __init__(self, src, key):
        self.im = load(src, key); self.bg = make_bg(self.im)
        self.w, self.h = card_size(self.im); self.big = self.im.resize((self.w * 2, self.h * 2), Image.LANCZOS)
        self.big = self.big.filter(ImageFilter.UnsharpMask(2, 40, 2))
        B = 12; self.B = B
        self.mask = rounded_mask(self.w, self.h, 34); self.frame_mask = rounded_mask(self.w + 2 * B, self.h + 2 * B, 34 + B)
        sh = Image.new("L", (self.w + 2 * B + 160, self.h + 2 * B + 160), 0)
        sh.paste(self.frame_mask, (80, 96)); sh = sh.filter(ImageFilter.GaussianBlur(28)).point(lambda v: int(v * 0.32))
        self.shadow = Image.new("RGBA", sh.size, (90, 30, 45, 255)); self.shadow.putalpha(sh)
    def card(self, zoom):
        bw, bh = self.w * 2 / zoom, self.h * 2 / zoom; x0, y0 = (self.w * 2 - bw) / 2, (self.h * 2 - bh) / 2
        photo = self.big.resize((self.w, self.h), Image.BICUBIC, box=(x0, y0, x0 + bw, y0 + bh)).convert("RGBA")
        photo.putalpha(self.mask)
        out = Image.new("RGBA", (self.w + 2 * self.B, self.h + 2 * self.B), CREAM + (0,))
        frame = Image.new("RGBA", out.size, CREAM + (255,)); frame.putalpha(self.frame_mask)
        out.alpha_composite(frame); out.alpha_composite(photo, (self.B, self.B)); return out

# ------------------------------------------------------------------ text
def emoji(ch, size):
    f = ImageFont.truetype(EMOJI, 109); im = Image.new("RGBA", (150, 150))
    ImageDraw.Draw(im).text((75, 75), ch, font=f, embedded_color=True, anchor="mm"); im = im.crop(im.getbbox())
    return im.resize((round(im.width * size / im.height), size), Image.LANCZOS)

def split_emoji(s):
    txt = "".join(c for c in s if ord(c) < 0x2600 or c in "·"); em = [c for c in s if ord(c) >= 0x2600 and c != "️" and c != "·"]
    return txt.rstrip(), em

def text_line(s, font, size, color, track=0.0, glow=True):
    txt, em = split_emoji(s); f = ImageFont.truetype(font, size * 2)
    d = ImageDraw.Draw(Image.new("L", (1, 1)))
    adv = [d.textlength(c, font=f) + track * size * 2 for c in txt]
    asc, desc = f.getmetrics(); tw = int(sum(adv)) + 20
    ems = [emoji(c, int(size * 2 * 1.15)) for c in em]
    w = tw + sum(e.width + size * 1.2 for e in ems) + size * 0.6 + 20
    im = Image.new("RGBA", (int(w), asc + desc + 30), color + (0,)); dr = ImageDraw.Draw(im); x = 10
    for c, a in zip(txt, adv): dr.text((x, 10), c, font=f, fill=color + (255,)); x += a
    x += size * 0.9
    for e in ems: im.alpha_composite(e, (int(x), int((im.height - e.height) / 2))); x += e.width + size * 0.4
    im = im.crop(im.getbbox()); im = im.resize((max(1, im.width // 2), max(1, im.height // 2)), Image.LANCZOS)
    if not glow: return im
    pad = 30; g = Image.new("RGBA", (im.width + 2 * pad, im.height + 2 * pad), (255, 250, 250, 0))
    a = Image.new("L", g.size, 0); a.paste(im.getchannel("A"), (pad, pad))
    g.putalpha(a.filter(ImageFilter.GaussianBlur(14)).point(lambda v: int(min(255, v * 1.6) * 0.85))); g.alpha_composite(im, (pad, pad))
    return g

def headline(script, caps):
    a = text_line(script, SCRIPT, 116, ROSE); b = text_line(caps, CAPS, 34, PLUM, track=0.14)
    return a, b

def pill(s, size, fill, ink, track=0.12):
    t = text_line(s, CAPS, size, ink, track=track, glow=False)
    px, py = size * 1.3, size * 0.75; w, h = int(t.width + 2 * px), int(t.height + 2 * py)
    out = Image.new("RGBA", (w + 40, h + 44), (0, 0, 0, 0))
    sh = Image.new("L", out.size, 0); ImageDraw.Draw(sh).rounded_rectangle([20, 28, 20 + w, 28 + h], h / 2, fill=80)
    s_ = Image.new("RGBA", out.size, (110, 30, 50, 255)); s_.putalpha(sh.filter(ImageFilter.GaussianBlur(10))); out.alpha_composite(s_)
    ImageDraw.Draw(out).rounded_rectangle([20, 20, 20 + w, 20 + h], h / 2, fill=fill + (255,))
    out.alpha_composite(t, (int(20 + px), int(20 + (h - t.height) / 2))); return out

def sparkle(size, color=(255, 255, 255)):
    S = size * 4; im = Image.new("RGBA", (S, S), (0, 0, 0, 0)); c = S / 2
    pts = [(c + (c * (0.98 if k % 2 == 0 else 0.2)) * np.sin(k * np.pi / 4), c - (c * (0.98 if k % 2 == 0 else 0.2)) * np.cos(k * np.pi / 4)) for k in range(8)]
    ImageDraw.Draw(im).polygon(pts, fill=color + (255,)); im = im.resize((size, size), Image.LANCZOS)
    g = im.filter(ImageFilter.GaussianBlur(size / 5)); g.alpha_composite(im); return g

def paste(frame, im, cx, cy, alpha=1.0, scale=1.0):
    if alpha <= 0.003 or scale <= 0.02: return
    if abs(scale - 1) > 1e-3: im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.BICUBIC)
    if alpha < 1: im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * alpha)))
    frame.alpha_composite(im, (int(round(cx - im.width / 2)), int(round(cy - im.height / 2))))

# ------------------------------------------------------------------ music
def music(path, pops, chimes):
    sr = 44100; n = int(sr * DUR); L = np.zeros(n, np.float32); R = np.zeros(n, np.float32)
    rng = np.random.default_rng(21); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    def add(sig, t0, pan=0.0):
        i0 = int(t0 * sr); m = min(len(sig), n - i0)
        if m > 0: L[i0:i0 + m] += sig[:m] * (1 - pan) * 0.7; R[i0:i0 + m] += sig[:m] * (1 + pan) * 0.7
    def tone(f, amp, dec, kind):
        t = np.arange(int(dec * 5 * sr)) / sr; env = np.minimum(t / 0.004, 1) * np.exp(-t / dec)
        if kind == "marimba": s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / 0.03)
        elif kind == "bell": s = np.sin(2 * np.pi * f * t + 1.3 * np.exp(-t / 0.3) * np.sin(2 * np.pi * 3.5 * f * t))
        elif kind == "pad":
            env = np.minimum(t / 0.25, 1) * np.exp(-t / dec); s = sum(np.sin(2 * np.pi * f * (1 + d) * t) for d in (-0.004, 0, 0.004)) / 3
        else: s = np.sin(2 * np.pi * f * t) + 0.2 * np.sin(4 * np.pi * f * t)
        return s * env * amp
    bar = 4 * BEAT
    prog = [(65, [65, 69, 72, 76]), (62, [62, 65, 69, 72]), (58, [58, 62, 65, 69]), (60, [60, 64, 67, 70])]
    arp = [0, 2, 1, 3, 2, 1, 3, 2]
    for b in range(int(DUR / bar) + 1):
        t0 = b * bar; root, ch = prog[b % 4]
        if t0 >= DUR - 0.5: break
        for k, m in enumerate(ch): add(tone(hz(m - 12), 0.035, 1.6, "pad"), t0, (k - 1.5) * 0.3)
        for k, i in enumerate(arp): add(tone(hz(ch[i] + 12), 0.075, 0.22, "marimba"), t0 + k * BEAT / 2, 0.3 if k % 2 else -0.3)
        for st in (0, 1.5, 2, 3.5): add(tone(hz(root - 24), 0.26, 0.25, "bass"), t0 + st * BEAT)
    def kick(t0, a=0.55):
        t = np.arange(int(0.3 * sr)) / sr; f = 48 + 90 * np.exp(-t / 0.03)
        add(np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t / 0.12) * a, t0)
    def snap(t0, a=0.16):
        t = np.arange(int(0.15 * sr)) / sr
        add((rng.standard_normal(len(t)) * np.exp(-t / 0.025) + 0.6 * np.sin(2 * np.pi * 2100 * t) * np.exp(-t / 0.008)) * a, t0, 0.15)
    def shaker(t0, a=0.03):
        t = np.arange(int(0.09 * sr)) / sr; add(np.diff(np.concatenate([[0], rng.standard_normal(len(t))])) * np.sin(np.pi * t / 0.09) * a, t0, -0.3)
    t = bar
    while t < DUR - 1.0:
        k = round(t / BEAT)
        if k % 4 in (0, 2): kick(t)
        if k % 2 == 1: snap(t)
        shaker(t + BEAT / 2); shaker(t, 0.018); t += BEAT
    for t0 in pops:
        tt = np.arange(int(0.1 * sr)) / sr; f = 700 + 1000 * np.exp(-tt / 0.012)
        add(np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-tt / 0.03) * 0.13, t0)
    for t0 in chimes:
        for k, m in enumerate([84, 88, 91, 96]): add(tone(hz(m), 0.035, 0.45, "bell"), t0 + k * 0.05, (k - 1.5) * 0.3)
    for k, m in enumerate([77, 81, 84, 89, 93, 96]): add(tone(hz(m), 0.05, 0.6, "bell"), 13.2 + k * 0.07, (k - 2.5) * 0.25)
    out = np.stack([L, R], 1); tall = np.arange(n) / sr
    out *= (np.clip((DUR - tall) / 1.2, 0, 1) * np.clip(tall / 0.05, 0, 1))[:, None]; out /= np.abs(out).max() * 1.1
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out * 32767).astype("<i2").tobytes())

# ------------------------------------------------------------------ edit
SHOTS = [  # start, end, image, script line, caps line
    (0.0, 2.4, "hero", "Meet your new", "FAVOURITE HAIR CLIPS 🌸"),
    (2.4, 4.2, "real", "6 dreamy shades", "WHITE · BLUE · PINK · RED · LILAC · BROWN"),
    (4.2, 6.0, "studio", "Pick your colour", "OR WEAR THEM ALL ✨"),
    (6.0, 7.8, "halfup", "Half-up hair?", "ONE CLIP IS ALL YOU NEED"),
    (7.8, 9.6, "stack", "Mix & match", "STACK THEM FOR A CUTE LOOK 💕"),
    (9.6, 11.4, "bun", "Messy bun", "INSTANTLY PRETTIER 🌸"),
    (11.4, 13.2, "quality", "Made to be loved", "THE CUTEST LITTLE GIFT 🎁"),
    (13.2, DUR, "flatlay", "Shop the collection", None),
]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("src"); ap.add_argument("out")
    ap.add_argument("--handle", default="@urvlifestylestore"); ap.add_argument("--preview", action="store_true")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    shots = [(s0, s1, Shot(a.src, k), headline(sc, cp) if cp else (text_line(sc, SCRIPT, 116, ROSE), None)) for s0, s1, k, sc, cp in SHOTS]
    dm = pill("DM TO ORDER 🛍️", 40, ROSE, (255, 255, 255))
    handle = text_line(a.handle, CAPS, 34, PLUM, track=0.06)
    spk = [sparkle(s) for s in (22, 30, 40)]
    rng = np.random.default_rng(9)
    twinkles = [(rng.uniform(70, W - 70), rng.uniform(380, 1500), rng.integers(0, 3), rng.uniform(0, 6.28), rng.uniform(1.5, 3.0)) for _ in range(14)]

    def frame(t):
        for i, (s0, s1, shot, (h1, h2)) in enumerate(shots):
            if s0 <= t < s1 or i == len(shots) - 1: break
        u = (t - s0) / (s1 - s0); e = t - s0
        prev = shots[i - 1][2] if i > 0 else None
        # background: crossfade from previous shot's satin
        bz = 1.04 + 0.03 * u
        bg = shot.bg if not prev or e > 0.3 else prev.bg * (1 - ease_io(e / 0.3)) + shot.bg * ease_io(e / 0.3)
        img = Image.fromarray(bg.astype(np.uint8)).resize((W, H), Image.BILINEAR, box=((W - W / bz) / 2, (H - H / bz) / 2, (W + W / bz) / 2, (H + H / bz) / 2)).convert("RGBA")
        # previous card leaving (slides up + fades) for a smooth handover
        if prev and e < 0.25:
            k = ease_io(e / 0.25); pc = prev.card(1.07)
            paste(img, pc, CX, CY - 60 * k, alpha=1 - k, scale=1 - 0.04 * k)
        # current card entering
        k = ease_out(e / 0.42)
        card = shot.card(1.0 + 0.07 * ease_io(u))
        cy = CY + 70 * (1 - k); sc = 0.93 + 0.07 * back_out(e / 0.5)
        paste(img, shot.shadow, CX, cy + 10, alpha=k, scale=sc)
        paste(img, card, CX, cy, alpha=k, scale=sc)
        # twinkles around the card
        for (x, y, kk, ph, sp) in twinkles:
            tw = max(0.0, np.sin(ph + t * sp)) ** 3
            if tw > 0.03: paste(img, spk[kk], x, y, alpha=tw * 0.9 * k, scale=0.7 + 0.3 * tw)
        # text
        top = 300 if h2 is not None else 560
        v = (e - 0.12) / 0.45; paste(img, h1, W / 2, top + 24 * (1 - ease_out(v)), alpha=ease_out(v * 1.6))
        if h2 is not None:
            v2 = (e - 0.3) / 0.45; paste(img, h2, W / 2, 1450 + 18 * (1 - ease_out(v2)), alpha=ease_out(v2 * 1.6))
        else:
            v2 = (e - 0.45) / 0.4; paste(img, dm, W / 2, 1290, alpha=ease_out(v2 * 2), scale=back_out(v2))
            v3 = (e - 0.85) / 0.4; paste(img, handle, W / 2, 1400, alpha=ease_out(v3 * 1.6))
        out = img.convert("RGB")
        if t < 0.15: out = Image.blend(Image.new("RGB", out.size, (255, 255, 255)), out, t / 0.15)
        if t > DUR - 0.35: out = Image.blend(out, Image.new("RGB", out.size, (255, 246, 247)), (t - (DUR - 0.35)) / 0.35)
        return out

    if a.preview:
        ts = [1.6, 2.55, 3.6, 5.4, 7.2, 9.0, 10.8, 12.6, 13.3, 14.0, 15.0, 16.5]
        sheet = Image.new("RGB", (270 * 6, 480 * 2))
        for i, t in enumerate(ts): sheet.paste(frame(t).resize((270, 480)), ((i % 6) * 270, (i // 6) * 480))
        sheet.save(f"{a.out}/preview_sheet.png")
        for t in (1.6, 3.6, 15.0): frame(t).save(f"{a.out}/frame_{t}.png")
        return

    pops = [s0 + 0.3 for s0, *_ in SHOTS[:-1]] + [13.65, 14.05]
    wav = f"{a.out}/music.wav"; music(wav, pops, [])
    silent = f"{a.out}/flower-clutcher-reel_no-music.mp4"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                          "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p",
                          "-movflags", "+faststart", silent], stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)):
        p.stdin.write(frame(i / FPS).tobytes())
        if i % 90 == 0: print(f"frame {i}/{int(DUR * FPS)}", file=sys.stderr)
    p.stdin.close(); p.wait()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", silent, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "-shortest",
                    "-movflags", "+faststart", f"{a.out}/flower-clutcher-reel.mp4"], check=True)
    print("done")

if __name__ == "__main__":
    main()
