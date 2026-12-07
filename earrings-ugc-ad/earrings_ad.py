#!/usr/bin/env python3
"""Black & gold earrings UGC ad (9:16, 17 s).

Sources (in <src_dir>): collage.jpg (6-panel UGC storyboard), v.mp4 (real packet footage),
studio.jpg (square product shot).
Usage: python3 earrings_ad.py <src_dir> <out_dir> [--handle @urvlifestylestore] [--preview]
"""
import argparse, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS, DUR, BEAT = 1080, 1920, 30, 17.0, 0.5
HERE = os.path.dirname(os.path.abspath(__file__))
HAND = f"{HERE}/fonts/PatrickHand-Regular.woff"
EMOJI = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"
PILL, INK = (252, 222, 226), (40, 26, 30)
GOLD = (232, 190, 98)

def clamp01(x): return min(max(x, 0.0), 1.0)
def ease_out(x): x = clamp01(x); return 1 - (1 - x) ** 3
def ease_io(x): x = clamp01(x); return x * x * (3 - 2 * x)
def back_out(x, s=2.0): x = clamp01(x) - 1; return 1 + (s + 1) * x ** 3 + s * x ** 2

# ------------------------------------------------------------------ sources
# collage panels (x0, y0, x1, y1) inside the 1211x1299 storyboard, already 9:16
PANELS = {1: (0, 0, 363, 646), 2: (425, 0, 788, 646), 3: (843, 0, 1206, 646),
          4: (20, 652, 383, 1299), 5: (425, 652, 788, 1299), 6: (835, 652, 1198, 1299)}

def panel_img(collage, k):
    im = collage.crop(PANELS[k]).resize((W, H), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=2.5, percent=80, threshold=2))
    return np.asarray(im, np.float32)

def read_video(path, t0, t1):
    vf = (f"trim={t0}:{t1},setpts=PTS-STARTPTS,crop=464:825:0:0,scale={W}:{H}:flags=lanczos,"
          "eq=contrast=1.08:saturation=1.05:brightness=0.01,colortemperature=temperature=6000,unsharp=5:5:0.7")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", vf, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32)

def handheld(t, seed, amp=7.0):
    """Smooth pseudo-handheld drift in px."""
    r = np.random.default_rng(seed); ph = r.uniform(0, 6.28, 4); fq = r.uniform(0.35, 0.9, 4)
    return (amp * (np.sin(fq[0] * 6.28 * t + ph[0]) * 0.7 + np.sin(fq[1] * 6.28 * t + ph[1]) * 0.3),
            amp * (np.sin(fq[2] * 6.28 * t + ph[2]) * 0.7 + np.sin(fq[3] * 6.28 * t + ph[3]) * 0.3))

def view(arr, zoom, dx=0.0, dy=0.0, cx=0.5, cy=0.5):
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    bw, bh = W / zoom, H / zoom
    x0 = min(max(cx * W - bw / 2 + dx, 0), W - bw); y0 = min(max(cy * H - bh / 2 + dy, 0), H - bh)
    return img.resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + bw, y0 + bh))

# ------------------------------------------------------------------ graphics
def heart_outline(size, color=INK, width=None):
    S = size * 4; width = width or max(2, round(S * 0.09))
    tt = np.linspace(0, 2 * np.pi, 240)
    x = 16 * np.sin(tt) ** 3; y = -(13 * np.cos(tt) - 5 * np.cos(2 * tt) - 2 * np.cos(3 * tt) - np.cos(4 * tt))
    x = (x - x.min()) / (x.max() - x.min()) * (S - 2 * width) + width
    y = (y - y.min()) / (y.max() - y.min()) * (S * 0.92 - 2 * width) + width
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(im).line(list(zip(x, y)) + [(x[0], y[0])], fill=color + (255,), width=width, joint="curve")
    return im.resize((size, size), Image.LANCZOS)

