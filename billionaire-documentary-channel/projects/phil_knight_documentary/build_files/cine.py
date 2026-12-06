"""Cinematic / CapCut-style layer on top of the Finance Documentary Studio engine.
Bright warm grade, light leaks, zoom-blur / whip / flash / burn transitions, impact punches and shake,
kinetic captions over blurred scene images, counters with glow, shoe hero reveals, parallax photos."""
import os, math, random
import numpy as np, skia
import fin as F
from fin import *
from fin import _art, _window, _blit

FD2 = '/root/.claude/skills/clipper/assets/fonts/'
MONT = skia.Typeface.MakeFromFile(FD2 + 'Montserrat-Black.ttf')
MONTX = skia.Typeface.MakeFromFile(FD2 + 'Montserrat-ExtraBold.ttf')
POP = skia.Typeface.MakeFromFile(FD2 + 'Poppins-Bold.ttf')
GOLDC, AMBER, ROSE, CREAM, INKC = '#F7C548', '#FF9A3C', '#FF6F61', '#FFF3DC', '#1B140F'
SAMP = skia.SamplingOptions(skia.FilterMode.kLinear, skia.MipmapMode.kLinear)
lerp = lambda a, b, k: a + (b - a) * k

# bright, warm, slightly punchy cinematic grade (golden highlights, clean skin, teal-free)
GRADE = skia.ColorFilters.Matrix([1.08, .05, -.02, 0, .025,  .02, 1.03, .0, 0, .015,  -.02, .04, .92, 0, .0,  0, 0, 0, 1, 0])
F._GRADE = GRADE

_IMG = {}
def load(path):
    if path not in _IMG: _IMG[path] = skia.Image.MakeFromEncoded(skia.Data.MakeFromFileName(path))
    return _IMG[path]

def cover(c, im, fx=.5, fy=.5, z=1.0, blur=0, a=255, grade=True, dx=0.0):
    cx, cy, ww, wh = _window(im, fx, fy, z)
    p = skia.Paint(); p.setAlphaf(a / 255)
    if grade: p.setColorFilter(GRADE)
    if blur: p.setImageFilter(skia.ImageFilters.Blur(blur, blur, skia.TileMode.kClamp))
    c.drawImageRect(im, skia.Rect(cx - ww / 2, cy - wh / 2, cx + ww / 2, cy + wh / 2), skia.Rect(dx, 0, W + dx, H), SAMP, p)

def shade(c, top=70, bottom=150, all_=0):
    if all_: c.drawRect(skia.Rect(0, 0, W, H), fp('#000000', all_))
    sh = skia.GradientShader.MakeLinear([(0, 0), (0, H)], [col('#000000', top), col('#000000', 0), col('#000000', 0), col('#000000', bottom)], [0, .25, .62, 1])
    q = skia.Paint(); q.setShader(sh); c.drawRect(skia.Rect(0, 0, W, H), q)

# ---------------------------------------------------------------- photos: bright grade, stronger parallax, polaroid cards
def photo2(c, s, t, e, build):
    im, fg, bg = _art(s['src'], s['depth'], build)
    fx, fy, z = [lerp(a, b, e) for a, b in zip(s['frm'], s['to'])]
    if s.get('card'):
        cover(c, im, .5, .5, 1.25 + .1 * e, blur=26, a=255); c.drawRect(skia.Rect(0, 0, W, H), fp('#120C08', 110))
        iw, ih = im.width(), im.height(); sc = min(W * .5 / iw, H * .66 / ih) * (1 + .05 * e)
        ww, hh = iw * sc, ih * sc; x = W * s['card'] - ww / 2; y = H / 2 - hh / 2 - 30
        c.save(); c.translate(x + ww / 2, y + hh / 2); c.rotate(-2.5 + 1.5 * e); c.translate(-(x + ww / 2), -(y + hh / 2))
        c.drawRect(skia.Rect(x + 18, y + 26, x + ww + 18, y + hh + 70), fp('#000000', 160, 34))
        c.drawRect(skia.Rect(x - 16, y - 16, x + ww + 16, y + hh + 64), fp('#FBF6EC'))
        p = skia.Paint(); p.setColorFilter(GRADE); c.drawImageRect(im, skia.Rect(x, y, x + ww, y + hh), SAMP, p)
        if s.get('label'): text(c, s['label'], x + ww / 2, y + hh + 46, 26, POP, '#3A2A1E', 'center')
        c.restore(); return
    gp = skia.Paint(); gp.setColorFilter(GRADE); c.saveLayer(None, gp)
    if fg is not None:
        cx, cy, ww, wh = _window(bg, fx, fy, z); _blit(c, bg, cx, cy, ww, wh)
        k = 1 + .085 * e; _blit(c, fg, cx + ww * .02 * e, cy - wh * .006 * e, ww / k, wh / k)
    else:
        cx, cy, ww, wh = _window(im, fx, fy, z); _blit(c, im, cx, cy, ww, wh)
    c.restore(); shade(c, 40, 120)
F._photo = photo2

