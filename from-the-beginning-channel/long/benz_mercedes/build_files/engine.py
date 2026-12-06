"""Shared drawing engine for the 16:9 Benz documentary (1920x1080, 30 fps): text, Hindi sprites, images, maps, effects."""
import os, math, json
import numpy as np, skia
from PIL import Image, ImageFilter, ImageEnhance, ImageOps, ImageDraw, ImageFont

W, H, FPS = 1920, 1080, 30
D = os.path.dirname(os.path.abspath(__file__))
FD = '/root/.claude/skills/finance-documentary-studio/assets/fonts/'
FD2 = '/root/.claude/skills/clipper/assets/fonts/'
HF = '/root/FinanceStudio/fonts/'
ACC, CREAM, GOLD, RED, INK, TEAL = '#FF9A1F', '#F6EBD6', '#E7C26A', '#E5383B', '#1A120B', '#5FD3C6'

def col(h, a=255):
    h = h.lstrip('#'); return skia.Color(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), int(max(0, min(255, a))))
TF = {k: skia.Typeface.MakeFromFile(p) for k, p in dict(cinzel=FD + 'Cinzel-Variable.ttf', mont=FD2 + 'Montserrat-Black.ttf',
      ital=FD + 'CormorantGaramond-Italic-Variable.ttf', pop=FD2 + 'Poppins-Bold.ttf').items()}
_FC = {}
def font(tf, size):
    k = (tf, size)
    if k not in _FC: f = skia.Font(TF[tf], size); f.setEdging(skia.Font.Edging.kAntiAlias); _FC[k] = f
    return _FC[k]
def tw(s, f, tr=0): return f.measureText(s) + tr * max(0, len(s) - 1)
def text(c, s, x, y, f, h, a=255, tr=0, align='center', shadow=0, stroke=0):
    w = tw(s, f, tr); x0 = x - w / 2 if align == 'center' else (x - w if align == 'right' else x)
    def run(p, dx=0, dy=0):
        if tr == 0: c.drawString(s, x0 + dx, y + dy, f, p); return
        xx = x0
        for ch in s: c.drawString(ch, xx + dx, y + dy, f, p); xx += f.measureText(ch) + tr
    if shadow:
        p = skia.Paint(AntiAlias=True, Color=col('#000000', a * .75)); p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, shadow)); run(p, 3, 5)
    if stroke:
        p = skia.Paint(AntiAlias=True, Color=col('#000000', a), Style=skia.Paint.kStroke_Style, StrokeWidth=stroke, StrokeJoin=skia.Paint.kRound_Join); run(p)
    run(skia.Paint(AntiAlias=True, Color=col(h, a))); return w

def ease(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)
def eout(x): x = min(1, max(0, x)); return 1 - (1 - x) ** 3
def back(x):
    x = min(1, max(0, x)); c1 = 1.9; return 1 + (c1 + 1) * (x - 1) ** 3 + c1 * (x - 1) ** 2
def env(t, a, b, fi=.25, fo=.25):
    if not (a <= t <= b): return 0
    return min(ease((t - a) / fi) if fi else 1, ease((b - t) / fo) if fo else 1)
def to_sk(im):
    a = np.asarray(im.convert('RGBA')); return skia.Image.fromarray(a.copy(), colorType=skia.kRGBA_8888_ColorType)
LIN = skia.SamplingOptions(skia.FilterMode.kLinear)

# ---------------------------------------------------------------- Hindi text (PIL + raqm shaping -> skia sprite)
_SP = {}
def hsprite(s, size, fill, stroke=0, sfill='#000000', face='Mukta-ExtraBold.ttf', shadow=0):
    key = (s, size, fill, stroke, sfill, face, shadow)
    if key in _SP: return _SP[key]
    f = ImageFont.truetype(HF + face, size, layout_engine=ImageFont.Layout.RAQM)
    l, t_, r, b = f.getbbox(s, stroke_width=stroke); pad = 20 + shadow * 2
    w, h = r - l + pad * 2, b - t_ + pad * 2
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    if shadow:
        sh = Image.new('RGBA', (w, h), (0, 0, 0, 0)); ImageDraw.Draw(sh).text((pad - l + 4, pad - t_ + 7), s, font=f, fill=(0, 0, 0, 210), stroke_width=stroke, stroke_fill=(0, 0, 0, 210))
        im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(shadow)))
    ImageDraw.Draw(im).text((pad - l, pad - t_), s, font=f, fill=fill, stroke_width=stroke, stroke_fill=sfill)
    sp = (to_sk(im), w, h, pad); _SP[key] = sp; return sp
