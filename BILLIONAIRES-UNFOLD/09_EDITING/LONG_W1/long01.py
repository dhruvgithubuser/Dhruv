"""BILLIONAIRES UNFOLD, W1 long film: "Lamborghini: ट्रैक्टर से supercar तक". 16:9, 1920x1080, 30 fps, skia.
Same format as Short 01: 2D illustrated plates (gen_plates.py) with Ken Burns, vector maps (Natural Earth, public domain),
charts and cards drawn here, chapter cards, story-frame treatment for disputed scenes, word-lit Hindi captions.
Timing comes from the voiceover's beats.json (vo_long.py).
usage: python long01.py WORKDIR [stills t1 t2 ...] | [t0 t1 out.mp4]"""
import os, sys, math, json, subprocess
import numpy as np, skia
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw, ImageFont

W, H, FPS = 1920, 1080, 30
WD = os.path.abspath(sys.argv[1])
SHORT = '/root/FinanceStudio/bu_short01/media/ai'
GEO = '/root/FinanceStudio/benz_long/media/geo/ne_50m_admin_0_countries.geojson'
HF = '/root/FinanceStudio/fonts/'
FD2 = '/root/.claude/skills/clipper/assets/fonts/'
SKY, ICE, ROYAL, CRIMSON, CREAM, CHAR = '#4DA8DA', '#EAF4FF', '#2F6FED', '#E63946', '#F5EBDD', '#202124'
INKM = '#5E5A55'
BEATS = json.load(open(os.path.join(WD, 'beats.json')))
WORDS = [w for b in BEATS for w in b['words']]
END = BEATS[-1]['end'] + 3.0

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
def fp(h, a=255): return skia.Paint(AntiAlias=True, Color=col(h, a))
def sp(h, a=255, w=4): return skia.Paint(AntiAlias=True, Color=col(h, a), Style=skia.Paint.kStroke_Style, StrokeWidth=w)

# ---------------------------------------------------------------- timing helpers
SC = {}                       # scene -> dict(start, end, beats)
for b in BEATS: SC.setdefault(b['scene'], []).append(b)
ORDER = sorted(SC)
SCT = {}
for i, s in enumerate(ORDER):
    a = SC[s][0]['start'] - .25 if i else 0.0
    e = SC[ORDER[i + 1]][0]['start'] - .25 if i + 1 < len(ORDER) else END
    SCT[s] = (a, e)
def wt(scene, word, n=1):
    """time of the n-th spoken word in a scene that starts with `word` (punctuation ignored)"""
    k = 0
    for b in SC[scene]:
        for a, _, w in b['words']:
            if w.strip('।,.?…:\'"').startswith(word):
                k += 1
                if k == n: return a
    raise KeyError((scene, word))
def chap_end(scene):      # end of the "अध्याय …" sentence
    bs = SC[scene]
    if not bs[0]['text'].startswith('अध्याय'): return None
    return (bs[1]['end'] if len(bs) > 1 and bs[0]['text'].rstrip().endswith(':') else bs[0]['end']) + .4

# ---------------------------------------------------------------- text sprites (raqm shapes Devanagari)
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
    sp_ = (to_sk(im), w, h, pad); _SP[key] = sp_; return sp_
def txt(c, s, x, y, size, fill, a=255, stroke=0, shadow=0, face='Mukta-ExtraBold.ttf', align='center', sfill=CHAR):
    img, w, h, pad = sprite(s, size, fill, stroke, sfill, face, shadow)
    x0 = x - w / 2 if align == 'center' else (x - pad if align == 'left' else x - w + pad)
    p = skia.Paint(); p.setAlphaf(max(0, min(1, a / 255))); c.drawImage(img, x0, y - h / 2, LIN, p)
    return w - 2 * pad
def pill(c, s, x, y, size, a=1.0, bg=ROYAL, fg='#FFFFFF', face='Mukta-ExtraBold.ttf'):
    img, w, h, pad = sprite(s, size, fg, face=face); tw_ = w - 2 * pad
    r = skia.Rect(x - tw_ / 2 - 24, y - size * .8, x + tw_ / 2 + 24, y + size * .8)
    c.drawRoundRect(r, size * .8, size * .8, fp(bg, 220 * a))
    p = skia.Paint(); p.setAlphaf(max(0, min(1, a))); c.drawImage(img, x - w / 2, y - h / 2, LIN, p)
def tag(c, s, t, a, b, x=W / 2, y=150, bg=ROYAL, size=40, fg='#FFFFFF'):
    e = env(t, a, b, .25, .25)
    if not e: return
    k = back((t - a) / .35); c.save(); c.translate(x, y); c.scale(.85 + .15 * k, .85 + .15 * k)
    pill(c, s, 0, 0, size, e, bg, fg); c.restore()
def stamp(c, s, t, a, b, x=W / 2, y=200, size=120, fill=CREAM, sub=None, face='Montserrat-Black.ttf'):
    e = env(t, a, b, .12, .25)
    if not e: return
    k = back((t - a) / .4); c.save(); c.translate(x, y); c.scale(1.25 - .25 * k, 1.25 - .25 * k)
    txt(c, s, 0, 0, size, fill, 255 * e, stroke=9, shadow=10, face=face)
    if sub: txt(c, sub, 0, size * .78, 44, ICE, 255 * e, stroke=5, shadow=6)
    c.restore()