# ---------------------------------------------------------------- background for engine scenes (bars/number etc.): warm cinematic, not black
def warm_bg2(c, t, glow_at=(W * .7, H * .3), tint=None):
    sh = skia.GradientShader.MakeLinear([(0, 0), (W, H)], [col('#2B1B12'), col('#4A2E1A'), col('#1E1410')], [0, .55, 1])
    p = skia.Paint(); p.setShader(sh); c.drawRect(skia.Rect(0, 0, W, H), p)
    g = skia.GradientShader.MakeRadial(glow_at, W * .7, [col(AMBER, 70), col(AMBER, 0)], [0, 1])
    q = skia.Paint(); q.setShader(g); c.drawRect(skia.Rect(0, 0, W, H), q)
F.market_bg = warm_bg2

# ---------------------------------------------------------------- scene factories
def bg_image(c, t, t0, src, blur=16, dim=95, fx=.5, fy=.5):
    if src and os.path.exists(src):
        u = K(t, t0, 8.0); cover(c, load(src), fx, fy, 1.18 + .08 * u, blur=blur)
        c.drawRect(skia.Rect(0, 0, W, H), fp('#0E0906', dim))
    else: warm_bg2(c, t)
    g = skia.GradientShader.MakeRadial((W / 2, H / 2), W * .62, [col('#000000', 0), col('#000000', 150)], [.35, 1])
    q = skia.Paint(); q.setShader(g); c.drawRect(skia.Rect(0, 0, W, H), q)

def kinetic(t0, lines, sub=None, bg=None, accent=GOLDC, hl=(), size=128, fy=.5):
    """CapCut-style captions: each word pops in (scale + fade + rise); highlighted words sit on an accent block"""
    def fn(c, t, u):
        bg_image(c, t, t0, bg, fy=fy)
        n = 0; ys = H / 2 - (len(lines) - 1) * size * .58 - (30 if sub else 0)
        for li, ln in enumerate(lines):
            ws = ln.split(); widths = [tw(w_, size, MONT, 2) for w_ in ws]; gap = size * .28
            x = W / 2 - (sum(widths) + gap * (len(ws) - 1)) / 2; y = ys + li * size * 1.16
            for w_, ww in zip(ws, widths):
                a = ease_out(K(t, t0 + .08 + n * .085, .32)); n += 1
                if a <= 0: x += ww + gap; continue
                sc = 1.45 - .45 * a; cx_ = x + ww / 2
                c.save(); c.translate(cx_, y - size * .35 + 26 * (1 - a)); c.scale(sc, sc); c.translate(-cx_, -(y - size * .35))
                if w_.strip('.,!?').upper() in [h.upper() for h in hl]:
                    c.drawRoundRect(skia.Rect(x - 18, y - size * .86, x + ww + 18, y + size * .2), 10, 10, fp(accent, 245 * a))
                    text(c, w_, x, y, size, MONT, INKC, 'left', 255 * a, 2)
                else:
                    text(c, w_, x + 4, y + 6, size, MONT, '#000000', 'left', 120 * a, 2)
                    text(c, w_, x, y, size, MONT, '#FFFFFF', 'left', 255 * a, 2)
                c.restore(); x += ww + gap
        if sub:
            a = ease_out(K(t, t0 + .25 + n * .085, .5))
            text(c, sub, W / 2, ys + len(lines) * size * 1.16 + 10, 40, POP, CREAM, 'center', 235 * a, 1)
    return fn

def counter(t0, value, label, sub=None, bg=None, prefix='$', suffix='', dur=1.4, color=GOLDC, decimals=0):
    def fn(c, t, u):
        bg_image(c, t, t0, bg)
        k = ease_out(K(t, t0 + .15, dur)); v = value * k
        if value >= 1e5 and k < 1: q = 10 ** max(0, len(str(int(value))) - 3); v = round(v / q) * q
        s = (prefix + f'{v:,.{decimals}f}' + suffix) if value < 1e9 or k < 1 else (prefix + f'{value:,.{decimals}f}' + suffix)
        size = 190
        while tw(s, size, MONT, 2) > W - 220: size -= 8
        pulse = 1 + .05 * math.exp(-max(0, t - t0 - .15 - dur) * 8) * (t > t0 + .15 + dur)
        c.save(); c.translate(W / 2, H / 2 + 40); c.scale(pulse, pulse)
        c.saveLayer(None, None); text(c, s, 0, 0, size, MONT, color, 'center', 200, 2)
        bp = skia.Paint(); bp.setImageFilter(skia.ImageFilters.Blur(24, 24)); c.restore()
        c.saveLayer(None, bp); text(c, s, 0, 0, size, MONT, color, 'center', 255, 2); c.restore()
        text(c, s, 0, 0, size, MONT, '#FFF8E8', 'center', 255, 2)
        c.restore()
        a = ease_out(K(t, t0, .5))
        text(c, label.upper(), W / 2, H / 2 - size * .62, 40, POP, color, 'center', 255 * a, 8)
        if sub: text(c, sub, W / 2, H / 2 + 130, 38, POP, CREAM, 'center', 220 * ease_out(K(t, t0 + .5, .6)))
    return fn

