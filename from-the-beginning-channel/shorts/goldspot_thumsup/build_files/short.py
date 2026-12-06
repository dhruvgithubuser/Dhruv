"""Gold Spot is back + Thums Up: 9:16 Hindi documentary Short (1080x1920, 30 fps), CapCut-style effects.
usage: python short.py                 -> short_video.mp4 (video only; audio from mix.py)
       python short.py stills t1 t2 .. -> qa/s_<t>.png"""
import os, sys, math, json, subprocess
import numpy as np, skia
from PIL import Image, ImageFilter, ImageEnhance, ImageOps, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
END = 54.6
D = os.path.dirname(os.path.abspath(__file__))
FD = '/root/.claude/skills/finance-documentary-studio/assets/fonts/'
FD2 = '/root/.claude/skills/clipper/assets/fonts/'
HF = '/root/FinanceStudio/fonts/'
TR = '/root/.claude/projects/-home-user-Dhruv/c2435671-202b-5a8a-84fa-3eefb75a44a8/tool-results/'
ORANGE, CREAM, GOLD, RED, INK = '#FF9A1F', '#F6EBD6', '#E7C26A', '#E5383B', '#1A120B'

def col(h, a=255):
    h = h.lstrip('#'); return skia.Color(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), int(max(0, min(255, a))))
TF = {k: skia.Typeface.MakeFromFile(p) for k, p in dict(cinzel=FD + 'Cinzel-Variable.ttf', mont=FD2 + 'Montserrat-Black.ttf',
      ital=FD + 'CormorantGaramond-Italic-Variable.ttf', pop=FD2 + 'Poppins-Bold.ttf').items()}
def font(tf, size): f = skia.Font(TF[tf], size); f.setEdging(skia.Font.Edging.kAntiAlias); return f
def tw(s, f, tr=0): return f.measureText(s) + tr * max(0, len(s) - 1)
def text(c, s, x, y, f, h, a=255, tr=0, align='center', shadow=0, stroke=0, bold=0):
    w = tw(s, f, tr); x0 = x - w / 2 if align == 'center' else (x - w if align == 'right' else x)
    def run(p, dx=0, dy=0):
        xx = x0
        for ch in s: c.drawString(ch, xx + dx, y + dy, f, p); xx += f.measureText(ch) + tr
    if shadow:
        p = skia.Paint(AntiAlias=True, Color=col('#000000', a * .75)); p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, shadow)); run(p, 3, 5)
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

def to_sk(im):
    a = np.asarray(im.convert('RGBA')); return skia.Image.fromarray(a.copy(), colorType=skia.kRGBA_8888_ColorType)

# ---------------------------------------------------------------- Hindi text (PIL + raqm shaping -> skia sprite)
_SP = {}
def hsprite(s, size, fill, stroke=0, sfill='#000000', face='Mukta-ExtraBold.ttf', shadow=0):
    key = (s, size, fill, stroke, sfill, face, shadow)
    if key in _SP: return _SP[key]
    f = ImageFont.truetype(HF + face, size, layout_engine=ImageFont.Layout.RAQM)
    l, t_, r, b = f.getbbox(s, stroke_width=stroke); pad = 20 + shadow * 2
    w, h = r - l + pad * 2, b - t_ + pad * 2
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if shadow:
        sh = Image.new('RGBA', (w, h), (0, 0, 0, 0)); ImageDraw.Draw(sh).text((pad - l + 4, pad - t_ + 7), s, font=f, fill=(0, 0, 0, 200), stroke_width=stroke, stroke_fill=(0, 0, 0, 200))
        im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(shadow))); d = ImageDraw.Draw(im)
    d.text((pad - l, pad - t_), s, font=f, fill=fill, stroke_width=stroke, stroke_fill=sfill)
    sp = (to_sk(im), w, h, pad); _SP[key] = sp; return sp
def htext(c, s, x, y, size, fill, a=255, stroke=0, shadow=8, face='Mukta-ExtraBold.ttf', align='center'):
    img, w, h, pad = hsprite(s, size, fill, stroke, face=face, shadow=shadow)
    x0 = x - w / 2 if align == 'center' else x - pad
    p = skia.Paint(); p.setAlphaf(max(0, min(1, a / 255)))
    c.drawImage(img, x0, y - h / 2, skia.SamplingOptions(skia.FilterMode.kLinear), p); return w - 2 * pad