# ---------------------------------------------------------------- plates
IMG = {}
def prep(key, path, up=1.5):
    if not os.path.exists(path) and os.environ.get('PLACEHOLDER'):
        im = Image.new('RGB', (1344, 768), '#7A8EA0'); ImageDraw.Draw(im).text((40, 40), os.path.basename(path), fill='white')
    else: im = Image.open(path).convert('RGB')
    im = ImageEnhance.Color(ImageEnhance.Contrast(im).enhance(1.03)).enhance(.84)   # calm the model's neon cyan/pink toward the BU palette
    im = im.resize((int(im.width * up), int(im.height * up)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 50, 2))
    IMG[key] = to_sk(im)
    soft = im.resize((max(1, im.width // 10), max(1, im.height // 10))).filter(ImageFilter.GaussianBlur(2))
    soft = ImageEnhance.Brightness(ImageEnhance.Color(soft).enhance(.6)).enhance(.42)
    IMG[key + '_bg'] = to_sk(ImageOps_fit(soft, W, H))
    gray = ImageEnhance.Color(im).enhance(.8)                         # story frame: saturation -20%
    IMG[key + '_sf'] = to_sk(gray)
def ImageOps_fit(im, w, h):
    k = max(w / im.width, h / im.height); im = im.resize((int(im.width * k) + 1, int(im.height * k) + 1), Image.BILINEAR)
    x, y = (im.width - w) // 2, (im.height - h) // 2; return im.crop((x, y, x + w, y + h))
def plate(c, key, t, a, b, z0=1.02, z1=1.10, fx=.5, fy=.5, dx=0, sf=False, punch=None):
    im = IMG[key + ('_sf' if sf else '')]; u = ease((t - a) / max(.1, b - a)); z = z0 + (z1 - z0) * u
    if punch is not None and t >= punch: z *= 1 + .06 * eout((t - punch) / .25)
    k = max(W / im.width(), H / im.height()) * z; w, h = im.width() * k, im.height() * k
    x = W * fx - w * fx + dx * (u - .5) * 2; y = H * fy - h * fy
    x = min(0, max(W - w, x)); y = min(0, max(H - h, y))
    if punch is not None and 0 <= t - punch < .8:                      # impact shake
        d = t - punch; x += 16 * math.sin(d * 70) * math.exp(-d * 6); y += 9 * math.cos(d * 55) * math.exp(-d * 6)
        x = min(0, max(W - w, x)); y = min(0, max(H - h, y))
    c.drawImageRect(im, skia.Rect(x, y, x + w, y + h), LIN)
    if punch is not None and 0 <= t - punch < .18: c.drawRect(skia.Rect(0, 0, W, H), fp(CREAM, 170 * (1 - (t - punch) / .18)))
def framed(c, key, cx, cy, hh, a=1.0, rot=0):
    """a 9:16 Short plate shown as a framed card"""
    im = IMG[key]; k = hh / im.height(); w = im.width() * k
    c.save(); c.translate(cx, cy); c.rotate(rot)
    shd = fp('#000000', 150 * a); shd.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 18)); c.drawRect(skia.Rect(-w / 2 + 8, -hh / 2 + 14, w / 2 + 8, hh / 2 + 14), shd)
    c.drawRect(skia.Rect(-w / 2 - 10, -hh / 2 - 10, w / 2 + 10, hh / 2 + 10), fp(CREAM, 255 * a))
    p = skia.Paint(); p.setAlphaf(a); c.drawImageRect(im, skia.Rect(-w / 2, -hh / 2, w / 2, hh / 2), LIN, p); c.restore()

# ---------------------------------------------------------------- overlays
rng = np.random.default_rng(4)
def _grain():
    n = np.clip(rng.normal(128, 20, (H // 3, W // 3)), 0, 255).astype(np.uint8)
    return to_sk(Image.fromarray(np.dstack([n, n, n, np.full_like(n, 36)]), 'RGBA').resize((W, H), Image.BILINEAR))
GRAIN = None
def overlays(c, t):
    p = skia.Paint(); p.setBlendMode(skia.BlendMode.kOverlay); c.drawImage(GRAIN[int(t * 8) % len(GRAIN)], 0, 0, LIN, p)
    vg = skia.GradientShader.MakeRadial((W / 2, H / 2), W * .62, [col(CHAR, 0), col(CHAR, 110)], [.62, 1])
    vp = skia.Paint(); vp.setShader(vg); c.drawRect(skia.Rect(0, 0, W, H), vp)
def lowband(c):
    g = skia.GradientShader.MakeLinear([(0, 760), (0, H)], [col(CHAR, 0), col(CHAR, 175)])
    gp = skia.Paint(); gp.setShader(g); c.drawRect(skia.Rect(0, 760, W, H), gp)
def brand(c, t):
    txt(c, 'BILLIONAIRES UNFOLD', W - 40, 44, 24, CREAM, 170, stroke=3, face='Montserrat-Black.ttf', align='right')
def ai_label(c, t):
    e = env(t, 0.3, 9.0, .4, .5) or env(t, SCT[59][0], END, .4, .2)
    if e: pill(c, '2D illustration · AI-assisted · synthetic voice', 300, 44, 20, e, CHAR, ICE, 'Poppins-Bold.ttf')

# ---------------------------------------------------------------- captions
def chunks():
    out = []
    for b in BEATS:
        cur = []
        for a, e, w in b['words']:
            cur.append([a, e, w]); s = ' '.join(x[2] for x in cur)
            if w[-1] in '।,.?…:' or len(cur) >= 6 or len(s) > 34: out.append(cur); cur = []
        if cur: out.append(cur)
    res = []
    for i, ch in enumerate(out):
        nxt = out[i + 1][0][0] if i + 1 < len(out) else ch[-1][1] + .4
        res.append((ch[0][0], min(nxt, ch[-1][1] + .6), ch))
    return res
CHUNKS = None; NOCAP = []
def captions(c, t):
    if any(a <= t < b for a, b in NOCAP): return
    for a, b, ch in CHUNKS:
        if not (a <= t < b): continue
        al = 255 * min(1, (t - a) / .06) * min(1, (b - t) / .06)
        size = 52; ws = [w[2].rstrip('।') for w in ch]
        sps = [sprite(w, size, '#FFFFFF', 7, CHAR) for w in ws]; gap = 16
        lw = sum(s[1] - 2 * s[3] for s in sps) + gap * (len(sps) - 1)
        x = W / 2 - lw / 2; y = 990
        for i, (img, w, h, pad) in enumerate(sps):
            ww = w - 2 * pad
            if ch[i][0] <= t < (ch[i + 1][0] if i + 1 < len(ch) else b):
                c.drawRoundRect(skia.Rect(x - 9, y - 34, x + ww + 9, y + 38), 14, 14, fp(ROYAL, al * .92))
            p = skia.Paint(); p.setAlphaf(al / 255); c.drawImage(img, x - pad, y - h / 2, LIN, p); x += ww + gap

# ---------------------------------------------------------------- chapter card
CHAP = {4: ('अध्याय 1', 'किसान का बेटा'), 7: ('अध्याय 2', 'युद्ध और नुक़सान'), 12: ('अध्याय 3', 'कबाड़ से ट्रैक्टर'),
        22: ('अध्याय 4', 'एक clutch'), 31: ('अध्याय 5', 'Ferrari का पड़ोसी'), 45: ('अध्याय 6', 'सब कुछ बिक गया'),
        53: ('अध्याय 7', 'बैल आज भी दौड़ता है')}
def chapter_card(c, t, a, b, n):
    num, title = CHAP[n]
    c.drawRect(skia.Rect(0, 0, W, H), fp(CREAM))
    for x in range(0, W, 120): c.drawLine(x, 0, x, H, sp('#E6D9C3', 255, 1))
    u = eout((t - a) / .5); e = env(t, a, b, .01, .25)
    c.drawRect(skia.Rect(W / 2 - 260 * u, 610, W / 2 + 260 * u, 618), fp(CRIMSON if n == 45 else ROYAL, 255 * e))
    txt(c, num, W / 2, 400, 64, CRIMSON if n == 45 else ROYAL, 255 * e)
    txt(c, title, W / 2, 520, 120, CHAR, 255 * e)
    txt(c, 'Lamborghini: ट्रैक्टर से supercar तक', W / 2, 690, 34, INKM, 200 * e, face='Mukta-Bold.ttf')

# ---------------------------------------------------------------- story frame (disputed scenes)
def story_frame(c, t, a):
    e = ease((t - a) / .5)
    r = np.random.default_rng(11); p = skia.Path(); m = 46
    pts = [(x, m + r.uniform(-9, 9)) for x in range(0, W + 1, 40)] + [(W - m + r.uniform(-9, 9), y) for y in range(0, H + 1, 40)] + \
          [(x, H - m + r.uniform(-9, 9)) for x in range(W, -1, -40)] + [(m + r.uniform(-9, 9), y) for y in range(H, -1, -40)]
    p.moveTo(*pts[0])
    for q in pts[1:]: p.lineTo(*q)
    p.close(); outer = skia.Path(); outer.addRect(skia.Rect(-10, -10, W + 10, H + 10))
    border = skia.Op(outer, p, skia.PathOp.kDifference_PathOp)
    c.drawPath(border, fp(CREAM, 255 * e))
    pill(c, 'कहानी के मुताबिक़ / As the story goes', W / 2, 92, 34, e, CHAR, CREAM)

# ---------------------------------------------------------------- maps (Natural Earth 1:50m, public domain)
GEOJ = None
def geo_paths(proj, lon0, lon1, lat0, lat1):
    out = []
    for f in GEOJ['features']:
        g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        name = f['properties']['ADMIN']
        for poly in polys:
            ring = poly[0]
            if not any(lon0 - 5 < x < lon1 + 5 and lat0 - 5 < y < lat1 + 5 for x, y in ring): continue
            p = skia.Path(); x, y = proj(*ring[0][::-1]); p.moveTo(x, y)
            for lo, la in ring[1:]: p.lineTo(*proj(la, lo))
            p.close(); out.append((name, p))
    return out
def make_map(lon0, lon1, lat0, lat1, hi=(), sea='#CFE4F2', land='#F1E6D2', hil='#E8D3AE'):
    lat_c = math.radians((lat0 + lat1) / 2); kx = W / ((lon1 - lon0) * math.cos(lat_c)); ky = H / (lat1 - lat0); k = min(kx, ky)
    cx, cy = (lon0 + lon1) / 2, (lat0 + lat1) / 2
    proj = lambda la, lo: (W / 2 + (lo - cx) * math.cos(lat_c) * k, H / 2 - (la - cy) * k)
    surf = skia.Surface(W, H); c = surf.getCanvas(); c.clear(col(sea))
    for x in range(0, W, 96): c.drawLine(x, 0, x, H, sp('#BCD6E8', 255, 1))
    for y in range(0, H, 96): c.drawLine(0, y, W, y, sp('#BCD6E8', 255, 1))
    for name, p in geo_paths(proj, lon0, lon1, lat0, lat1):
        c.drawPath(p, fp(hil if name in hi else land)); c.drawPath(p, sp('#9C8B70', 255, 2))
    return surf.makeImageSnapshot(), proj
MAPS = {}
def cross(c, x, y, r):
    if r <= 0: return
    for d in (1, -1):
        c.drawLine(x - r, y - d * r, x + r, y + d * r, sp(CREAM, 255, 22)); c.drawLine(x - r, y - d * r, x + r, y + d * r, sp(CRIMSON, 255, 12))
def route(c, p0, p1, u, colr=ROYAL, bend=-.18, w=7):
    (x0, y0), (x1, y1) = p0, p1; mx, my = (x0 + x1) / 2, (y0 + y1) / 2; dx, dy = x1 - x0, y1 - y0
    qx, qy = mx - dy * bend, my + dx * bend; pts = []
    for i in range(int(60 * u) + 1):
        s = i / 60; pts.append(((1 - s) ** 2 * x0 + 2 * (1 - s) * s * qx + s * s * x1, (1 - s) ** 2 * y0 + 2 * (1 - s) * s * qy + s * s * y1))
    if len(pts) < 2: return
    p = skia.Path(); p.moveTo(*pts[0])
    for q in pts[1:]: p.lineTo(*q)
    pa = sp(colr, 255, w); pa.setStrokeCap(skia.Paint.kRound_Cap); pa.setPathEffect(skia.DashPathEffect.Make([22, 14], 0)); c.drawPath(p, pa)
    return pts[-1]
def pin(c, x, y, t, a, label, colr=CRIMSON, side=1, size=44):
    if t < a: return
    u = back((t - a) / .45); yo = -200 * (1 - eout((t - a) / .3))
    c.save(); c.translate(x, y + yo); c.scale(u * .8, u * .8)
    p = skia.Path(); p.moveTo(0, 0); p.cubicTo(-30, -40, -38, -62, -38, -82); p.arcTo(skia.Rect(-38, -120, 38, -44), 180, 180, False)
    p.cubicTo(38, -62, 30, -40, 0, 0); p.close()
    c.drawPath(p, fp(colr)); c.drawPath(p, sp(CHAR, 255, 4)); c.drawCircle(0, -82, 14, fp(CREAM)); c.restore()
    e = ease((t - a - .25) / .3)
    if e and label: txt(c, label, x + side * 44, y - 50, size, CHAR, 255 * e, align='left' if side > 0 else 'right', stroke=5, sfill=CREAM)
def draw_mapimg(c, key, t, a, b, z0=1.0, z1=1.08, fx=.5, fy=.5):
    img = MAPS[key][0]; u = ease((t - a) / (b - a)); z = z0 + (z1 - z0) * u
    c.save(); c.translate(W * fx, H * fy); c.scale(z, z); c.translate(-W * fx, -H * fy); c.drawImage(img, 0, 0); return z

def sc_rhodes(c, t, a, b):
    z = draw_mapimg(c, 'med', t, a, b, 1.0, 1.06, .7, .6); proj = MAPS['med'][1]
    p0 = proj(44.73, 11.29); p1 = proj(36.43, 28.22); ts = wt(7, '1940')
    pin(c, *p0, t, ts, 'Cento', ROYAL, -1)
    u = ease((t - wt(7, 'भर्ती')) / 2.0)
    if u: route(c, p0, p1, u)
    pin(c, *p1, t, wt(7, 'Rhodes') - .2, 'Rhodes', CRIMSON, 1)
    c.restore()
    txt(c, 'इटली', *(lambda q: (q[0] - 40, q[1]))(MAPS['med'][1](42.6, 12.8)), 40, INKM, 200)
    pill(c, '1940 · Italian Air Force', W / 2, 150, 40, env(t, a + .3, b, .3, .3), CHAR, CREAM)
    txt(c, 'illustrated map · Natural Earth data', 30, 44, 22, INKM, 200, face='Poppins-Bold.ttf', align='left')

def sc_world(c, t, a, b):
    draw_mapimg(c, 'world', t, a, b, 1.0, 1.06, .5, .5); proj = MAPS['world'][1]
    p0 = proj(42.5, 12.5); p1 = proj(-29.0, 24.5)
    pin(c, *p0, t, a + .3, 'इटली', ROYAL, -1)
    tc = wt(46, 'cancel'); u = ease((t - (a + .8)) / 1.6)
    if t < tc: route(c, p0, p1, u, ROYAL, .22)
    else:
        k = ease((t - tc) / .4)
        end = route(c, p0, p1, 1 - .45 * k, CRIMSON, .22)
        if end: cross(c, end[0], end[1], 34 * k)
    pin(c, *p1, t, a + 2.2, 'South Africa', CRIMSON, 1)
    c.restore()
    pill(c, 'लगभग आधे ट्रैक्टर विदेश बिकते थे', 1560, 300, 40, env(t, a + .3, tc, .3, .2), CHAR, CREAM)
    pill(c, '1971 · सारे orders cancel', 1560, 300, 40, env(t, tc, b, .2, .3), CRIMSON)

EMIL = {'Maranello': (44.525, 10.866), "Sant'Agata Bolognese": (44.660, 11.134), 'Modena': (44.647, 10.925),
        'Bologna': (44.494, 11.343), 'Reggio Emilia': (44.698, 10.631), 'Cento': (44.727, 11.288)}
def eproj(lat, lon): k = 2300; return W / 2 + (lon - 11.0) * k * math.cos(math.radians(44.6)), 560 - (lat - 44.6) * k
def make_emilia():
    im = Image.new('RGB', (W, H), CREAM); d = ImageDraw.Draw(im)
    for x in range(0, W, 96): d.line((x, 0, x, H), fill='#E6D9C3', width=1)
    for y in range(0, H, 96): d.line((0, y, W, y), fill='#E6D9C3', width=1)
    rs = np.random.default_rng(8)
    for i in range(70):
        lat = 44.28 + rs.uniform(0, .2); lon = 10.3 + rs.uniform(0, 1.5)
        if lat > 44.50 - (lon - 10.45) * .12: continue
        x, y = eproj(lat, lon); s = rs.uniform(26, 46)
        d.line([(x - s, y + s * .45), (x, y - s * .35), (x + s, y + s * .45)], fill='#B9A88C', width=4)
    pts = [eproj(44.80, 10.25), eproj(*EMIL['Reggio Emilia']), eproj(*EMIL['Modena']), eproj(*EMIL['Bologna']), eproj(44.36, 11.75)]
    for p0, p1 in zip(pts, pts[1:]):
        n = int(math.dist(p0, p1) / 22)
        for i in range(0, n, 2):
            u0, u1 = i / n, min(1, (i + 1) / n)
            d.line([(p0[0] + (p1[0] - p0[0]) * u0, p0[1] + (p1[1] - p0[1]) * u0), (p0[0] + (p1[0] - p0[0]) * u1, p0[1] + (p1[1] - p0[1]) * u1)], fill='#9C8B70', width=5)
    f = ImageFont.truetype(HF + 'Mukta-Bold.ttf', 32, layout_engine=ImageFont.Layout.RAQM)
    for n in ('Modena', 'Bologna', 'Reggio Emilia', 'Cento'):
        x, y = eproj(*EMIL[n]); d.ellipse((x - 9, y - 9, x + 9, y + 9), fill='#8A7A62'); d.text((x + 16, y + 4), n, font=f, fill='#7A6A52')
    f2 = ImageFont.truetype(FD2 + 'Poppins-Bold.ttf', 22)
    d.text((30, 44), 'EMILIA-ROMAGNA · illustrated map, positions approximate', font=f2, fill='#9C8B70', anchor='lm')
    return to_sk(im)
def sc_emilia(c, t, a, b):
    u = ease((t - a) / (b - a)); z = 1 + .08 * u
    c.save(); c.translate(W / 2, 560); c.scale(z, z); c.translate(-W / 2, -560); c.drawImage(MAPS['emilia'], 0, 0)
    mx, my = eproj(*EMIL['Maranello']); sx, sy = eproj(*EMIL["Sant'Agata Bolognese"])
    tm = wt(31, 'Maranello') - .3; ts = wt(31, 'Factory') - .1
    pin(c, mx, my, t, tm, 'Maranello (Ferrari)', ROYAL, -1)
    pin(c, sx, sy, t, ts, "Sant'Agata (Lamborghini)", CRIMSON, 1)
    if t > tm + .4:
        v = ease((t - tm - .4) / .8); p = sp(ROYAL, 255, 6); p.setPathEffect(skia.DashPathEffect.Make([16, 12], 0))
        c.drawLine(mx, my - 40, mx + (sx - mx) * v, my - 40 + (sy - my) * v, p)
    c.restore()
    pill(c, 'Automobili Lamborghini · 1963', W / 2, 150, 40, env(t, a + .2, b, .3, .3), CHAR, CREAM)

# ---------------------------------------------------------------- graphic scenes
def sc_split(c, t, a, b):      # 2: 1963 -> 1974 timeline
    c.drawImage(IMG['s1_bg'], 0, 0)
    e1 = ease((t - a) / .5); framed(c, 's1', 520, 470, 660, e1, -2)
    t74 = wt(2, 'ग्यारह'); e2 = ease((t - t74 + .6) / .6)
    if e2: framed(c, 's7', 1400, 470, 660, e2, 2)
    y = 880; x0, x1 = 380, 1540; u = ease((t - a - .3) / 1.4)
    c.drawLine(x0, y, x0 + (x1 - x0) * u, y, sp(ROYAL, 255, 8))
    txt(c, '1963', x0, y + 50, 44, CREAM, 255 * e1, stroke=4)
    if e2:
        txt(c, '1974', x1, y + 50, 44, CREAM, 255 * e2, stroke=4)
        k = back((t - t74) / .4)
        if t > t74:
            cross(c, x1, y, 46 * k)
            txt(c, '11 साल', (x0 + x1) / 2, y - 44, 44, CREAM, 255 * ease((t - t74) / .4), stroke=4)
def sc_triptych(c, t, a, b):   # 3
    c.drawRect(skia.Rect(0, 0, W, H), fp(CHAR))
    keys = [('p16', wt(3, 'ट्रैक्टर')), ('p22', wt(3, 'ग़ुस्से') if True else 0), ('p58', wt(3, 'बैल'))]
    pw = 560
    for i, (k, t0) in enumerate(keys):
        e = ease((t - t0 + .3) / .4)
        if not e: continue
        x = 80 + i * (pw + 40); y0 = 170 + 40 * (1 - e)
        im = IMG[k]; s = 640 / im.height(); w = im.width() * s
        c.save(); c.clipRect(skia.Rect(x, y0, x + pw, y0 + 640))
        p = skia.Paint(); p.setAlphaf(e); c.drawImageRect(im, skia.Rect(x + pw / 2 - w / 2, y0, x + pw / 2 + w / 2, y0 + 640), LIN, p); c.restore()
        c.drawRect(skia.Rect(x, y0, x + pw, y0 + 640), sp(CREAM, 255 * e, 6))
    tq = wt(3, 'शक')
    if t > tq - .3:
        k = back((t - tq + .3) / .4); c.save(); c.translate(W / 2, 480); c.scale(k, k)
        txt(c, '?', 0, 0, 380, CRIMSON, 255, stroke=14, sfill=CREAM, face='Montserrat-Black.ttf'); c.restore()
def sc_board(c, t, a, b):      # 27: evidence board
    c.drawRect(skia.Rect(0, 0, W, H), fp('#E9DCC4'))
    r = np.random.default_rng(3)
    for i in range(500): c.drawCircle(r.uniform(0, W), r.uniform(0, H), r.uniform(1, 3), fp('#D8C7A8', 160))
    cards = [(480, 380, 'Valentino Balboni', 'test driver', 'हाँ, ये किस्सा Ferruccio से', 'कई बार सुना', SKY, wt(27, 'Valentino')),
             (1440, 380, 'Bob Wallace', 'पहले के test driver', 'इस किस्से पर', 'शक था', CRIMSON, wt(27, 'Bob'))]
    src = (960, 800); tsrc = a + .4
    def card(x, y, w, h, e, rot):
        c.save(); c.translate(x, y); c.rotate(rot)
        shd = fp('#000000', 90 * e); shd.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 12)); c.drawRect(skia.Rect(-w / 2 + 6, -h / 2 + 10, w / 2 + 6, h / 2 + 10), shd)
        c.drawRect(skia.Rect(-w / 2, -h / 2, w / 2, h / 2), fp('#FFFDF7', 255 * e)); c.restore()
    e0 = ease((t - tsrc) / .4)
    for (x, y, n1, n2, l1, l2, cc, t0) in cards:
        e = ease((t - t0 + .2) / .4)
        if e and e0:
            p = sp(ROYAL, 255 * e, 4); c.drawLine(x, y + 150, src[0], src[1] - 70, p)
    card(src[0], src[1], 620, 150, e0, 1)
    txt(c, 'Ferruccio का अपना किस्सा', src[0], src[1] - 10, 48, CHAR, 255 * e0)
    txt(c, '(बरसों बाद ख़ुद सुनाया)', src[0], src[1] + 42, 30, INKM, 255 * e0, face='Mukta-Bold.ttf')
    for (x, y, n1, n2, l1, l2, cc, t0) in cards:
        e = ease((t - t0 + .2) / .4)
        if not e: continue
        card(x, y, 560, 330, e, -2 if x < 900 else 2)
        c.drawCircle(x, y - 80, 52, fp(CHAR, 255 * e)); c.drawRect(skia.Rect(x - 52, y - 88, x + 52, y - 70), fp(cc, 255 * e))
        txt(c, n1, x, y + 10, 46, CHAR, 255 * e); txt(c, n2, x, y + 56, 28, INKM, 255 * e, face='Mukta-Bold.ttf')
        txt(c, l1, x, y + 106, 34, cc, 255 * e, face='Mukta-Bold.ttf'); txt(c, l2, x, y + 146, 38, cc, 255 * e)
        c.drawCircle(x, y - 160, 12, fp(CRIMSON, 255 * e))
def sc_v12(c, t, a, b):        # 33: V12 + timeline 1963 -> 2010
    c.drawRect(skia.Rect(0, 0, W, H), fp('#1E4FA8'))
    for x in range(0, W, 48): c.drawLine(x, 0, x, H, sp('#3A68BE', 255, 1))
    for y in range(0, H, 48): c.drawLine(0, y, W, y, sp('#3A68BE', 255, 1))
    e = ease((t - a) / .6); cx, cy = W / 2, 420; ang = math.radians(30)
    for side in (-1, 1):
        for i in range(6):
            u = ease((t - a - .1 * i) / .5)
            x = cx - 330 + i * 130 + side * 18; dx, dy = side * math.sin(ang) * 150, -math.cos(ang) * 150
            c.drawLine(x, cy + 120, x + dx, cy + 120 + dy, sp(ICE, 255 * u, 3))
            c.drawCircle(x + dx, cy + 120 + dy, 46, sp(ICE, 255 * u, 4)); c.drawCircle(x + dx, cy + 120 + dy, 14, fp(ICE, 200 * u))
    c.drawRoundRect(skia.Rect(cx - 400, cy + 100, cx + 400, cy + 200), 12, 12, sp(ICE, 255 * e, 4))
    txt(c, 'V12 · 3.5 litre', cx, cy + 150, 46, ICE, 255 * e, face='Montserrat-Black.ttf')
    y = 800; x0, x1 = 360, 1560; u = ease((t - a - .6) / 2.4)
    c.drawLine(x0, y, x0 + (x1 - x0) * u, y, sp(ICE, 255, 8))
    txt(c, '1963', x0, y + 50, 46, ICE, 255 * e, stroke=0)
    if u > .98: txt(c, '2010', x1, y + 50, 46, ICE, 255, stroke=0)
    txt(c, 'क़रीब आधी सदी', W / 2, y - 48, 46, CREAM, 255 * ease((t - a - 2.6) / .5))
    txt(c, 'schematic drawing, not an engineering diagram', 30, 44, 22, ICE, 180, face='Poppins-Bold.ttf', align='left')
def sc_chain(c, t, a, b):      # 55: owners
    c.drawRect(skia.Rect(0, 0, W, H), fp(ICE))
    items = [('1978', 'दिवालिया', wt(55, '1978')), ('1980', 'Mimran भाई', wt(55, 'Mimran')), ('1987', 'Chrysler', wt(55, 'Chrysler')),
             ('1994', 'Indonesia/Malaysia', wt(55, 'Indonesia')), ('1998', 'Audi (VW Group)', wt(55, 'Audi'))]
    xs = [W / 2 - 720 + i * 360 for i in range(5)]; y = 480
    for i, (yr_, nm, t0) in enumerate(items):
        e = ease((t - t0 + .2) / .4)
        if i and e: c.drawLine(xs[i - 1] + 150, y, xs[i - 1] + 150 + (xs[i] - xs[i - 1] - 300) * e, y, sp(ROYAL, 255, 8))
        if not e: continue
        k = back((t - t0 + .2) / .4); c.save(); c.translate(xs[i], y); c.scale(k, k)
        c.drawRoundRect(skia.Rect(-150, -110, 150, 110), 20, 20, fp(CRIMSON if i == 0 else '#FFFFFF'))
        c.drawRoundRect(skia.Rect(-150, -110, 150, 110), 20, 20, sp(CHAR, 255, 4))
        txt(c, yr_, 0, -40, 54, '#FFFFFF' if i == 0 else ROYAL, face='Montserrat-Black.ttf')
        txt(c, nm, 0, 40, 34 if len(nm) < 14 else 27, '#FFFFFF' if i == 0 else CHAR); c.restore()
    txt(c, 'Lamborghini के मालिक', W / 2, 200, 60, CHAR, 255 * ease((t - a) / .4))
    txt(c, 'owners and years as reported by one source (W1 dossier F25); no company logos', W / 2, 700, 24, INKM, 200, face='Poppins-Bold.ttf')
def sc_split57(c, t, a, b):    # 57: tractor <-> sports car
    c.drawRect(skia.Rect(0, 0, W, H), fp(CHAR))
    u = ease((t - a) / (b - a))
    for i, k in enumerate(('p16', 'p43')):
        im = IMG[k]; x0 = i * W / 2; s = H / im.height() * (1.05 + .05 * u); w = im.width() * s
        c.save(); c.clipRect(skia.Rect(x0, 0, x0 + W / 2, H)); c.drawImageRect(im, skia.Rect(x0 + W / 4 - w / 2, 0, x0 + W / 4 + w / 2, H * 1.05 + .05 * u * H), LIN); c.restore()
    c.drawRect(skia.Rect(W / 2 - 4, 0, W / 2 + 4, H), fp(CREAM))
    tag(c, 'दौलत: ट्रैक्टर', t, a + .4, b, W / 4, 150, CHAR)
    tag(c, 'नाम: sports car', t, a + 1.0, b, 3 * W / 4, 150, CRIMSON)
def endcard(c, t, a):
    u = eout((t - a) / .6)
    c.drawRect(skia.Rect(0, 0, W, H), fp(ICE))
    txt(c, 'आप किस पर भरोसा करते हैं?', W / 2, 150, 66, CHAR, 255 * u)
    for i, (n, l, cc) in enumerate((('Balboni', 'किस्सा सच', SKY), ('Wallace', 'किस्से पर शक', CRIMSON))):
        k = back((t - a - .3 - .2 * i) / .4)
        if t < a + .3 + .2 * i: continue
        x = W / 2 - 420 + i * 840; c.save(); c.translate(x, 380); c.scale(k, k)
        c.drawRoundRect(skia.Rect(-300, -130, 300, 130), 26, 26, fp('#FFFFFF')); c.drawRoundRect(skia.Rect(-300, -130, 300, 130), 26, 26, sp(cc, 255, 6))
        txt(c, n, 0, -30, 72, CHAR, face='Montserrat-Black.ttf'); txt(c, l, 0, 56, 40, cc); c.restore()
    txt(c, 'Comment में बताइए', W / 2, 580, 40, INKM, 255 * u, face='Mukta-Bold.ttf')
    tn = wt(59, 'अगले')
    e = ease((t - tn) / .5)
    if e:
        c.drawRoundRect(skia.Rect(W / 2 - 520, 650, W / 2 + 520, 820), 28, 28, fp(CHAR, 240 * e))
        txt(c, 'अगले हफ़्ते: Karl Benz', W / 2, 712, 56, CREAM, 255 * e)
        txt(c, 'पहली practical petrol car की कहानी', W / 2, 778, 36, SKY, 255 * e, face='Mukta-Bold.ttf')
    tb = wt(59, 'Billionaires')
    e = ease((t - tb) / .5)
    if e:
        txt(c, 'BILLIONAIRES UNFOLD', W / 2, 900, 64, ROYAL, 255 * e, face='Montserrat-Black.ttf')
        txt(c, 'Before the billions, there was a story.', W / 2, 960, 30, INKM, 255 * e, face='Poppins-Bold.ttf')

# ---------------------------------------------------------------- data overlays
def cost_chart(c, t, t13, tloss, a, b):
    e = env(t, a, b, .25, .2)
    k = back((t - t13) / .45) if t > t13 else 0
    if k:
        c.save(); c.translate(560, 400); c.scale(k, k); txt(c, '13', 0, 0, 220, CREAM, 255 * e, stroke=12, shadow=12, face='Montserrat-Black.ttf'); c.restore()
        txt(c, 'customers · 1964', 560, 560, 46, ICE, 255 * e * ease((t - t13) / .4), stroke=5)
    base, bw = 760, 170; x1, x2 = 1150, 1400
    g = ease((t - (tloss - 1.0)) / .8)
    if g:
        hc, hp_ = 420 * g, 270 * g
        c.drawLine(1080, base, 1660, base, sp(CREAM, 220 * e, 4))
        c.drawRect(skia.Rect(x1, base - hc, x1 + bw, base), fp(CREAM, 240 * e))
        c.drawRect(skia.Rect(x2, base - hp_, x2 + bw, base), fp(SKY, 240 * e))
        gl = ease((t - tloss) / .5)
        if gl:
            r = skia.Rect(x2, base - hc, x2 + bw, base - hp_); c.drawRect(r, fp(CRIMSON, 220 * e * gl))
            txt(c, 'घाटा', x2 + bw + 20, base - (hc + hp_) / 2, 50, CRIMSON, 255 * e * gl, stroke=6, sfill='#FFFFFF', align='left')
        txt(c, 'लागत', x1 + bw / 2, base + 44, 40, CREAM, 255 * e * g, stroke=4); txt(c, 'क़ीमत', x2 + bw / 2, base + 44, 40, SKY, 255 * e * g, stroke=4)
        txt(c, 'illustrative · not to scale', 1370, base + 96, 24, ICE, 170 * e * g, face='Poppins-Bold.ttf')
def pie(c, t, a, b, frm, to, t0, label, sub, cx=1560, cy=420, R=170):
    e = env(t, a + .2, b, .3, .25)
    if not e: return
    v = ease((t - t0) / .9); share = frm + (to - frm) * v
    c.drawCircle(cx, cy, R + 10, fp(CHAR, 190 * e)); c.drawCircle(cx, cy, R, fp(INKM, 255 * e))
    if share > .002: c.drawArc(skia.Rect(cx - R, cy - R, cx + R, cy + R), -90, 360 * share, True, fp(CRIMSON, 255 * e))
    c.drawCircle(cx, cy, R, sp(CREAM, 255 * e, 5))
    txt(c, f'{round(share * 100)}%', cx, cy, 84, '#FFFFFF', 255 * e, stroke=8, face='Montserrat-Black.ttf')
    txt(c, 'Ferruccio का हिस्सा', cx, cy + R + 56, 40, CREAM, 255 * e, stroke=5)
    if t > t0: pill(c, label, cx, cy - R - 64, 36, e * ease((t - t0) / .4), CRIMSON, '#FFFFFF', 'Poppins-Bold.ttf')
    if sub and t > t0 + .6: txt(c, sub, cx, cy + R + 108, 34, ICE, 255 * e * ease((t - t0 - .6) / .4), stroke=4)
def counter(c, t, t0, val, x, y, size, fill=CREAM, dur=1.6, fmt='{:,}'):
    if t < t0: return
    v = int(val * eout((t - t0) / dur)); txt(c, fmt.format(v), x, y, size, fill, 255, stroke=10, shadow=10, face='Montserrat-Black.ttf')
def doc_card(c, t, t0, b, title, line, x=1460, y=330):
    e = env(t, t0, b, .3, .3)
    if not e: return
    k = back((t - t0) / .45); c.save(); c.translate(x, y); c.rotate(3); c.scale(k, k)
    shd = fp('#000000', 110 * e); shd.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 14)); c.drawRect(skia.Rect(-300, -150, 310, 170), shd)
    c.drawRect(skia.Rect(-310, -170, 300, 160), fp(CREAM, 255 * e)); c.drawRect(skia.Rect(-310, -170, 300, 160), sp('#9C8B70', 255 * e, 3))
    txt(c, title, -5, -100, 50, ROYAL, 255 * e)
    for i, l in enumerate(line): txt(c, l, -5, -20 + i * 52, 36, CHAR, 255 * e, face='Mukta-Bold.ttf')
    c.restore()