def htext(c, s, x, y, size, fill, a=255, stroke=0, shadow=8, face='Mukta-ExtraBold.ttf', align='center'):
    img, w, h, pad = hsprite(s, size, fill, stroke, face=face, shadow=shadow)
    x0 = x - w / 2 if align == 'center' else (x - pad if align == 'left' else x - w + pad)
    p = skia.Paint(); p.setAlphaf(max(0, min(1, a / 255)))
    c.drawImage(img, x0, y - h / 2, LIN, p); return w - 2 * pad

# ---------------------------------------------------------------- images
IMG, BG, BW = {}, {}, {}
def prep(key, path, kind='photo', bw=False):
    fp = os.path.join(D, path)
    im = Image.open(fp).convert('RGB') if os.path.exists(fp) else Image.new('RGB', (1344, 768), '#4a3420')
    if kind == 'ai':
        im = ImageEnhance.Contrast(im).enhance(1.04)
        im = im.resize((int(im.width * 1.5), int(im.height * 1.5)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2))
    elif max(im.size) < 1500:
        k = 1500 / max(im.size); im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS)
    if max(im.size) > 2600:
        k = 2600 / max(im.size); im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS)
    IMG[key] = to_sk(im)
    bg = ImageOps.fit(im, (W // 6, H // 6)).filter(ImageFilter.GaussianBlur(6)); bg = ImageEnhance.Brightness(bg).enhance(.42)
    BG[key] = to_sk(bg.resize((W, H), Image.BILINEAR))
    if kind == 'ai' or bw:
        BW[key] = to_sk(ImageOps.colorize(ImageOps.autocontrast(ImageOps.grayscale(im)), black='#14100c', white='#efe6da', mid='#7d6e5e'))

def draw_full(c, key, t, a, b, z0=1.04, z1=1.16, dx=0, dy=0, drain=None, bw=False, fx=.5, fy=.5):
    im = IMG[key]; u = ease((t - a) / max(.1, b - a)); z = z0 + (z1 - z0) * u
    k = max(W / im.width(), H / im.height()) * z; w, h = im.width() * k, im.height() * k
    x = W / 2 - w * fx + dx * (u - .5) * 2; y = H / 2 - h * fy + dy * (u - .5) * 2
    x = min(0, max(W - w, x)); y = min(0, max(H - h, y))
    r = skia.Rect(x, y, x + w, y + h)
    if bw and key in BW: c.drawImageRect(BW[key], r, LIN); return
    c.drawImageRect(im, r, LIN)
    if drain and key in BW:
        p = skia.Paint(); p.setAlphaf(ease((t - drain[0]) / max(.05, drain[1] - drain[0]))); c.drawImageRect(BW[key], r, LIN, p)

def draw_bg(c, key, t, a, b, dim=0):
    u = ease((t - a) / max(.1, b - a)); z = 1.06 + .06 * u
    c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2); c.drawImage(BG[key], 0, 0); c.restore()
    if dim: c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col('#000000', dim)))

def framed_rect(key, cx, cy, maxw, maxh):
    im = IMG[key]; k = min(maxw / im.width(), maxh / im.height()); fw, fh = im.width() * k, im.height() * k
    return cx - fw / 2, cy - fh / 2, fw, fh
def draw_photo_card(c, key, x0, y0, fw, fh, z=1.0, rot=0, bw=False, a=1.0, border=12):
    c.save(); cx, cy = x0 + fw / 2, y0 + fh / 2; c.translate(cx, cy); c.rotate(rot); c.translate(-cx, -cy)
    if a < 1: c.saveLayerAlpha(None, int(255 * a))
    sh = skia.Paint(AntiAlias=True, Color=col('#000000', 170)); sh.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 22))
    c.drawRect(skia.Rect(x0 + 8, y0 + 18, x0 + fw + 8, y0 + fh + 18), sh)
    c.drawRect(skia.Rect(x0 - border, y0 - border, x0 + fw + border, y0 + fh + border), skia.Paint(AntiAlias=True, Color=col('#F3E7CF')))
    c.save(); c.clipRect(skia.Rect(x0, y0, x0 + fw, y0 + fh)); c.translate(cx, cy); c.scale(z, z); c.translate(-cx, -cy)
    c.drawImageRect(BW[key] if bw and key in BW else IMG[key], skia.Rect(x0, y0, x0 + fw, y0 + fh), LIN); c.restore()
    if a < 1: c.restore()
    c.restore()