# ---------------------------------------------------------------- images
IMG, BG = {}, {}
def prep(key, name, kind):
    fp = os.path.join(D, 'media', name)
    if not os.path.exists(fp): im = Image.new('RGB', (768, 1344), '#5a3a1a')
    else: im = Image.open(fp).convert('RGB')
    if kind == 'ai':
        im = ImageEnhance.Contrast(im).enhance(1.05)
        im = im.resize((int(im.width * 1.45), int(im.height * 1.45)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2))
    else:
        if max(im.size) < 1600:
            k = 1600 / max(im.size); im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS)
        bgim = im.copy(); bgim.thumbnail((W // 4, H // 4))
        bg = ImageOps.fit(im, (W // 4, H // 4)).filter(ImageFilter.GaussianBlur(9)); bg = ImageEnhance.Brightness(bg).enhance(.45)
        BG[key] = to_sk(bg.resize((W, H), Image.BILINEAR))
    IMG[key] = to_sk(im)
    if kind == 'ai':   # grayscale twin for the colour-drain effect
        IMG[key + '_bw'] = to_sk(ImageOps.colorize(ImageOps.autocontrast(ImageOps.grayscale(im)), '#14100c', '#7d6e5e', '#efe6da'))

def make_notice():
    """Illustration of the 1977 rule (NOT a real government document)."""
    cw, ch = 1200, 1240
    im = Image.new('RGB', (cw, ch), '#efe4cc'); px = np.asarray(im).astype(np.float32)
    yy, xx = np.mgrid[0:ch, 0:cw]; px *= (1 - .14 * (((xx - cw / 2) / cw) ** 2 + ((yy - ch / 2) / ch) ** 2))[..., None]
    px += np.random.default_rng(4).normal(0, 6, (ch, cw, 1)); im = Image.fromarray(np.clip(px, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    d.rectangle((18, 18, cw - 19, ch - 19), outline='#5a4218', width=6); d.rectangle((38, 38, cw - 39, ch - 39), outline='#9c7a45', width=2)
    F = lambda s, face='Mukta-ExtraBold.ttf': ImageFont.truetype(HF + face, s, layout_engine=ImageFont.Layout.RAQM)
    d.text((cw / 2, 150), '1977', font=ImageFont.truetype(FD + 'Cinzel-Variable.ttf', 150), fill='#3b2a12', anchor='mm')
    d.text((cw / 2, 300), 'विदेशी कंपनियों के लिए नियम', font=F(70), fill='#3b2a12', anchor='mm')
    d.line((150, 370, cw - 150, 370), fill='#5a4218', width=3)
    d.text((120, 520), '1.  अपना फार्मूला बताओ', font=F(84), fill='#1d2a55', anchor='lm')
    d.text((120, 700), '2.  60% हिस्सा', font=F(84), fill='#1d2a55', anchor='lm')
    d.text((190, 810), 'भारतीय कंपनी को दो', font=F(84), fill='#1d2a55', anchor='lm')
    d.text((cw / 2, 1100), 'चित्रण · ILLUSTRATION', font=F(40, 'Mukta-Bold.ttf'), fill='#7a6340', anchor='mm')
    return im

# ---------------------------------------------------------------- overlays
rng = np.random.default_rng(1)
GRAIN = [to_sk(Image.fromarray(np.dstack([np.full((H // 2, W // 2), 128, np.uint8)] * 3 +
         [np.clip(rng.normal(0, 26, (H // 2, W // 2)) + 18, 0, 255).astype(np.uint8)]), 'RGBA').resize((W, H), Image.NEAREST)) for _ in range(6)]
def overlays(c, t):
    p = skia.Paint(); p.setBlendMode(skia.BlendMode.kOverlay); p.setAlphaf(.5)
    c.drawImage(GRAIN[int(t * 12) % 6], 0, 0, skia.SamplingOptions(), p)
    lx = W * (.85 + .25 * math.sin(t * .35)); ly = H * (.12 + .05 * math.cos(t * .27))
    g = skia.GradientShader.MakeRadial((lx, ly), 760, [col('#FFA040', 80), col('#FF7A1A', 0)], [0, 1])
    lp = skia.Paint(); lp.setShader(g); lp.setBlendMode(skia.BlendMode.kScreen); c.drawRect(skia.Rect(0, 0, W, H), lp)
    vg = skia.GradientShader.MakeRadial((W / 2, H * .46), H * .72, [col('#000000', 0), col('#000000', 150)], [.55, 1])
    vp = skia.Paint(); vp.setShader(vg); c.drawRect(skia.Rect(0, 0, W, H), vp)

def scrims(c):
    for y0, y1, c0, c1 in ((0, 760, 185, 0), (1120, 1920, 0, 195)):
        g = skia.GradientShader.MakeLinear([(0, y0), (0, y1)], [col('#0B0805', c0), col('#0B0805', c1)])
        gp = skia.Paint(); gp.setShader(g); c.drawRect(skia.Rect(0, y0, W, y1), gp)

def pill(c, s, x, y, size=24, a=160):
    f = font('pop', size); w = tw(s, f, 2) + 44
    c.drawRoundRect(skia.Rect(x - w / 2, y - size * 1.15, x + w / 2, y + size * .55), 26, 26, skia.Paint(AntiAlias=True, Color=col('#000000', a)))
    text(c, s, x, y, f, CREAM, 255 * a / 160, 2)
def tag(c, s, t, a, b):
    e = env(t, a, b, .3, .3)
    if e: pill(c, s, W / 2, 1238, 24, 160 * e)

def stamp(c, s, t, a, b, y=330, size=110, sub=None, color=CREAM, line=GOLD):
    e = env(t, a, b, .15, .25)
    if not e: return
    k = back((t - a) / .4); c.save(); c.translate(W / 2, y); c.scale(.7 + .3 * k, .7 + .3 * k)
    f = font('mont', size); w = tw(s, f, 6)
    lp = skia.Paint(AntiAlias=True, Color=col(line, 255 * e), StrokeWidth=4)
    c.drawLine(-w / 2 - 12, -size - 14, w / 2 + 12, -size - 14, lp); c.drawLine(-w / 2 - 12, 30, w / 2 + 12, 30, lp)
    text(c, s, 0, 0, f, color, 255 * e, 6, shadow=14, stroke=10)
    if sub: htext(c, sub, 0, 95, 58, GOLD, 255 * e, stroke=0, shadow=6)
    c.restore()

def slam(c, s, t, a, b, y=780, rot=-12, color=RED, size=150):
    """rubber-stamp slam: drops from big to normal with a hard landing"""
    e = env(t, a, b, .01, .25)
    if not e: return
    u = (t - a) / .18; z = 2.4 - 1.4 * eout(u) if u < 1 else 1.0
    c.save(); c.translate(W / 2, y); c.rotate(rot); c.scale(z, z)
    f = font('mont', size); w = tw(s, f, 4) + 70
    bp = skia.Paint(AntiAlias=True, Color=col(color, 235 * e), Style=skia.Paint.kStroke_Style, StrokeWidth=12)
    c.drawRoundRect(skia.Rect(-w / 2, -size * .95, w / 2, size * .35), 18, 18, bp)
    text(c, s, 0, 0, f, color, 235 * e, 4)
    c.restore()

def pops(c, t, items, end, y0=330, step=135, size=100):
    for i, (a, s, h) in enumerate(items):
        e = env(t, a, end, .01, .25)
        if not e: continue
        k = back((t - a) / .3); c.save(); c.translate(W / 2, y0 + i * step); c.scale(.5 + .5 * k, .5 + .5 * k)
        text(c, s, 0, 0, font('mont', size), h, 255 * e, 3, shadow=14, stroke=10); c.restore()

# ---------------------------------------------------------------- shots
def draw_full(c, key, t, a, b, z0=1.04, z1=1.16, dx=0, dy=0, drain=None):
    im = IMG[key]; u = ease((t - a) / max(.1, b - a)); z = z0 + (z1 - z0) * u
    k = max(W / im.width(), H / im.height()) * z; w, h = im.width() * k, im.height() * k
    x = (W - w) / 2 + dx * (u - .5) * 2; y = (H - h) / 2 + dy * (u - .5) * 2
    r = skia.Rect(x, y, x + w, y + h); so = skia.SamplingOptions(skia.FilterMode.kLinear)
    c.drawImageRect(im, r, so)
    if drain:   # colour drains to black & white (Gold Spot fading out)
        p = skia.Paint(); p.setAlphaf(ease((t - drain[0]) / (drain[1] - drain[0]))); c.drawImageRect(IMG[key + '_bw'], r, so, p)

def draw_framed(c, key, t, a, b, z0=1.0, z1=1.08, cy=820, maxw=980, maxh=820):
    im = IMG[key]; u = ease((t - a) / max(.1, b - a))
    bz = 1.08 + .06 * u; c.save(); c.translate(W / 2, H / 2); c.scale(bz, bz); c.translate(-W / 2, -H / 2); c.drawImage(BG[key], 0, 0); c.restore()
    k = min(maxw / im.width(), maxh / im.height()); fw, fh = im.width() * k, im.height() * k; x0, y0 = (W - fw) / 2, cy - fh / 2
    sh = skia.Paint(AntiAlias=True, Color=col('#000000', 170)); sh.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 22))
    c.drawRect(skia.Rect(x0 + 6, y0 + 16, x0 + fw + 6, y0 + fh + 16), sh)
    c.drawRect(skia.Rect(x0 - 10, y0 - 10, x0 + fw + 10, y0 + fh + 10), skia.Paint(AntiAlias=True, Color=col('#F3E7CF')))
    c.save(); c.clipRect(skia.Rect(x0, y0, x0 + fw, y0 + fh)); z = z0 + (z1 - z0) * u
    c.translate(W / 2, cy); c.scale(z, z); c.translate(-W / 2, -cy)
    c.drawImageRect(im, skia.Rect(x0, y0, x0 + fw, y0 + fh), skia.SamplingOptions(skia.FilterMode.kLinear)); c.restore()

NOTICE = DESK = None
def draw_notice(c, t, a, b):
    c.drawImage(DESK, 0, 0); u = ease((t - a) / (b - a))
    im = NOTICE; s = 860 / im.width() * (1.0 + .10 * u); rot = -4 + 3 * u
    # camera drifts from rule 1 to rule 2
    fy = .42 + .18 * ease((t - 17.8) / 1.4)
    c.save(); c.translate(W / 2, 800); c.rotate(rot); c.scale(s, s); c.translate(-im.width() / 2, -im.height() * fy)
    sh = skia.Paint(AntiAlias=True, Color=col('#000000', 190)); sh.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 26))
    c.drawRect(skia.Rect(14, 30, im.width() + 14, im.height() + 30), sh); c.drawImage(im, 0, 0); c.restore()

def make_desk():
    y, x = np.mgrid[0:H // 4, 0:W // 4].astype(np.float32)
    grain = (np.sin(x / 3.1 + np.sin(y / 23.0) * 2.2) * .5 + .5) * 18
    base = np.dstack([62 + grain, 38 + grain * .6, 22 + grain * .35])
    r = np.hypot(x - W / 8, y - H / 9) / (H / 4); base *= np.clip(1.25 - r * .9, .35, 1.2)[..., None]
    return to_sk(Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3)))

# ---------------------------------------------------------------- the edit
SHOTS = [
    (0.00, 7.36, 'full', dict(key='shelf', z0=1.02, z1=1.20, dy=-30)),
    (7.36, 10.88, 'full', dict(key='can26', z0=1.16, z1=1.04)),
    (10.88, 15.00, 'full', dict(key='stall50s', z0=1.04, z1=1.16, dx=40)),
    (15.00, 21.87, 'notice', {}),
    (21.87, 25.09, 'full', dict(key='crates77', z0=1.03, z1=1.15, dy=30)),
    (25.09, 26.45, 'full', dict(key='cola', z0=1.12, z1=1.04)),
    (26.45, 27.28, 'framed', dict(key='thumsup', z0=1.0, z1=1.06, cy=900, maxh=800)),
    (27.28, 30.83, 'full', dict(key='kids80s', z0=1.04, z1=1.14, dx=-30)),
    (30.83, 36.72, 'full', dict(key='deal93', z0=1.03, z1=1.18, dy=20)),
    (36.72, 40.42, 'full', dict(key='cola', z0=1.04, z1=1.18, dx=30)),
    (40.42, 43.72, 'full', dict(key='stall50s', z0=1.10, z1=1.22, drain=(41.2, 43.4))),
    (43.72, 46.54, 'full', dict(key='shelf', z0=1.18, z1=1.30)),
    (46.54, 50.98, 'full', dict(key='can26', z0=1.20, z1=1.05)),
    (50.98, END, 'full', dict(key='kids80s', z0=1.10, z1=1.20)),
]
TRANS = {7.36: 'flash', 10.88: 'whip', 15.0: 'push', 21.87: 'flash', 25.09: 'whip', 26.45: 'flash', 27.28: 'whip', 30.83: 'flash',
         36.72: 'whip', 40.42: 'push', 43.72: 'flash', 46.54: 'flash', 50.98: 'fade'}
IMPACTS = [6.31, 7.36, 10.88, 15.0, 21.87, 24.2, 26.45, 30.83, 35.59, 43.72, 44.9, 46.54, 48.0]   # zoom punch + shake
GLITCH = [(5.06, 5.35), (6.31, 6.75), (44.9, 45.35)]
TAGS = [('AI RECONSTRUCTION', .3, 7.2), ('AI ILLUSTRATION · NOT THE REAL CAN', 7.5, 10.7), ('AI RECONSTRUCTION', 11.0, 14.8),
        ('ILLUSTRATION', 15.1, 21.7), ('AI RECONSTRUCTION', 22.0, 26.3), ('THUMS UP · PHOTO: JOHN HOEY, CC BY 2.0', 26.5, 27.2),
        ('AI RECONSTRUCTION', 27.4, 43.6), ('AI RECONSTRUCTION', 43.8, 46.4), ('AI ILLUSTRATION · NOT THE REAL CAN', 46.7, 50.8)]
CUES = json.load(open(os.path.join(D, 'cues.json')))
for i, q in enumerate(CUES):   # captions hold until the next one starts
    q['end'] = CUES[i + 1]['start'] - .03 if i + 1 < len(CUES) else END - .5
    q['text'] = q['text'].replace('👇', '').strip()

def captions(c, t):
    for q in CUES:
        a, b = q['start'], q['end']
        if not (a <= t < b): continue
        k = back((t - a) / .25); al = 255 * min(1, (t - a) / .06) * min(1, (b - t) / .06)
        words = q['text'].split(); kw = set(q['key'].split()); size = 92
        sprites = [hsprite(w_, size, ORANGE if w_.strip(',!?:…') in kw or w_ in kw else '#FFFFFF', 9, shadow=8) for w_ in words]
        space = 22; lines, cur, cw_ = [], [], 0
        for sp in sprites:
            ww = sp[1] - 2 * sp[3]
            if cur and cw_ + space + ww > 940: lines.append(cur); cur, cw_ = [], 0
            cur.append(sp); cw_ += ww + (space if len(cur) > 1 else 0)
        lines.append(cur)
        c.save(); c.translate(W / 2, 1420 - (len(lines) - 1) * 52); c.scale(.8 + .2 * k, .8 + .2 * k)
        p = skia.Paint(); p.setAlphaf(al / 255)
        for li, ln in enumerate(lines):
            total = sum(sp[1] - 2 * sp[3] for sp in ln) + space * (len(ln) - 1); x = -total / 2
            for img, w_, h_, pad in ln:
                c.drawImage(img, x - pad, li * 112 - h_ / 2, skia.SamplingOptions(skia.FilterMode.kLinear), p); x += w_ - 2 * pad + space
        c.restore()
        if 'कमेंट' in q['text']:   # bouncing arrow under the last line
            yb = 1560 + 18 * abs(math.sin(t * 7)); ap = skia.Paint(AntiAlias=True, Color=col(ORANGE, al))
            path = skia.Path(); path.moveTo(W / 2 - 46, yb); path.lineTo(W / 2 + 46, yb); path.lineTo(W / 2, yb + 52); path.close(); c.drawPath(path, ap)

def hook(c, t):
    e = env(t, 0, 4.9, .1, .3)
    if not e: return
    k = back(t / .45); c.save(); c.translate(W / 2, 300); c.scale(.75 + .25 * k, .75 + .25 * k)
    wob = 1 + .025 * math.sin(t * 9)
    c.save(); c.scale(wob, wob); text(c, 'GOLD SPOT', 0, 0, font('mont', 150), ORANGE, 255 * e, 4, shadow=16, stroke=14); c.restore()
    htext(c, 'किसने ख़त्म किया था?', 0, 120, 84, '#FFFFFF', 255 * e, stroke=8, shadow=10)
    c.restore()

def counter(c, t, a=46.54, b=48.0, end=50.9):
    e = env(t, a, end, .05, .3)
    if not e: return
    u = eout((t - a) / (b - a)); yr = int(round(2000 + 26 * u))
    c.save(); c.translate(W / 2, 360); z = 1 + .12 * (1 - eout((t - b) / .3)) if t >= b else 1; c.scale(z, z)
    text(c, str(yr), 0, 0, font('mont', 190), ORANGE if t >= b else CREAM, 255 * e, 6, shadow=16, stroke=12)
    if t >= b: htext(c, '26 साल बाद · वापस!', 0, 110, 70, '#FFFFFF', 255 * e * ease((t - b) / .3), stroke=7, shadow=8)
    c.restore()

def vs_card(c, t, a=36.9, b=40.3):
    e = env(t, a, b, .15, .25)
    if not e: return
    k = back((t - a) / .4)
    c.save(); c.translate(W / 2, 330); c.scale(.6 + .4 * k, .6 + .4 * k)
    text(c, 'THUMS UP', -12, -40, font('mont', 112), '#FFFFFF', 255 * e, 3, shadow=14, stroke=10)
    text(c, 'VS', 0, 80, font('mont', 92), ORANGE, 255 * e, 3, shadow=14, stroke=8)
    text(c, 'PEPSI', 0, 195, font('mont', 112), '#FFFFFF', 255 * e, 3, shadow=14, stroke=10)
    c.restore()

def draw_shot(c, sh, t):
    a, b, kind, kw = sh
    if kind == 'full':
        k = dict(kw); key = k.pop('key'); draw_full(c, key, t, a, b, **k)
    elif kind == 'framed':
        k = dict(kw); key = k.pop('key'); draw_framed(c, key, t, a, b, **k)
    elif kind == 'notice': draw_notice(c, t, a, b)

SURF2 = None
def glitch(c, t):
    for a, b in GLITCH:
        if a <= t <= b:
            snap = c.getSurface().makeImageSnapshot(); amt = 26 * (1 - (t - a) / (b - a)) + 6
            c.clear(skia.ColorBLACK)
            for dx, m in ((amt, [1, 0, 0, 0, 0]), (0, [0, 1, 0, 0, 0]), (-amt, [0, 0, 1, 0, 0])):
                cm = [m[0], 0, 0, 0, 0, 0, m[1], 0, 0, 0, 0, 0, m[2], 0, 0, 0, 0, 0, 1, 0]
                p = skia.Paint(); p.setColorFilter(skia.ColorFilters.Matrix(cm)); p.setBlendMode(skia.BlendMode.kPlus)
                c.drawImage(snap, dx, 0, skia.SamplingOptions(), p)
            rr = np.random.default_rng(int(t * 100))   # horizontal slice tears
            for _ in range(4):
                y0 = int(rr.uniform(0, H - 120)); hh = int(rr.uniform(20, 110)); off = rr.uniform(-60, 60)
                c.drawImageRect(snap, skia.Rect(0, y0, W, y0 + hh), skia.Rect(off, y0, W + off, y0 + hh), skia.SamplingOptions())
            return

def frame(c, t):
    idx = next(i for i, s in enumerate(SHOTS) if s[0] <= t < s[1] or i == len(SHOTS) - 1)
    cur = SHOTS[idx]
    # zoom punch + shake on impacts
    c.save(); z = 1.0; sx = sy = 0.0
    for ti in IMPACTS:
        d = t - ti
        if 0 <= d < .3:
            z += .07 * (1 - eout(d / .3)); r = np.random.default_rng(int(t * 1000)); amp = 16 * (1 - d / .3)
            sx += r.uniform(-amp, amp); sy += r.uniform(-amp, amp)
    c.translate(W / 2 + sx, H / 2 + sy); c.scale(z, z); c.translate(-W / 2, -H / 2)
    draw_shot(c, cur, t)
    tb = cur[0]; kind = TRANS.get(round(tb, 2)); d = t - tb
    if kind and idx > 0 and d < .3:
        prev = SHOTS[idx - 1]; u = ease(d / .3)
        if kind in ('fade', 'push'):
            c.saveLayerAlpha(None, int(255 * (1 - u)))
            if kind == 'push': c.translate(W / 2, H / 2); c.scale(1 + .25 * u, 1 + .25 * u); c.translate(-W / 2, -H / 2)
            draw_shot(c, prev, t); c.restore()
        elif kind == 'whip':   # previous shot whips off left with motion blur, new one in from right
            blur = skia.Paint(); blur.setImageFilter(skia.ImageFilters.Blur(60 * (1 - abs(.5 - u) * 2) + 2, 0))
            c.saveLayer(None, blur); c.clear(skia.ColorBLACK)
            c.save(); c.translate(-W * u, 0); draw_shot(c, prev, t); c.restore()
            c.save(); c.translate(W * (1 - u), 0); draw_shot(c, cur, t); c.restore()
            c.restore()
    c.restore()
    if cur[2] == 'full': scrims(c)
    if kind == 'flash' and abs(d) < .2:
        c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col('#FFF3DD', 235 * (1 - abs(d) / .2))))
    glitch(c, t)
    overlays(c, t); hook(c, t)
    stamp(c, '2026', t, 7.4, 10.8, sub='26 साल बाद')
    stamp(c, '1952', t, 10.9, 14.95, sub='Parle · मुंबई')
    stamp(c, '1977', t, 21.9, 25.0, sub='COCA-COLA ने भारत छोड़ा')
    stamp(c, '1977', t, 25.1, 27.2, sub='नया देसी cola')
    pops(c, t, [(27.3, 'THUMS UP', '#FFFFFF'), (28.25, 'GOLD SPOT', ORANGE), (28.95, 'LIMCA', '#C9F27A')], 30.75)
    stamp(c, '1993', t, 30.9, 35.5, sub='COCA-COLA की वापसी')
    slam(c, 'SOLD', t, 35.59, 36.65, y=420)
    vs_card(c, t)
    if 41.97 <= t <= 43.7:
        e = env(t, 41.97, 43.7, .15, .2); k = back((t - 41.97) / .35)
        c.save(); c.translate(W / 2, 330); c.scale(.6 + .4 * k, .6 + .4 * k)
        text(c, 'GOLD SPOT', 0, -40, font('mont', 104), '#9c948a', 255 * e, 3, shadow=12, stroke=9)
        ap = skia.Paint(AntiAlias=True, Color=col(ORANGE, 255 * e)); pa = skia.Path(); pa.moveTo(-40, 40); pa.lineTo(40, 40); pa.lineTo(0, 95); pa.close(); c.drawPath(pa, ap); text(c, 'FANTA', 0, 190, font('mont', 120), ORANGE, 255 * e, 3, shadow=14, stroke=10); c.restore()
    stamp(c, '2000', t, 43.75, 46.45, sub='बंद', color='#cfc6bb', line='#8a8178')
    counter(c, t)
    for s, a, b in TAGS: tag(c, s, t, a, b)
    captions(c, t)
    if t > END - .6: c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col('#000000', 255 * ease((t - (END - .6)) / .6))))

def setup():
    global NOTICE, DESK
    NOTICE = to_sk(make_notice()); DESK = make_desk()
    for k in ('shelf', 'can26', 'stall50s', 'crates77', 'cola', 'kids80s', 'deal93'): prep(k, 'ai/' + k + '.png', 'ai')
    prep('thumsup', 'thumsup_bottle.jpg', 'photo')

def render(out, t0=0, t1=END, stills=None):
    setup(); surf = skia.Surface(W, H); c = surf.getCanvas()
    if stills:
        os.makedirs(os.path.dirname(out), exist_ok=True)
        for t in stills:
            c.clear(skia.ColorBLACK); frame(c, t); surf.makeImageSnapshot().save(f'{out}_{t:05.2f}.png', skia.kPNG)
        return
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    for n in range(int(t0 * FPS), int(t1 * FPS)):
        t = n / FPS; c.clear(skia.ColorBLACK); frame(c, t)
        p.stdin.write(surf.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType).tobytes())
        if n % 150 == 0: print(f'{t:.1f}s', flush=True)
    p.stdin.close(); p.wait()

if __name__ == '__main__':
    a = sys.argv
    if len(a) > 1 and a[1] == 'stills': render(os.path.join(D, 'qa', 's'), stills=[float(x) for x in a[2:]])
    elif len(a) > 2: render(os.path.join(D, 'preview.mp4'), float(a[1]), float(a[2]))
    else: render(os.path.join(D, 'short_video.mp4'))