def clock(c, t, a, b, x=1700, y=200, R=90):
    e = env(t, a, b, .3, .3)
    if not e: return
    c.drawCircle(x, y, R, fp(CREAM, 240 * e)); c.drawCircle(x, y, R, sp(CHAR, 255 * e, 6))
    sp_ = (t - a) * 3.0
    for ang, L, w in ((sp_ * 360 / 12, R * .55, 8), (sp_ * 360, R * .8, 5)):
        r = math.radians(ang - 90); c.drawLine(x, y, x + math.cos(r) * L, y + math.sin(r) * L, sp(CHAR, 255 * e, w))
def wordpops(c, t, items, y=200):
    for i, (s, t0, colr) in enumerate(items):
        if t < t0: continue
        k = back((t - t0) / .35); x = W / 2 + (i - (len(items) - 1) / 2) * 460
        c.save(); c.translate(x, y); c.scale(k, k); pill(c, s, 0, 0, 52, 1, colr); c.restore()
def cancelled(c, t, t0, x=1350, y=360):
    if t < t0: return
    k = back((t - t0) / .3); c.save(); c.translate(x, y); c.rotate(-12); c.scale(1.4 - .4 * k, 1.4 - .4 * k)
    r = skia.Rect(-330, -90, 330, 90); c.drawRoundRect(r, 12, 12, sp(CRIMSON, 255, 12))
    txt(c, 'रद्द · CANCELLED', 0, 0, 74, CRIMSON, 255, face='Montserrat-Black.ttf'); c.restore()