def draw_framed(c, key, t, a, b, side='right', z0=1.0, z1=1.07, bw=False, name=None, sub=None, maxh=860, maxw=None, drain=None):
    draw_bg(c, key, t, a, b)
    u = ease((t - a) / max(.1, b - a))
    cx = {'right': W * .66, 'left': W * .34, 'center': W / 2}[side]
    x0, y0, fw, fh = framed_rect(key, cx, H / 2 - 10, maxw or (W * .5 if side != 'center' else W * .7), maxh)
    k = back((t - a) / .5); s = .92 + .08 * k
    c.save(); c.translate(cx, H / 2); c.scale(s, s); c.translate(-cx, -H / 2)
    isbw = bw or (drain is not None and t >= drain[1])
    draw_photo_card(c, key, x0, y0, fw, fh, z0 + (z1 - z0) * u, rot=-1.2 + 1.6 * u, bw=isbw)
    if drain and drain[0] <= t < drain[1]:
        draw_photo_card(c, key, x0, y0, fw, fh, z0 + (z1 - z0) * u, rot=-1.2 + 1.6 * u, bw=True, a=ease((t - drain[0]) / (drain[1] - drain[0])))
    c.restore()
    if name and side != 'center':
        tx = W * .08 if side == 'right' else W * .58; e = ease((t - a - .25) / .4) * ease((b - t) / .3)
        fs = 78; avail = W * .36
        while fs > 40 and tw(name, font('mont', fs), 2) > avail: fs -= 4
        text(c, name, tx, H / 2 - 10, font('mont', fs), '#FFFFFF', 255 * e, 2, 'left', shadow=12)
        c.drawRect(skia.Rect(tx, H / 2 + 22, tx + 140 * e, H / 2 + 28), skia.Paint(Color=col(ACC, 255 * e)))
        if sub: htext(c, sub, tx, H / 2 + 80, 50, GOLD, 255 * e, shadow=6, align='left')