def emoji(ch, size):
    f = ImageFont.truetype(EMOJI, 109); im = Image.new("RGBA", (150, 150))
    ImageDraw.Draw(im).text((75, 75), ch, font=f, embedded_color=True, anchor="mm"); im = im.crop(im.getbbox())
    return im.resize((round(im.width * size / im.height), size), Image.LANCZOS)

def pill(lines, size=64, fill=PILL, ink=INK, tilt=-3.0, end=None):
    """Handwritten caption in a soft rounded pill (matches the storyboard style).
    end: None | 'heart' | emoji char, appended to the last line."""
    f = ImageFont.truetype(HAND, size * 2)
    rendered = []
    for i, ln in enumerate(lines):
        d = ImageDraw.Draw(Image.new("L", (1, 1))); bb = d.textbbox((0, 0), ln, font=f)
        tw, th = bb[2] - bb[0], size * 2 * 1.05
        extra = None
        if i == len(lines) - 1 and end:
            extra = heart_outline(int(size * 2 * 0.62), ink) if end == "heart" else emoji(end, int(size * 2 * 0.62))
        w = tw + (extra.width + size * 0.4 if extra else 0)
        im = Image.new("RGBA", (int(w) + 8, int(th) + 8), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
        dr.text((-bb[0] + 2, (th - (bb[3] - bb[1])) / 2 - bb[1]), ln, font=f, fill=ink + (255,))
        if extra: im.alpha_composite(extra, (int(tw + size * 0.4), int((th - extra.height) / 2 + size * 0.05)))
        rendered.append(im)
    px, py, gap = size * 0.9, size * 0.35, size * 0.05
    w = max(r.width for r in rendered) + 2 * px; h = sum(r.height for r in rendered) + 2 * py + gap * (len(rendered) - 1)
    out = Image.new("RGBA", (int(w) + 60, int(h) + 60), (0, 0, 0, 0))
    sh = Image.new("L", out.size, 0); ImageDraw.Draw(sh).rounded_rectangle([30, 36, 30 + w, 36 + h], radius=h / 2 if len(lines) == 1 else size * 0.9, fill=60)
    shadow = Image.new("RGBA", out.size, (0, 0, 0, 255)); shadow.putalpha(sh.filter(ImageFilter.GaussianBlur(10)))
    out.alpha_composite(shadow)
    ImageDraw.Draw(out).rounded_rectangle([30, 30, 30 + w, 30 + h], radius=h / 2 if len(lines) == 1 else size * 0.9, fill=fill + (255,))
    y = 30 + py
    for r in rendered:
        out.alpha_composite(r, (int(30 + (w - r.width) / 2), int(y))); y += r.height + gap
    out = out.resize((out.width // 2, out.height // 2), Image.LANCZOS)
    return out.rotate(tilt, resample=Image.BICUBIC, expand=True)

def doodle_lines(size=110, color=(255, 255, 255)):
    """Three little 'emphasis' strokes like the storyboard doodles."""
    S = size * 4; im = Image.new("RGBA", (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); w = int(S * 0.05)
    for a, l in ((-60, 0.42), (-35, 0.5), (-10, 0.42)):
        r = np.radians(a); c = (S * 0.2, S * 0.85); r0, r1 = S * 0.25, S * 0.25 + S * l
        d.line([(c[0] + r0 * np.cos(r), c[1] + r0 * np.sin(r)), (c[0] + r1 * np.cos(r), c[1] + r1 * np.sin(r))],
               fill=color + (255,), width=w)
        for p in ((c[0] + r0 * np.cos(r), c[1] + r0 * np.sin(r)), (c[0] + r1 * np.cos(r), c[1] + r1 * np.sin(r))):
            d.ellipse([p[0] - w / 2, p[1] - w / 2, p[0] + w / 2, p[1] + w / 2], fill=color + (255,))
    return im.resize((size, size), Image.LANCZOS)

def sparkle(size, color=GOLD):
    S = size * 4; im = Image.new("RGBA", (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = S / 2
    pts = []
    for k in range(8):
        a = k * np.pi / 4; r = c * (0.98 if k % 2 == 0 else 0.22)
        pts.append((c + r * np.sin(a), c - r * np.cos(a)))
    d.polygon(pts, fill=color + (255,))
    im = im.resize((size, size), Image.LANCZOS)
    glow = im.filter(ImageFilter.GaussianBlur(size / 5)); glow.alpha_composite(im); return glow

def paste(frame, im, cx, cy, alpha=1.0, scale=1.0):
    if alpha <= 0.003 or scale <= 0.02: return
    if abs(scale - 1) > 1e-3: im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.BICUBIC)
    if alpha < 1: im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * alpha)))
    frame.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))

