"""Hershey & the Titanic: 9:16 cinematic documentary Short (1080x1920, 30 fps).
usage: python short.py [preview_start preview_end]   -> short.mp4 (video only; audio muxed by mix.py)"""
import os, sys, math, glob, subprocess
import numpy as np, skia
from PIL import Image, ImageFilter, ImageEnhance, ImageOps, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
END = 55.0
D = os.path.dirname(os.path.abspath(__file__))
FD = '/root/.claude/skills/finance-documentary-studio/assets/fonts/'
FD2 = '/root/.claude/skills/clipper/assets/fonts/'
TR = '/root/.claude/projects/-home-user-Dhruv/c2435671-202b-5a8a-84fa-3eefb75a44a8/tool-results/'
GOLD, CREAM, INK = '#E7C26A', '#F6EBD6', '#1A120B'

def col(h, a=255):
    h = h.lstrip('#'); return skia.Color(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), int(a))
TF = {k: skia.Typeface.MakeFromFile(p) for k, p in dict(cinzel=FD + 'Cinzel-Variable.ttf', mont=FD2 + 'Montserrat-Black.ttf',
      play=FD + 'PlayfairDisplay-Variable.ttf', ital=FD + 'CormorantGaramond-Italic-Variable.ttf', pop=FD2 + 'Poppins-Bold.ttf').items()}
def font(tf, size, wght=None):
    t = TF[tf]
    if wght:
        try:
            pos = skia.FontArguments.VariationPosition([skia.FontArguments.VariationPosition.Coordinate(skia.FourByteTag('wght'), wght)])
            t = t.makeClone(skia.FontArguments().setVariationDesignPosition(pos))
        except Exception: pass
    f = skia.Font(t, size); f.setEdging(skia.Font.Edging.kAntiAlias); return f
def tw(s, f, tr=0): return f.measureText(s) + tr * max(0, len(s) - 1)
def text(c, s, x, y, f, h, a=255, tr=0, align='center', shadow=0, stroke=0, bold=0):
    w = tw(s, f, tr); x0 = x - w / 2 if align == 'center' else (x - w if align == 'right' else x)
    def run(p, dx=0, dy=0):
        xx = x0
        for ch in s: c.drawString(ch, xx + dx, y + dy, f, p); xx += f.measureText(ch) + tr
    if shadow:
        p = skia.Paint(AntiAlias=True, Color=col('#000000', min(255, a * .75))); p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, shadow)); run(p, 3, 5)
    if stroke:
        p = skia.Paint(AntiAlias=True, Color=col('#000000', a), Style=skia.Paint.kStroke_Style, StrokeWidth=stroke, StrokeJoin=skia.Paint.kRound_Join); run(p)
    fp = skia.Paint(AntiAlias=True, Color=col(h, a))
    if bold: fp.setStyle(skia.Paint.kStrokeAndFill_Style); fp.setStrokeWidth(bold); fp.setStrokeJoin(skia.Paint.kRound_Join)
    run(fp); return w

def ease(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)
def eout(x): x = min(1, max(0, x)); return 1 - (1 - x) ** 3
def back(x):
    x = min(1, max(0, x)); c1 = 1.9; return 1 + (c1 + 1) * (x - 1) ** 3 + c1 * (x - 1) ** 2
def env(t, a, b, fi=.25, fo=.25): return min(ease((t - a) / fi) if fi else 1, ease((b - t) / fo) if fo else 1) if a <= t <= b else 0

# ---------------------------------------------------------------- images
def sepia(im):
    g = ImageOps.grayscale(im); g = ImageOps.autocontrast(g, cutoff=1)
    g = ImageEnhance.Contrast(g).enhance(1.12)
    return ImageOps.colorize(g, black='#1b120a', mid='#8a6a44', white='#f7ead2')
def load(name, kind):
    fp = os.path.join(D, 'media', name)
    if not os.path.exists(fp) and os.environ.get('PLACEHOLDER'): return Image.new('RGB', (768, 1344), '#5a4a3a')
    im = Image.open(fp).convert('RGB')
    if kind == 'bw': im = sepia(im)
    elif kind == 'ai':
        im = ImageEnhance.Color(im).enhance(.9); im = ImageEnhance.Contrast(im).enhance(1.05)
    return im