def shoe_reveal(t0, cut_png, name, year, note=None, credit=None, side='right'):
    """product-style hero shot: shoe cutout floats in a spotlight with rays, reflection and a light sweep"""
    def fn(c, t, u):
        sh = skia.GradientShader.MakeRadial((W * (.66 if side == 'right' else .34), H * .48), W * .62, [col('#7A4A22'), col('#2A1A10'), col('#0C0806')], [0, .55, 1])
        p = skia.Paint(); p.setShader(sh); c.drawRect(skia.Rect(0, 0, W, H), p)
        cx = W * (.64 if side == 'right' else .36); cy = H * .46
        for k in range(12):           # slow rotating light rays
            ang = math.radians(k * 30 + (t - t0) * 8); r = W
            path = skia.Path(); path.moveTo(cx, cy); path.lineTo(cx + r * math.cos(ang - .05), cy + r * math.sin(ang - .05)); path.lineTo(cx + r * math.cos(ang + .05), cy + r * math.sin(ang + .05)); path.close()
            c.drawPath(path, fp(GOLDC, 14))
        im = load(cut_png); a = ease_out(K(t, t0 + .05, .7))
        sc = min(W * .48 / im.width(), H * .52 / im.height()) * (.86 + .14 * a)
        ww, hh = im.width() * sc, im.height() * sc; bob = 10 * math.sin((t - t0) * 2.1)
        c.drawOval(skia.Rect(cx - ww * .42, cy + hh * .44, cx + ww * .42, cy + hh * .56), fp('#000000', 150 * a, 18))
        c.save(); c.translate(cx, cy + bob); c.rotate(-7 + 5 * K(t, t0, 6)); c.translate(-ww / 2, -hh / 2)
        c.saveLayer(None, None)
        q = skia.Paint(); q.setAlphaf(a); c.drawImageRect(im, skia.Rect(0, 0, ww, hh), SAMP, q)
        sx = (K(t, t0 + .6, 1.6) * 1.8 - .4) * ww       # light sweep across the shoe only
        g = skia.GradientShader.MakeLinear([(sx - 120, 0), (sx + 120, hh)], [col('#FFFFFF', 0), col('#FFFFFF', 150), col('#FFFFFF', 0)], [0, .5, 1])
        gp = skia.Paint(); gp.setShader(g); gp.setBlendMode(skia.BlendMode.kSrcATop); c.drawRect(skia.Rect(0, 0, ww, hh), gp)
        c.restore()
        c.save(); c.translate(0, hh * 2 + 18); c.scale(1, -1)       # floor reflection
        rp = skia.Paint(); rp.setAlphaf(.18 * a); c.drawImageRect(im, skia.Rect(0, 0, ww, hh), SAMP, rp); c.restore()
        c.restore()
        tx = W * .08 if side == 'right' else W * .62
        b = ease_out(K(t, t0 + .35, .5))
        c.drawRoundRect(skia.Rect(tx, H * .30 - 52, tx + tw(year, 44, MONT, 4) + 40, H * .30 + 12), 8, 8, fp(GOLDC, 240 * b))
        text(c, year, tx + 20, H * .30 - 4, 44, MONT, INKC, 'left', 255 * b, 4)
        size = 112
        while tw(name.upper(), size, MONT, 2) > W * .46: size -= 6
        text(c, name.upper(), tx, H * .30 + 130 - 20 * (1 - b), size, MONT, '#FFFFFF', 'left', 255 * b, 2)
        if note: text(c, note, tx, H * .30 + 200, 38, POP, CREAM, 'left', 230 * ease_out(K(t, t0 + .7, .6)))
        if credit: text(c, credit, W - 40, H - 34, 16, MONO, '#E8DCC8', 'right', 170)
    return fn


# ---------------------------------------------------------------- the cinematic shot list with transitions
TRD = {'zoom': .42, 'whip': .38, 'flash': .3, 'burn': .7, 'fade': .5, 'cut': .0}

