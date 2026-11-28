#!/usr/bin/env python3
"""2D documentary renderer: timeline (python module) -> MP4.

    python3 render.py ../ep01-bhangarh/part1.py out.mp4 [--audio vo.mp3] [--preview 12.5]

Each timeline module defines SCENES: a list of dicts with 'dur' (seconds), 'type'
and type params, plus optional 'overlays'. Missing illustrations render as labelled
placeholders, so the cut can be timed before the art exists.
"""
import importlib.util, math, os, subprocess, sys, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1920, 1080
FPS = int(os.environ.get("FPS", 30))
HERE = os.path.dirname(os.path.abspath(__file__))
FONT_DIR = os.path.join(HERE, "fonts")

# palette (style bible)
NAVY = (12, 22, 34)
TEAL = (70, 120, 128)
SLATE = (38, 56, 70)
SAND = (226, 211, 184)
RED = (196, 30, 36)
WHITE = (240, 234, 222)

_fonts = {}
def font(name, size):
    key = (name, size)
    if key not in _fonts:
        _fonts[key] = ImageFont.truetype(os.path.join(FONT_DIR, name + ".ttf"), size,
                                         layout_engine=ImageFont.Layout.RAQM)
    return _fonts[key]

HEAD = "khand-700"
DISPLAY = "rozha-one-400"
BODY = "noto-sans-devanagari-700"

# ---------------------------------------------------------------- easing
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def ease_out(x): x = clamp(x); return 1 - (1 - x) ** 3
def lerp(a, b, t): return a + (b - a) * t
def win(t, start, dur): return clamp((t - start) / dur) if dur > 0 else float(t >= start)