def to_sk(im):
    a = np.asarray(im.convert('RGBA')); return skia.Image.fromarray(a.copy(), colorType=skia.kRGBA_8888_ColorType)
def cover(im, w, h, s=1.0):
    k = max(w / im.width, h / im.height) * s; im = im.resize((int(im.width * k + .5), int(im.height * k + .5)), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2; return im.crop((x, y, x + w, y + h))

IMG, BG = {}, {}
def prep(key, name, kind, credit=None):
    im = load(name, kind)
    if kind == 'ai':
        im = im.resize((int(im.width * 1.45), int(im.height * 1.45)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2))
    else:
        if max(im.size) < 1600:
            k = 1600 / max(im.size); im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 50, 2))
        bg = cover(im, W // 4, H // 4).filter(ImageFilter.GaussianBlur(9)); bg = ImageEnhance.Brightness(bg).enhance(.5)
        BG[key] = to_sk(bg.resize((W, H), Image.BILINEAR))
    IMG[key] = (to_sk(im), credit)

# ---------------------------------------------------------------- the cheque (illustration, not the real document)
def make_cheque():
    cw, ch = 1500, 660
    im = Image.new('RGB', (cw, ch), '#efe2c4'); px = np.asarray(im).astype(np.float32)
    yy, xx = np.mgrid[0:ch, 0:cw]
    px *= (1 - .10 * (((xx - cw / 2) / cw) ** 2 + ((yy - ch / 2) / ch) ** 2))[..., None]
    px += np.random.default_rng(3).normal(0, 5, (ch, cw, 1))
    im = Image.fromarray(np.clip(px, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    for k in range(60):     # guilloche lines
        pts = [(x, ch / 2 + 140 * math.sin(x / 70 + k * .21) * math.cos(x / 230 + k * .05)) for x in range(0, cw, 6)]
        d.line(pts, fill=(222, 206, 172), width=1)
    d.rectangle((14, 14, cw - 15, ch - 15), outline='#6b4f2a', width=5); d.rectangle((30, 30, cw - 31, ch - 31), outline='#9c7a45', width=2)
    serif = lambda s: ImageFont.truetype(FD + 'PlayfairDisplay-Variable.ttf', s)
    hand = lambda s: ImageFont.truetype(FD + 'Kalam-Bold.ttf', s)
    d.text((70, 60), 'No. 1911', font=serif(30), fill='#5a4218')
    d.text((cw - 70, 70), 'Dec. 18, 1911', font=hand(52), fill='#1d2a55', anchor='ra'); d.line((cw - 470, 135, cw - 70, 135), fill='#5a4218', width=2)
    d.text((70, 220), 'PAY TO THE', font=serif(26), fill='#5a4218'); d.text((70, 252), 'ORDER OF', font=serif(26), fill='#5a4218')
    d.text((250, 205), 'White Star Line', font=hand(76), fill='#1d2a55'); d.line((240, 290, 1110, 290), fill='#5a4218', width=2)
    d.rectangle((1150, 210, cw - 70, 290), outline='#5a4218', width=3); d.text((1165, 218), '$ 300.00', font=hand(60), fill='#1d2a55')
    d.text((80, 345), 'Three hundred and 00/100', font=hand(62), fill='#1d2a55'); d.line((70, 425, cw - 330, 425), fill='#5a4218', width=2)
    d.text((cw - 310, 385), 'DOLLARS', font=serif(34), fill='#5a4218')
    d.text((cw - 90, 500), 'M. S. Hershey', font=hand(78), fill='#1d2a55', anchor='ra'); d.line((cw - 600, 590, cw - 70, 590), fill='#5a4218', width=2)
    return im
CHEQUE = None

# ---------------------------------------------------------------- overlays
rng = np.random.default_rng(1)
GRAIN = [to_sk(Image.fromarray(np.dstack([np.full((H // 2, W // 2), v, np.uint8) for v in (128, 128, 128)] +
         [np.clip(rng.normal(0, 26, (H // 2, W // 2)) + 18, 0, 255).astype(np.uint8)]), 'RGBA').resize((W, H), Image.NEAREST)) for _ in range(6)]
def overlays(c, t):
    p = skia.Paint(); p.setBlendMode(skia.BlendMode.kOverlay); p.setAlphaf(.55)
    c.drawImage(GRAIN[int(t * 12) % 6], 0, 0, skia.SamplingOptions(), p)
    # warm light leak drifting across the top-right
    lx = W * (.85 + .25 * math.sin(t * .35)); ly = H * (.12 + .05 * math.cos(t * .27))
    g = skia.GradientShader.MakeRadial((lx, ly), 720, [col('#FFB35C', 70), col('#FF8A3D', 0)], [0, 1])
    lp = skia.Paint(); lp.setShader(g); lp.setBlendMode(skia.BlendMode.kScreen); c.drawRect(skia.Rect(0, 0, W, H), lp)
    vg = skia.GradientShader.MakeRadial((W / 2, H * .46), H * .72, [col('#000000', 0), col('#000000', 150)], [.55, 1])
    vp = skia.Paint(); vp.setShader(vg); c.drawRect(skia.Rect(0, 0, W, H), vp)

def pill(c, s, x, y, h='#000000', a=170, fg=CREAM, size=30):
    f = font('pop', size); w = tw(s, f, 2) + 44
    c.drawRoundRect(skia.Rect(x - w / 2, y - size * 1.15, x + w / 2, y + size * .55), 26, 26, skia.Paint(AntiAlias=True, Color=col(h, a)))
    text(c, s, x, y, f, fg, 255, 2)

def tag(c, s, t, a, b):
    e = env(t, a, b, .3, .3)
    if e: pill(c, s, W / 2, 1238, '#000000', 160 * e, size=24)

def credit(c, s, t, a, b):
    e = env(t, a, b, .3, .3)
    if e and s: text(c, s, W / 2, 1640, font('pop', 20), '#D9CBB0', 200 * e)

def stamp(c, s, t, a, b, y=330, size=88, sub=None):
    e = env(t, a, b, .2, .3)
    if not e: return
    k = back((t - a) / .45); c.save(); c.translate(W / 2, y); c.scale(.85 + .15 * k, .85 + .15 * k)
    f = font('cinzel', size, 800); w = tw(s, f, 6)
    lp = skia.Paint(AntiAlias=True, Color=col(GOLD, 255 * e), StrokeWidth=3)
    c.drawLine(-w / 2 - 10, -size - 18, w / 2 + 10, -size - 18, lp); c.drawLine(-w / 2 - 10, 26, w / 2 + 10, 26, lp)
    text(c, s, 0, 0, f, CREAM, 255 * e, 6, shadow=12, bold=2.2)
    if sub: text(c, sub, 0, 76, font('ital', 46, 600), GOLD, 255 * e, 1, shadow=8)
    c.restore()

# ---------------------------------------------------------------- shots
def draw_full(c, key, t, a, b, z0=1.04, z1=1.16, dx=0, dy=0):
    im, _ = IMG[key]; u = ease((t - a) / max(.1, b - a)); z = z0 + (z1 - z0) * u
    k = max(W / im.width(), H / im.height()) * z; w, h = im.width() * k, im.height() * k
    x = (W - w) / 2 + dx * (u - .5) * 2; y = (H - h) / 2 + dy * (u - .5) * 2
    c.drawImageRect(im, skia.Rect(x, y, x + w, y + h), skia.SamplingOptions(skia.FilterMode.kLinear))

def draw_framed(c, key, t, a, b, z0=1.0, z1=1.08, cy=820, maxw=1000, maxh=760, focus=(.5, .5), zoomto=1.0):
    im, _ = IMG[key]; u = ease((t - a) / max(.1, b - a))
    bz = 1.08 + .06 * u; c.save(); c.translate(W / 2, H / 2); c.scale(bz, bz); c.translate(-W / 2, -H / 2)
    c.drawImage(BG[key], 0, 0); c.restore()
    k = min(maxw / im.width(), maxh / im.height()); fw, fh = im.width() * k, im.height() * k
    x0, y0 = (W - fw) / 2, cy - fh / 2
    sh = skia.Paint(AntiAlias=True, Color=col('#000000', 170)); sh.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 22))
    c.drawRect(skia.Rect(x0 + 6, y0 + 16, x0 + fw + 6, y0 + fh + 16), sh)
    c.drawRect(skia.Rect(x0 - 10, y0 - 10, x0 + fw + 10, y0 + fh + 10), skia.Paint(AntiAlias=True, Color=col('#F3E7CF')))
    c.save(); c.clipRect(skia.Rect(x0, y0, x0 + fw, y0 + fh))
    z = (z0 + (z1 - z0) * u) * (1 + (zoomto - 1) * u); fx, fy = focus
    cx, cyy = x0 + fw * (.5 + (fx - .5) * u), y0 + fh * (.5 + (fy - .5) * u)
    c.translate(cx, cyy); c.scale(z, z); c.translate(-cx, -cyy)
    c.drawImageRect(im, skia.Rect(x0, y0, x0 + fw, y0 + fh), skia.SamplingOptions(skia.FilterMode.kLinear)); c.restore()

DESK = None
def draw_cheque(c, t, a, b, keys):
    """keys: list of (time, zoom, fx, fy, rot) camera keyframes over the cheque"""
    c.drawImage(DESK, 0, 0)
    ks = keys
    if t <= ks[0][0]: z, fx, fy, r = ks[0][1:]
    elif t >= ks[-1][0]: z, fx, fy, r = ks[-1][1:]
    else:
        for (t0, *v0), (t1, *v1) in zip(ks, ks[1:]):
            if t0 <= t <= t1:
                u = ease((t - t0) / (t1 - t0)); z, fx, fy, r = [p + (q - p) * u for p, q in zip(v0, v1)]; break
    im = CHEQUE; cw, ch = im.width(), im.height(); base = 980 / cw
    c.save(); c.translate(W / 2, 820); c.rotate(r); c.scale(base * z, base * z); c.translate(-cw * fx, -ch * fy)
    sh = skia.Paint(AntiAlias=True, Color=col('#000000', 190)); sh.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 26))
    c.drawRect(skia.Rect(14, 30, cw + 14, ch + 30), sh); c.drawImage(im, 0, 0); c.restore()

def make_desk():
    y, x = np.mgrid[0:H // 4, 0:W // 4].astype(np.float32)
    grain = (np.sin(x / 3.1 + np.sin(y / 23.0) * 2.2) * .5 + .5) * 18
    base = np.dstack([62 + grain, 38 + grain * .6, 22 + grain * .35])
    r = np.hypot(x - W / 8, y - H / 9) / (H / 4); base *= np.clip(1.25 - r * .9, .35, 1.2)[..., None]
    im = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))
    return to_sk(im)

def endcard(c, t, a):
    u = eout((t - a) / .6)
    c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col('#120c07')))
    g = skia.GradientShader.MakeRadial((W / 2, H * .42), 900, [col('#5a3d1c', 200), col('#120c07', 0)], [0, 1])
    p = skia.Paint(); p.setShader(g); c.drawRect(skia.Rect(0, 0, W, H), p)
    lg, _ = IMG['logo']; s = 300 / lg.width()
    c.save(); c.translate(W / 2, 470); c.scale(s * (.9 + .1 * u), s * (.9 + .1 * u)); c.translate(-lg.width() / 2, -lg.height() / 2)
    pp = skia.Paint(); pp.setAlphaf(u); c.drawImage(lg, 0, 0, skia.SamplingOptions(skia.FilterMode.kLinear), pp); c.restore()
    text(c, 'FROM THE BEGINNING', W / 2, 700, font('cinzel', 66), CREAM, 255 * u, 4, shadow=10, bold=2)
    text(c, 'Watch the full story', W / 2, 790, font('ital', 54, 600), GOLD, 255 * u, 1)
    th, _ = IMG['thumb']; tw_ = 860; th_ = tw_ * th.height() / th.width(); y0 = 860 + 40 * (1 - u)
    sh = skia.Paint(AntiAlias=True, Color=col('#000000', 200 * u)); sh.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 24))
    c.drawRect(skia.Rect((W - tw_) / 2 + 8, y0 + 18, (W + tw_) / 2 + 8, y0 + th_ + 18), sh)
    c.drawRect(skia.Rect((W - tw_) / 2 - 6, y0 - 6, (W + tw_) / 2 + 6, y0 + th_ + 6), skia.Paint(AntiAlias=True, Color=col(GOLD, 255 * u)))
    pp = skia.Paint(); pp.setAlphaf(u); c.drawImageRect(th, skia.Rect((W - tw_) / 2, y0, (W + tw_) / 2, y0 + th_), skia.SamplingOptions(skia.FilterMode.kLinear), pp)
    # pulsing play badge
    r = 62 * (1 + .06 * math.sin(t * 6)); cx, cy = W / 2, y0 + th_ / 2
    c.drawCircle(cx, cy, r, skia.Paint(AntiAlias=True, Color=col('#E63946', 235 * u)))
    path = skia.Path(); path.moveTo(cx - 18, cy - 28); path.lineTo(cx + 30, cy); path.lineTo(cx - 18, cy + 28); path.close()
    c.drawPath(path, skia.Paint(AntiAlias=True, Color=col('#FFFFFF', 255 * u)))

# ---------------------------------------------------------------- the edit
# (start, end, kind, args)  - kinds: cheque, full, framed, end
SHOTS = [
    (0.00, 4.14, 'cheque', dict(keys=[(0, .62, .5, .5, -6), (4.14, .80, .5, .5, -3)])),
    (4.14, 6.60, 'framed', dict(key='hershey', z0=1.0, z1=1.1, maxw=760, maxh=780, cy=830)),
    (6.60, 11.48, 'cheque', dict(keys=[(6.6, 1.25, .80, .38, -3), (8.4, 1.55, .86, .38, -2), (10.0, 1.30, .45, .38, -1), (11.48, 1.05, .45, .5, 0)])),
    (11.48, 15.68, 'framed', dict(key='titanic', z0=1.0, z1=1.12, cy=880)),
    (15.68, 17.50, 'framed', dict(key='car', z0=1.0, z1=1.1, cy=880, maxw=900)),
    (17.50, 19.48, 'full', dict(key='riviera', z0=1.05, z1=1.16, dy=-40)),
    (19.48, 24.10, 'full', dict(key='telegram', z0=1.04, z1=1.18, dx=30)),
    (24.10, 27.70, 'framed', dict(key='amerika', z0=1.0, z1=1.12, cy=880)),
    (27.70, 29.40, 'full', dict(key='ice', z0=1.10, z1=1.02)),
    (29.40, 33.58, 'framed', dict(key='stower', z0=1.0, z1=1.18, cy=880, focus=(.62, .45), zoomto=1.05)),
    (33.58, 36.02, 'framed', dict(key='nyt', z0=1.0, z1=1.0, cy=760, maxw=860, maxh=930, focus=(.5, .22), zoomto=1.55)),
    (36.02, 38.40, 'framed', dict(key='radio', z0=1.0, z1=1.1, cy=880)),
    (38.40, 41.72, 'framed', dict(key='wire', z0=1.0, z1=1.0, cy=880, focus=(.36, .44), zoomto=1.9)),
    (41.72, 46.88, 'full', dict(key='factory', z0=1.03, z1=1.18, dy=30)),
    (46.88, 50.80, 'cheque', dict(keys=[(46.88, .70, .5, .5, 4), (50.8, .86, .5, .5, 2)])),
    (50.80, END, 'end', {}),
]
TAGS = [('ILLUSTRATION · the real check is in the Hershey archives', 0.4, 4.0), ('MILTON S. HERSHEY · c. 1905', 4.3, 6.5),
        ('ILLUSTRATION', 6.7, 11.3), ('RMS TITANIC · 1912', 11.6, 15.5), ('CATHERINE & MILTON HERSHEY', 15.8, 17.4),
        ('AI RECONSTRUCTION', 17.6, 24.0), ('SS AMERIKA · HAMBURG AMERICA LINE', 24.2, 27.6), ('AI RECONSTRUCTION', 27.8, 29.3),
        ('PAINTING · WILLY STÖWER, 1912', 29.5, 33.4), ('THE NEW YORK TIMES · APRIL 15, 1912', 33.7, 35.9),
        ("TITANIC'S WIRELESS ROOM · 1912", 36.1, 38.3), ("AMERIKA'S ICE MESSAGE · APRIL 14, 1912", 38.5, 41.6),
        ('AI RECONSTRUCTION', 41.8, 46.7), ('ILLUSTRATION', 47.0, 50.6)]
CAPS = [(0.00, 'THIS SMALL PIECE OF PAPER', 'PAPER'), (1.32, 'ALMOST CHANGED', 'CHANGED'), (2.52, 'CHOCOLATE HISTORY.', 'CHOCOLATE'),
        (4.14, 'IN DECEMBER 1911,', '1911,'), (6.60, 'MILTON HERSHEY WROTE A CHECK', 'CHECK'), (8.52, 'FOR $300', '$300'),
        (10.02, 'TO THE WHITE STAR LINE.', 'WHITE STAR LINE.'), (11.48, 'IT WAS A DEPOSIT', 'DEPOSIT'), (12.72, 'FOR A FIRST-CLASS ROOM', 'FIRST-CLASS'),
        (14.40, 'ON THE TITANIC.', 'TITANIC.'), (15.68, 'MILTON AND HIS WIFE KITTY', 'KITTY'), (16.96, 'WERE SPENDING THE WINTER IN FRANCE.', 'FRANCE.'),
        (19.48, 'BUT BUSINESS AT HOME', 'BUSINESS'), (20.68, 'NEEDED HIM SOONER.', 'SOONER.'), (22.22, 'SO HE CHANGED HIS PLANS.', 'CHANGED'),
        (24.10, 'HE SAILED HOME EARLY', 'EARLY'), (25.42, 'ON A GERMAN SHIP', 'GERMAN'), (26.70, 'CALLED THE AMERIKA.', 'AMERIKA.'),
        (27.70, 'DAYS LATER,', 'LATER,'), (29.08, 'ON APRIL 15TH, 1912,', '1912,'), (32.18, 'THE TITANIC SANK.', 'SANK.'),
        (33.58, 'MORE THAN 1,500 PEOPLE DIED.', '1,500'), (36.02, 'AND THE AMERIKA?', 'AMERIKA?'), (37.28, 'IT WAS ONE OF THE SHIPS', 'ONE'),
        (38.96, 'THAT HAD WARNED THE TITANIC', 'WARNED'), (40.14, 'ABOUT ICE.', 'ICE.'), (41.72, 'MILTON HERSHEY WENT ON TO BUILD', 'BUILD'),
        (43.32, 'HIS TOWN,', 'TOWN,'), (44.16, 'HIS SCHOOL,', 'SCHOOL,'), (45.12, 'AND HIS CHOCOLATE EMPIRE.', 'EMPIRE.'),
        (46.88, 'AND THAT CHECK IS STILL KEPT', 'STILL'), (48.94, 'IN THE HERSHEY ARCHIVES TODAY.', 'ARCHIVES'), (50.80, 'THE FULL STORY IS ON', 'FULL'),
        (52.38, 'FROM THE BEGINNING.', 'BEGINNING.')]
CAPS = [(a, CAPS[i + 1][0] - .04 if i + 1 < len(CAPS) else 54.3, s, k) for i, (a, s, k) in enumerate(CAPS)]
TRANS = {4.14: 'flash', 6.60: 'fade', 11.48: 'push', 15.68: 'fade', 17.50: 'fade', 19.48: 'push', 24.10: 'flash', 27.70: 'fade',
         29.40: 'flash', 33.58: 'fade', 36.02: 'push', 38.40: 'fade', 41.72: 'flash', 46.88: 'fade', 50.80: 'fade'}

def captions(c, t):
    for a, b, s, key in CAPS:
        if not (a <= t < b): continue
        k = back((t - a) / .28); al = 255 * min(1, (t - a) / .08) * min(1, (b - t) / .08)
        f = font('mont', 74); words = s.split(); lines, cur = [], []
        for w_ in words:
            if cur and tw(' '.join(cur + [w_]), f, 1) > 920: lines.append(cur); cur = []
            cur.append(w_)
        lines.append(cur)
        y0 = 1400 - (len(lines) - 1) * 46; kw = key.split()
        c.save(); c.translate(W / 2, y0); c.scale(.82 + .18 * k, .82 + .18 * k)
        for li, ln in enumerate(lines):
            full = ' '.join(ln); x = -tw(full, f, 1) / 2; y = li * 92
            for w_ in ln:
                hl = w_ in kw
                text(c, w_, x, y, f, GOLD if hl else '#FFFFFF', al, 1, 'left', shadow=10, stroke=9)
                x += tw(w_ + ' ', f, 1)
        c.restore()

def hook(c, t):
    e = env(t, 0, 4.05, .15, .3)
    if not e: return
    k = back(t / .5)
    c.save(); c.translate(W / 2, 300); c.scale(.8 + .2 * k, .8 + .2 * k)
    text(c, 'MILTON HERSHEY', 0, -125, font('cinzel', 54), CREAM, 255 * e, 8, shadow=8, bold=1.5)
    text(c, 'ALMOST BOARDED', 0, 0, font('cinzel', 96), '#FFFFFF', 255 * e, 3, shadow=14, bold=3)
    text(c, 'THE TITANIC', 0, 125, font('cinzel', 124), GOLD, 255 * e, 4, shadow=14, bold=3.5)
    c.restore()

def build_pops(c, t):
    for i, (a, s) in enumerate([(43.32, 'TOWN'), (44.16, 'SCHOOL'), (45.12, 'EMPIRE')]):
        e = env(t, a, 46.85, .01, .25)
        if not e: continue
        k = back((t - a) / .35); c.save(); c.translate(W / 2, 330 + i * 128); c.scale(.6 + .4 * k, .6 + .4 * k)
        text(c, s, 0, 0, font('cinzel', 104), GOLD if i == 2 else CREAM, 255 * e, 6, shadow=14, bold=3); c.restore()

def draw_shot(c, sh, t):
    a, b, kind, kw = sh
    if kind == 'cheque': draw_cheque(c, t, a, b, kw['keys'])
    elif kind == 'full': draw_full(c, kw['key'], t, a, b, kw.get('z0', 1.04), kw.get('z1', 1.16), kw.get('dx', 0), kw.get('dy', 0))
    elif kind == 'framed':
        k = dict(kw); key = k.pop('key'); draw_framed(c, key, t, a, b, **k)
    elif kind == 'end': endcard(c, t, a)

def frame(c, t):
    idx = next(i for i, s in enumerate(SHOTS) if s[0] <= t < s[1] or i == len(SHOTS) - 1)
    cur = SHOTS[idx]; draw_shot(c, cur, t)
    if cur[2] == 'full':     # dark bands so stamps and captions read on bright scenes
        for y0, y1, c0, c1 in ((0, 760, 190, 0), (1120, 1920, 0, 185)):
            g = skia.GradientShader.MakeLinear([(0, y0), (0, y1)], [col('#0B0805', c0), col('#0B0805', c1)])
            gp = skia.Paint(); gp.setShader(g); c.drawRect(skia.Rect(0, y0, W, y1), gp)
    # transition into the current shot
    tb = cur[0]; kind = TRANS.get(round(tb, 2)); d = t - tb
    if kind and idx > 0 and d < .35:
        prev = SHOTS[idx - 1]
        if kind in ('fade', 'push'):
            u = ease(d / .35); c.saveLayerAlpha(None, int(255 * (1 - u)))
            if kind == 'push':
                c.translate(W / 2, H / 2); c.scale(1 + .25 * u, 1 + .25 * u); c.translate(-W / 2, -H / 2)
            draw_shot(c, prev, t); c.restore()
    if kind == 'flash' and abs(d) < .22:
        c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col('#FFF6E4', 230 * (1 - abs(d) / .22))))
    if t < 50.8:
        overlays(c, t); hook(c, t)
        stamp(c, 'DECEMBER 1911', t, 4.14, 6.55, y=330)
        stamp(c, 'FRANCE', t, 17.5, 19.45, y=330, sub='Winter 1911 – 1912')
        stamp(c, 'APRIL 15, 1912', t, 29.1, 33.5, y=330)
        stamp(c, 'ICE WARNING', t, 38.4, 41.65, y=300, sub='"passed two large icebergs"')
        stamp(c, 'STILL IN THE ARCHIVES', t, 46.9, 50.7, y=330, size=62, sub='Hershey Community Archives')
        build_pops(c, t)
        for s, a, b in TAGS: tag(c, s, t, a, b)
    else:
        overlays(c, t)
    if t < 50.8: captions(c, t)
    if t > END - .6: c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col('#000000', 255 * ease((t - (END - .6)) / .6))))

def setup():
    global CHEQUE, DESK
    CHEQUE = to_sk(make_cheque()); DESK = make_desk()
    cr = lambda f: open(os.path.join(D, 'media', f + '.credit.txt')).read().split('|')
    def c2(f):
        n, a, l = [x.strip() for x in cr(f)]; a = a.replace('Unknown authorUnknown author', 'Unknown author')
        return f'Photo: {a} · {l} · Wikimedia Commons'
    prep('hershey', 'hershey_1905.jpg', 'bw', c2('hershey_1905.jpg')); prep('titanic', 'titanic.jpg', 'bw', c2('titanic.jpg'))
    prep('car', 'hersheys_car.jpg', 'bw', c2('hersheys_car.jpg')); prep('amerika', 'amerika.jpg', 'bw', c2('amerika.jpg'))
    prep('stower', 'stower.jpg', 'bw', 'Willy Stöwer, 1912 · Public domain · Wikimedia Commons'); prep('nyt', 'nyt.png', 'bw', c2('nyt.png'))
    prep('radio', 'radio_room.jpg', 'bw', c2('radio_room.jpg')); prep('wire', 'amerika_1912.jpg', 'bw', c2('amerika_1912.jpg'))
    for k in ('riviera', 'telegram', 'ice', 'factory'): prep(k, 'ai/' + k + '.png', 'ai')
    IMG['logo'] = (to_sk(Image.open(TR + 'mcp-vidIQ-blob-1796490015683-ewbk53.jpg').convert('RGB')), None)
    IMG['thumb'] = (to_sk(Image.open(TR + 'mcp-vidIQ-blob-1796490015683-m4cpkg.jpg').convert('RGB')), None)

def render(out, t0=0, t1=END, stills=None):
    setup(); surf = skia.Surface(W, H); c = surf.getCanvas()
    if stills:
        for t in stills:
            c.clear(skia.ColorBLACK); frame(c, t); surf.makeImageSnapshot().save(f'{out}_{t:05.2f}.png', skia.kPNG)
        return
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    n0, n1 = int(t0 * FPS), int(t1 * FPS)
    for n in range(n0, n1):
        t = n / FPS; c.clear(skia.ColorBLACK); frame(c, t)
        p.stdin.write(surf.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType).tobytes())
        if n % 150 == 0: print(f'{t:.1f}s', flush=True)
    p.stdin.close(); p.wait()

if __name__ == '__main__':
    a = sys.argv
    if len(a) > 1 and a[1] == 'stills': render(os.path.join(D, 'qa', 's'), stills=[float(x) for x in a[2:]])
    elif len(a) > 2: render(os.path.join(D, 'preview.mp4'), float(a[1]), float(a[2]))
    else: render(os.path.join(D, 'short_video.mp4'))
