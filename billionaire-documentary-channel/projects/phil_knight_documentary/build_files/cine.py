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
