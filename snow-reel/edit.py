#!/usr/bin/env python3
"""Snow reel — rebuilds the reference edit (14.03 s, 1080x1378, 30 fps) from three clips.

Timeline (matches the reference frame for frame):
  0.00–4.93  shot 1, swing, real speed
  4.93–5.40  shot 2 opens: 4-frame insert, then zoom-blur smear + powder white-out
  5.40–7.43  shot 2, carve, half-speed slow motion (frame-interpolated)
  7.43       hidden cut inside a powder cloud (white fog dip) into shot 3
  7.43–10.00 shot 3, follow shot, real speed
  10.00–14.03 freeze on the last frame, dimmed to ~32 %, Instagram-style end card:
             glyph pops in, handle fades in at 10.2 s, glyph cycles a gradient 10.5–12.8 s
  watermark: small glyph + handle, 40 % opacity, top-right, jumps to lower-left at 9.5 s
  audio:     optional music bed cut hard at 9.8 s, impact hit at 10.08 s, silence from ~11.5 s

usage:
  python3 edit.py --shot1 swing.mp4 --shot2 carve.mp4 --shot3 follow.mp4 --handle @yourname \
                  [--music track.mp3] [--in1 0] [--in2 0] [--in3 0] [--out snow_reel.mp4]
  --inN  seconds to skip at the start of each clip (pick the take's best moment)
"""
import argparse, math, os, shutil, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1080, 1378, 30
N = 421                                   # 14.03 s
F_CUT1, F_SLOW, F_CUT2, F_FREEZE = 148, 162, 223, 300
WM_JUMP = 285                             # 9.5 s