# ---------------------------------------------------------------- post FX
_rng = np.random.default_rng(7)
GRAIN = [(_rng.normal(0, 1, (H // 2, W // 2)) * 9).astype(np.int16) for _ in range(6)]
yy, xx = np.mgrid[0:H, 0:W]
_d = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
VIGNETTE = np.clip(1.0 - 0.38 * np.clip(_d - 0.45, 0, None) ** 1.4, 0, 1)[..., None].astype(np.float32)
del yy, xx, _d

def post(img, fi):
    a = np.asarray(img.convert("RGB"), dtype=np.float32) * VIGNETTE
    g = GRAIN[(fi // 2) % len(GRAIN)]
    g = np.repeat(np.repeat(g, 2, 0), 2, 1)[..., None]
    return np.clip(a + g, 0, 255).astype(np.uint8)

# ---------------------------------------------------------------- text helpers
def text_layer(txt, fnt, fill=WHITE, shadow=True, stroke=0, stroke_fill=(0, 0, 0)):
    l, t, r, b = fnt.getbbox(txt, stroke_width=stroke)
    pad = 30
    im = Image.new("RGBA", (r - l + pad * 2, b - t + pad * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if shadow:
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
        ImageDraw.Draw(sh).text((pad - l + 4, pad - t + 6), txt, font=fnt, fill=(0, 0, 0, 200),
                                stroke_width=stroke, stroke_fill=(0, 0, 0, 200))
        im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(8)))
        d = ImageDraw.Draw(im)
    d.text((pad - l, pad - t), txt, font=fnt, fill=fill, stroke_width=stroke, stroke_fill=stroke_fill)
    return im

def paste_center(base, layer, cx, cy, alpha=1.0, scale=1.0):
    if alpha <= 0: return
    if scale != 1.0:
        layer = layer.resize((max(1, int(layer.width * scale)), max(1, int(layer.height * scale))), Image.BICUBIC)
    if alpha < 1.0:
        layer = layer.copy(); layer.putalpha(layer.getchannel("A").point(lambda v: int(v * alpha)))
    base.alpha_composite(layer, (int(cx - layer.width / 2), int(cy - layer.height / 2)))

# ---------------------------------------------------------------- images
_img_cache = {}
def load_img(path, label, desc=""):
    if path in _img_cache: return _img_cache[path]
    if path and os.path.exists(path):
        im = Image.open(path).convert("RGB")
        # cover-fit to 16:9 at 1.25x output so Ken Burns never shows edges
        tw, th = int(W * 1.25), int(H * 1.25)
        s = max(tw / im.width, th / im.height)
        im = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
        l, t = (im.width - tw) // 2, (im.height - th) // 2
        im = im.crop((l, t, l + tw, t + th))
    else:
        im = placeholder(label, desc)
    _img_cache[path] = im
    return im

def placeholder(label, desc):
    tw, th = int(W * 1.25), int(H * 1.25)
    g = np.linspace(0, 1, th)[:, None]
    a = np.zeros((th, tw, 3), np.float32)
    for c in range(3): a[..., c] = lerp(SLATE[c], NAVY[c], g)
    im = Image.fromarray(a.astype(np.uint8)).convert("RGBA")
    d = ImageDraw.Draw(im)
    # faint hill + fort silhouette so motion reads
    pts = [(0, th * .78)] + [(x, th * .70 - 60 * math.sin(x / 260) - 40 * math.sin(x / 97)) for x in range(0, tw + 40, 40)] + [(tw, th)]
    d.polygon(pts + [(0, th)], fill=(20, 32, 44))
    for i, x in enumerate(range(int(tw * .35), int(tw * .7), 90)):
        h = 120 + (i % 3) * 50
        d.rectangle([x, th * .62 - h, x + 70, th * .70], fill=(26, 40, 54))
    paste_center(im, text_layer(label, font(HEAD, 110), fill=SAND), tw / 2, th * .40)
    if desc:
        paste_center(im, text_layer(desc[:70], font(BODY, 38), fill=(150, 170, 175)), tw / 2, th * .50)
    paste_center(im, text_layer("PLACEHOLDER · art pending", font(BODY, 30), fill=RED), tw / 2, th * .56)
    return im.convert("RGB")

def kenburns(im, t, z=(1.0, 1.12), pan=((0, 0), (0, 0))):
    """z: zoom start/end (1.0 = full 1.25x canvas fits). pan in -1..1 of free travel."""
    e = ease(t)
    zoom = lerp(z[0], z[1], e)
    cw, ch = im.width / zoom, im.height / zoom
    px = lerp(pan[0][0], pan[1][0], e); py = lerp(pan[0][1], pan[1][1], e)
    cx = im.width / 2 + px * (im.width - cw) / 2
    cy = im.height / 2 + py * (im.height - ch) / 2
    box = (cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2)
    return im.resize((W, H), Image.BICUBIC, box=box).convert("RGBA")

# ---------------------------------------------------------------- map
class IndiaMap:
    # Rajasthan geographic extent used to calibrate SVG coords -> lon/lat (linear, local)
    RJ_LON, RJ_LAT = (69.48, 78.27), (23.06, 30.19)

    def __init__(self, svg_path):
        import svgelements
        svg = svgelements.SVG.parse(svg_path)
        self.states = {}
        for el in svg.elements():
            if isinstance(el, svgelements.Path) and el.id:
                polys = []
                for sub in el.as_subpaths():
                    p = svgelements.Path(sub)
                    n = max(8, int(p.length(error=1e-2) / 1.5))
                    pts = np.array([(q.x, q.y) for q in (p.point(i / n) for i in range(n + 1))])
                    polys.append(pts)
                self.states[el.id] = polys
        rj = np.vstack(self.states["rj"])
        self.rx0, self.ry0 = rj.min(0); self.rx1, self.ry1 = rj.max(0)

    def ll(self, lat, lon):
        x = lerp(self.rx0, self.rx1, (lon - self.RJ_LON[0]) / (self.RJ_LON[1] - self.RJ_LON[0]))
        y = lerp(self.ry1, self.ry0, (lat - self.RJ_LAT[0]) / (self.RJ_LAT[1] - self.RJ_LAT[0]))
        return x, y

_map = None
def get_map():
    global _map
    if _map is None:
        _map = IndiaMap(os.path.join(HERE, "node_modules/@svg-maps/india/india.svg"))
    return _map

def map_frame(sc, t, T):
    m = get_map()
    ss = 2  # supersample
    im = Image.new("RGBA", (W * ss, H * ss), NAVY + (255,))
    d = ImageDraw.Draw(im)
    # camera: list of (time, (lat, lon), units_per_screen_width)
    cams = sc["camera"]
    for i in range(len(cams) - 1):
        if t <= cams[i + 1][0] or i == len(cams) - 2:
            a, b = cams[i], cams[i + 1]; break
    e = ease(win(t, a[0], b[0] - a[0]))
    ax, ay = m.ll(*a[1]); bx, by = m.ll(*b[1])
    # zoom interpolated in log space for constant perceived speed
    span = math.exp(lerp(math.log(a[2]), math.log(b[2]), e))
    cx, cy = lerp(ax, bx, e), lerp(ay, by, e)
    s = W * ss / span
    def tf(pts): return [(float((x - cx) * s + W * ss / 2), float((y - cy) * s + H * ss / 2)) for x, y in pts]
    hi = sc.get("highlight", {})
    for sid, polys in m.states.items():
        fill = (34, 50, 64); line = (78, 110, 120)
        if sid in hi:
            k = ease(win(t, hi[sid], 1.0))
            fill = tuple(int(lerp(fill[c], (64, 108, 116)[c], k)) for c in range(3))
            line = tuple(int(lerp(line[c], SAND[c], k)) for c in range(3))
        for p in polys:
            d.polygon(tf(p), fill=fill, outline=line, width=2 * ss if sid in hi else ss)
    # forest blobs (Sariska)
    for fz in sc.get("forests", []):
        k = ease(win(t, fz["at"], 1.2))
        if k <= 0: continue
        fx, fy = tf([m.ll(*fz["ll"])])[0]
        r = fz["r_deg"] * (m.rx1 - m.rx0) / (m.RJ_LON[1] - m.RJ_LON[0]) * s
        blob = Image.new("RGBA", im.size, (0, 0, 0, 0))
        ImageDraw.Draw(blob).ellipse([fx - r, fy - r * .8, fx + r, fy + r * .8], fill=(46, 110, 70, int(150 * k)))
        im.alpha_composite(blob.filter(ImageFilter.GaussianBlur(float(r * .25))))
    d = ImageDraw.Draw(im)
    # routes (dashed, drawn on)
    for rt in sc.get("routes", []):
        k = ease_out(win(t, rt["at"], rt.get("draw", 1.5)))
        if k <= 0: continue
        (x0, y0), (x1, y1) = tf([m.ll(*rt["from"]), m.ll(*rt["to"])])
        n = 40
        for i in range(int(n * k)):
            if i % 2: continue
            a0, a1 = i / n, (i + 1) / n
            d.line([(lerp(x0, x1, a0), lerp(y0, y1, a0)), (lerp(x0, x1, a1), lerp(y0, y1, a1))], fill=SAND, width=4 * ss)
    out = im.resize((W, H), Image.LANCZOS)
    # pins + labels at 1x
    for pin in sc.get("pins", []):
        k = ease_out(win(t, pin["at"], 0.6))
        if k <= 0: continue
        px, py = [(v / ss) for v in tf([m.ll(*pin["ll"])])[0]]
        col = RED if pin.get("accent") else SAND
        dd = ImageDraw.Draw(out)
        pulse = 1 + 0.25 * math.sin((t - pin["at"]) * 4) if pin.get("accent") else 1
        r = 11 * k * pulse
        if pin.get("accent"):
            glow = Image.new("RGBA", out.size, (0, 0, 0, 0))
            ImageDraw.Draw(glow).ellipse([px - 40, py - 40, px + 40, py + 40], fill=RED + (int(110 * k),))
            out.alpha_composite(glow.filter(ImageFilter.GaussianBlur(18)))
            dd = ImageDraw.Draw(out)
        dd.ellipse([px - r, py - r, px + r, py + r], fill=col, outline=WHITE, width=3)
        if pin.get("label"):
            lay = text_layer(pin["label"], font(HEAD, pin.get("size", 54)), fill=WHITE)
            off = pin.get("off", (0, -60))
            paste_center(out, lay, px + off[0], py + off[1], alpha=k)
    for lab in sc.get("labels", []):
        k = ease_out(win(t, lab["at"], 0.6))
        if k <= 0: continue
        lx, ly = [(v / ss) for v in tf([m.ll(*lab["ll"])])[0]]
        paste_center(out, text_layer(lab["text"], font(HEAD, lab.get("size", 64)), fill=lab.get("color", SAND)),
                     lx, ly, alpha=k * lab.get("alpha", 1.0))
    return out

# ---------------------------------------------------------------- scene types
def scene_frame(sc, t, T):
    """t: seconds into scene, T: scene duration."""
    typ = sc["type"]
    if typ == "image":
        im = load_img(sc.get("img"), sc.get("label", ""), sc.get("desc", ""))
        fr = kenburns(im, t / T, sc.get("zoom", (1.0, 1.12)), sc.get("pan", ((0, 0), (0, 0))))
        if sc.get("grey"):
            k = ease(win(t, sc["grey"][0], sc["grey"][1]))
            if k > 0:
                g = fr.convert("L").convert("RGBA")
                fr = Image.blend(fr, g, k * 0.85)
    elif typ == "proc":
        import procs
        fr = kenburns(procs.frame(sc["proc"], t, T, **sc.get("kw", {})), t / T, sc.get("zoom", (1.0, 1.08)), sc.get("pan", ((0, 0), (0, 0))))
    elif typ == "map":
        fr = map_frame(sc, t, T)
    elif typ == "black":
        fr = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    elif typ == "split":
        fr = Image.new("RGBA", (W, H), (0, 0, 0, 255))
        panels = sc["panels"]; n = len(panels); pw = W // n
        for i, p in enumerate(panels):
            k = ease_out(win(t, p["at"], 0.5))
            if k <= 0: continue
            im = load_img(p.get("img"), p.get("label", ""), p.get("desc", ""))
            sub = kenburns(im, t / T, (1.15, 1.3))
            l = (W - pw) // 2
            sub = sub.crop((l, 0, l + pw, H))
            sub.putalpha(int(255 * k))
            fr.alpha_composite(sub, (i * pw, int((1 - k) * 60)))
            if i:
                ImageDraw.Draw(fr).line([(i * pw, 0), (i * pw, H)], fill=(0, 0, 0), width=8)
    else:
        raise ValueError(typ)
    return fr

# ---------------------------------------------------------------- overlays
def overlay(fr, ov, t):
    typ = ov["type"]; at = ov.get("at", 0); until = ov.get("until", 1e9)
    if t < at or t > until + 0.4: return
    fade_out = 1 - win(t, until, 0.4)
    if typ == "datecard":
        txt = ov["text"]; k = win(t, at, ov.get("type_dur", 0.8))
        shown = txt[:max(1, int(math.ceil(len(txt) * k)))]
        bar = Image.new("RGBA", (W, 230), (0, 0, 0, 0))
        ImageDraw.Draw(bar).rectangle([0, 0, W, 230], fill=(8, 14, 22, int(170 * fade_out)))
        fr.alpha_composite(bar, (0, ov.get("y", 820) - 115))
        col = RED if ov.get("accent") else WHITE
        paste_center(fr, text_layer(shown, font(DISPLAY, ov.get("size", 150)), fill=col), W / 2, ov.get("y", 820), alpha=fade_out)
    elif typ == "stamp":
        k = ease_out(win(t, at, 0.25))
        lay = stamp_layer(ov["text"], ov.get("size", 120))
        lay = lay.rotate(ov.get("rot", -8), expand=True, resample=Image.BICUBIC)
        paste_center(fr, lay, ov.get("x", W - 380), ov.get("y", 170), alpha=k * fade_out, scale=lerp(1.6, 1.0, k))
    elif typ == "label":
        k = ease_out(win(t, at, 0.5))
        paste_center(fr, text_layer(ov["text"], font(ov.get("font", HEAD), ov.get("size", 56)), fill=ov.get("color", WHITE)),
                     ov.get("x", W / 2), ov.get("y", 980) + (1 - k) * 20, alpha=k * fade_out)
    elif typ == "board":
        board_overlay(fr, ov, t, fade_out)
    elif typ == "redline":
        k = ease(win(t, at, ov.get("dur", 2.0)))
        x0, y0, x1, y1 = ov["line"]
        ImageDraw.Draw(fr).line([(x0, y0), (lerp(x0, x1, k), lerp(y0, y1, k))], fill=RED + (int(230 * fade_out),), width=6)
    elif typ == "tree":
        tree_overlay(fr, ov, t, fade_out)
    elif typ == "clipping":
        clipping_overlay(fr, ov, t, fade_out)
    elif typ == "subtitle":
        subtitle_overlay(fr, ov, t, fade_out)

SUB_STYLE = {  # speaker -> (text colour, bubble colour)
    "TTS": ((200, 228, 255), (20, 40, 70, 200)),
    "IRA": ((255, 190, 190), (70, 10, 16, 190)),
    "WHISPER": ((255, 190, 190), (70, 10, 16, 190)),
}
_sub_cache = {}
def subtitle_overlay(fr, ov, t, fade_out):
    k = ease_out(win(t, ov.get("at", 0), 0.25))
    key = (ov["text"], ov.get("who", ""))
    if key not in _sub_cache:
        f = font("noto-sans-devanagari-700", 44)
        col, bub = SUB_STYLE.get(ov.get("who", ""), (WHITE, (0, 0, 0, 165)))
        words = ov["text"].split(); lines = []; cur = ""
        for w_ in words:
            if f.getlength(cur + " " + w_) > 1500 and cur: lines.append(cur); cur = w_
            else: cur = (cur + " " + w_).strip()
        lines.append(cur)
        tag = ov.get("tag", "")
        lh = 64; bw = int(max(f.getlength(l) for l in lines)) + 80
        if tag: bw = max(bw, int(font(HEAD, 34).getlength(tag)) + 80)
        bh = len(lines) * lh + 40 + (44 if tag else 0)
        im = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        d.rounded_rectangle([0, 0, bw, bh], radius=18, fill=bub)
        y = 18
        if tag:
            d.text((40, 10), tag, font=font(HEAD, 34), fill=(RED if ov.get("who") in ("IRA", "WHISPER") else SAND)); y += 44
        for l in lines:
            lw = f.getlength(l); d.text(((bw - lw) / 2, y), l, font=f, fill=col); y += lh
        _sub_cache[key] = im
    im = _sub_cache[key]
    paste_center(fr, im, W / 2, H - 60 - im.height / 2, alpha=k * fade_out)

def stamp_layer(txt, size):
    f = font(HEAD, size)
    l, t_, r, b = f.getbbox(txt)
    w, h = r - l + 70, b - t_ + 50
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([4, 4, w - 4, h - 4], radius=14, outline=RED, width=9)
    d.text((35 - l, 25 - t_), txt, font=f, fill=RED)
    # rough ink texture
    a = np.asarray(im).copy()
    mask = np.random.default_rng(len(txt)).random(a.shape[:2]) < 0.18
    a[mask, 3] = (a[mask, 3] * 0.35).astype(np.uint8)
    return Image.fromarray(a)

def board_overlay(fr, ov, t, fade_out):
    k = ease_out(win(t, ov.get("at", 0), 0.6))
    bw, bh = 1180, 560
    b = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
    d = ImageDraw.Draw(b)
    d.rounded_rectangle([0, 0, bw, bh], radius=10, fill=(236, 228, 206, 250), outline=(24, 52, 110), width=14)
    d.rectangle([14, 14, bw - 14, 120], fill=(24, 52, 110))
    paste_center(b, text_layer("भारतीय पुरातत्व सर्वेक्षण", font(BODY, 58), fill=WHITE, shadow=False), bw / 2, 68)
    lines = ov["lines"]
    for i, ln in enumerate(lines):
        lk = ease_out(win(t, ov.get("at", 0) + 0.8 + i * ov.get("gap", 1.6), 0.6))
        if lk <= 0: continue
        col = RED if i == len(lines) - 1 else (30, 30, 34)
        paste_center(b, text_layer(ln, font(BODY, 50), fill=col, shadow=False), bw / 2, 200 + i * 78, alpha=lk)
    persp = b.rotate(0)
    paste_center(fr, persp, ov.get("x", W / 2), ov.get("y", H / 2 - 30), alpha=k * fade_out, scale=ov.get("scale", 1.0))
    paste_center(fr, text_layer("पुनर्निर्मित · भावार्थ  (recreated · paraphrase)", font(BODY, 30), fill=SAND),
                 W - 420, H - 60, alpha=k * fade_out)

def tree_overlay(fr, ov, t, fade_out):
    d = ImageDraw.Draw(fr)
    nodes = ov["nodes"]  # list of (text, x, y, at, accent)
    for a, b_, at in ov.get("edges", []):
        k = ease(win(t, at, 0.6))
        if k <= 0: continue
        x0, y0 = nodes[a][1], nodes[a][2] + 45; x1, y1 = nodes[b_][1], nodes[b_][2] - 45
        d.line([(x0, y0), (x0, lerp(y0, (y0 + y1) / 2, k))], fill=SAND + (int(220 * fade_out),), width=4)
        if k > .5:
            kk = (k - .5) * 2
            d.line([(x0, (y0 + y1) / 2), (lerp(x0, x1, kk), (y0 + y1) / 2)], fill=SAND + (int(220 * fade_out),), width=4)
            if kk >= 1: d.line([(x1, (y0 + y1) / 2), (x1, y1)], fill=SAND + (int(220 * fade_out),), width=4)
    for txt, x, y, at, acc in nodes:
        k = ease_out(win(t, at, 0.5))
        if k <= 0: continue
        lay = text_layer(txt, font(HEAD, 64), fill=RED if acc else WHITE)
        box = Image.new("RGBA", (lay.width + 20, lay.height - 10), (8, 14, 22, 190))
        paste_center(fr, box, x, y, alpha=k * fade_out)
        paste_center(fr, lay, x, y, alpha=k * fade_out)

def clipping_overlay(fr, ov, t, fade_out):
    k = ease_out(win(t, ov.get("at", 0), 0.5))
    cw = 1100
    f = font("noto-sans-devanagari-400", 40)
    words = ov["text"].split(); lines = []; cur = ""
    for w_ in words:
        if f.getlength(cur + " " + w_) > cw - 120 and cur: lines.append(cur); cur = w_
        else: cur = (cur + " " + w_).strip()
    lines.append(cur)
    ch = 120 + len(lines) * 58 + 70
    card = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    d = ImageDraw.Draw(card)
    d.rectangle([0, 0, cw, ch], fill=(244, 240, 230, 255))
    d.rectangle([0, 0, cw, 70], fill=(225, 220, 208, 255))
    d.text((40, 16), ov.get("title", ""), font=font("noto-sans-devanagari-700", 30), fill=(60, 60, 60))
    hk = ease(win(t, ov.get("at", 0) + 0.8, ov.get("hl_dur", 1.6)))
    for i, ln in enumerate(lines):
        y = 100 + i * 58
        if hk > 0:
            lw = f.getlength(ln)
            share = clamp(hk * len(lines) - i)
            if share > 0:
                d.rectangle([52, y + 4, 52 + lw * share + 8, y + 54], fill=(240, 120, 110, 160))
        d.text((56, y), ln, font=f, fill=(20, 20, 20))
    d.text((40, ch - 52), "Source: " + ov.get("source", ""), font=font("noto-sans-devanagari-400", 26), fill=(110, 110, 110))
    sh = Image.new("RGBA", (cw + 80, ch + 80), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rectangle([40, 50, cw + 40, ch + 50], fill=(0, 0, 0, 160))
    sh = sh.filter(ImageFilter.GaussianBlur(18))
    sh.alpha_composite(card, (40, 40))
    sh = sh.rotate(ov.get("rot", 2), expand=True, resample=Image.BICUBIC)
    paste_center(fr, sh, ov.get("x", W / 2), ov.get("y", H / 2) + (1 - k) * 40, alpha=k * fade_out)

# ---------------------------------------------------------------- driver
def load_timeline(path):
    spec = importlib.util.spec_from_file_location("tl", path)
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    base = os.path.dirname(os.path.abspath(path))
    for sc in mod.SCENES:
        for k in ("img",):
            if sc.get(k): sc[k] = os.path.join(base, sc[k])
        for p in sc.get("panels", []):
            if p.get("img"): p["img"] = os.path.join(base, p["img"])
    return mod.SCENES

def render(scenes, out, audio=None, preview=None, rng=None):
    starts, acc = [], 0.0
    for sc in scenes: starts.append(acc); acc += sc["dur"]
    total = acc
    print(f"{len(scenes)} scenes, {total:.1f}s")
    if preview is not None:
        i = max(j for j, s in enumerate(starts) if s <= preview)
        sc = scenes[i]; t = preview - starts[i]
        fr = scene_frame(sc, t, sc["dur"])
        for ov in sc.get("overlays", []): overlay(fr, ov, t)
        Image.fromarray(post(fr, 0)).save(out); print("wrote", out); return
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
    if audio: cmd += ["-i", audio, "-c:a", "aac", "-b:a", "192k", "-shortest"]
    cmd += ["-c:v", "libx264", "-preset", os.environ.get("PRESET", "medium"), "-crf", os.environ.get("CRF", "19"), "-pix_fmt", "yuv420p", "-movflags", "+faststart", out]
    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    nframes = int(round(total * FPS))
    f0, f1 = (0, nframes) if not rng else (int(rng[0] * FPS), min(nframes, int(rng[1] * FPS)))
    for fi in range(f0, f1):
        tt = fi / FPS
        i = max(j for j, s in enumerate(starts) if s <= tt + 1e-9)
        sc = scenes[i]; t = tt - starts[i]
        fr = scene_frame(sc, t, sc["dur"])
        for ov in sc.get("overlays", []): overlay(fr, ov, t)
        xf = sc.get("xfade", 0.0)
        if i > 0 and xf > 0 and t < xf:
            pv = scenes[i - 1]; pt = pv["dur"] + t
            pf = scene_frame(pv, min(pt, pv["dur"]), pv["dur"])
            for ov in pv.get("overlays", []): overlay(pf, ov, min(pt, pv["dur"]))
            fr = Image.blend(pf, fr, ease(t / xf))
        # fade from/to black at scene edges if requested
        if sc.get("fade_in") and t < sc["fade_in"]:
            fr = Image.blend(Image.new("RGBA", (W, H), (0, 0, 0, 255)), fr, ease(t / sc["fade_in"]))
        if sc.get("fade_out") and t > sc["dur"] - sc["fade_out"]:
            fr = Image.blend(fr, Image.new("RGBA", (W, H), (0, 0, 0, 255)), ease((t - sc["dur"] + sc["fade_out"]) / sc["fade_out"]))
        ff.stdin.write(post(fr, fi).tobytes())
        if fi % (FPS * 10) == 0: print(f"  {tt:6.1f}s / {total:.1f}s", flush=True)
    ff.stdin.close(); ff.wait()
    print("wrote", out)

if __name__ == "__main__":
    args = sys.argv[1:]
    audio = preview = rng = None
    if "--range" in args: i = args.index("--range"); rng = (float(args[i + 1]), float(args[i + 2])); del args[i:i + 3]
    if "--audio" in args: i = args.index("--audio"); audio = args[i + 1]; del args[i:i + 2]
    if "--preview" in args: i = args.index("--preview"); preview = float(args[i + 1]); del args[i:i + 2]
    render(load_timeline(args[0]), args[1], audio, preview, rng)
