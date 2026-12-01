#!/usr/bin/env python3
"""Star-necklace reel: 3 stacked panels (star / pendant / chain) + Instagram outro.

Recreates the layout of the reference reel (WA0042) with the product clips
WA0035 (pendant in hand), WA0036 (worn chain) and WA0037 (star close-up).

Usage:  python3 render.py <src_dir> <out_dir> [--handle @YOURHANDLE] [--preview]
  src_dir must contain p35.mp4, p36.mp4, p37.mp4
"""
import argparse, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS, DUR = 1080, 1920, 30, 20.0
PH = 640                       # panel height (3 x 640 = 1920)
OUTRO = 16.2                   # dim + big logo (same moment as the reference)
FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"
EMOJI = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"
INK = (22, 22, 24)

def ease_out(x): x = min(max(x, 0.0), 1.0); return 1 - (1 - x) ** 3
def ease_io(x):  x = min(max(x, 0.0), 1.0); return x * x * (3 - 2 * x)
def back_out(x, s=1.9):
    x = min(max(x, 0.0), 1.0) - 1; return 1 + (s + 1) * x ** 3 + s * x ** 2

# ---------------------------------------------------------------- footage
def read_frames(path, vf, w, h):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", vf,
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)

GRADE = "eq=contrast=1.06:saturation=1.08:gamma=0.98,unsharp=5:5:0.7"

def video_panel(path, crop, first, last, speed):
    """Ping-pong slow-motion panel with frame blending (no judder)."""
    x, y, cw, ch = crop
    vf = f"crop={cw}:{ch}:{x}:{y},scale={W}:{PH}:flags=lanczos,{GRADE}"
    fr = read_frames(path, vf, W, PH)[first:last + 1].astype(np.float32)
    n = len(fr)
    def at(t):
        p = (t * FPS * speed) % (2 * (n - 1))
        if p > n - 1: p = 2 * (n - 1) - p
        i = int(p); a = p - i; j = min(i + 1, n - 1)
        return fr[i] * (1 - a) + fr[j] * a
    return at

def still_panel(path, t_src, center, zoom0, zoom1):
    """Ken-Burns push-in on one sharp frame (like the reference's still heart)."""
    fr = read_frames(path, f"select=gte(t\\,{t_src}),{GRADE.replace('unsharp=5:5:0.7','unsharp=5:5:0.5')}",
                     480, 848)[0]
    big = Image.fromarray(fr).resize((480 * 3, 848 * 3), Image.LANCZOS)
    big = big.filter(ImageFilter.UnsharpMask(radius=2.2, percent=70, threshold=2))
    cx, cy = center[0] * 3, center[1] * 3
    def at(t):
        z = zoom0 + (zoom1 - zoom0) * ease_io(t / DUR)
        bw = 480 * 3 / z; bh = bw * PH / W
        box = (cx - bw / 2, cy - bh * 0.47, cx + bw / 2, cy + bh * 0.53)
        return np.asarray(big.resize((W, PH), Image.BICUBIC, box=box), np.float32)
    return at