def salesline(c, t, a, b):
    e = env(t, a + .3, b, .3, .3)
    if not e: return
    x0, y0, w, h = 1150, 200, 620, 360
    c.drawRoundRect(skia.Rect(x0 - 30, y0 - 80, x0 + w + 30, y0 + h + 70), 20, 20, fp(CHAR, 200 * e))
    txt(c, 'sports car बिक्री', x0 + w / 2, y0 - 40, 38, CREAM, 255 * e)
    pts = [(0, .25), (.2, .2), (.4, .28), (.55, .3), (.7, .55), (.85, .8), (1, .88)]
    u = ease((t - a - .5) / 2.2); p = skia.Path(); n = 0
    for (px, py) in pts:
        if px > u: break
        q = (x0 + px * w, y0 + py * h); p.moveTo(*q) if n == 0 else p.lineTo(*q); n += 1
    pa = sp(CRIMSON if u > .6 else SKY, 255 * e, 8); pa.setStrokeCap(skia.Paint.kRound_Cap); pa.setStrokeJoin(skia.Paint.kRound_Join); c.drawPath(p, pa)
    c.drawLine(x0, y0 + h, x0 + w, y0 + h, sp(CREAM, 200 * e, 3))
    txt(c, '1973 · तेल संकट', x0 + w * .62, y0 + h + 34, 30, CREAM, 255 * e, face='Mukta-Bold.ttf')
    txt(c, 'illustrative · not to scale', x0 + w / 2, y0 + h + 34 + 0, 1, CREAM, 0)
    txt(c, 'सांकेतिक', x0 + 60, y0 + h + 34, 26, ICE, 200 * e, face='Mukta-Bold.ttf')