# ------------------------------------------------------------------ music
def music(path, pops, whooshes, shimmer_at):
    sr = 44100; n = int(sr * DUR); L = np.zeros(n, np.float32); R = np.zeros(n, np.float32)
    rng = np.random.default_rng(11); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    def add(sig, t0, pan=0.0):
        i0 = int(t0 * sr); m = min(len(sig), n - i0)
        if m > 0: L[i0:i0 + m] += sig[:m] * (1 - pan) * 0.7; R[i0:i0 + m] += sig[:m] * (1 + pan) * 0.7
    def tone(f, amp, dec, kind):
        t = np.arange(int(dec * 5 * sr)) / sr; env = np.minimum(t / 0.004, 1) * np.exp(-t / dec)
        if kind == "bell": s = np.sin(2 * np.pi * f * t + 1.4 * np.exp(-t / 0.3) * np.sin(2 * np.pi * 3.5 * f * t))
        elif kind == "keys": s = np.sin(2 * np.pi * f * t + 0.7 * np.exp(-t / 0.15) * np.sin(2 * np.pi * 2 * f * t))
        else: s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)
        return s * env * amp
    bar = 4 * BEAT
    prog = [(57, [57, 60, 64, 67]), (53, [57, 60, 65, 69]), (60, [60, 64, 67, 71]), (55, [59, 62, 67, 71])]
    lead = [[76, 0], [79, .5], [81, 1], [79, 1.5], [84, 2], [83, 2.75], [79, 3.25]]
    for b in range(int(DUR / bar) + 1):
        t0 = b * bar; root, ch = prog[b % 4]
        if t0 >= DUR - 0.5: break
        for st in (0.5, 1.5, 2.5, 3.5):
            for k, m in enumerate(ch): add(tone(hz(m), 0.045, 0.14, "keys"), t0 + st * BEAT + k * 0.006, (k - 1.5) * 0.3)
        for st, o in ((0, 0), (1, 12), (1.75, 0), (2.5, 0), (3, 12)):
            add(tone(hz(root - 24 + o), 0.28, 0.18, "bass"), t0 + st * BEAT)
        if b >= 1 and t0 < 13:
            for m, st in lead: add(tone(hz(m + (0 if b % 2 == 0 else -2)), 0.05, 0.3, "bell"), t0 + st * BEAT, 0.25)
    def kick(t0, a=0.75):
        t = np.arange(int(0.3 * sr)) / sr; f = 50 + 110 * np.exp(-t / 0.03)
        add(np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t / 0.12) * a, t0)
    def snap(t0, a=0.2):
        t = np.arange(int(0.2 * sr)) / sr; add((rng.standard_normal(len(t)) * np.exp(-t / 0.035) + 0.5 * np.sin(2 * np.pi * 1800 * t) * np.exp(-t / 0.01)) * a, t0)
    def hat(t0, a=0.05):
        t = np.arange(int(0.07 * sr)) / sr; add(np.diff(np.concatenate([[0], rng.standard_normal(len(t))])) * np.exp(-t / 0.018) * a, t0, 0.3)
    t = 0.0
    while t < DUR - 0.8:
        k = round(t / BEAT)
        if t >= 0.0: kick(t, 0.75 if k % 2 == 0 else 0.45)
        if k % 2 == 1: snap(t)
        hat(t + BEAT / 2); t += BEAT
    for t0 in pops:
        tt = np.arange(int(0.1 * sr)) / sr; f = 800 + 1100 * np.exp(-tt / 0.012)
        add(np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-tt / 0.03) * 0.2, t0)
    for t0 in whooshes:
        dur = 0.4; tt = np.arange(int(dur * sr)) / sr; s = rng.standard_normal(len(tt))
        S = np.fft.rfft(s); fr = np.fft.rfftfreq(len(s), 1 / sr); s = np.fft.irfft(S * np.exp(-((np.log(fr + 1) - 7.6) ** 2) / 2), len(s))
        add(s / np.abs(s).max() * np.sin(np.pi * tt / dur) ** 2 * 0.22, t0 - dur * 0.7)
    for k, m in enumerate([81, 84, 88, 91, 93, 96, 100]):
        add(tone(hz(m), 0.05, 0.5, "bell"), shimmer_at + k * 0.06, (k - 3) * 0.25)
    out = np.stack([L, R], 1); tall = np.arange(n) / sr
    out *= np.clip((DUR - tall) / 0.9, 0, 1)[:, None]; out /= np.abs(out).max() * 1.1
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out * 32767).astype("<i2").tobytes())

