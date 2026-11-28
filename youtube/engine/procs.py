"""Procedural flat-2D scenes (no image files needed). Each returns an RGB image of
size (CW, CH) = 1.25x output so the renderer's Ken Burns crop can move over it.
Style: flat colours, bold black outlines, fog, palette from the style bible."""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

CW, CH = 2400, 1350
INK = (10, 12, 18)
NAVY = (14, 26, 43); TEAL = (40, 84, 96); CHAR = (30, 31, 36); PURP = (59, 47, 74)
AMBER = (217, 164, 65); RED = (200, 16, 46); ORANGE = (232, 117, 42); PALE = (242, 226, 160)
CREAM = (232, 222, 196)

_cache = {}
def cached(key, fn):
    if key not in _cache: _cache[key] = fn()
    return _cache[key]

def vgrad(top, bot, w=CW, h=CH):
    g = np.linspace(0, 1, h)[:, None, None]
    a = (np.array(top)[None, None, :] * (1 - g) + np.array(bot)[None, None, :] * g)
    return Image.fromarray(np.repeat(a, w, 1).astype(np.uint8)).convert("RGBA")

def glow(size, xy, r, col, alpha):
    l = Image.new("RGBA", size, (0, 0, 0, 0))
    ImageDraw.Draw(l).ellipse([xy[0] - r, xy[1] - r, xy[0] + r, xy[1] + r], fill=col + (int(alpha),))
    return l.filter(ImageFilter.GaussianBlur(r * 0.6))