class Cine(Fin):
    def __init__(self, film, **kw):
        super().__init__(film, xfade=.4, **kw)
        self.hits = []; self._surf = [skia.Surface(W, H), skia.Surface(W, H)]; self._last = None
    def _add(self, t0, kind, **kw):
        d = dict(t0=t0, kind=kind, **kw); self.shots.append(d); self.shots.sort(key=lambda s: s['t0']); self._last = d
    def _tag(self, tr, ai=False):
        self._last['tr'] = tr; self._last['ai'] = ai; return self._last
    # shot helpers
    def img(self, t0, src, frm=(.5, .5, 1.0), to=None, depth=False, tr='zoom', ai=False, card=None, label=None):
        self.photo(t0, src, frm=frm, to=to or (frm[0], frm[1], frm[2] * 1.14), depth=depth, card=card, label=label); return self._tag(tr, ai)
    def kin(self, t0, lines, sub=None, bg=None, accent=GOLDC, hl=(), size=128, tr='zoom'):
        self.scene(t0, kinetic(t0, lines if isinstance(lines, (list, tuple)) else [lines], sub, bg and os.path.join(self.film.dir, bg), accent, hl, size)); return self._tag(tr)
    def num(self, t0, value, label, sub=None, bg=None, prefix='$', suffix='', dur=1.4, color=GOLDC, tr='flash'):
        self.scene(t0, counter(t0, value, label, sub, bg and os.path.join(self.film.dir, bg), prefix, suffix, dur, color)); return self._tag(tr)
    def shoe(self, t0, cut, name, year, note=None, credit=None, side='right', tr='flash'):
        self.scene(t0, shoe_reveal(t0, os.path.join(self.film.dir, cut), name, year, note, credit, side)); return self._tag(tr)
    def clip(self, t0, src, tr='fade'):
        self.footage(t0, src); return self._tag(tr)
    def custom(self, t0, fn, tr='fade'):
        self.scene(t0, fn); return self._tag(tr)
    def hit(self, t, k=1.0): self.hits.append((t, k))

    # rendering
    def _snap(self, k, i, t):
        s = self._surf[k]; cc = s.getCanvas(); cc.clear(col('#000000')); self._draw_shot(cc, i, t); return s.makeImageSnapshot()

    def _trans(self, c, i, t, u, tr):
        A, B = self._snap(0, i - 1, t), self._snap(1, i, t)
        def put(im, sc=1.0, dx=0.0, a=1.0):
            p = skia.Paint(); p.setAlphaf(max(0, min(1, a))); c.save(); c.translate(W / 2 + dx, H / 2); c.scale(sc, sc)
            c.drawImageRect(im, skia.Rect(-W / 2, -H / 2, W / 2, H / 2), SAMP, p); c.restore()
        if tr == 'zoom':      # CapCut "zoom in": outgoing rushes toward camera with zoom blur, incoming settles from a push
            ua = ease(min(1, u * 1.25)); ub = ease_out(u)
            for k in range(3): put(A, 1 + (.22 + .05 * k) * ua, 0, (1 - ua) * (.55 if k else 1))
            for k in range(3): put(B, 1.2 - .2 * ub + .03 * k * (1 - ub), 0, ub * (.5 if k else 1))
        elif tr == 'whip':    # whip pan with motion blur
            o = W * ease(u); bl = 70 * math.sin(math.pi * u)
            for k in range(4): put(A, 1.0, -o - bl * k * .5, .45 if k else 1)
            for k in range(4): put(B, 1.0, W - o + bl * k * .5, .45 if k else 1)
        else:                 # fade / flash / burn: dissolve (flash and burn add light on top)
            put(A, 1 + .03 * u); put(B, 1.03 - .03 * u, 0, ease(u))

    def _cam(self, t):
        sc, dx, dy = 1.0, 0.0, 0.0
        for th, k in self.hits:
            g = t - th
            if 0 <= g < .5:
                d = math.exp(-g * 9); sc += .07 * k * d; dx += 16 * k * d * math.sin(g * 95); dy += 10 * k * d * math.cos(g * 77)
        return sc, dx, dy

    def _leaks(self, c, t, burst=0.0):
        for k, (h, sp, ph) in enumerate(((AMBER, .07, 0), (ROSE, .05, 2.1), (GOLDC, .09, 4.2))):
            x = W * (.5 + .55 * math.sin(t * sp + ph)); y = H * (.5 + .45 * math.cos(t * sp * 1.3 + ph))
            a = 26 + 120 * burst
            g = skia.GradientShader.MakeRadial((x, y), W * (.42 + .3 * burst), [col(h, a), col(h, 0)], [0, 1])
            p = skia.Paint(); p.setShader(g); p.setBlendMode(skia.BlendMode.kScreen); c.drawRect(skia.Rect(0, 0, W, H), p)

    def draw(self, c, t, f, view):
        c.clear(col('#000000')); i = max([k for k, s in enumerate(self.shots) if s['t0'] <= t] or [0])
        s = self.shots[i]; tr = s.get('tr', 'fade'); d = TRD.get(tr, .4); cold = t < self.cold
        sc, dx, dy = self._cam(t)
        c.save(); c.translate(W / 2 + dx, H / 2 + dy); c.scale(sc, sc); c.translate(-W / 2, -H / 2)
        if i > 0 and d > 0 and t < s['t0'] + d: self._trans(c, i, t, (t - s['t0']) / d, tr)
        else: self._draw_shot(c, i, t)
        c.restore()
        g = t - s['t0']
        burst = math.exp(-max(0, g) * 4) if (tr == 'burn' and i > 0 and g < 1.2) else 0
        self._leaks(c, t, burst)
        if tr == 'flash' and i > 0 and 0 <= g < .35: c.drawRect(skia.Rect(0, 0, W, H), fp('#FFFFFF', 230 * math.sin(math.pi * min(1, g / .35))))
        if s.get('ai') and g > .3: text(c, 'AI RECONSTRUCTION', W - 40, 62, 20, MONO, '#F3E6CF', 'right', 170, 4)
        F.finish(c, t, .3)
        if cold:
            bar = 110 * (1 - K(t, self.cold - .1, .3)); c.drawRect(skia.Rect(0, 0, W, bar), fp('#000000')); c.drawRect(skia.Rect(0, H - bar, W, H), fp('#000000'))