def namecards(c, t, items):
    for (s, sub, t0, x) in items:
        e = ease((t - t0) / .35)
        if not e: continue
        k = back((t - t0) / .4); c.save(); c.translate(x, 180); c.scale(k, k)
        pill(c, s, 0, 0, 40, e, ROYAL); txt(c, sub, 0, 62, 30, CREAM, 255 * e, stroke=4, face='Mukta-Bold.ttf'); c.restore()

# ---------------------------------------------------------------- scene table
P = lambda key, **k: ('plate', dict(key=key, **k))
SCENES = {
 1: P('p01', z0=1.0, z1=1.10), 2: ('split', {}), 3: ('triptych', {}),
 4: P('p04', z0=1.12, z1=1.0), 5: P('p05', fx=.4), 6: P('p06', dx=-60), 7: ('rhodes', {}), 8: P('p08'), 9: P('p09', dx=50),
 10: P('p10'), 11: P('p11', z0=1.03, z1=1.05), 12: P('p12', dx=-70), 13: P('p13', dx=60), 14: P('p14', z0=1.0, z1=1.12),
 15: P('p15', z0=1.12, z1=1.0), 16: P('p16', dx=-60), 17: P('p17'), 18: P('p18', dx=-90), 19: P('p19', punch=None),
 20: P('p20', z0=1.10, z1=1.0), 21: P('p21', dx=80), 22: P('p22'), 23: P('p23'), 24: P('p24', sf=True, z0=1.0, z1=1.12),
 25: P('p25', sf=True), 26: P('p26', sf=True, z0=1.0, z1=1.14), 27: ('board', {}), 28: P('p28', dx=-60), 29: P('p29'),
 30: P('p30', z0=1.12, z1=1.0), 31: ('emilia', {}), 32: P('p32'), 33: ('v12', {}), 34: P('p34', dx=70), 35: P('p35'),
 36: P('p01', sf=True, z0=1.06, z1=1.06), 37: P('p37'), 38: P('p40', z0=1.28, z1=1.18, fx=.45), 39: P('p39'), 40: P('p40', dx=-70),
 41: P('p41'), 42: P('p42', z0=1.12, z1=1.0), 43: P('p43', dx=-90), 44: P('p44'), 45: P('p45'), 46: ('world', {}),
 47: P('p47', z0=1.10, z1=1.0), 48: P('p48'), 49: P('p49'), 50: P('p50', dx=70), 51: P('p51', z0=1.0, z1=1.06), 52: P('p52', z0=1.0, z1=1.12),
 53: P('p53', z0=1.10, z1=1.0), 54: P('p54', z0=1.02, z1=1.04), 55: ('chain', {}), 56: P('p56', z0=1.10, z1=1.0), 57: ('split57', {}),
 58: P('p58'), 59: ('end', {}),
}
FLASH = {42, 56}
def draw_scene(c, s, t, a, b):
    kind, kw = SCENES[s]
    ce = chap_end(s) if s in CHAP else None
    if ce and t < ce: chapter_card(c, t, a, ce, s); return
    a2 = ce or a
    if kind == 'plate':
        k = dict(kw); key = k.pop('key')
        if s == 19: k['punch'] = wt(19, 'restaurant') + .2
        plate(c, key, t, a2, b, **k)
    elif kind == 'split': sc_split(c, t, a2, b)
    elif kind == 'triptych': sc_triptych(c, t, a2, b)
    elif kind == 'rhodes': sc_rhodes(c, t, a2, b)
    elif kind == 'world': sc_world(c, t, a2, b)
    elif kind == 'emilia': sc_emilia(c, t, a2, b)
    elif kind == 'board': sc_board(c, t, a2, b)
    elif kind == 'v12': sc_v12(c, t, a2, b)
    elif kind == 'chain': sc_chain(c, t, a2, b)
    elif kind == 'split57': sc_split57(c, t, a2, b)
    elif kind == 'end': endcard(c, t, a2)