# ---------------------------------------------------------------- overlays
rng = np.random.default_rng(1)
GRAIN = [to_sk(Image.fromarray(np.dstack([np.full((H // 2, W // 2), 128, np.uint8)] * 3 +
         [np.clip(rng.normal(0, 24, (H // 2, W // 2)) + 16, 0, 255).astype(np.uint8)]), 'RGBA').resize((W, H), Image.NEAREST)) for _ in range(6)]
def overlays(c, t, leak=1.0):
    p = skia.Paint(); p.setBlendMode(skia.BlendMode.kOverlay); p.setAlphaf(.45)
    c.drawImage(GRAIN[int(t * 12) % 6], 0, 0, skia.SamplingOptions(), p)
    if leak:
        lx = W * (.9 + .2 * math.sin(t * .3)); ly = H * (.1 + .08 * math.cos(t * .23))
        g = skia.GradientShader.MakeRadial((lx, ly), 900, [col('#FFA040', 60 * leak), col('#FF7A1A', 0)], [0, 1])
        lp = skia.Paint(); lp.setShader(g); lp.setBlendMode(skia.BlendMode.kScreen); c.drawRect(skia.Rect(0, 0, W, H), lp)
    vg = skia.GradientShader.MakeRadial((W / 2, H / 2), W * .62, [col('#000000', 0), col('#000000', 165)], [.5, 1])
    vp = skia.Paint(); vp.setShader(vg); c.drawRect(skia.Rect(0, 0, W, H), vp)

def scrim_bottom(c, a=200):
    g = skia.GradientShader.MakeLinear([(0, H * .55), (0, H)], [col('#0B0805', 0), col('#0B0805', a)])
    gp = skia.Paint(); gp.setShader(g); c.drawRect(skia.Rect(0, H * .55, W, H), gp)
def scrim_top(c, a=170):
    g = skia.GradientShader.MakeLinear([(0, 0), (0, H * .42)], [col('#0B0805', a), col('#0B0805', 0)])
    gp = skia.Paint(); gp.setShader(g); c.drawRect(skia.Rect(0, 0, W, H * .42), gp)

def pill(c, s, x, y, size=20, a=160, align='left'):
    f = font('pop', size); w = tw(s, f, 1.5) + 36
    x0 = x if align == 'left' else x - w
    c.drawRoundRect(skia.Rect(x0, y - size * 1.15, x0 + w, y + size * .6), 22, 22, skia.Paint(AntiAlias=True, Color=col('#000000', a)))
    text(c, s, x0 + 18, y, f, CREAM, 255 * a / 160, 1.5, 'left')

def datecard(c, t, a, b, s, sub=None, x=W / 2, y=H * .2, size=96):
    e = env(t, a, b, .12, .25)
    if not e: return
    n = int(len(s) * min(1, (t - a) / .55))   # typed on
    f = font('mont', size); full = tw(s, f, 8)
    c.save(); c.translate(x, y)
    c.drawRect(skia.Rect(-full / 2 - 30, -size - 18, full / 2 + 30, 34), skia.Paint(Color=col('#0B0805', 150 * e)))
    c.drawRect(skia.Rect(-full / 2 - 30, 30, -full / 2 - 30 + (full + 60) * ease((t - a) / .5), 36), skia.Paint(Color=col(ACC, 255 * e)))
    text(c, s[:n], -full / 2, 0, f, '#FFFFFF', 255 * e, 8, 'left', shadow=10)
    if sub: htext(c, sub, 0, 90, 48, GOLD, 255 * e * ease((t - a - .4) / .3), shadow=6)
    c.restore()

def stamp(c, t, a, b, s, x=W / 2, y=H / 2, rot=-10, color=RED, size=120, hindi=False):
    e = env(t, a, b, .01, .25)
    if not e: return
    u = (t - a) / .18; z = 2.3 - 1.3 * eout(u) if u < 1 else 1.0
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(z, z)
    if hindi:
        img, w, h, pad = hsprite(s, size, color, 0, shadow=0); bw_ = w - 2 * pad + 70
    else:
        f = font('mont', size); bw_ = tw(s, f, 4) + 70
    bp = skia.Paint(AntiAlias=True, Color=col(color, 235 * e), Style=skia.Paint.kStroke_Style, StrokeWidth=11)
    c.drawRoundRect(skia.Rect(-bw_ / 2, -size * .85, bw_ / 2, size * .45), 16, 16, bp)
    if hindi: htext(c, s, 0, -size * .2, size, color, 235 * e, shadow=0)
    else: text(c, s, 0, size * .1, font('mont', size), color, 235 * e, 4)
    c.restore()

def bigword(c, t, a, b, s, x=W / 2, y=H * .5, size=150, color='#FFFFFF', sub=None, hindi=True, subcolor=GOLD):
    e = env(t, a, b, .05, .25)
    if not e: return
    k = back((t - a) / .35); c.save(); c.translate(x, y); c.scale(.6 + .4 * k, .6 + .4 * k)
    if hindi: htext(c, s, 0, 0, size, color, 255 * e, stroke=8, shadow=12)
    else: text(c, s, 0, size * .35, font('mont', size), color, 255 * e, 3, shadow=14, stroke=10)
    if sub: htext(c, sub, 0, size * .95, int(size * .42), subcolor, 255 * e, stroke=5, shadow=8)
    c.restore()

def counter(c, t, a, b, v0, v1, fmt, label=None, x=W / 2, y=H * .52, size=170, color=ACC, dur=1.3, sub=None):
    e = env(t, a, b, .1, .25)
    if not e: return
    u = eout((t - a) / dur); v = v0 + (v1 - v0) * u
    s = fmt(v); land = t - a >= dur
    z = 1 + .1 * (1 - eout((t - a - dur) / .3)) if land else 1
    c.save(); c.translate(x, y); c.scale(z, z)
    text(c, s, 0, 0, font('mont', size), color if land else '#FFFFFF', 255 * e, 4, shadow=16, stroke=8)
    if label: htext(c, label, 0, 70, 56, '#FFFFFF', 255 * e, stroke=5, shadow=8)
    if sub: text(c, sub, 0, 150, font('pop', 30), GOLD, 255 * e, 3)
    c.restore()

def ind(n):   # Indian digit grouping
    s = str(int(round(n)));
    if len(s) <= 3: return s
    head, tail = s[:-3], s[-3:]; parts = []
    while len(head) > 2: parts.insert(0, head[-2:]); head = head[:-2]
    if head: parts.insert(0, head)
    return ','.join(parts + [tail])
def intl(n): return f'{int(round(n)):,}'

def clipping(c, t, a, b, quote, src, hl, x=W / 2, y=H / 2, rot=-2.2, width=1180, size=46):
    """recreated source text on a paper card; the highlighted phrase gets a marker that draws on."""
    e = env(t, a, b, .2, .25)
    if not e: return
    k = back((t - a) / .45); f = font('ital', size); lines, cur = [], ''
    for w_ in quote.split():
        if tw(cur + ' ' + w_, f) > width - 120 and cur: lines.append(cur); cur = w_
        else: cur = (cur + ' ' + w_).strip()
    lines.append(cur); lh = size * 1.35; hgt = len(lines) * lh + 150
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(.85 + .15 * k, .85 + .15 * k); c.translate(-width / 2, -hgt / 2)
    if e < 1: c.saveLayerAlpha(None, int(255 * e))
    sh = skia.Paint(AntiAlias=True, Color=col('#000000', 180)); sh.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 24))
    c.drawRect(skia.Rect(10, 22, width + 10, hgt + 22), sh); c.drawRect(skia.Rect(0, 0, width, hgt), skia.Paint(AntiAlias=True, Color=col('#F4EEE2')))
    c.drawRect(skia.Rect(0, 0, width, 8), skia.Paint(Color=col('#BFB4A0')))
    hu = ease((t - a - .6) / 1.0)   # marker progress
    for i, ln in enumerate(lines):
        yy = 80 + i * lh
        if hl and hl in quote:
            # marker under any part of this line that belongs to the highlight phrase
            start = quote.find(hl); end = start + len(hl); off = quote.find(ln)
            s0, s1 = max(start, off), min(end, off + len(ln))
            if s1 > s0:
                xa = 60 + tw(ln[:s0 - off], f); xb = 60 + tw(ln[:s1 - off], f)
                c.drawRect(skia.Rect(xa - 6, yy - size * .8, xa - 6 + (xb - xa + 12) * hu, yy + size * .25), skia.Paint(Color=col('#FFD54A', 200)))
        text(c, ln, 60, yy, f, '#1F1A14', 255, 0, 'left')
    text(c, 'Source: ' + src, 60, hgt - 34, font('pop', 22), '#6B6152', 255, 1, 'left')
    if e < 1: c.restore()
    c.restore()

def chips(c, t, items, end, y=H * .78, size=44, gap=28):
    """keyword chips that pop in one by one: items = [(t0, label, color)]"""
    shown = [(a, s, h) for a, s, h in items if t >= a]
    if not shown or t > end: return
    f = font('mont', size); ws = [tw(s, f, 2) + 60 for _, s, _ in items]; total = sum(ws) + gap * (len(items) - 1); x = W / 2 - total / 2
    for (a, s, h), w_ in zip(items, ws):
        if t >= a:
            e = env(t, a, end, .01, .25); k = back((t - a) / .3)
            c.save(); c.translate(x + w_ / 2, y); c.scale(.5 + .5 * k, .5 + .5 * k)
            c.drawRoundRect(skia.Rect(-w_ / 2, -size * 1.05, w_ / 2, size * .5), 18, 18, skia.Paint(AntiAlias=True, Color=col('#0B0805', 200 * e)))
            c.drawRoundRect(skia.Rect(-w_ / 2, -size * 1.05, w_ / 2, size * .5), 18, 18, skia.Paint(AntiAlias=True, Color=col(h, 255 * e), Style=skia.Paint.kStroke_Style, StrokeWidth=4))
            text(c, s, 0, 0, f, h, 255 * e, 2); c.restore()
        x += w_ + gap

def flash(c, t, t0, d=.18, colr='#FFF3DD'):
    if abs(t - t0) < d: c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col(colr, 235 * (1 - abs(t - t0) / d))))

def glitch(c, t, a, b):
    if not (a <= t <= b): return
    snap = c.getSurface().makeImageSnapshot(); amt = 30 * (1 - (t - a) / (b - a)) + 6
    c.clear(skia.ColorBLACK)
    for dx, m in ((amt, (1, 0, 0)), (0, (0, 1, 0)), (-amt, (0, 0, 1))):
        cm = [m[0], 0, 0, 0, 0, 0, m[1], 0, 0, 0, 0, 0, m[2], 0, 0, 0, 0, 0, 1, 0]
        p = skia.Paint(); p.setColorFilter(skia.ColorFilters.Matrix(cm)); p.setBlendMode(skia.BlendMode.kPlus)
        c.drawImage(snap, dx, 0, skia.SamplingOptions(), p)
    rr = np.random.default_rng(int(t * 100))
    for _ in range(5):
        y0 = int(rr.uniform(0, H - 100)); hh = int(rr.uniform(14, 90)); off = rr.uniform(-80, 80)
        c.drawImageRect(snap, skia.Rect(0, y0, W, y0 + hh), skia.Rect(off, y0, W + off, y0 + hh), skia.SamplingOptions())

# ---------------------------------------------------------------- maps (Natural Earth, present-day borders)
LAT0 = 49.0; KX = math.cos(math.radians(LAT0))
def proj(lon, lat): return lon * KX * 100, -lat * 100
class Map:
    def __init__(self):
        g = json.load(open(os.path.join(D, 'media/geo/ne_50m_admin_0_countries.geojson')))
        self.paths = []
        for ft in g['features']:
            name = ft['properties']['ADMIN']; geom = ft['geometry']
            polys = geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]
            p = skia.Path(); keep = False
            for poly in polys:
                for ring in poly[:1]:
                    if any(-15 < x < 35 and 33 < y < 62 for x, y in ring[::5] + ring[:1]): keep = True
                    for i, (x, y) in enumerate(ring):
                        px, py = proj(x, y)
                        (p.moveTo if i == 0 else p.lineTo)(px, py)
                    p.close()
            if keep: self.paths.append((name, p))
        r = json.load(open(os.path.join(D, 'media/geo/ne_10m_rivers_lake_centerlines.geojson')))
        self.rivers = []
        for ft in r['features']:
            if ft['properties'].get('name') not in ('Rhine', 'Main', 'Danube', 'Seine', 'Rhône'): continue
            geom = ft['geometry']; lines = geom['coordinates'] if geom['type'] == 'MultiLineString' else [geom['coordinates']]
            p = skia.Path()
            for ln in lines:
                for i, (x, y) in enumerate(ln):
                    px, py = proj(x, y); (p.moveTo if i == 0 else p.lineTo)(px, py)
            self.rivers.append(p)
    @staticmethod
    def view_at(v0, v1, u):
        u = ease(u); lon = v0[0] + (v1[0] - v0[0]) * u; lat = v0[1] + (v1[1] - v0[1]) * u
        sp = math.exp(math.log(v0[2]) + (math.log(v1[2]) - math.log(v0[2])) * u); return lon, lat, sp
    @staticmethod
    def xf(view):
        lon, lat, sp = view; s = W / (sp * KX * 100); cx, cy = proj(lon, lat)
        return s, cx, cy
    def to_screen(self, view, lon, lat):
        s, cx, cy = self.xf(view); px, py = proj(lon, lat); return W / 2 + (px - cx) * s, H / 2 + (py - cy) * s
    def draw(self, c, view, hi=('Germany',), hi2=()):
        s, cx, cy = self.xf(view)
        g = skia.GradientShader.MakeRadial((W / 2, H / 2), W * .8, [col('#16202A'), col('#0B1016')], [0, 1])
        bp = skia.Paint(); bp.setShader(g); c.drawRect(skia.Rect(0, 0, W, H), bp)
        c.save(); c.translate(W / 2, H / 2); c.scale(s, s); c.translate(-cx, -cy)
        land = skia.Paint(AntiAlias=True, Color=col('#2C2A26')); border = skia.Paint(AntiAlias=True, Color=col('#5B554C'), Style=skia.Paint.kStroke_Style, StrokeWidth=1.4 / s)
        for name, p in self.paths:
            c.drawPath(p, land)
        for name, p in self.paths:
            if name in hi: c.drawPath(p, skia.Paint(AntiAlias=True, Color=col('#5A3615')))
            elif name in hi2: c.drawPath(p, skia.Paint(AntiAlias=True, Color=col('#24484A')))
        for name, p in self.paths: c.drawPath(p, border)
        for name, p in self.paths:
            if name in hi: c.drawPath(p, skia.Paint(AntiAlias=True, Color=col(ACC, 230), Style=skia.Paint.kStroke_Style, StrokeWidth=3.2 / s))
        rp = skia.Paint(AntiAlias=True, Color=col('#4C7A99', 170), Style=skia.Paint.kStroke_Style, StrokeWidth=2.2 / s)
        for p in self.rivers: c.drawPath(p, rp)
        c.restore()
    def pin(self, c, view, lon, lat, label, t, t0, sub=None, color=ACC, side=1, size=34, pulse=True):
        e = ease((t - t0) / .35)
        if e <= 0: return
        x, y = self.to_screen(view, lon, lat)
        if pulse:
            ph = ((t - t0) % 1.6) / 1.6
            c.drawCircle(x, y, 14 + 46 * ph, skia.Paint(AntiAlias=True, Color=col(color, 170 * (1 - ph) * e), Style=skia.Paint.kStroke_Style, StrokeWidth=3))
        c.drawCircle(x, y, 11 * back((t - t0) / .35), skia.Paint(AntiAlias=True, Color=col(color, 255 * e)))
        c.drawCircle(x, y, 11 * back((t - t0) / .35), skia.Paint(AntiAlias=True, Color=col('#FFFFFF', 255 * e), Style=skia.Paint.kStroke_Style, StrokeWidth=3))
        tx = x + 24 * side
        text(c, label, tx, y + 12, font('mont', size), '#FFFFFF', 255 * e, 3, 'left' if side > 0 else 'right', shadow=8)
        if sub: htext(c, sub, tx, y + 52, int(size * .8), GOLD, 255 * e, shadow=5, align='left' if side > 0 else 'right')
    def route(self, c, view, pts, u, color=ACC, dashed=True, car=True, width=6):
        sc = [self.to_screen(view, lo, la) for lo, la in pts]
        seg = [math.hypot(sc[i + 1][0] - sc[i][0], sc[i + 1][1] - sc[i][1]) for i in range(len(sc) - 1)]
        L = sum(seg); target = L * max(0, min(1, u)); p = skia.Path(); p.moveTo(*sc[0]); acc = 0; head = sc[0]; ang = 0
        for i, d in enumerate(seg):
            if acc + d <= target: p.lineTo(*sc[i + 1]); acc += d; head = sc[i + 1]; ang = math.atan2(sc[i + 1][1] - sc[i][1], sc[i + 1][0] - sc[i][0]); continue
            f = (target - acc) / d if d else 0; head = (sc[i][0] + (sc[i + 1][0] - sc[i][0]) * f, sc[i][1] + (sc[i + 1][1] - sc[i][1]) * f)
            ang = math.atan2(sc[i + 1][1] - sc[i][1], sc[i + 1][0] - sc[i][0]); p.lineTo(*head); break
        glow = skia.Paint(AntiAlias=True, Color=col(color, 90), Style=skia.Paint.kStroke_Style, StrokeWidth=width * 3, StrokeCap=skia.Paint.kRound_Cap)
        glow.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 8)); c.drawPath(p, glow)
        lp = skia.Paint(AntiAlias=True, Color=col(color), Style=skia.Paint.kStroke_Style, StrokeWidth=width, StrokeCap=skia.Paint.kRound_Cap)
        if dashed: lp.setPathEffect(skia.DashPathEffect.Make([22, 14], 0))
        c.drawPath(p, lp)
        if car and 0 < u < 1.0001:
            c.save(); c.translate(*head); c.rotate(math.degrees(ang)); draw_car_icon(c, 1.0); c.restore()
        return head

def draw_car_icon(c, s=1.0, colr='#FFFFFF'):
    """tiny side-on three-wheeler glyph (big rear wheel, small front wheel), pointing +x"""
    c.save(); c.scale(s, s)
    dark = skia.Paint(AntiAlias=True, Color=col('#0B0805', 230)); c.drawCircle(0, 0, 30, dark)
    wp = skia.Paint(AntiAlias=True, Color=col(colr), Style=skia.Paint.kStroke_Style, StrokeWidth=3.5)
    c.drawCircle(-10, 8, 11, wp); c.drawCircle(15, 12, 6, wp)
    body = skia.Path(); body.moveTo(-20, -2); body.lineTo(10, -2); body.lineTo(17, 6); body.moveTo(-14, -2); body.lineTo(-14, -14); body.lineTo(-2, -14)
    c.drawPath(body, wp); c.restore()