# ================================================================ v2.1: lighter look + more element types
F.finish_orig = getattr(F, 'finish_orig', F.finish)
GRADE_LIGHT = skia.ColorFilters.Matrix([1.07, .05, -.02, 0, .05,  .02, 1.04, 0, 0, .04,  -.02, .04, .95, 0, .025,  0, 0, 0, 1, 0])
F._GRADE = GRADE_LIGHT; GRADE = GRADE_LIGHT
INKD = '#2A1D14'

def frosted(c, im, rect, radius=28, tint='#FFF8EE', alpha=150, blur=34, z=1.25, fx=.5, fy=.5):
    """frosted-glass panel: the same background, blurred harder inside a rounded rect, washed with light"""
    rr = skia.RRect.MakeRectXY(rect, radius, radius)
    c.drawRRect(rr.makeOffset(0, 14), fp('#000000', 70, 26))
    c.save(); c.clipRRect(rr, doAntiAlias=True)
    if im is not None: cover(c, im, fx, fy, z, blur=blur)
    c.drawRect(rect, fp(tint, alpha)); c.restore()
    c.drawRRect(rr, line(2, '#FFFFFF', 150))

def bokeh(c, t, n=16, a=1.0):
    r = random.Random(4)
    for k in range(n):
        x0, y0, sz, sp, ph = r.uniform(0, W), r.uniform(0, H), r.uniform(18, 80), r.uniform(4, 14), r.uniform(0, 6.3)
        x = (x0 + t * sp * 3) % (W + 200) - 100; y = y0 + 18 * math.sin(t * .3 + ph)
        al = (10 + 14 * (.5 + .5 * math.sin(t * .6 + ph))) * a
        g = skia.GradientShader.MakeRadial((x, y), sz, [col('#FFE7B8', al), col('#FFE7B8', 0)], [0, 1])
        p = skia.Paint(); p.setShader(g); p.setBlendMode(skia.BlendMode.kScreen); c.drawCircle(x, y, sz, p)

def flare(c, t, t0, y=H * .42, a=1.0):
    """lens-flare sweep: a horizontal streak crossing the frame plus soft ghost rings"""
    u = K(t, t0, .9)
    if u <= 0 or u >= 1: return
    x = -200 + (W + 400) * ease(u); al = 200 * math.sin(math.pi * u) * a
    g = skia.GradientShader.MakeLinear([(x - 700, 0), (x + 700, 0)], [col('#FFD9A0', 0), col('#FFF2D8', al), col('#FFD9A0', 0)], [0, .5, 1])
    p = skia.Paint(); p.setShader(g); p.setBlendMode(skia.BlendMode.kScreen); c.drawRect(skia.Rect(0, y - 6, W, y + 6), p)
    for k, (dx, r_) in enumerate(((-.35, 40), (-.6, 70), (.3, 26))):
        gx = W / 2 + (W / 2 - x) * dx * 2; q = skia.Paint(AntiAlias=True, Color=col('#FFDCA8', al * .25)); q.setBlendMode(skia.BlendMode.kScreen)
        c.drawCircle(gx, y + (y - H / 2) * dx, r_, q)
    g2 = skia.GradientShader.MakeRadial((x, y), 160, [col('#FFFFFF', al), col('#FFC870', 0)], [0, 1])
    p2 = skia.Paint(); p2.setShader(g2); p2.setBlendMode(skia.BlendMode.kScreen); c.drawCircle(x, y, 160, p2)