def scene_overlays(c, s, t, a, b):
    ce = chap_end(s) if s in CHAP else None
    if ce and t < ce: return
    a2 = ce or a
    if s in (24, 25, 26, 36): story_frame(c, t, a2)
    if s == 1: stamp(c, 'TURIN · 1963', t, a + .4, a + 4.0)
    elif s == 4: stamp(c, '28 अप्रैल 1916', t, wt(4, '28') - .1, b - .2, sub='Renazzo, उत्तर इटली', face='Mukta-ExtraBold.ttf')
    elif s == 6: tag(c, 'Fratelli Taddia · technical school', t, wt(6, 'Fratelli') - .2, b - .2)
    elif s == 8: tag(c, 'Rhodes · Italian Air Force', t, a + .3, a + 4)
    elif s == 9: stamp(c, '1946', t, wt(9, '1946') - .1, b - .2, sub='घर वापसी')
    elif s == 10: tag(c, 'Pieve di Cento', t, wt(10, 'Pieve') - .2, b - .2)
    elif s == 13: tag(c, 'युद्ध के बाद बची military गाड़ियाँ', t, wt(13, 'युद्ध') - .2, b - .2, x=400, y=110, bg=CHAR)
    elif s == 14:
        tag(c, 'CARIOCA · 1948', t, a + .2, b - .2, y=120, bg=CRIMSON)
        tag(c, 'British Morris इंजन', t, wt(14, 'British') - .2, b - .2, x=560, y=280)
        tag(c, 'petrol से start, फिर सस्ता ईंधन', t, wt(14, 'device') - .2, b - .2, x=1300, y=280, bg=CHAR)
    elif s == 15:
        tag(c, 'Lamborghini Trattori · 1948', t, wt(15, 'Lamborghini') - .2, b - .2, y=120)
        tag(c, '1 ट्रैक्टर / हफ़्ता', t, wt(15, 'शुरुआत') - .1, wt(15, '200') - .2, y=230, bg=CHAR)
        tag(c, '~200 ट्रैक्टर / साल', t, wt(15, '200') - .1, b - .2, y=230, bg=CRIMSON)
    elif s == 16:
        stamp(c, 'L33 · 1951', t, a + .3, wt(16, '1952') - .3)
        doc_card(c, t, wt(16, '1952') - .1, b - .2, '1952', ['किसानों के लिए सस्ता loan', 'इटली में बनी मशीनों पर'])
    elif s == 17: tag(c, 'Annita Borgatti', t, wt(17, 'Annita') - .2, b - .2)
    elif s == 18: stamp(c, 'MILLE MIGLIA · 1948', t, wt(18, '1948') - .1, b - .2, size=100)
    elif s == 19: tag(c, '~1,100 km बाद · Fano', t, a + .2, b - .2, bg=CRIMSON)
    elif s == 20:
        tag(c, 'Lamborghini Bruciatori · 1959', t, wt(20, '1959') - .1, b - .2, y=800)
        tag(c, 'oil burners, फिर air conditioning', t, wt(20, 'oil') - .1, b - .2, y=885, bg=CHAR)
    elif s == 21:
        days = ['सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'रवि']; t0 = wt(21, 'एक')
        for i, d in enumerate(days):
            if t > t0 + i * .18:
                k = back((t - t0 - i * .18) / .3); c.save(); c.translate(W / 2 + (i - 3) * 200, 160); c.scale(k, k)
                pill(c, d, 0, 0, 40, 1, ROYAL if i % 2 == 0 else CHAR); c.restore()
    elif s == 22: tag(c, 'Ferrari 250 GT · 1958', t, wt(22, 'Ferrari', 2) - .2, b - .2, bg=CRIMSON)
    elif s == 23: clock(c, t, a + .3, b - .2)
    elif s == 29:
        wordpops(c, t, [('तेज़', wt(29, 'तेज़'), ROYAL), ('आरामदायक', wt(29, 'आरामदायक'), ROYAL), ('बार-बार garage नहीं', wt(29, 'बार-बार'), CRIMSON)])
    elif s == 30: stamp(c, '1963 · उम्र 47', t, wt(30, '1963') - .1, b - .2, face='Mukta-ExtraBold.ttf')
    elif s == 32:
        tag(c, 'GIOTTO BIZZARRINI · engineer', t, wt(32, 'Giotto') - .2, b - .2, y=120)
        tag(c, 'Ferrari 250 GTO पर काम किया था', t, wt(32, '250') - .3, b - .2, y=230, bg=CHAR)
    elif s == 34:
        namecards(c, t, [('Gian Paolo Dallara', 'chief engineer', wt(34, 'Gian') - .1, 420),
                         ('Paolo Stanzani', 'engineer', wt(34, 'Paolo', 2) - .1, 960), ('Bob Wallace', 'test driver · New Zealand', wt(34, 'Bob') - .1, 1500)])
    elif s == 35: stamp(c, '350 GTV · TURIN 1963', t, wt(35, '350') - .2, b - .2, size=96)
    elif s == 36:
        if t > a2 + 1.5:
            k = back((t - a2 - 1.5) / .4); c.save(); c.translate(980, 470); c.scale(k, k)
            txt(c, 'इंजन?', 0, 0, 110, CRIMSON, 255, stroke=10, sfill=CREAM); c.restore()
        pill(c, 'कोई पक्का record नहीं', W / 2, 860, 34, ease((t - wt(36, 'record') + .5) / .4), CHAR, CREAM)
    elif s == 37: tag(c, 'Miura ranch · Seville, Spain · 1962', t, wt(37, '1962') - .2, b - .2)
    elif s == 38:
        stamp(c, '350 GT · GENEVA 1964', t, a + .2, wt(38, 'साल') - .3, size=96)
        if t > wt(38, 'साल') - .4:
            c.drawRect(skia.Rect(0, 0, W, H), fp(CHAR, 160 * ease((t - wt(38, 'साल') + .4) / .4)))
            cost_chart(c, t, wt(38, '13'), wt(38, 'घाटे'), wt(38, 'साल') - .4, b)
    elif s == 42: stamp(c, 'MIURA · GENEVA 1966', t, wt(42, '1966') - .2, b - .2, size=104)
    elif s == 43: tag(c, 'अपने समय की सबसे तेज़ production car', t, wt(43, 'अपने') - .2, b - .2, bg=CRIMSON)
    elif s == 47:
        tag(c, 'Genoa port · 1971', t, a + .3, b - .2, y=120)
        cancelled(c, t, wt(47, 'cancel'))
    elif s == 48:
        c.drawRect(skia.Rect(1280, 0, W, H), fp(CHAR, 120 * env(t, a + .1, b, .3, .3)))
        pie(c, t, a, b, 1.0, .49, wt(48, '51%') - .1, '1972 · 51% Rossetti को', 'US$ 600,000')
    elif s == 49: tag(c, 'tractor company: SAME को बिकी', t, wt(49, 'SAME') - .3, b - .2, bg=CHAR)
    elif s == 50: salesline(c, t, a, b)
    elif s == 51:
        c.drawRect(skia.Rect(1280, 0, W, H), fp(CHAR, 120 * env(t, a + .1, b, .3, .3)))
        pie(c, t, a, b, .49, 0.0, wt(51, '49%') - .1, '1974 · 49% René Leimer को', None)
    elif s == 52: stamp(c, 'COUNTACH · 1974', t, wt(52, 'Countach') - .2, b - .2, size=104)
    elif s == 53: tag(c, 'Lake Trasimeno · Umbria', t, wt(53, 'Umbria') - .2, b - .2)
    elif s == 54: doc_card(c, t, a + .4, b - .2, 'Ferruccio Lamborghini', ['28 अप्रैल 1916', '20 फ़रवरी 1993 · Perugia'], x=W / 2, y=400)
    elif s == 56:
        t0 = wt(56, '10,747') - .2
        if t > t0 - .3: c.drawRect(skia.Rect(0, 0, W, H), fp(CHAR, 130 * ease((t - t0 + .3) / .4)))
        counter(c, t, t0, 10747, W / 2, 380, 170)
        if t > t0: txt(c, 'cars delivered · 2025 (अब तक का record)', W / 2, 520, 44, ICE, 255 * ease((t - t0) / .5), stroke=5)
        tr = wt(56, 'Revenue')
        if t > tr: tag(c, 'Revenue ≈ €3.2 अरब', t, tr - .1, b - .2, y=640, bg=ROYAL, size=48)
        if t > t0: txt(c, 'Source: Automobili Lamborghini / Audi press releases, 2025 results', W / 2, 760, 24, ICE, 200, face='Poppins-Bold.ttf')

def frame(c, t):
    s = next(k for k in ORDER if SCT[k][0] <= t < SCT[k][1]) if t < SCT[ORDER[-1]][1] else ORDER[-1]
    a, b = SCT[s]; draw_scene(c, s, t, a, b)
    i = ORDER.index(s)
    kind = SCENES[s][0]
    if i > 0 and t - a < .4 and s not in FLASH and not (s in CHAP):
        u = ease((t - a) / .4); c.saveLayerAlpha(None, int(255 * (1 - u))); pa, pb = SCT[ORDER[i - 1]]; draw_scene(c, ORDER[i - 1], t, pa, pb); c.restore()
    if s in CHAP and t - a < .45 and i > 0:          # paper wipe into the chapter card
        u = eout((t - a) / .45); c.save(); c.clipRect(skia.Rect(W * u, 0, W, H)); pa, pb = SCT[ORDER[i - 1]]; draw_scene(c, ORDER[i - 1], t, pa, pb); c.restore()
        c.drawRect(skia.Rect(W * u - 14, 0, W * u + 6, H), fp('#D9C9AA'))
    if s in FLASH and t - a < .3: c.drawRect(skia.Rect(0, 0, W, H), fp('#FFFFFF', 255 * (1 - (t - a) / .3)))
    if kind == 'plate': lowband(c)
    scene_overlays(c, s, t, a, b)
    if s != 59 and not (s in CHAP and t < (chap_end(s) or 0)): brand(c, t)
    ai_label(c, t)
    overlays(c, t)
    captions(c, t)
    if t < .8: c.drawRect(skia.Rect(0, 0, W, H), fp('#000000', 255 * (1 - t / .8)))
    if t > END - .8: c.drawRect(skia.Rect(0, 0, W, H), fp('#000000', 255 * ease((t - (END - .8)) / .8)))

def setup():
    global GRAIN, CHUNKS, GEOJ
    d = os.path.join(WD, 'media', 'ai')
    for s, (kind, kw) in SCENES.items():
        if kind == 'plate' and kw['key'] not in IMG: prep(kw['key'], os.path.join(d, kw['key'] + '.png'))
    for k in ('p16', 'p22', 'p58', 'p43'):
        if k not in IMG: prep(k, os.path.join(d, k + '.png'))
    for k in ('s1', 's7'): prep(k, os.path.join(SHORT, k + '.png'), 1.0)
    GRAIN = [_grain() for _ in range(4)]; CHUNKS = chunks(); NOCAP.append((wt(59, 'Billionaires') - .05, END))
    GEOJ = json.load(open(GEO))
    MAPS['med'] = make_map(4.0, 33.0, 32.5, 48.0, hi=('Italy',))
    MAPS['world'] = make_map(-20.0, 60.0, -45.0, 62.0, hi=('Italy', 'South Africa'))
    MAPS['emilia'] = make_emilia()

def render(out, t0=0, t1=None, stills=None):
    setup(); t1 = t1 or END; surf = skia.Surface(W, H); c = surf.getCanvas()
    if stills:
        for t in stills:
            c.clear(skia.ColorBLACK); frame(c, t); surf.makeImageSnapshot().save(f'{out}_{t:07.2f}.png', skia.kPNG)
        return
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    for n in range(int(round(t0 * FPS)), int(round(t1 * FPS))):
        t = n / FPS; c.clear(skia.ColorBLACK); frame(c, t)
        p.stdin.write(surf.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType).tobytes())
        if n % 300 == 0: print(f'{t:.1f}s', flush=True)
    p.stdin.close(); p.wait()

if __name__ == '__main__':
    a = sys.argv[2:]
    if a and a[0] == 'stills':
        os.makedirs(os.path.join(WD, 'qa'), exist_ok=True); render(os.path.join(WD, 'qa', 'f'), stills=[float(x) for x in a[1:]])
    elif len(a) == 3: render(os.path.join(WD, a[2]), float(a[0]), float(a[1]))
    else: render(os.path.join(WD, 'video.mp4'))
    print('END', round(END, 2))