def fog_layer(seed, col=(150, 175, 190), alpha=70):
    rnd = random.Random(seed)
    l = Image.new("RGBA", (CW * 2, CH), (0, 0, 0, 0)); d = ImageDraw.Draw(l)
    for _ in range(40):
        x = rnd.uniform(0, CW * 2); y = rnd.uniform(CH * 0.45, CH); rx = rnd.uniform(200, 600); ry = rnd.uniform(40, 120)
        d.ellipse([x - rx, y - ry, x + rx, y + ry], fill=col + (rnd.randint(alpha // 3, alpha),))
    return l.filter(ImageFilter.GaussianBlur(60))

def drift(base, layer, t, speed):
    off = int((t * speed) % CW)
    base.alpha_composite(layer.crop((off, 0, off + CW, CH)))

def rain(base, t, n=220, seed=3, alpha=60):
    rnd = random.Random(seed); d = ImageDraw.Draw(base)
    for i in range(n):
        x = (rnd.uniform(0, CW) + t * 120) % CW; y = (rnd.uniform(0, CH) + t * 1400 + i * 37) % CH
        d.line([(x, y), (x - 8, y + 38)], fill=(180, 200, 215, alpha), width=2)

# ------------------------------------------------------------------ 1 clock
def clock(t, T, from_min=32.6, to_min=33, click_at=1.0, **_):
    def static():
        im = vgrad((22, 30, 44), (8, 12, 20))
        d = ImageDraw.Draw(im)
        cx, cy, R = CW / 2, CH / 2, 470
        d.ellipse([cx - R - 40, cy - R - 40, cx + R + 40, cy + R + 40], fill=(70, 46, 28), outline=INK, width=12)
        d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=CREAM, outline=INK, width=10)
        for i in range(60):
            a = math.radians(i * 6); L = 60 if i % 5 == 0 else 24; w = 12 if i % 5 == 0 else 5
            d.line([(cx + (R - 30) * math.sin(a), cy - (R - 30) * math.cos(a)),
                    (cx + (R - 30 - L) * math.sin(a), cy - (R - 30 - L) * math.cos(a))], fill=INK, width=w)
        return im
    im = cached("clock", static).copy()
    d = ImageDraw.Draw(im); cx, cy = CW / 2, CH / 2
    k = min(1, max(0, (t - click_at) / 0.12)); over = math.sin(min(1, max(0, (t - click_at) / 0.4)) * math.pi) * 0.15
    m = from_min + (to_min - from_min) * k + (over if t > click_at else 0)
    h = 3 + m / 60
    for ang, L, w in [(h * 30, 260, 26), (m * 6, 390, 16)]:
        a = math.radians(ang)
        d.line([(cx, cy), (cx + L * math.sin(a), cy - L * math.cos(a))], fill=INK, width=w)
    s = math.radians((t * 6) * 6)
    d.line([(cx, cy), (cx + 420 * math.sin(s), cy - 420 * math.cos(s))], fill=RED, width=6)
    d.ellipse([cx - 26, cy - 26, cx + 26, cy + 26], fill=INK)
    im.alpha_composite(glow(im.size, (cx + 260, cy - 240), 220, ORANGE, 90 + 40 * math.sin(t * 3)))
    return im

# ------------------------------------------------------------------ 2 phone on console
def _console_base():
    im = vgrad((24, 32, 46), (10, 14, 22))
    d = ImageDraw.Draw(im)
    d.polygon([(0, CH * 0.55), (CW, CH * 0.48), (CW, CH), (0, CH)], fill=(52, 36, 26), outline=INK)
    d.line([(0, CH * 0.55), (CW, CH * 0.48)], fill=INK, width=10)
    im.alpha_composite(glow(im.size, (CW * 0.82, CH * 0.2), 260, AMBER, 110))
    return im

def phone(t, T, ring=False, **_):
    im = cached("console", _console_base).copy(); d = ImageDraw.Draw(im)
    # landline body
    shake = (math.sin(t * 60) * 6) if ring and (t % 1.2) < 0.6 else 0
    bx, by = CW * 0.38 + shake, CH * 0.56
    d.rounded_rectangle([bx, by, bx + 620, by + 300], radius=60, fill=(28, 28, 32), outline=INK, width=10)
    d.rounded_rectangle([bx - 40, by - 110, bx + 660, by + 10], radius=70, fill=(36, 36, 42), outline=INK, width=10)
    # caller id screen
    on = 0.75 + 0.25 * math.sin(t * 2)
    d.rounded_rectangle([bx + 180, by + 60, bx + 440, by + 150], radius=10, fill=(int(40 + 60 * on), int(90 + 90 * on), int(140 + 100 * on)), outline=INK, width=6)
    im.alpha_composite(glow(im.size, (bx + 310, by + 105), 160, (90, 170, 255), 90 * on))
    for i in range(3):
        for j in range(3):
            d.rounded_rectangle([bx + 210 + j * 70, by + 175 + i * 38, bx + 250 + j * 70, by + 200 + i * 38], radius=6, fill=(60, 60, 66), outline=INK, width=3)
    _lights(d, im, t, x0=CW * 0.08, y0=CH * 0.74, n=8, live=[2], blink=True, size=34)
    return im

def _lights(d, im, t, x0, y0, n, live, blink, size, all_on_at=None, rows=1, gap=110):
    rnd = random.Random(7)
    for r in range(rows):
        for i in range(n):
            x = x0 + i * gap; y = y0 + r * gap * 0.8
            idx = r * n + i
            on = idx in live and (not blink or (t * 2.2) % 1 < 0.6)
            col = (60, 30, 30)
            if on: col = RED
            if all_on_at is not None:
                start = all_on_at + rnd.uniform(0, 5.0)
                if t > start and ((t * (1.5 + rnd.random() * 2)) % 1) < 0.65:
                    col = RED if rnd.random() < 0.5 else AMBER
            d.ellipse([x - size, y - size, x + size, y + size], fill=col, outline=INK, width=6)
            if col != (60, 30, 30):
                im.alpha_composite(glow(im.size, (x, y), size * 2.2, col, 120))
                d = ImageDraw.Draw(im)
    return d

def console(t, T, mode="one", **_):
    im = vgrad((30, 34, 44), (12, 14, 20)); d = ImageDraw.Draw(im)
    d.rectangle([0, CH * 0.25, CW, CH * 0.9], fill=(40, 42, 50), outline=INK, width=12)
    for i in range(12):
        x = 180 + i * 180
        d.rectangle([x - 18, CH * 0.55, x + 18, CH * 0.85], fill=(20, 20, 24), outline=INK, width=4)
        d.rounded_rectangle([x - 40, CH * (0.62 + 0.15 * abs(math.sin(i * 1.7))), x + 40, CH * (0.66 + 0.15 * abs(math.sin(i * 1.7)))], radius=8, fill=(200, 200, 200), outline=INK, width=5)
    if mode == "one":
        _lights(d, im, t, x0=180, y0=CH * 0.38, n=12, live=[2], blink=True, size=40, gap=180)
    else:
        _lights(d, im, t, x0=180, y0=CH * 0.36, n=12, live=[], blink=True, size=36, gap=180, all_on_at=0.3, rows=2)
    return im

# ------------------------------------------------------------------ 4 Lucknow skyline
def _dome(d, x, base, w, h, col):
    d.rectangle([x - w / 2, base - h * 0.45, x + w / 2, base], fill=col, outline=INK, width=6)
    d.pieslice([x - w / 2, base - h * 0.45 - w / 2, x + w / 2, base - h * 0.45 + w / 2], 180, 360, fill=col, outline=INK, width=6)
    d.line([(x, base - h * 0.45 - w / 2), (x, base - h * 0.45 - w / 2 - 40)], fill=INK, width=6)

def _minaret(d, x, base, h, col):
    d.rectangle([x - 18, base - h, x + 18, base], fill=col, outline=INK, width=5)
    d.pieslice([x - 26, base - h - 26, x + 26, base - h + 26], 180, 360, fill=col, outline=INK, width=5)

def _skyline_layers():
    layers = []
    for li, (col, base, seed) in enumerate([((34, 44, 66), CH * 0.72, 1), ((24, 30, 46), CH * 0.82, 2), ((14, 18, 28), CH * 0.94, 3)]):
        l = Image.new("RGBA", (CW * 2, CH), (0, 0, 0, 0)); d = ImageDraw.Draw(l); rnd = random.Random(seed)
        x = 0
        while x < CW * 2:
            w = rnd.uniform(120, 300); kind = rnd.random()
            if kind < 0.3: _dome(d, x + w / 2, base, w, rnd.uniform(260, 420), col)
            elif kind < 0.45: _minaret(d, x + w / 2, base, rnd.uniform(300, 520), col)
            else:
                hh = rnd.uniform(120, 300); d.rectangle([x, base - hh, x + w, base], fill=col, outline=INK, width=6)
            x += w + rnd.uniform(-20, 40)
        d.rectangle([0, base, CW * 2, CH], fill=col)
        layers.append(l)
    return layers

def skyline(t, T, windows=False, **_):
    im = cached("sky", lambda: vgrad((10, 18, 34), (40, 52, 74))).copy()
    d = ImageDraw.Draw(im)
    im.alpha_composite(glow(im.size, (CW * 0.75, CH * 0.2), 160, PALE, 120))
    d.ellipse([CW * 0.75 - 90, CH * 0.2 - 90, CW * 0.75 + 90, CH * 0.2 + 90], fill=PALE, outline=INK, width=6)
    layers = cached("skyl", _skyline_layers)
    for i, l in enumerate(layers):
        drift(im, l, t, 6 + i * 10)
        if windows and i == 2:
            rnd = random.Random(11); d = ImageDraw.Draw(im)
            for k in range(140):
                x = rnd.uniform(40, CW - 40); y = rnd.uniform(CH * 0.8, CH * 0.97)
                if t > rnd.uniform(0.2, T * 0.9):
                    d.rectangle([x, y, x + 26, y + 34], fill=AMBER, outline=INK, width=3)
    drift(im, cached("fog1", lambda: fog_layer(5)), t, 40)
    rain(im, t, alpha=35)
    return im

# ------------------------------------------------------------------ 6 corridor
def _corridor_base():
    im = vgrad((20, 26, 36), (8, 10, 16)); d = ImageDraw.Draw(im)
    vx, vy = CW / 2, CH * 0.46; fw, fh = 300, 360
    far = [vx - fw / 2, vy - fh / 2, vx + fw / 2, vy + fh / 2]
    d.polygon([(0, CH), (CW, CH), (far[2], far[3]), (far[0], far[3])], fill=(46, 40, 38), outline=INK)
    d.polygon([(0, 0), (far[0], far[1]), (far[0], far[3]), (0, CH)], fill=(36, 58, 66), outline=INK)
    d.polygon([(CW, 0), (far[2], far[1]), (far[2], far[3]), (CW, CH)], fill=(30, 50, 58), outline=INK)
    d.polygon([(0, 0), (CW, 0), (far[2], far[1]), (far[0], far[1])], fill=(26, 30, 38), outline=INK)
    d.rectangle(far, fill=(12, 14, 20), outline=INK, width=8)
    for side in (-1, 1):
        for k, depth in enumerate([0.12, 0.38, 0.6]):
            x_out = CW / 2 + side * (CW / 2) * (1 - depth); x_in = CW / 2 + side * (CW / 2) * (1 - depth - 0.12)
            def y_at(x, top):
                f = abs(x - CW / 2) / (CW / 2)
                return (vy - fh / 2) * (1 - f) if top else CH - (CH - (vy + fh / 2)) * (1 - f)
            yt_o, yb_o, yt_i, yb_i = y_at(x_out, 1) + 120 * (1 - depth), y_at(x_out, 0), y_at(x_in, 1) + 120 * (1 - depth - 0.12), y_at(x_in, 0)
            d.polygon([(x_out, yt_o), (x_in, yt_i), (x_in, yb_i), (x_out, yb_o)], fill=(64, 46, 34), outline=INK, width=6)
    for i in range(10):  # floor boards
        f = i / 10
        d.line([(CW / 2 - fw / 2 + (i - 5) * 30, far[3]), (CW / 2 + (i - 5) * 260, CH)], fill=(30, 26, 24), width=4)
    return im

def corridor(t, T, figure=True, **_):
    im = cached("corr", _corridor_base).copy(); d = ImageDraw.Draw(im)
    flick = (math.sin(t * 23) + math.sin(t * 7.3) * 0.8 + math.sin(t * 41)) > 0.4
    tube_on = flick or (t % 3) > 0.7
    d.rectangle([CW / 2 - 220, 70, CW / 2 + 220, 100], fill=(200, 240, 230) if tube_on else (60, 70, 70), outline=INK, width=6)
    if tube_on:
        im.alpha_composite(glow(im.size, (CW / 2, 150), 420, (150, 210, 200), 70))
    if figure and not tube_on:
        d = ImageDraw.Draw(im); fx, fy = CW / 2, CH * 0.62
        d.ellipse([fx - 26, fy - 230, fx + 26, fy - 170], fill=(5, 5, 8))
        d.polygon([(fx - 60, fy), (fx - 30, fy - 175), (fx + 30, fy - 175), (fx + 60, fy)], fill=(5, 5, 8))
        im.alpha_composite(glow(im.size, (fx - 10, fy - 205), 10, PALE, 255)); im.alpha_composite(glow(im.size, (fx + 12, fy - 205), 10, PALE, 255))
    drift(im, cached("fog2", lambda: fog_layer(9, alpha=55)), t, 25)
    if not tube_on:
        dark = Image.new("RGBA", im.size, (0, 0, 0, 110)); im.alpha_composite(dark)
    return im

PROCS = {"clock": clock, "phone": phone, "console": console, "skyline": skyline, "corridor": corridor}

def frame(name, t, T, **kw):
    return PROCS[name](t, T, **kw).convert("RGB")