def kinetic_light(t0, lines, sub=None, bg=None, accent=GOLDC, hl=(), size=112):
    """light theme: bright moving scene, frosted cream panel, dark ink words popping in, key word on a gold block"""
    def fn(c, t, u):
        im = load(bg) if bg and os.path.exists(bg) else None
        if im is not None: cover(c, im, .5, .5, 1.12 + .08 * K(t, t0, 8), blur=3)
        else: warm_bg2(c, t)
        c.drawRect(skia.Rect(0, 0, W, H), fp('#FFF3E0', 40))
        widths = [sum(tw(w_, size, MONT, 2) for w_ in ln.split()) + size * .28 * (len(ln.split()) - 1) for ln in lines]
        pw = max(widths) + 140; ph = len(lines) * size * 1.16 + (90 if sub else 40) + 40
        a0 = ease_out(K(t, t0, .45)); y0 = H / 2 - ph / 2 + 30 * (1 - a0)
        c.saveLayerAlpha(None, int(255 * a0)); frosted(c, im, skia.Rect(W / 2 - pw / 2, y0, W / 2 + pw / 2, y0 + ph), z=1.12 + .08 * K(t, t0, 8)); c.restore()
        n = 0
        for li, ln in enumerate(lines):
            ws = ln.split(); wd = [tw(w_, size, MONT, 2) for w_ in ws]; gap = size * .28
            x = W / 2 - (sum(wd) + gap * (len(ws) - 1)) / 2; y = y0 + 40 + size * .86 + li * size * 1.16
            for w_, ww in zip(ws, wd):
                a = ease_out(K(t, t0 + .2 + n * .08, .3)); n += 1
                if a > 0:
                    sc = 1.3 - .3 * a; cx_ = x + ww / 2
                    c.save(); c.translate(cx_, y - size * .35 + 20 * (1 - a)); c.scale(sc, sc); c.translate(-cx_, -(y - size * .35))
                    if w_.strip('.,!?').upper() in [h.upper().strip('.,!?') for h in hl]:
                        c.drawRoundRect(skia.Rect(x - 16, y - size * .86, x + ww + 16, y + size * .2), 10, 10, fp(accent, 250 * a))
                    text(c, w_, x, y, size, MONT, INKD, 'left', 255 * a, 2); c.restore()
                x += ww + gap
        if sub: text(c, sub, W / 2, y0 + ph - 34, 36, POP, '#5A4330', 'center', 255 * ease_out(K(t, t0 + .4 + n * .08, .5)))
    return fn

def polaroids(t0, items, title=None, bg=None):
    """photo stack: polaroids drop in one by one, rotated, over a light blurred scene"""
    def fn(c, t, u):
        im = load(bg) if bg and os.path.exists(bg) else None
        if im is not None: cover(c, im, .5, .5, 1.2, blur=22)
        else: warm_bg2(c, t)
        c.drawRect(skia.Rect(0, 0, W, H), fp('#FFF4E4', 70))
        if title: text(c, title, W / 2, 175, 56, MONT, INKD, 'center', 255 * ease_out(K(t, t0, .5)), 4)
        n = len(items); r = random.Random(9)
        for k, (src, lab) in enumerate(items):
            a = ease_out(K(t, t0 + .3 + k * .55, .55))
            if a <= 0: continue
            ph_im = load(src); cw = 400 if n > 3 else 480; s = min(cw / ph_im.width(), cw * 1.1 / ph_im.height())
            ww, hh = ph_im.width() * s, ph_im.height() * s
            cx = W / 2 + (k - (n - 1) / 2) * min(440, (W - 300) / max(1, n - 1) if n > 1 else 0); cy = H / 2 + 40 + r.uniform(-30, 30)
            rot = r.uniform(-8, 8) + 30 * (1 - a); drop = -260 * (1 - a)
            c.save(); c.translate(cx, cy + drop); c.rotate(rot); sc = 1.25 - .25 * a; c.scale(sc, sc)
            c.drawRect(skia.Rect(-ww / 2 - 6, -hh / 2 + 10, ww / 2 + 30, hh / 2 + 110), fp('#000000', 110, 22))
            c.drawRect(skia.Rect(-ww / 2 - 18, -hh / 2 - 18, ww / 2 + 18, hh / 2 + 90), fp('#FFFDF8'))
            p = skia.Paint(); p.setColorFilter(GRADE); c.drawImageRect(ph_im, skia.Rect(-ww / 2, -hh / 2, ww / 2, hh / 2), SAMP, p)
            text(c, lab, 0, hh / 2 + 58, 30, HANDF, INKD, 'center', 255); c.restore()
    return fn

HANDF = skia.Typeface.MakeFromFile(os.path.join(os.path.dirname(F.__file__), '..', 'assets', 'fonts', 'Kalam-Bold.ttf'))

def split(t0, left, right, title=None, badge='VS'):
    """split screen: two images slide in from the sides with a diagonal seam, labels, a centre badge"""
    def fn(c, t, u):
        a = ease_out(K(t, t0, .6)); seam = 70
        for k, (src, lab, h) in enumerate((left, right)):
            im = load(src); sgn = -1 if k == 0 else 1
            path = skia.Path()
            if k == 0: path.moveTo(0, 0); path.lineTo(W / 2 + seam, 0); path.lineTo(W / 2 - seam, H); path.lineTo(0, H)
            else: path.moveTo(W / 2 + seam + 8, 0); path.lineTo(W, 0); path.lineTo(W, H); path.lineTo(W / 2 - seam + 8, H)
            path.close(); c.save(); c.translate(sgn * W * .5 * (1 - a), 0); c.clipPath(path, doAntiAlias=True)
            cx = W * (.27 if k == 0 else .73); im_w = W * .6
            cover(c, im, .5, .5, 1.0 + .06 * K(t, t0, 6), dx=(0 if k == 0 else W * .22))
            c.drawRect(skia.Rect(0, H - 260, W, H), fp('#000000', 90)); c.restore()
            b = ease_out(K(t, t0 + .5 + k * .25, .5))
            text(c, lab.upper(), cx + sgn * W * .5 * (1 - a), H - 110, 52, MONT, '#FFFFFF', 'center', 255 * b, 3)
            c.drawRect(skia.Rect(cx - 90, H - 88, cx + 90, H - 82), fp(h, 255 * b))
        c.drawLine(W / 2 + seam + 4, 0, W / 2 - seam + 4, H, line(8, '#FFFFFF', 230 * a))
        b = ease_out(K(t, t0 + .7, .4)); r = 74 * (1.4 - .4 * b)
        c.drawCircle(W / 2 + 4, H / 2, r, fp(GOLDC, 250 * b)); text(c, badge, W / 2 + 4, H / 2 + 20, 56, MONT, INKD, 'center', 255 * b, 2)
        if title: frosted(c, None, skia.Rect(W / 2 - 460, 60, W / 2 + 460, 160), tint='#FFF6E6', alpha=230); text(c, title, W / 2, 128, 46, MONT, INKD, 'center', 255, 3)
    return fn

