"""BILLIONAIRES UNFOLD, Short 01 (Day 1): "Ferrari को चुनौती देने वाला आदमी / The Man Who Challenged Ferrari".
Vertical 1080x1920, 30 fps, skia. 2D illustrated plates (gen_images.py) + vector map, chart and pie drawn here.
Timing comes from the voiceover's beats.json (vo.py). Hindi text is shaped with PIL + raqm, then drawn as sprites.
usage: python short01.py WORKDIR [stills t1 t2 ...] | [t0 t1 [out.mp4]]   -> WORKDIR/video.mp4 (video only; mix.py adds audio)"""
import os, sys, math, json, subprocess
import numpy as np, skia
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
WD = os.path.abspath(sys.argv[1])
HF = '/root/FinanceStudio/fonts/'
FD2 = '/root/.claude/skills/clipper/assets/fonts/'
# BU palette (07_VISUAL_ASSETS/visual_style_guide.md)
SKY, ICE, ROYAL, CRIMSON, CREAM, CHAR = '#4DA8DA', '#EAF4FF', '#2F6FED', '#E63946', '#F5EBDD', '#202124'
BEATS = json.load(open(os.path.join(WD, 'beats.json')))
WORDS = [w for b in BEATS for w in b['words']]
VO_END = BEATS[-1]['end']
END_CARD = BEATS[-1]['start'] - .05          # "पूरी कहानी इस Saturday" plays over the end card
END = VO_END + 2.2

def col(h, a=255):
    h = h.lstrip('#'); return skia.Color(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), int(max(0, min(255, a))))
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
def wt(s):        # start time of the first spoken word matching s
    for a, b, w in WORDS:
        if w.strip('।,.?') == s: return a
    raise KeyError(s)
def wt2(s, after):
    for a, b, w in WORDS:
        if a >= after and w.strip('।,.?') == s: return a
    raise KeyError(s)

# ---------------------------------------------------------------- text sprites (raqm shaping handles Devanagari)
_SP = {}
def sprite(s, size, fill, stroke=0, sfill=CHAR, face='Mukta-ExtraBold.ttf', shadow=0):
    key = (s, size, fill, stroke, sfill, face, shadow)
    if key in _SP: return _SP[key]
    path = HF + face if os.path.exists(HF + face) else FD2 + face
    f = ImageFont.truetype(path, size, layout_engine=ImageFont.Layout.RAQM)
    l, t_, r, b = f.getbbox(s, stroke_width=stroke); pad = 16 + shadow * 2
    w, h = r - l + pad * 2, b - t_ + pad * 2
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    if shadow:
        sh = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        ImageDraw.Draw(sh).text((pad - l + 3, pad - t_ + 6), s, font=f, fill=(0, 0, 0, 200), stroke_width=stroke, stroke_fill=(0, 0, 0, 200))
        im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(shadow)))
    ImageDraw.Draw(im).text((pad - l, pad - t_), s, font=f, fill=fill, stroke_width=stroke, stroke_fill=sfill)
    sp = (to_sk(im), w, h, pad); _SP[key] = sp; return sp
def txt(c, s, x, y, size, fill, a=255, stroke=0, shadow=0, face='Mukta-ExtraBold.ttf', align='center', sfill=CHAR):
    img, w, h, pad = sprite(s, size, fill, stroke, sfill, face, shadow)
    x0 = x - w / 2 if align == 'center' else (x - pad if align == 'left' else x - w + pad)
    p = skia.Paint(); p.setAlphaf(max(0, min(1, a / 255))); c.drawImage(img, x0, y - h / 2, LIN, p)
    return w - 2 * pad