# ------------------------------------------------------------------ edit
def main():
    ap = argparse.ArgumentParser(); ap.add_argument("src"); ap.add_argument("out")
    ap.add_argument("--handle", default="@urvlifestylestore"); ap.add_argument("--preview", action="store_true")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)

    collage = Image.open(f"{a.src}/collage.jpg").convert("RGB")
    P = {k: panel_img(collage, k) for k in PANELS}
    vid = read_video(f"{a.src}/v.mp4", 0.2, 3.9)
    studio = Image.open(f"{a.src}/studio.jpg").convert("RGB")
    st_fg = studio.resize((W, W), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 50, 2))
    st_bg = studio.resize((H, H), Image.BICUBIC).crop(((H - W) // 2, 0, (H - W) // 2 + W, H)).filter(ImageFilter.GaussianBlur(28))
    st_bg = Image.fromarray((np.asarray(st_bg, np.float32) * 0.45).astype(np.uint8))
    mask = Image.new("L", (W, W), 0); md = ImageDraw.Draw(mask); md.rectangle([0, 60, W, W - 60], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(40))
    studio_canvas = st_bg.copy(); studio_canvas.paste(st_fg, (0, (H - W) // 2 - 40), mask)
    studio_arr = np.asarray(studio_canvas, np.float32)

    vibe = pill(["every design is a vibe"], 66, end="heart", tilt=-3)
    lines = doodle_lines(120, INK)
    col_cap = pill(["the full collection"], 66, end="✨", tilt=-2)
    dm = pill(["DM to order"], 78, end="\U0001F6CD", tilt=0, fill=(255, 255, 255))
    handle = pill([a.handle], 56, tilt=0, fill=(20, 18, 16), ink=GOLD)
    spk = [sparkle(s) for s in (26, 34, 44)]
    rng = np.random.default_rng(5)
    motes = [(rng.uniform(0, W), rng.uniform(0, H), rng.integers(0, 3), rng.uniform(0, 6.28), rng.uniform(20, 60)) for _ in range(26)]

    # (start, end, kind, source, zoom0, zoom1, centre)
    shots = [(0.0, 2.0, "p", 1, 1.00, 1.05, (0.5, 0.5)), (2.0, 3.5, "p", 2, 1.05, 1.0, (0.5, 0.45)),
             (3.5, 6.0, "v", None, 1.0, 1.12, (0.55, 0.5)), (6.0, 7.5, "p", 3, 1.0, 1.05, (0.52, 0.5)),
             (7.5, 9.0, "p", 4, 1.05, 1.0, (0.45, 0.55)), (9.0, 10.5, "p", 5, 1.0, 1.05, (0.45, 0.55)),
             (10.5, 13.0, "p", 6, 1.0, 1.04, (0.5, 0.45)), (13.0, DUR, "s", None, 1.06, 1.0, (0.5, 0.5))]

    def frame(t):
        for i, (s0, s1, kind, src, z0, z1, (cx, cy)) in enumerate(shots):
            if s0 <= t < s1 or i == len(shots) - 1: break
        u = (t - s0) / (s1 - s0)
        z = (z0 + (z1 - z0) * ease_io(u)) * (1 + 0.06 * (1 - ease_out((t - s0) / 0.25)))
        if kind == "p": arr = P[src]
        elif kind == "v": p = u * (len(vid) - 1); j = int(p); arr = vid[j] * (1 - (p - j)) + vid[min(j + 1, len(vid) - 1)] * (p - j)
        else: arr = studio_arr
        dx, dy = handheld(t, i, 6 if kind != "s" else 0)
        img = view(arr, z, dx, dy, cx, cy).convert("RGBA")

        if kind == "v":
            v = (t - s0 - 0.15) / 0.35
            paste(img, vibe, W / 2, 360, alpha=ease_out(v * 2), scale=back_out(v))
            paste(img, lines, W - 190, 230, alpha=ease_out((t - s0 - 0.35) / 0.3))
        if kind == "s":
            for (x, y, k, ph, sp) in motes:                       # drifting gold sparkles
                yy = (y - sp * (t - s0)) % H; tw = 0.35 + 0.65 * (0.5 + 0.5 * np.sin(ph + (t - s0) * 3))
                paste(img, spk[k], x, yy, alpha=tw * ease_out((t - s0) / 0.5) * 0.9)
            for im, t0, y in ((col_cap, 13.2, 300), (dm, 13.9, 1560), (handle, 14.4, 1700)):
                v = (t - t0) / 0.35; paste(img, im, W / 2, y, alpha=ease_out(v * 2), scale=back_out(v))
        # quick white flash on each cut
        fl = 1 - ease_out((t - s0) / 0.12) if s0 > 0 else 0
        out = img.convert("RGB")
        if fl > 0.01: out = Image.blend(out, Image.new("RGB", out.size, (255, 255, 255)), 0.35 * fl)
        if t < 0.1: out = Image.fromarray((np.asarray(out, np.float32) * t / 0.1).astype(np.uint8))
        if t > DUR - 0.3: out = Image.fromarray((np.asarray(out, np.float32) * max(0, (DUR - t) / 0.3)).astype(np.uint8))
        return out

    if a.preview:
        ts = [1.0, 2.8, 4.2, 5.6, 6.8, 8.2, 9.8, 11.8, 13.4, 14.2, 15.2, 16.4]
        sheet = Image.new("RGB", (270 * 6, 480 * 2))
        for i, t in enumerate(ts): sheet.paste(frame(t).resize((270, 480)), ((i % 6) * 270, (i // 6) * 480))
        sheet.save(f"{a.out}/preview_sheet.png")
        for t in (4.6, 15.2, 6.8): frame(t).save(f"{a.out}/frame_{t}.png")
        return

    pops = [3.65, 13.35, 14.05, 14.55]; whooshes = [3.5, 13.0]
    wav = f"{a.out}/music.wav"; music(wav, pops, whooshes, 13.0)
    silent = f"{a.out}/earrings-ugc-ad_no-music.mp4"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                          "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p",
                          "-movflags", "+faststart", silent], stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)):
        p.stdin.write(frame(i / FPS).tobytes())
        if i % 90 == 0: print(f"frame {i}/{int(DUR * FPS)}", file=sys.stderr)
    p.stdin.close(); p.wait()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", silent, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "-shortest",
                    "-movflags", "+faststart", f"{a.out}/earrings-ugc-ad.mp4"], check=True)
    print("done")

if __name__ == "__main__":
    main()