def lens(t0, src, target, label, z0=(.5, .5, 1.0), mag=3.0, r=230):
    """magnifier: the photo holds still while a glass lens glides in and enlarges one detail"""
    def fn(c, t, u):
        im = load(src); cover(c, im, *z0)
        c.drawRect(skia.Rect(0, 0, W, H), fp('#000000', 40 * ease(K(t, t0 + .3, .6))))
        cx_i, cy_i, ww, wh = _window(im, *z0); sx = W / ww; tx = (target[0] * im.width() - (cx_i - ww / 2)) * sx; ty = (target[1] * im.height() - (cy_i - wh / 2)) * sx
        a = ease_out(K(t, t0 + .4, .9)); lx = lerp(W + r, tx, a); ly = lerp(H * .7, ty, a)
        c.drawCircle(lx + 12, ly + 18, r, fp('#000000', 120, 24))
        c.save(); rr = skia.Path(); rr.addCircle(lx, ly, r); c.clipPath(rr, doAntiAlias=True)
        srcw = ww / mag * (r * 2 / W) * (W / (r * 2)); sw = (r * 2) / (sx * mag); sh = sw
        p = skia.Paint(); p.setColorFilter(GRADE)
        c.drawImageRect(im, skia.Rect(target[0] * im.width() - sw / 2 * (W / W), target[1] * im.height() - sh / 2, target[0] * im.width() + sw / 2, target[1] * im.height() + sh / 2),
                        skia.Rect(lx - r, ly - r, lx + r, ly + r), SAMP, p)
        g = skia.GradientShader.MakeRadial((lx - r * .35, ly - r * .4), r * 1.1, [col('#FFFFFF', 70), col('#FFFFFF', 0)], [0, 1]); q = skia.Paint(); q.setShader(g); c.drawCircle(lx, ly, r, q)
        c.restore(); c.drawCircle(lx, ly, r, line(14, '#2B2B2B', 255)); c.drawCircle(lx, ly, r, line(5, GOLDC, 255))
        hx, hy = lx + r * .72, ly + r * .72; c.drawLine(hx, hy, hx + 150, hy + 150, line(30, '#2B2B2B', 255))
        b = ease_out(K(t, t0 + 1.2, .5))
        if b > 0:
            pw = tw(label, 40, MONT, 2) + 60; bx = min(W - pw - 60, max(60, lx - pw / 2)); by = ly - r - 120
            frosted(c, None, skia.Rect(bx, by, bx + pw, by + 80), tint='#FFF6E6', alpha=235); text(c, label, bx + pw / 2, by + 55, 40, MONT, INKD, 'center', 255 * b, 2)
    return fn

def ring(c, t, t0, t1, x, y, rx, ry, label=None, side=1):
    """hand-drawn highlight circle around a face, drawn on, with a label and arrow"""
    a = fade(t, t0, t1, .1, .4)
    if a <= 0: return
    u = ease_out(K(t, t0, .7)); path = skia.Path(); n = 60
    for k in range(int(n * 1.12 * u) + 1):
        th = -1.9 + k / n * 2 * math.pi; wob = 1 + .04 * math.sin(k * .7)
        px, py = x + rx * wob * math.cos(th), y + ry * wob * math.sin(th)
        path.moveTo(px, py) if k == 0 else path.lineTo(px, py)
    c.drawPath(path, line(16, '#000000', 90 * a)); c.drawPath(path, line(9, GOLDC, 255 * a))
    b = ease_out(K(t, t0 + .5, .5))
    if label and b > 0:
        lx = x + side * (rx + 150); ly = y - ry - 60
        c.drawLine(x + side * rx * .8, y - ry * .7, lx - side * 20, ly + 30, line(6, GOLDC, 255 * b))
        pw = tw(label, 40, MONT, 2) + 50; bx = lx if side > 0 else lx - pw
        c.drawRoundRect(skia.Rect(bx, ly - 40, bx + pw, ly + 30), 10, 10, fp(GOLDC, 250 * b)); text(c, label, bx + pw / 2, ly + 14, 40, MONT, INKD, 'center', 255 * b, 2)