# ---------------------------------------------------------------- plates
IMG = {}
def prep(key, name):
    im = Image.open(os.path.join(WD, 'media', 'ai', name)).convert('RGB')
    im = ImageEnhance.Contrast(im).enhance(1.03)
    im = im.resize((int(im.width * 1.5), int(im.height * 1.5)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 50, 2))
    IMG[key] = to_sk(im)
    soft = im.resize((im.width // 8, im.height // 8)).filter(ImageFilter.GaussianBlur(3))
    soft = ImageEnhance.Brightness(ImageEnhance.Color(soft).enhance(.6)).enhance(.45)
    IMG[key + '_bg'] = to_sk(soft.resize((W, H), Image.BILINEAR))
def plate(c, key, t, a, b, z0=1.03, z1=1.13, fx=.5, fy=.45, punch=None):
    im = IMG[key]; u = ease((t - a) / max(.1, b - a)); z = z0 + (z1 - z0) * u
    if punch is not None and t >= punch: z *= 1 + .07 * eout((t - punch) / .25)
    k = max(W / im.width(), H / im.height()) * z; w, h = im.width() * k, im.height() * k
    x = W * fx - w * fx; y = H * fy - h * fy
    c.drawImageRect(im, skia.Rect(x, y, x + w, y + h), LIN)

# ---------------------------------------------------------------- overlays
rng = np.random.default_rng(4)
def _grain():
    n = np.clip(rng.normal(128, 22, (H // 3, W // 3)), 0, 255).astype(np.uint8)
    return to_sk(Image.fromarray(np.dstack([n, n, n, np.full_like(n, 40)]), 'RGBA').resize((W, H), Image.BILINEAR))
GRAIN = None
def overlays(c, t):
    p = skia.Paint(); p.setBlendMode(skia.BlendMode.kOverlay); c.drawImage(GRAIN[int(t * 8) % len(GRAIN)], 0, 0, LIN, p)
    vg = skia.GradientShader.MakeRadial((W / 2, H * .45), H * .75, [col(CHAR, 0), col(CHAR, 120)], [.6, 1])
    vp = skia.Paint(); vp.setShader(vg); c.drawRect(skia.Rect(0, 0, W, H), vp)
def bands(c):
    for y0, y1, a0, a1 in ((0, 520, 150, 0), (1150, 1920, 0, 190)):
        g = skia.GradientShader.MakeLinear([(0, y0), (0, y1)], [col(CHAR, a0), col(CHAR, a1)])
        gp = skia.Paint(); gp.setShader(g); c.drawRect(skia.Rect(0, y0, W, y1), gp)
def brand(c, t):
    a = 200 * min(1, t / .4)
    txt(c, 'BILLIONAIRES UNFOLD', W / 2, 214, 30, CREAM, a, stroke=3, face='Montserrat-Black.ttf')
def ai_label(c, t):
    e = env(t, 0.0, 6.0, .3, .5) if t < 7 else env(t, END_CARD, END, .3, .1)
    if e: pill(c, '2D illustration · AI-assisted · synthetic voice', W / 2, 262, 22, a=e, bg=CHAR, fg=ICE, face='Poppins-Bold.ttf')
def pill(c, s, x, y, size, a=1.0, bg=ROYAL, fg='#FFFFFF', face='Mukta-ExtraBold.ttf'):
    img, w, h, pad = sprite(s, size, fg, face=face); tw_ = w - 2 * pad
    r = skia.Rect(x - tw_ / 2 - 26, y - size * .82, x + tw_ / 2 + 26, y + size * .82)
    c.drawRoundRect(r, size * .8, size * .8, skia.Paint(AntiAlias=True, Color=col(bg, 215 * a)))
    p = skia.Paint(); p.setAlphaf(a); c.drawImage(img, x - w / 2, y - h / 2, LIN, p)
def tag(c, s, t, a, b, y=1080, bg=ROYAL):
    e = env(t, a, b, .25, .25)
    if not e: return
    k = back((t - a) / .35); c.save(); c.translate(W / 2, y); c.scale(.85 + .15 * k, .85 + .15 * k)
    pill(c, s, 0, 0, 44, e, bg); c.restore()
def stamp(c, s, t, a, b, y=520, size=150, fill=CREAM, sub=None):
    e = env(t, a, b, .12, .25)
    if not e: return
    k = back((t - a) / .4); c.save(); c.translate(W / 2, y); c.scale(1.25 - .25 * k, 1.25 - .25 * k)
    txt(c, s, 0, 0, size, fill, 255 * e, stroke=10, shadow=10, face='Montserrat-Black.ttf')
    if sub: txt(c, sub, 0, size * .72, 46, ICE, 255 * e, stroke=5, shadow=6)
    c.restore()

# ---------------------------------------------------------------- captions (2-4 words, current word on a royal-blue chip)
def chunks():
    out, cur = [], []
    for a, b, w in WORDS:
        cur.append([a, b, w]); s = ' '.join(x[2] for x in cur)
        if w[-1] in '।,.?' or len(cur) >= 4 or len(s) > 20: out.append(cur); cur = []
    if cur: out.append(cur)
    res = []
    for i, ch in enumerate(out):
        nxt = out[i + 1][0][0] if i + 1 < len(out) else ch[-1][1] + .4
        res.append((ch[0][0], min(nxt, ch[-1][1] + .5), ch))
    return res
CHUNKS = None
NOCAP = []          # (a, b) where a big on-screen word replaces the caption
def captions(c, t):
    if t >= END_CARD or any(a <= t < b for a, b in NOCAP): return
    for a, b, ch in CHUNKS:
        if not (a <= t < b): continue
        k = back((t - a) / .22); al = 255 * min(1, (t - a) / .06)
        size = 82; ws = [w[2].rstrip('।') for w in ch]
        sps = [sprite(w, size, '#FFFFFF', 9, CHAR) for w in ws]; gap = 22
        total = sum(s[1] - 2 * s[3] for s in sps) + gap * (len(sps) - 1)
        lines = [list(range(len(sps)))]
        if total > 940:
            m = len(sps) // 2 + len(sps) % 2; lines = [list(range(m)), list(range(m, len(sps)))]
        c.save(); c.translate(W / 2, 1365); c.scale(.85 + .15 * k, .85 + .15 * k)
        for li, idx in enumerate(lines):
            lw = sum(sps[i][1] - 2 * sps[i][3] for i in idx) + gap * (len(idx) - 1)
            x = -lw / 2; y = (li - (len(lines) - 1) / 2) * 104
            for i in idx:
                img, w, h, pad = sps[i]; ww = w - 2 * pad
                if ch[i][0] <= t < (ch[i + 1][0] if i + 1 < len(ch) else b):
                    c.drawRoundRect(skia.Rect(x - 12, y - 52, x + ww + 12, y + 56), 18, 18, skia.Paint(AntiAlias=True, Color=col(ROYAL, al * .92)))
                p = skia.Paint(); p.setAlphaf(al / 255); c.drawImage(img, x - pad, y - h / 2, LIN, p); x += ww + gap
        c.restore()

# ---------------------------------------------------------------- map: Emilia (approximate positions, no distance claimed)
PL = {'Maranello': (44.525, 10.866), "Sant'Agata Bolognese": (44.660, 11.134), 'Modena': (44.647, 10.925),
      'Bologna': (44.494, 11.343), 'Reggio Emilia': (44.698, 10.631)}
def proj(lat, lon):
    k = 1500; return W / 2 + (lon - 10.97) * k * math.cos(math.radians(44.6)), 900 - (lat - 44.6) * k
MAPBG = None
def make_map():
    im = Image.new('RGB', (W, H), CREAM); d = ImageDraw.Draw(im)
    a = np.asarray(im).astype(np.float32); yy, xx = np.mgrid[0:H, 0:W]
    a *= (1 - .10 * (((xx - W / 2) / W) ** 2 + ((yy - H / 2) / H) ** 2))[..., None]
    a += np.random.default_rng(2).normal(0, 4, (H, W, 1)); im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    for x in range(0, W, 90): d.line((x, 0, x, H), fill='#E6D9C3', width=1)
    for y in range(0, H, 90): d.line((0, y, W, y), fill='#E6D9C3', width=1)
    # Apennine foothills to the south-west (hatched hills), stylised
    rs = np.random.default_rng(8)
    for i in range(46):
        lat = 44.30 + rs.uniform(0, .17) - (i % 5) * .0; lon = 10.45 + rs.uniform(0, 1.1)
        if lat > 44.50 - (lon - 10.45) * .12: continue
        x, y = proj(lat, lon); s = rs.uniform(26, 46)
        d.line([(x - s, y + s * .45), (x, y - s * .35), (x + s, y + s * .45)], fill='#B9A88C', width=4)
    # Via Emilia (straight Roman road through Reggio, Modena, Bologna), dashed
    pts = [proj(44.74, 10.45), proj(*PL['Reggio Emilia']), proj(*PL['Modena']), proj(*PL['Bologna']), proj(44.40, 11.62)]
    for p0, p1 in zip(pts, pts[1:]):
        n = int(math.dist(p0, p1) / 22)
        for i in range(0, n, 2):
            u0, u1 = i / n, min(1, (i + 1) / n)
            d.line([(p0[0] + (p1[0] - p0[0]) * u0, p0[1] + (p1[1] - p0[1]) * u0), (p0[0] + (p1[0] - p0[0]) * u1, p0[1] + (p1[1] - p0[1]) * u1)], fill='#9C8B70', width=5)
    f = ImageFont.truetype(HF + 'Mukta-Bold.ttf', 34, layout_engine=ImageFont.Layout.RAQM)
    for n in ('Modena', 'Bologna', 'Reggio Emilia'):
        x, y = proj(*PL[n]); d.ellipse((x - 9, y - 9, x + 9, y + 9), fill='#8A7A62')
        d.text((x + 16, y + 6), n, font=f, fill='#7A6A52')
    f2 = ImageFont.truetype(FD2 + 'Poppins-Bold.ttf', 26)
    d.text((W / 2, 1640), 'EMILIA-ROMAGNA, ITALY  ·  illustrated map, positions approximate', font=f2, fill='#9C8B70', anchor='mm')
    return to_sk(im)
def pin(c, x, y, t, a, label, colr=CRIMSON, side=1):
    if t < a: return
    u = back((t - a) / .45); yo = -260 * (1 - eout((t - a) / .3))
    c.save(); c.translate(x, y + yo); c.scale(u, u)
    sh = skia.Paint(AntiAlias=True, Color=col(CHAR, 90)); sh.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 6))
    c.drawOval(skia.Rect(-22, -8, 22, 8), sh)
    p = skia.Path(); p.moveTo(0, 0); p.cubicTo(-30, -40, -38, -62, -38, -82); p.arcTo(skia.Rect(-38, -120, 38, -44), 180, 180, False)
    p.cubicTo(38, -62, 30, -40, 0, 0); p.close()
    c.drawPath(p, skia.Paint(AntiAlias=True, Color=col(colr)))
    c.drawPath(p, skia.Paint(AntiAlias=True, Color=col(CHAR), Style=skia.Paint.kStroke_Style, StrokeWidth=4))
    c.drawCircle(0, -82, 14, skia.Paint(AntiAlias=True, Color=col(CREAM)))
    c.restore()
    e = ease((t - a - .25) / .3)
    if e: txt(c, label, x + side * 56, y - 60, 52, CHAR, 255 * e, align='left' if side > 0 else 'right') if side else txt(c, label, x, y - 215, 52, CHAR, 255 * e)
def draw_map(c, t, a, b):
    u = ease((t - a) / (b - a)); z = 1.0 + .10 * u
    c.save(); c.translate(W / 2, 900); c.scale(z, z); c.translate(-W / 2, -900)
    c.drawImage(MAPBG, 0, 0)
    mx, my = proj(*PL['Maranello']); sx, sy = proj(*PL["Sant'Agata Bolognese"])
    tm, ts = a + .5, wt("Sant'Agata") - .1
    tl = wt('Maranello')
    if t > tl:   # dotted link between the pins, no distance figure
        v = ease((t - tl) / .7); p = skia.Paint(AntiAlias=True, Color=col(ROYAL), StrokeWidth=7, Style=skia.Paint.kStroke_Style)
        p.setPathEffect(skia.DashPathEffect.Make([18, 14], 0)); p.setStrokeCap(skia.Paint.kRound_Cap)
        c.drawLine(mx, my - 40, mx + (sx - mx) * v, my - 40 + (sy - my) * v, p)
    pin(c, mx, my, t, tm, 'Maranello', ROYAL, -1)
    if t > tm + .5: txt(c, '(Ferrari)', mx - 56, my - 4, 36, '#5E5A55', 255 * ease((t - tm - .5) / .3), align='right', face='Mukta-Bold.ttf')
    pin(c, sx, sy, t, ts, "Sant'Agata", CRIMSON, 0)
    if t > ts + .5: txt(c, '(Lamborghini, 1963)', sx - 10, sy - 158, 36, '#5E5A55', 255 * ease((t - ts - .5) / .3), align='center', face='Mukta-Bold.ttf')
    if t > ts + .2:    # little sawtooth factory pops up next to the pin
        k = back((t - ts - .2) / .45); fx_, fy_ = sx + 40, sy + 80
        c.save(); c.translate(fx_, fy_); c.scale(k, k)
        body = skia.Paint(AntiAlias=True, Color=col('#FFFFFF')); ln = skia.Paint(AntiAlias=True, Color=col(CHAR), Style=skia.Paint.kStroke_Style, StrokeWidth=4)
        p = skia.Path(); p.moveTo(0, 0); p.lineTo(0, -40)
        for i in range(4): p.lineTo(i * 40 + 40, -70); p.lineTo(i * 40 + 40, -40)
        p.lineTo(160, 0); p.close(); c.drawPath(p, body); c.drawPath(p, ln)
        c.restore()
    c.restore()
    e = env(t, a + .2, b, .3, .2)
    if e: pill(c, "Maranello · Sant'Agata", W / 2, 420, 46, e, CHAR, CREAM)

# ---------------------------------------------------------------- cost vs price (illustrative bars, no figures)
def draw_chart(c, t, a, b):
    c.drawImage(IMG['s5_bg'], 0, 0)
    t13 = wt('13'); tloss = wt('घाटे')
    e = env(t, a, b, .25, .2)
    k = back((t - t13) / .45) if t > t13 else 0
    if k:   # big counter
        c.save(); c.translate(W / 2, 560); c.scale(k, k)
        txt(c, '13', 0, 0, 230, CREAM, 255 * e, stroke=12, shadow=12, face='Montserrat-Black.ttf'); c.restore()
        txt(c, 'customers · 1964', W / 2, 720, 50, ICE, 255 * e * ease((t - t13) / .4), stroke=5)
    base, bw = 1180, 190; x1, x2 = W / 2 - 230, W / 2 + 40
    g = ease((t - (tloss - 1.0)) / .8)
    if g:
        hc, hp_ = 360 * g, 230 * g
        c.drawLine(W / 2 - 340, base, W / 2 + 340, base, skia.Paint(AntiAlias=True, Color=col(CREAM, 220 * e), StrokeWidth=4))
        c.drawRect(skia.Rect(x1, base - hc, x1 + bw, base), skia.Paint(AntiAlias=True, Color=col(CREAM, 240 * e)))
        c.drawRect(skia.Rect(x2, base - hp_, x2 + bw, base), skia.Paint(AntiAlias=True, Color=col(SKY, 240 * e)))
        gl = ease((t - tloss) / .5)
        if gl:      # the gap = the loss on every car
            r = skia.Rect(x2, base - hc, x2 + bw, base - hp_)
            c.drawRect(r, skia.Paint(AntiAlias=True, Color=col(CRIMSON, 220 * e * gl)))
            pp = skia.Paint(AntiAlias=True, Color=col('#FFFFFF', 200 * e * gl), Style=skia.Paint.kStroke_Style, StrokeWidth=3)
            pp.setPathEffect(skia.DashPathEffect.Make([10, 8], 0)); c.drawRect(r, pp)
            txt(c, 'घाटा', x2 + bw + 24, base - (hc + hp_) / 2, 54, CRIMSON, 255 * e * gl, stroke=6, sfill='#FFFFFF', align='left')
        txt(c, 'लागत', x1 + bw / 2, base + 50, 44, CREAM, 255 * e * g, stroke=4)
        txt(c, 'क़ीमत', x2 + bw / 2, base + 50, 44, SKY, 255 * e * g, stroke=4)
        txt(c, 'illustrative · not to scale', W / 2, base + 112, 26, ICE, 170 * e * g, face='Poppins-Bold.ttf')
    s = ease((t - tloss) / .4)
    if s: pill(c, '13 cars · each sold at a loss', W / 2, 340, 44, e * s, CRIMSON, '#FFFFFF', 'Poppins-Bold.ttf')

# ---------------------------------------------------------------- ownership pie: 100% -> 49% (1972) -> 0% (1974)  [F21]
def draw_pie(c, t, a, b):
    t74 = wt('1974'); e = env(t, a + .15, b, .3, .25)
    if not e: return
    cx, cy, R = 250, 600, 130
    t2 = a + 1.8; v1 = ease((t - (a + .35)) / .6); v2 = ease((t - t2) / .8)
    share = 1.0 - .51 * v1 - .49 * v2
    c.drawCircle(cx, cy, R + 10, skia.Paint(AntiAlias=True, Color=col(CHAR, 190 * e)))
    c.drawCircle(cx, cy, R, skia.Paint(AntiAlias=True, Color=col('#5E5A55', 255 * e)))
    if share > .002:
        c.drawArc(skia.Rect(cx - R, cy - R, cx + R, cy + R), -90, 360 * share, True, skia.Paint(AntiAlias=True, Color=col(CRIMSON, 255 * e)))
    c.drawCircle(cx, cy, R, skia.Paint(AntiAlias=True, Color=col(CREAM, 255 * e), Style=skia.Paint.kStroke_Style, StrokeWidth=5))
    txt(c, f'{round(share * 100)}%', cx, cy, 70, '#FFFFFF', 255 * e, stroke=8, face='Montserrat-Black.ttf')
    txt(c, 'Ferruccio का हिस्सा', cx, cy + R + 52, 40, CREAM, 255 * e, stroke=5)
    if t > a + .5:
        lab = '1974: 0%' if t > t2 else '1972: 49%'
        pill(c, lab, cx, cy - R - 60, 40, e, CRIMSON if t > t2 else CHAR, '#FFFFFF', 'Poppins-Bold.ttf')

# ---------------------------------------------------------------- end card
def endcard(c, t, a):
    u = eout((t - a) / .5)
    c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col(CHAR)))
    g = skia.GradientShader.MakeRadial((W / 2, H * .42), 950, [col(ROYAL, 150), col(CHAR, 0)], [0, 1])
    p = skia.Paint(); p.setShader(g); c.drawRect(skia.Rect(0, 0, W, H), p)
    y = 560 + 40 * (1 - u)
    txt(c, 'BILLIONAIRES', W / 2, y, 104, CREAM, 255 * u, face='Montserrat-Black.ttf')
    txt(c, 'UNFOLD', W / 2, y + 112, 104, SKY, 255 * u, face='Montserrat-Black.ttf')
    txt(c, 'Before the billions, there was a story.', W / 2, y + 205, 34, ICE, 220 * u, face='Poppins-Bold.ttf')
    k = back((t - a - .35) / .45)
    if t > a + .35:
        c.save(); c.translate(W / 2, 1040); c.scale(k, k)
        c.drawRoundRect(skia.Rect(-430, -150, 430, 150), 36, 36, skia.Paint(AntiAlias=True, Color=col(CRIMSON)))
        txt(c, 'पूरी कहानी', 0, -62, 72, '#FFFFFF')
        txt(c, 'SATURDAY · 7 PM', 0, 40, 64, '#FFFFFF', face='Montserrat-Black.ttf')
        txt(c, '19 दिसंबर', 0, 112, 40, CREAM)
        c.restore()
    if t > a + .7:
        txt(c, 'Lamborghini: ट्रैक्टर से supercar तक', W / 2, 1290, 44, CREAM, 255 * ease((t - a - .7) / .4))

# ---------------------------------------------------------------- timeline (from the voiceover)
def timeline():
    b = {}
    for x in BEATS: b.setdefault(x['scene'], []).append(x)
    st = lambda n: b[n][0]['start'] - .15
    t_ferrari = wt('Ferrari')
    S = [
        (0.0, t_ferrari - .05, 'plate', dict(key='s0', z0=1.10, z1=1.02, fx=.5, fy=.55)),
        (t_ferrari - .05, st(2), 'plate', dict(key='s1', z0=1.02, z1=1.08, fy=.35, punch=t_ferrari + .02)),
        (st(2), st(3), 'plate', dict(key='s2', z0=1.04, z1=1.14, fx=.65, fy=.5)),
        (st(3), st(4), 'map', {}),
        (st(4), st(5), 'plate', dict(key='s4', z0=1.03, z1=1.15, fy=.4)),
        (st(5), b[5][1]['start'] - .1, 'plate', dict(key='s5', z0=1.10, z1=1.02, fy=.55)),
        (b[5][1]['start'] - .1, st(6), 'chart', {}),
        (st(6), st(7), 'plate', dict(key='s6', z0=1.14, z1=1.03, fy=.55)),
        (st(7), END_CARD, 'plate', dict(key='s7', z0=1.02, z1=1.12, fy=.35)),
        (END_CARD, END, 'end', {}),
    ]
    return S
SHOTS = None
def draw_shot(c, sh, t):
    a, b, kind, kw = sh
    if kind == 'plate': plate(c, kw['key'], t, a, b, **{k: v for k, v in kw.items() if k != 'key'})
    elif kind == 'map': draw_map(c, t, a, b)
    elif kind == 'chart': draw_chart(c, t, a, b)
    elif kind == 'end': endcard(c, t, a)

def frame(c, t):
    i = next(k for k, s in enumerate(SHOTS) if s[0] <= t < s[1] or k == len(SHOTS) - 1)
    cur = SHOTS[i]; draw_shot(c, cur, t)
    if i > 0 and t - cur[0] < .28 and cur[2] != 'end':      # quick cross-dissolve with a slight push
        u = ease((t - cur[0]) / .28); c.saveLayerAlpha(None, int(255 * (1 - u)))
        c.translate(W / 2, H / 2); c.scale(1 + .06 * u, 1 + .06 * u); c.translate(-W / 2, -H / 2)
        draw_shot(c, SHOTS[i - 1], t); c.restore()
    if cur[2] == 'end':
        if t - cur[0] < .3:
            c.saveLayerAlpha(None, int(255 * (1 - ease((t - cur[0]) / .3)))); draw_shot(c, SHOTS[i - 1], t); c.restore()
        overlays(c, t); ai_label(c, t); captions(c, t)
        if t > END - .5: c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col('#000000', 255 * ease((t - (END - .5)) / .5))))
        return
    if cur[2] == 'plate': bands(c)
    if cur[2] == 'plate' and cur[3]['key'] == 's7':      # the ending: slowly drain colour
        u = ease((t - cur[0]) / 3.0); p = skia.Paint(Color=col('#1B2A3A', 90 * u)); p.setBlendMode(skia.BlendMode.kMultiply)
        c.drawRect(skia.Rect(0, 0, W, H), p)
    overlays(c, t); brand(c, t); ai_label(c, t)
    # hook headline (first 2.2 s): the cover line
    e = env(t, 0, 2.15, .08, .2)
    if e:
        k = back(t / .35); c.save(); c.translate(W / 2, 470); c.scale(.8 + .2 * k, .8 + .2 * k)
        txt(c, 'FERRARI का', 0, -70, 110, CREAM, 255 * e, stroke=10, shadow=10)
        txt(c, 'पड़ोसी', 0, 60, 150, CRIMSON, 255 * e, stroke=10, sfill='#FFFFFF', shadow=10); c.restore()
    t63 = wt('1963'); stamp(c, '1963', t, t63, t63 + 1.6)
    tag(c, 'FERRUCCIO LAMBORGHINI', t, wt('Ferruccio'), wt('Ferruccio') + 2.8)
    tag(c, 'GIOTTO BIZZARRINI · engineer', t, wt('Giotto') - .1, wt('Giotto') + 2.9)
    tag(c, 'Ferrari 250 GTO पर काम किया था', t, wt('250') - .3, SHOTS[4][1] - .1, bg=CHAR)
    t64 = wt('1964'); stamp(c, '1964', t, t64, t64 + 1.7)
    tag(c, '350 GT', t, wt('350') - .05, SHOTS[5][1] - .05, y=420, bg=CRIMSON)
    t66 = SHOTS[7][0]; stamp(c, '1966', t, t66 + .1, SHOTS[7][1] - .2, y=420, sub='Miura')
    if cur[2] == 'plate' and cur[3]['key'] == 's7': draw_pie(c, t, cur[0], cur[1])
    tq = wt('क्यों')
    e = env(t, tq - .05, END_CARD + .05, .06, .1)
    if e:
        k = back((t - tq) / .3); c.save(); c.translate(W / 2, 1000); c.scale(.6 + .4 * k, .6 + .4 * k)
        txt(c, 'क्यों?', 0, 0, 230, CRIMSON, 255 * e, stroke=12, sfill='#FFFFFF', shadow=14); c.restore()
    captions(c, t)

def setup():
    global GRAIN, MAPBG, CHUNKS, SHOTS
    for k in ('s0', 's1', 's2', 's4', 's5', 's6', 's7'): prep(k, k + '.png')
    GRAIN = [_grain() for _ in range(4)]; MAPBG = make_map(); CHUNKS = chunks(); SHOTS = timeline()
    tq = wt('क्यों'); NOCAP.append((tq - .05, END_CARD))

def render(out, t0=0, t1=None, stills=None):
    setup(); t1 = t1 or END; surf = skia.Surface(W, H); c = surf.getCanvas()
    if stills:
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
    a = sys.argv[2:]
    if a and a[0] == 'stills':
        os.makedirs(os.path.join(WD, 'qa'), exist_ok=True); render(os.path.join(WD, 'qa', 'f'), stills=[float(x) for x in a[1:]])
    elif len(a) in (2, 3): render(os.path.join(WD, a[2] if len(a) == 3 else 'preview.mp4'), float(a[0]), float(a[1]))
    else: render(os.path.join(WD, 'video.mp4'))
    print('END', END)