# ---------------------------------------------------------------- graphics
def emoji_img(ch, size):
    f = ImageFont.truetype(EMOJI, 109)
    im = Image.new("RGBA", (160, 160), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((80, 80), ch, font=f, embedded_color=True, anchor="mm")
    im = im.crop(im.getbbox())
    return im.resize((round(im.width * size / im.height), size), Image.LANCZOS)

def text_img(txt, size, color, squeeze=0.9, track=1):
    f = ImageFont.truetype(FONT, size * 4)
    d = ImageDraw.Draw(Image.new("L", (1, 1)))
    widths = [d.textlength(c, font=f) for c in txt]
    tw = int(sum(widths) + track * 4 * len(txt)) + 8
    im = Image.new("RGBA", (tw, size * 5), color + (0,))
    m = Image.new("L", im.size, 0); dm = ImageDraw.Draw(m); x = 0
    for c, w in zip(txt, widths):
        dm.text((x, size * 0.5), c, font=f, fill=255); x += w + track * 4
    im.putalpha(m); im = im.crop(m.getbbox())
    return im.resize((max(1, round(im.width * squeeze / 4)), round(im.height / 4)), Image.LANCZOS)

def label(txt, emoji=None, size=40):
    t = text_img(txt, size, INK)
    if emoji:
        e = emoji_img(emoji, int(size * 1.0))
        out = Image.new("RGBA", (t.width + 12 + e.width, max(t.height, e.height)), (0, 0, 0, 0))
        out.alpha_composite(t, (0, (out.height - t.height) // 2))
        out.alpha_composite(e, (t.width + 12, (out.height - e.height) // 2))
        t = out
    # soft light halo so the dark text stays legible over skin / shadows
    pad = 18
    g = Image.new("RGBA", (t.width + 2 * pad, t.height + 2 * pad), (250, 248, 244, 0))
    a = Image.new("L", g.size, 0); a.paste(t.getchannel("A"), (pad, pad))
    a = a.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * 0.55))
    g.putalpha(a); g.alpha_composite(t, (pad, pad))
    return g

IG_STOPS = [(0.0, (254, 218, 117)), (0.25, (250, 126, 30)), (0.5, (214, 41, 118)),
            (0.75, (150, 47, 191)), (1.0, (79, 91, 213))]

def ig_logo(size, colour):
    """Camera-glyph badge: outline square + lens + flash dot. colour 'white' or 'grad'."""
    S = size * 4
    m = Image.new("L", (S, S), 0); d = ImageDraw.Draw(m)
    sw = round(S * 0.085); r = S * 0.29
    d.rounded_rectangle([sw / 2, sw / 2, S - sw / 2, S - sw / 2], radius=r, outline=255, width=sw)
    c = S / 2; lr = S * 0.215
    d.ellipse([c - lr, c - lr, c + lr, c + lr], outline=255, width=sw)
    dr = S * 0.058; dx, dy = S * 0.765, S * 0.235
    d.ellipse([dx - dr, dy - dr, dx + dr, dy + dr], fill=255)
    m = m.resize((size, size), Image.LANCZOS)
    if colour == "white":
        rgb = np.full((size, size, 3), 255, np.uint8)
    else:
        yy, xx = np.mgrid[0:size, 0:size] / size
        g = np.clip(((xx) + (1 - yy)) / 2 * 0.9 + 0.05, 0, 1)   # bottom-left -> top-right
        g = 1 - g
        rgb = np.zeros((size, size, 3), np.float32)
        for (p0, c0), (p1, c1) in zip(IG_STOPS, IG_STOPS[1:]):
            k = ((g >= p0) & (g <= p1))[..., None]
            a = ((g - p0) / (p1 - p0))[..., None]
            rgb = np.where(k, np.array(c0) * (1 - a) + np.array(c1) * a, rgb)
        g2 = 1 - g; rgb = rgb  # keep
        rgb = np.array(rgb, np.uint8)
    im = Image.fromarray(rgb).convert("RGBA"); im.putalpha(m); return im

def blend_logo(white, grad, k):
    if k <= 0: return white
    if k >= 1: return grad
    return Image.blend(white, grad, k)

def shadowed(im, blur=6, alpha=90, off=(0, 3)):
    pad = blur * 3
    out = Image.new("RGBA", (im.width + 2 * pad, im.height + 2 * pad), (0, 0, 0, 0))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 255)); sh.putalpha(im.getchannel("A").point(lambda v: v * alpha // 255))
    out.alpha_composite(sh, (pad + off[0], pad + off[1]))
    out = out.filter(ImageFilter.GaussianBlur(blur))
    out.alpha_composite(im, (pad, pad)); return out, pad

def paste(frame, im, x, y, alpha=1.0, scale=1.0, anchor="lt"):
    if alpha <= 0.003: return
    if scale != 1.0:
        im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.LANCZOS)
    if anchor == "mm": x, y = x - im.width / 2, y - im.height / 2
    elif anchor == "rm": x, y = x - im.width, y - im.height / 2
    elif anchor == "lm": y = y - im.height / 2
    if alpha < 1:
        a = im.getchannel("A").point(lambda v: int(v * alpha)); im = im.copy(); im.putalpha(a)
    frame.alpha_composite(im, (int(round(x)), int(round(y))))

# ---------------------------------------------------------------- music
def music(path_wav):
    sr = 44100; n = int(sr * DUR); out = np.zeros((n, 2), np.float32)
    bar = 2.7; beat = bar / 4                     # 88.9 BPM, outro lands on bar 7
    t_all = np.arange(n) / sr
    def note(f, t0, dur, amp, pan=0.0, kind="ep"):
        i0 = int(t0 * sr); L = int(min(dur + 1.6, DUR - t0) * sr)
        if L <= 0: return
        t = np.arange(L) / sr
        if kind == "ep":
            env = np.minimum(t / 0.006, 1) * np.exp(-t / (0.55 + 0.25 * (220 / f)))
            s = np.sin(2 * np.pi * f * t + 0.9 * np.exp(-t / 0.25) * np.sin(2 * np.pi * 2 * f * t))
            s += 0.18 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / 0.2)
        elif kind == "bell":
            env = np.minimum(t / 0.003, 1) * np.exp(-t / 0.9)
            s = np.sin(2 * np.pi * f * t + 1.6 * np.exp(-t / 0.4) * np.sin(2 * np.pi * 3.5 * f * t))
        else:  # bass
            env = np.minimum(t / 0.01, 1) * np.exp(-t / 0.9)
            s = np.sin(2 * np.pi * f * t) + 0.15 * np.sin(4 * np.pi * f * t)
        s = s * env * amp
        out[i0:i0 + L, 0] += s * (1 - pan) * 0.5 * 2 ** 0.5 / 1.414 * 1.4
        out[i0:i0 + L, 1] += s * (1 + pan) * 0.5 * 2 ** 0.5 / 1.414 * 1.4
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    prog = [[53, 57, 60, 64, 67], [50, 53, 57, 60, 64], [46, 50, 53, 57, 60], [48, 52, 55, 57, 62]]
    roots = [41, 38, 34, 36]
    mel = [[72, 76, 79, 76, 74, 72, 69, 72], [69, 72, 76, 74, 72, 69, 67, 69],
           [70, 74, 77, 74, 72, 70, 69, 70], [72, 74, 76, 79, 76, 74, 72, 74]]
    for b in range(7):
        t0 = b * bar; ch = prog[b % 4]
        if t0 >= OUTRO: break
        for k, m in enumerate(ch):                          # strummed chord
            note(hz(m), t0 + k * 0.018, bar, 0.075, pan=(k - 2) * 0.15)
            note(hz(m), t0 + 2 * beat + k * 0.012, bar / 2, 0.04, pan=(k - 2) * 0.15)
        note(hz(roots[b % 4]), t0, bar * 0.9, 0.22, kind="bass")
        note(hz(roots[b % 4] + 7), t0 + 2.5 * beat, beat, 0.10, kind="bass")
        if b >= 1:                                          # little bell melody
            for k, m in enumerate(mel[b % 4]):
                if (k in (1, 5) and b % 2 == 0): continue
                note(hz(m + 12), t0 + k * beat / 2, beat / 2, 0.05, pan=0.35 if k % 2 else -0.35, kind="bell")
    # drums from bar 2 to outro
    rng = np.random.default_rng(7)
    def kick(t0, amp=0.55):
        i0 = int(t0 * sr); L = int(0.35 * sr); t = np.arange(L) / sr
        f = 48 + 90 * np.exp(-t / 0.035); ph = 2 * np.pi * np.cumsum(f) / sr
        s = np.sin(ph) * np.exp(-t / 0.13) * amp; out[i0:i0 + L] += s[:, None]
    def hat(t0, amp=0.05, dec=0.03):
        i0 = int(t0 * sr); L = int(0.12 * sr); t = np.arange(L) / sr
        s = rng.standard_normal(L); s = np.diff(np.concatenate([[0], s]))
        s = s * np.exp(-t / dec) * amp; out[i0:i0 + L, 0] += s * 0.8; out[i0:i0 + L, 1] += s
    def snap(t0, amp=0.16):
        i0 = int(t0 * sr); L = int(0.25 * sr); t = np.arange(L) / sr
        s = rng.standard_normal(L) * np.exp(-t / 0.05) + 0.6 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.04)
        out[i0:i0 + L] += (s * amp)[:, None]
    t = bar
    while t < OUTRO - 0.01:
        k = round((t - bar) / beat)
        if k % 4 in (0,): kick(t)
        if k % 4 == 2: kick(t + beat / 2, 0.4)
        if k % 4 in (1, 3): snap(t)
        hat(t + beat / 2); hat(t, 0.025)
        t += beat
    # outro: sparkle arpeggio + final chord
    for k, m in enumerate([77, 81, 84, 88, 91, 96]):
        note(hz(m), OUTRO + 0.02 + k * 0.07, 1.0, 0.06, pan=(k - 2.5) * 0.25, kind="bell")
    for k, m in enumerate([53, 57, 60, 64, 67, 72]):
        note(hz(m), OUTRO + k * 0.025, 3.5, 0.07, pan=(k - 2.5) * 0.15)
    note(hz(29), OUTRO, 3.0, 0.25, kind="bass")
    # reverb (exponential-noise IR) + gentle master fade
    ir_n = int(sr * 1.9); ir_t = np.arange(ir_n) / sr
    for c in range(2):
        ir = rng.standard_normal(ir_n) * np.exp(-ir_t / 0.45); ir[0] = 0
        L = n + ir_n; F = 1 << (L - 1).bit_length()
        wet = np.fft.irfft(np.fft.rfft(out[:, c], F) * np.fft.rfft(ir, F), F)[:n]
        out[:, c] = out[:, c] + 0.012 * wet
    fade = np.clip((DUR - t_all) / 1.4, 0, 1) * np.clip(t_all / 0.05, 0, 1)
    out *= fade[:, None]; out /= np.abs(out).max() * 1.12
    import wave
    with wave.open(path_wav, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((out * 32767).astype("<i2").tobytes())

# ---------------------------------------------------------------- compose
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src"); ap.add_argument("out")
    ap.add_argument("--handle", default="@URVLIFESTYLESTORE")
    ap.add_argument("--preview", action="store_true", help="only write a contact sheet")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    handle = a.handle.upper()

    top = still_panel(f"{a.src}/p37.mp4", 4.30, center=(204, 384), zoom0=1.18, zoom1=1.32)
    mid = video_panel(f"{a.src}/p35.mp4", (0, 372, 480, 284), 0, 44, 0.45)
    bot = video_panel(f"{a.src}/p36.mp4", (0, 232, 480, 284), 32, 104, 0.55)

    lab_star = label("THE STAR", "⭐")
    lab_pend = label("THE PENDANT", "✨")
    lab_chain = label("THE CHAIN")
    ig_s_w, ig_s_g = ig_logo(48, "white"), ig_logo(48, "grad")
    ig_s_w, pad_s = shadowed(ig_s_w, 4, 110, (0, 2)); ig_s_g, _ = shadowed(ig_s_g, 4, 60, (0, 2))
    ig_b_w, ig_b_g = ig_logo(170, "white"), ig_logo(170, "grad")
    h_small = text_img(handle, 22, (255, 255, 255), squeeze=0.92, track=1)
    h_small, _ = shadowed(h_small, 3, 120, (0, 1))
    h_big = text_img(handle, 38, (255, 255, 255), squeeze=0.92, track=1)

    def frame(t):
        canvas = np.zeros((H, W, 3), np.float32)
        canvas[0:PH] = top(t)
        m = mid(t) * ease_io((t - 0.15) / 1.6)              # middle panel fades up from black
        canvas[PH:2 * PH] = m
        canvas[2 * PH:] = bot(t)
        img = Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8)).convert("RGBA")

        # labels slide in
        def lab(im, x, y, t0, anchor, dx):
            k = ease_out((t - t0) / 0.6)
            paste(img, im, x + dx * (1 - k), y, alpha=k, anchor=anchor)
        lab(lab_star, 985, PH - 72, 0.10, "rm", 30)
        lab(lab_pend, 42, 2 * PH - 52, 1.20, "lm", -30)
        lab(lab_chain, 720, 2 * PH + 66, 0.35, "lm", 30)

        # small IG badge above the star label: pulses white <-> gradient
        if t < OUTRO + 0.4:
            k = 0.5 - 0.5 * np.cos(2 * np.pi * max(t - 1.0, 0) / 3.0)
            b = blend_logo(ig_s_w, ig_s_g, k)
            a0 = ease_out((t - 0.6) / 0.5)
            paste(img, b, 985 - 48 - pad_s + 4, PH - 160 - pad_s, alpha=a0)
        # small IG badge + handle in middle panel (bottom-left), like the reference
        if 9.4 < t < OUTRO + 0.4:
            a1 = ease_out((t - 9.4) / 0.5)
            k = 0.5 - 0.5 * np.cos(2 * np.pi * (t - 9.4) / 3.0)
            paste(img, blend_logo(ig_s_w, ig_s_g, k), 42 - pad_s, 2 * PH - 168 - pad_s, alpha=a1, scale=1.0)
            paste(img, h_small, 42 - 9, 2 * PH - 108, alpha=a1)

        # outro: dim everything, big logo + handle centred
        if t >= OUTRO:
            u = t - OUTRO
            dim = 0.64 * ease_io(u / 0.35)
            arr = np.asarray(img, np.float32); arr[..., :3] = arr[..., :3] * (1 - dim) + np.array([12, 12, 16]) * dim
            img = Image.fromarray(arr.astype(np.uint8), "RGBA")
            sc = back_out(u / 0.5) if u < 0.5 else 1.0
            gk = ease_io((u - 0.35) / 0.4) * (1 - ease_io((u - 2.3) / 0.4))
            paste(img, blend_logo(ig_b_w, ig_b_g, gk), W / 2, 905, alpha=ease_out(u / 0.2), scale=max(sc, 0.01), anchor="mm")
            ka = ease_out((u - 0.25) / 0.5)
            paste(img, h_big, W / 2, 1100 + 14 * (1 - ka), alpha=ka, anchor="mm")
        # final fade to black over the last 0.4 s
        if t > DUR - 0.4:
            arr = np.asarray(img, np.float32); arr[..., :3] *= max(0.0, (DUR - t) / 0.4)
            img = Image.fromarray(arr.astype(np.uint8), "RGBA")
        return img.convert("RGB")

    if a.preview:
        ts = [0.2, 0.8, 1.6, 4, 8, 10.5, 15.9, 16.4, 16.8, 18, 19.0, 19.8]
        th = [frame(t).resize((270, 480)) for t in ts]
        sheet = Image.new("RGB", (270 * 6, 480 * 2), "black")
        for i, im in enumerate(th): sheet.paste(im, ((i % 6) * 270, (i // 6) * 480))
        sheet.save(f"{a.out}/preview_sheet.png")
        for t in (4, 17.5): frame(t).save(f"{a.out}/frame_{t}.png")
        return

    wav = f"{a.out}/music.wav"; music(wav)
    silent = f"{a.out}/star-necklace-reel_no-music.mp4"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                          "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p",
                          "-movflags", "+faststart", silent], stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)):
        p.stdin.write(frame(i / FPS).tobytes())
        if i % 60 == 0: print(f"frame {i}/{int(DUR*FPS)}", file=sys.stderr)
    p.stdin.close(); p.wait()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", silent, "-i", wav, "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100",
                    "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
                    f"{a.out}/star-necklace-reel.mp4"], check=True)
    print("done")

if __name__ == "__main__":
    main()