def flipdate(c, t, t0, t1, mon, day, year, x=W - 300, y=120):
    """tear-off calendar card that flips in for key dates"""
    a = fade(t, t0, t1, .1, .4)
    if a <= 0: return
    u = ease_out(K(t, t0, .6)); sy = max(.02, u)
    c.save(); c.translate(x + 110, y + 120); c.scale(1, sy); c.translate(-(x + 110), -(y + 120))
    c.drawRoundRect(skia.Rect(x + 8, y + 14, x + 228, y + 254), 16, 16, fp('#000000', 110 * a, 18))
    c.drawRoundRect(skia.Rect(x, y, x + 220, y + 240), 16, 16, fp('#FFFDF8', 255 * a))
    c.drawRoundRect(skia.Rect(x, y, x + 220, y + 64), 16, 16, fp('#D9423A', 255 * a)); c.drawRect(skia.Rect(x, y + 40, x + 220, y + 64), fp('#D9423A', 255 * a))
    text(c, mon, x + 110, y + 48, 36, MONT, '#FFFFFF', 'center', 255 * a, 4)
    text(c, day, x + 110, y + 170, 110, MONT, INKD, 'center', 255 * a, 0); text(c, year, x + 110, y + 222, 34, POP, '#8A6A4A', 'center', 255 * a, 2)
    c.restore()

def ribbon(c, t, t0, t1, now, y0=1938, y1=2026):
    """timeline ribbon along the bottom: the life so far, with a glowing marker at the current year"""
    a = fade(t, t0, t1, .5, .5)
    if a <= 0: return
    x0, x1, y = 560, W - 560, 70; u = ease_out(K(t, t0, 1.2))
    c.drawRoundRect(skia.Rect(x0 - 30, y - 34, x1 + 30, y + 34), 34, 34, fp('#000000', 90 * a))
    c.drawLine(x0, y, x1, y, line(4, '#FFFFFF', 120 * a))
    px = x0 + (x1 - x0) * (now - y0) / (y1 - y0) * u
    c.drawLine(x0, y, px, y, line(6, GOLDC, 255 * a))
    for yr in (1938, 1964, 1972, 1980, 1998, 2026):
        tx = x0 + (x1 - x0) * (yr - y0) / (y1 - y0); c.drawCircle(tx, y, 6, fp('#FFFFFF', 200 * a)); text(c, str(yr), tx, y - 16, 20, POP, '#FFFFFF', 'center', 200 * a)
    g = skia.GradientShader.MakeRadial((px, y), 40, [col(GOLDC, 230 * a), col(GOLDC, 0)], [0, 1]); p = skia.Paint(); p.setShader(g); c.drawCircle(px, y, 40, p)
    c.drawCircle(px, y, 12, fp('#FFFFFF', 255 * a))

# lighter post-processing + bokeh
_draw0 = Cine.draw
def _draw_light(self, c, t, f, view):
    _draw0(self, c, t, f, view)
    bokeh(c, t, 14, .9)
    for th, k in self.hits: flare(c, t, th - .1, H * .4, min(1, k))
Cine.draw = _draw_light
def _finish_light(c, t, vig=.55): F.finish_orig(c, t, min(vig, .2))
F.finish = _finish_light

def _kin_light(self, t0, lines, sub=None, bg=None, accent=GOLDC, hl=(), size=112, tr='zoom'):
    self.scene(t0, kinetic_light(t0, lines if isinstance(lines, (list, tuple)) else [lines], sub, bg and os.path.join(self.film.dir, bg), accent, hl, size)); return self._tag(tr)
Cine.lite = _kin_light
Cine.stack = lambda self, t0, items, title=None, bg=None, tr='zoom': (self.scene(t0, polaroids(t0, [(os.path.join(self.film.dir, s), l) for s, l in items], title, bg and os.path.join(self.film.dir, bg))), self._tag(tr))[1]
Cine.split = lambda self, t0, left, right, title=None, badge='VS', tr='whip': (self.scene(t0, split(t0, (os.path.join(self.film.dir, left[0]),) + tuple(left[1:]), (os.path.join(self.film.dir, right[0]),) + tuple(right[1:]), title, badge)), self._tag(tr))[1]
Cine.lens = lambda self, t0, src, target, label, z0=(.5, .5, 1.0), mag=3.0, tr='zoom': (self.scene(t0, lens(t0, os.path.join(self.film.dir, src), target, label, z0, mag)), self._tag(tr))[1]

def track(fin, shot, t, px, py):
    """where image point (px, py) (fractions) sits on screen at time t inside a moving photo shot"""
    i = fin.shots.index(shot); t0 = shot['t0']; t1 = fin._end(i) + fin.xf
    u = max(0, min(1, (t - t0) / max(t1 - t0, .01))); e = ease(u) * .85 + u * .15
    fx, fy, z = [lerp(a, b, e) for a, b in zip(shot['frm'], shot['to'])]
    im = load(shot['src']); cx, cy, ww, wh = _window(im, fx, fy, z)
    return (px * im.width() - (cx - ww / 2)) * W / ww, (py * im.height() - (cy - wh / 2)) * H / wh, W / ww