def font(size, bold=True):
    for p in ("/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
              "/System/Library/Fonts/Supplemental/Arial Bold.ttf", "C:/Windows/Fonts/arialbd.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

NORM = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1"

def frames(path, start, count, slow=False):
    """Yield `count` RGB frames from `path` starting at `start` s (optionally 0.5x slow motion)."""
    if slow:
        vf = f"{NORM},minterpolate=fps={FPS*2}:mi_mode=mci:mc_mode=aobmc:vsbmc=1,setpts=2*PTS,fps={FPS}"
        dur = count / FPS / 2 + 0.2
    else:
        vf = f"{NORM},fps={FPS}"
        dur = count / FPS + 0.2
    cmd = ["ffmpeg", "-v", "error", "-ss", f"{start:.3f}", "-t", f"{dur:.3f}", "-i", path,
           "-vf", vf, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    size, last = W * H * 3, None
    for _ in range(count):
        buf = p.stdout.read(size)
        if len(buf) == size:
            last = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
        if last is None:
            sys.exit(f"could not read frames from {path} at {start:.2f}s — is the clip long enough?")
        yield last                               # repeats the last frame if the clip runs short
    p.stdout.close(); p.wait()

def bell(f, centre, width):
    return math.exp(-((f - centre) / width) ** 2)

def zoom_blur(a, k, n=8):
    """Radial smear toward the centre (the whip/zoom look of the first transition)."""
    if k < 0.005:
        return a
    im = Image.fromarray(a)
    acc = np.zeros((H, W, 3), np.float32)
    for i in range(n):
        s = 1 + k * i / (n - 1)
        vw, vh = W / s, H / s
        box = ((W - vw) / 2, (H - vh) / 2 + vh * 0.04 * k * i / n, (W + vw) / 2, (H + vh) / 2 + vh * 0.04 * k * i / n)
        box = (box[0], max(0, box[1]), box[2], min(H, box[3]))
        acc += np.asarray(im.resize((W, H), Image.BILINEAR, box=box), np.float32)
    return (acc / n).astype(np.uint8)

_rng = np.random.default_rng(3)
CLOUD = np.asarray(Image.fromarray((_rng.random((H // 8, W // 8)) * 255).astype(np.uint8))
                   .resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(40)), np.float32) / 255
CLOUD = (CLOUD - CLOUD.min()) / (CLOUD.max() - CLOUD.min() + 1e-6)

def powder(a, w, drift=0):
    """Blend toward a cloudy snow-white (not flat white) so it reads as spray on the lens."""
    if w < 0.005:
        return a
    cl = np.roll(CLOUD, int(drift), axis=0)
    m = np.clip(0.55 + 0.9 * cl, 0, 1)[..., None] * w
    white = np.array([244, 247, 252], np.float32)
    return (a.astype(np.float32) * (1 - m) + white * m).clip(0, 255).astype(np.uint8)

def glyph(size, stroke):
    """Instagram-style camera glyph as an L mask."""
    ss = 4
    S, st = size * ss, stroke * ss
    m = Image.new("L", (S, S), 0)
    d = ImageDraw.Draw(m)
    d.rounded_rectangle([st / 2, st / 2, S - st / 2, S - st / 2], radius=S * 0.28, outline=255, width=st)
    r = S * 0.22
    d.ellipse([S / 2 - r, S / 2 - r, S / 2 + r, S / 2 + r], outline=255, width=st)
    dr = S * 0.055
    d.ellipse([S * 0.75 - dr, S * 0.25 - dr, S * 0.75 + dr, S * 0.25 + dr], fill=255)
    return m.resize((size, size), Image.LANCZOS)

IG_STOPS = np.array([[254, 218, 117], [250, 126, 30], [214, 41, 118], [150, 47, 191], [79, 91, 213]], np.float32)

def gradient_fill(size, phase):
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32) / size
    t = ((xx * 0.5 + (1 - yy) * 0.5) + phase) % 1.0 * (len(IG_STOPS) - 1)
    i = np.floor(t).astype(int); f = (t - i)[..., None]
    j = np.minimum(i + 1, len(IG_STOPS) - 1)
    return IG_STOPS[i] * (1 - f) + IG_STOPS[j] * f

def overlay(a, rgb, alpha, x, y):
    """Composite rgb (h,w,3 float) with alpha (h,w in 0..1) onto frame a at x,y."""
    h, w = alpha.shape
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(W, x + w), min(H, y + h)
    if x1 <= x0 or y1 <= y0:
        return a
    a = a.astype(np.float32)
    al = alpha[y0 - y:y1 - y, x0 - x:x1 - x][..., None]
    src = rgb[y0 - y:y1 - y, x0 - x:x1 - x] if rgb.ndim == 3 else rgb
    a[y0:y1, x0:x1] = a[y0:y1, x0:x1] * (1 - al) + src * al
    return a.clip(0, 255).astype(np.uint8)

def text_mask(txt, size):
    f = font(size)
    w = int(f.getlength(txt)) + 8
    m = Image.new("L", (w, size + 16), 0)
    ImageDraw.Draw(m).text((4, 4), txt, font=f, fill=255)
    return np.asarray(m, np.float32) / 255

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--shot1", required=True); ap.add_argument("--shot2", required=True); ap.add_argument("--shot3", required=True)
    ap.add_argument("--handle", default="@yourhandle"); ap.add_argument("--music")
    ap.add_argument("--in1", type=float, default=0); ap.add_argument("--in2", type=float, default=0); ap.add_argument("--in3", type=float, default=0)
    ap.add_argument("--out", default="snow_reel.mp4"); ap.add_argument("--no-watermark", action="store_true")
    o = ap.parse_args()
    handle = o.handle.upper()

    # pre-render overlays
    g_big = np.asarray(glyph(150, 11), np.float32) / 255
    g_wm = np.asarray(glyph(30, 3), np.float32) / 255
    t_big = text_mask(handle, 34)
    t_wm = text_mask(handle, 15)

    tmp = tempfile.mkdtemp()
    video = os.path.join(tmp, "v.mp4")
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                            "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "18",
                            "-pix_fmt", "yuv420p", video], stdin=subprocess.PIPE)

    def emit(a, fi):
        if not o.no_watermark and fi < F_FREEZE:
            if fi < WM_JUMP:
                gx, gy = W - 60 - t_wm.shape[1] // 2, 330
            else:
                gx, gy = 90, int(H * 0.64)
            a = overlay(a, np.float32(255), g_wm * 0.42, gx - 15, gy - 34)
            a = overlay(a, np.float32(255), t_wm * 0.42, gx - t_wm.shape[1] // 2, gy + 2)
        enc.stdin.write(np.ascontiguousarray(a).tobytes())

    fi = 0
    # 1) swing
    for a in frames(o.shot1, o.in1, F_CUT1):
        emit(a, fi); fi += 1
    # 2) insert + zoom-blur white-out (real speed), 14 frames
    for k, a in enumerate(frames(o.shot2, o.in2, F_SLOW - F_CUT1)):
        if k >= 4:
            a = zoom_blur(a, 0.22 * bell(fi, 155, 4.5))
            a = powder(a, 0.92 * bell(fi, 158, 3.2), drift=k * 25)
        emit(a, fi); fi += 1
    # 3) carve, half speed, with the hidden cut's white-out building at the end
    slow_start = o.in2 + (F_SLOW - F_CUT1) / FPS
    last = None
    for a in frames(o.shot2, slow_start, F_CUT2 - F_SLOW, slow=True):
        a = powder(a, 0.35 * bell(fi, F_SLOW, 3) + 0.95 * bell(fi, F_CUT2 - 0.5, 4.5), drift=fi * 6)
        emit(a, fi); fi += 1
    # 4) follow shot, coming out of the powder cloud
    for a in frames(o.shot3, o.in3, F_FREEZE - F_CUT2):
        a = powder(a, 0.95 * bell(fi, F_CUT2 - 0.5, 4.5), drift=fi * 6)
        emit(a, fi); fi += 1
        last = a
    # 5) freeze + end card
    base = (last.astype(np.float32) * 0.34).astype(np.uint8)
    cx, cy = W // 2, int(H * 0.445)
    for k in range(N - F_FREEZE):
        t = k / FPS
        a = base.copy()
        # pop-in: 0.6 -> 1.08 -> 1.0 over 0.25 s
        u = min(1, t / 0.25)
        sc = 0.6 + 0.48 * math.sin(u * math.pi / 2) if u < 1 else 1.0
        if 0.25 <= t < 0.4:
            sc = 1.08 - 0.08 * (t - 0.25) / 0.15
        elif t >= 0.4:
            sc = 1.0
        size = max(8, int(150 * sc))
        gm = np.asarray(Image.fromarray((g_big * 255).astype(np.uint8)).resize((size, size), Image.LANCZOS), np.float32) / 255
        # gradient cycle 10.5–12.8 s (t 0.5–2.8), white before/after
        gw = min(1, max(0, (t - 0.5) / 0.25)) * min(1, max(0, (2.8 - t) / 0.25))
        col = gradient_fill(size, t * 0.35) * gw + 255 * (1 - gw)
        a = overlay(a, col, gm * min(1, t / 0.08), cx - size // 2, cy - size // 2)
        ta = min(1, max(0, (t - 0.2) / 0.12))
        if ta > 0:
            a = overlay(a, np.float32(255), t_big * ta, cx - t_big.shape[1] // 2, cy + 98)
        emit(a, F_FREEZE + k)
    enc.stdin.close(); enc.wait()

    # audio: music bed to 9.8 s (hard cut), synthesized impact at 10.08 s
    impact = os.path.join(tmp, "impact.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i",
                    "aevalsrc='0.9*sin(2*PI*(52+90*exp(-14*t))*t)*exp(-3.2*t)+0.35*(random(0)*2-1)*exp(-9*t)':s=48000:d=1.6",
                    "-af", "lowpass=f=2600,highpass=f=28,aformat=channel_layouts=stereo,volume=0.8", impact], check=True)
    inputs = ["-i", video, "-i", impact]
    filt = "[1:a]adelay=10080|10080,apad[imp]"
    mix = "[imp]"
    if o.music:
        inputs += ["-i", o.music]
        filt += ";[2:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:9.8,afade=t=out:st=9.78:d=0.02,loudnorm=I=-14:TP=-1.5,apad[mus]"
        mix = "[mus][imp]"
        filt += f";{mix}amix=inputs=2:duration=longest:normalize=0[a]"
    else:
        filt += ";[imp]anull[a]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", filt, "-map", "0:v", "-map", "[a]",
                    "-t", f"{N / FPS:.3f}", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", o.out],
                   check=True)
    shutil.rmtree(tmp)
    print("done ->", o.out)

if __name__ == "__main__":
    main()
