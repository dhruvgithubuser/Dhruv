"""BILLIONAIRES UNFOLD, W1 long film v2: the same 2D illustrated documentary, rebuilt with a motion-graphics layer
(in the spirit of the channel's first long film): 2.5D depth parallax on every plate, whip / zoom-blur / flash /
light-leak transitions, cinematic chapter cards, kinetic typography cards, frosted-glass name cards, a flip-date
calendar with a 1916-2025 timeline ribbon, lens magnifier and ring call-outs, a VS split, glowing counters, an animated
bar chart, typographic car cards, drifting dust and light leaks. Maps, charts, captions and all timings come from
long01.py (imported and extended here), so the facts on screen are unchanged.
usage: python long02.py WORKDIR [stills t1 t2 ...] | [t0 t1 out.mp4] | events"""
import os, sys, math, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, skia, cv2
from PIL import Image, ImageFilter, ImageEnhance
import long01 as L
from long01 import (W, H, FPS, WD, END, SC, SCT, ORDER, CHAP, IMG, LIN, col, ease, eout, back, env, fp, sp, txt, sprite,
                    pill, wt, chap_end, SKY, ICE, ROYAL, CRIMSON, CREAM, CHAR, INKM)
AMBER = '#F2A541'
DEPTH = os.path.join(WD, 'media', 'depth')
CUR = {'surf': None}                      # the surface being drawn (for frosted-glass snapshots)

# ================================================================ 2.5D parallax plates
PX = {}
def px_src(key, sf=False):
    k = (key, sf)
    if k in PX: return PX[k]
    path = os.path.join(L.SHORT if key.startswith('s') else os.path.join(WD, 'media', 'ai'), key + '.png')
    im = Image.open(path).convert('RGB')
    im = ImageEnhance.Color(ImageEnhance.Contrast(im).enhance(1.04)).enhance(.84 * (.8 if sf else 1))
    up = 1.5; im = im.resize((int(im.width * up), int(im.height * up)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 50, 2))
    arr = np.dstack([np.asarray(im), np.full((im.height, im.width), 255, np.uint8)])
    dp = os.path.join(DEPTH, key + '.png')
    if os.path.exists(dp):
        d = np.asarray(Image.open(dp).convert('L').resize(im.size, Image.BICUBIC), np.float32) / 255
        d = cv2.GaussianBlur(d, (0, 0), 7)
    else: d = np.zeros((im.height, im.width), np.float32)
    PX[k] = (np.ascontiguousarray(arr), d); return PX[k]
UX = np.arange(W, dtype=np.float32); VY = np.arange(H, dtype=np.float32)
def warp(key, sf, z, fx, fy, panx, pany, gx, gy, gz):
    """camera: zoom z about focus (fx, fy), pan in output px; depth gains: gx/gy px of extra shift for the nearest
    layer, gz extra zoom for the nearest layer.  Near layers move more than far ones -> parallax."""
    arr, d = px_src(key, sf); sh, sw = d.shape; k = max(W / sw, H / sh) * z
    ox = (sw * k - W) * fx; oy = (sh * k - H) * fy
    bx = np.broadcast_to(((UX + ox - panx) / k)[None, :], (H, W)).astype(np.float32)
    by = np.broadcast_to(((VY + oy - pany) / k)[:, None], (H, W)).astype(np.float32)
    dd = cv2.remap(d, bx, by, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    cx, cy = (W / 2 + ox - panx) / k, (H / 2 + oy - pany) / k
    mx = bx - dd * (gx / k) - gz * dd * (bx - cx); my = by - dd * (gy / k) - gz * dd * (by - cy)
    out = cv2.remap(arr, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    return skia.Image.fromarray(out, colorType=skia.kRGBA_8888_ColorType)
MOVE = {}                                   # scene -> parallax style (default by index)
STYLES = ['truck', 'push', 'rise', 'truck-', 'pull', 'push']
def plate2(c, key, t, a, b, z0=1.02, z1=1.10, fx=.5, fy=.5, dx=0, sf=False, punch=None, scene=None):
    u = ease((t - a) / max(.1, b - a)); ph = (u - .5) * 2
    z = max(1.07, z0 + (z1 - z0) * u) + .02
    st = MOVE.get(scene, STYLES[(scene or 0) % len(STYLES)])
    panx = dx * ph * .6; pany = 0; gx = gy = gz = 0
    if st in ('truck', 'truck-'): gx = (1 if st == 'truck' else -1) * 70 * ph + .8 * dx * ph; gy = 10 * ph
    elif st == 'push': gz = .07 * (u - .2); gy = -14 * ph
    elif st == 'pull': gz = .07 * (.8 - u); gx = 24 * ph
    elif st == 'rise': gy = -55 * ph; pany = 18 * ph
    if punch is not None and t >= punch:
        d_ = t - punch; z *= 1 + .07 * eout(d_ / .25)
        if d_ < .8: panx += 18 * math.sin(d_ * 70) * math.exp(-d_ * 6); pany += 10 * math.cos(d_ * 55) * math.exp(-d_ * 6)
    c.drawImage(warp(key, sf, z, fx, fy, panx, pany, gx, gy, gz), 0, 0)
    if punch is not None and 0 <= t - punch < .18: c.drawRect(skia.Rect(0, 0, W, H), fp(CREAM, 170 * (1 - (t - punch) / .18)))

# ================================================================ ambience: dust, bokeh, light leaks, flares
_r = np.random.default_rng(21)
DUST = [(_r.uniform(0, W), _r.uniform(0, H), _r.uniform(1.2, 3.6), _r.uniform(-14, 14), _r.uniform(-22, -6), _r.uniform(.2, 1)) for _ in range(70)]
BOK = [(_r.uniform(0, W), _r.uniform(0, H), _r.uniform(30, 90), _r.uniform(-8, 8), _r.uniform(-6, 6)) for _ in range(9)]
def dust(c, t, a=1.0):
    for x, y, r, vx, vy, ph in DUST:
        X = (x + vx * t) % W; Y = (y + vy * t) % H; al = (90 + 70 * math.sin(t * 1.3 + ph * 9)) * a
        c.drawCircle(X, Y, r, fp(CREAM, al))
    p = skia.Paint(AntiAlias=True); p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 22))
    for x, y, r, vx, vy in BOK:
        p.setColor(col(CREAM, 26 * a)); c.drawCircle((x + vx * t) % W, (y + vy * t) % H, r, p)
def leak(c, t, t0, dur=1.6, side=1, a=1.0, colr=AMBER):
    u = (t - t0) / dur
    if not 0 <= u <= 1: return
    e = math.sin(math.pi * u) * a; x = W * (.15 + .7 * u) if side > 0 else W * (.85 - .7 * u)
    g = skia.GradientShader.MakeRadial((x, H * .35), W * .55, [col(colr, 200 * e), col(CRIMSON, 90 * e), col(CRIMSON, 0)], [0, .45, 1])
    p = skia.Paint(); p.setShader(g); p.setBlendMode(skia.BlendMode.kScreen); c.drawRect(skia.Rect(0, 0, W, H), p)
def flare(c, t, t0, y=H * .42, dur=1.2):
    u = (t - t0) / dur
    if not 0 <= u <= 1: return
    e = math.sin(math.pi * u); x = -200 + (W + 400) * eout(u)
    g = skia.GradientShader.MakeLinear([(x - 500, y), (x + 500, y)], [col(CREAM, 0), col(CREAM, 170 * e), col(CREAM, 0)])
    p = skia.Paint(); p.setShader(g); p.setBlendMode(skia.BlendMode.kScreen); c.drawRect(skia.Rect(0, y - 5, W, y + 5), p)
    q = skia.Paint(AntiAlias=True); q.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 40)); q.setColor(col(AMBER, 120 * e))
    q.setBlendMode(skia.BlendMode.kScreen); c.drawCircle(x, y, 110, q)
def grade(c):
    p = skia.Paint(); p.setBlendMode(skia.BlendMode.kSoftLight)
    g = skia.GradientShader.MakeLinear([(0, 0), (W, H)], [col(AMBER, 60), col(SKY, 40)]); p.setShader(g); c.drawRect(skia.Rect(0, 0, W, H), p)

# ================================================================ frosted glass + cards
def frosted(c, r, radius=26, tint='#FFFFFF', alpha=46, blur=26, border=True):
    surf = CUR['surf']
    ir = skia.IRect.MakeLTRB(max(0, int(r.left())), max(0, int(r.top())), min(W, int(r.right())), min(H, int(r.bottom())))
    if surf is not None and ir.width() > 4 and ir.height() > 4:
        snap = surf.makeImageSnapshot(ir)
        c.save(); rr = skia.RRect.MakeRectXY(r, radius, radius); c.clipRRect(rr, True)
        p = skia.Paint(); p.setImageFilter(skia.ImageFilters.Blur(blur, blur, skia.TileMode.kClamp)); c.drawImage(snap, ir.left(), ir.top(), LIN, p)
        c.restore()
    c.drawRoundRect(r, radius, radius, fp(tint, alpha))
    c.drawRoundRect(r, radius, radius, fp(CHAR, 70))
    if border: c.drawRoundRect(r, radius, radius, sp('#FFFFFF', 90, 2))
def glass_tag(c, s, t, a, b, x=W / 2, y=150, bg=ROYAL, size=40, fg='#FFFFFF'):
    """replaces long01.tag: a frosted card with a coloured accent bar that slides and un-blurs in"""
    e = env(t, a, b, .3, .25)
    if not e: return
    img, w, h, pad = sprite(s, size, fg, 4, CHAR); tw_ = w - 2 * pad
    k = eout((t - a) / .45); xo = -40 * (1 - k)
    r = skia.Rect(x - tw_ / 2 - 34 + xo, y - size * .85, x + tw_ / 2 + 30 + xo, y + size * .85)
    c.saveLayerAlpha(None, int(255 * e))
    frosted(c, r, 18)
    c.drawRoundRect(skia.Rect(r.left(), r.top(), r.left() + 10, r.bottom()), 5, 5, fp(bg))
    c.drawImage(img, x - w / 2 + 6 + xo, y - h / 2, LIN); c.restore()
def name_card(c, t, a, b, name, sub, x=110, y=830, accent=ROYAL):
    """lower-left frosted name card (people, places, firms)"""
    e = env(t, a, b, .35, .3)
    if not e: return
    n_img, nw, nh, npad = sprite(name, 54, '#FFFFFF', 0, CHAR, 'Mukta-ExtraBold.ttf')
    s_img, sw_, sh_, spad = sprite(sub, 32, ICE, 0, CHAR, 'Mukta-Bold.ttf')
    wd = max(nw - 2 * npad, sw_ - 2 * spad) + 80; k = eout((t - a) / .5)
    r = skia.Rect(x - 40 * (1 - k), y - 70, x - 40 * (1 - k) + wd * (.3 + .7 * k), y + 70)
    c.saveLayerAlpha(None, int(255 * e)); frosted(c, r, 22)
    c.drawRect(skia.Rect(r.left() + 22, r.top() + 22, r.left() + 30, r.bottom() - 22), fp(accent))
    c.save(); c.clipRect(r)
    c.drawImage(n_img, r.left() + 48 - npad, y - 30 - nh / 2, LIN); c.drawImage(s_img, r.left() + 50 - spad, y + 32 - sh_ / 2, LIN)
    c.restore(); c.restore()

# ================================================================ kinetic typography cards
def is_ascii(s): return all(ord(ch) < 128 for ch in s)
def kword(s, size, fill=CREAM):
    face = 'Montserrat-Black.ttf' if is_ascii(s) else 'Mukta-ExtraBold.ttf'
    return sprite(s if not is_ascii(s) else s.upper(), size, fill, 0, CHAR, face)
def kinetic(c, t, t0, t1, lines, hl=(), sub=None, size=118, hlc=CRIMSON, panel=True):
    e = env(t, t0, t1, .25, .3)
    if not e: return
    surf = CUR['surf']
    if surf is not None:                                   # frosted full frame behind the words
        snap = surf.makeImageSnapshot(); p = skia.Paint(); p.setImageFilter(skia.ImageFilters.Blur(18 * e, 18 * e, skia.TileMode.kClamp))
        p.setAlphaf(e); c.drawImage(snap, 0, 0, LIN, p)
    c.drawRect(skia.Rect(0, 0, W, H), fp(CHAR, 120 * e))
    rows = []
    for line in lines:
        ws = line.split(' '); sps = [kword(w, size) for w in ws]
        lw = sum(s[1] - 2 * s[3] for s in sps) + 26 * (len(ws) - 1); rows.append((ws, sps, lw))
    total = len(rows) * size * 1.12; y0 = H * .46 - total / 2 + size * .56
    if panel:
        pw = max(r[2] for r in rows) + 160; ph_ = total + (110 if sub else 70)
        r = skia.Rect(W / 2 - pw / 2, y0 - size * .72, W / 2 + pw / 2, y0 - size * .72 + ph_)
        c.saveLayerAlpha(None, int(255 * e)); frosted(c, r, 30, '#FFFFFF', 30); c.restore()
    n = 0
    for i, (ws, sps, lw) in enumerate(rows):
        x = W / 2 - lw / 2; y = y0 + i * size * 1.12
        for w, (img, ww, hh, pad) in zip(ws, sps):
            d = t - t0 - n * .07; k = eout(d / .35); n += 1
            if d <= 0: x += ww - 2 * pad + 26; continue
            tw_ = ww - 2 * pad
            if w in hl or w.strip('?') in hl:
                g = eout((d - .15) / .3)
                if g: c.drawRoundRect(skia.Rect(x - 14, y - size * .55, x - 14 + (tw_ + 28) * g, y + size * .58), 12, 12, fp(hlc, 235 * e))
            p = skia.Paint(); p.setAlphaf(e * min(1, d / .2))
            c.save(); c.translate(0, 40 * (1 - k)); c.drawImage(img, x - pad, y - hh / 2, LIN, p); c.restore()
            x += tw_ + 26
    if sub:
        d = t - t0 - n * .07 - .2
        if d > 0: txt(c, sub, W / 2, y0 + len(rows) * size * 1.12 - size * .2 + 20, 30, ICE, 255 * e * min(1, d / .3), face='Mukta-Bold.ttf')

# ================================================================ flip-date calendar + timeline ribbon
def flip_card(c, x, y, top, big, prev, u, e):
    w2, h2 = 150, 92
    def face(c, tp, bg):
        r = skia.Rect(-w2, -h2, w2, h2); c.drawRoundRect(r, 16, 16, fp('#FFFFFF', 245)); c.drawRoundRect(skia.Rect(-w2, -h2, w2, -h2 + 46), 16, 16, fp(CRIMSON))
        c.drawRect(skia.Rect(-w2, -h2 + 30, w2, -h2 + 46), fp(CRIMSON))
        txt(c, tp[0], 0, -h2 + 22, 30, '#FFFFFF', face='Mukta-ExtraBold.ttf')
        txt(c, tp[1], 0, 28, 84, CHAR, face='Montserrat-Black.ttf')
    c.save(); c.translate(x, y)
    shd = fp('#000000', 110 * e); shd.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 16)); c.drawRoundRect(skia.Rect(-w2 + 6, -h2 + 12, w2 + 6, h2 + 12), 16, 16, shd)
    c.saveLayerAlpha(None, int(255 * e))
    cur = (top, big)
    if prev is None or u >= 1: face(c, cur, None)
    else:
        # bottom half: new; top half: old folding down (first half), then new top folding in (second half)
        c.save(); c.clipRect(skia.Rect(-w2 - 2, 0, w2 + 2, h2 + 2)); face(c, cur if u > .5 else prev, None); c.restore()
        c.save(); c.clipRect(skia.Rect(-w2 - 2, -h2 - 2, w2 + 2, 0)); face(c, cur, None); c.restore()
        if u < .5:
            s = 1 - u * 2; c.save(); c.scale(1, s); c.clipRect(skia.Rect(-w2 - 2, -h2 - 2, w2 + 2, 0)); face(c, prev, None); c.restore()
        else:
            s = (u - .5) * 2; c.save(); c.scale(1, s); c.clipRect(skia.Rect(-w2 - 2, 0, w2 + 2, h2 + 2)); face(c, cur, None); c.restore()
        c.drawRect(skia.Rect(-w2, -2, w2, 2), fp(CHAR, 120))
    c.drawRect(skia.Rect(-w2, -1, w2, 1), fp(CHAR, 50)); c.restore(); c.restore()
DATES = []
def build_dates():
    D = [(7, '1940', ('विश्व युद्ध', '1940')), (9, '1943', ('Rhodes', '1943')),
         (9, '1945', ('कैद', '1945')), (9, '1946', ('घर वापसी', '1946')), (11, '1947', ('Tonino', '1947')), (15, '1948', ('Trattori', '1948')),
         (16, '1952', ('सस्ता loan', '1952')), (20, '1959', ('Bruciatori', '1959')),
         (22, '1958', ('Maranello', '1958')), (31, '1963', ('Sant\'Agata', '1963')), (37, '1962', ('Seville', '1962')), (46, '1971', ('South Africa', '1971')), (48, '1972', ('51% बिका', '1972')),
         (50, '1973', ('तेल संकट', '1973')), (51, '1974', ('49% बिका', '1974')), (54, '20', ('20 फ़रवरी', '1993')), (55, '1978', ('दिवालिया', '1978')),
         (55, '1998', ('Audi', '1998')), (56, '2025', ('record', '2025'))]
    for s, w, lab in D: DATES.append((wt(s, w) - .15, lab))
    DATES.sort()
def flipdate(c, t, x=190, y=178):
    i = max([j for j, (tt, _) in enumerate(DATES) if tt <= t], default=None)
    if i is None: return
    t0, cur = DATES[i]; nxt = DATES[i + 1][0] if i + 1 < len(DATES) else 9e9
    prev = DATES[i - 1][1] if i and t0 - DATES[i - 1][0] <= 6.5 else None
    chained = nxt - t0 <= 6.5; t1 = nxt if chained else t0 + 5.0
    e = env(t, t0, t1, 0 if prev else .3, 0 if chained else .3)
    if not e: return
    u = (t - t0) / .45 if prev else 1
    k = back((t - t0) / .4) if prev is None else 1
    c.save(); c.translate(x, y); c.scale(.6 + .4 * k, .6 + .4 * k); flip_card(c, 0, 0, cur[0], cur[1], prev, min(1, u), e); c.restore()
    ribbon(c, t, t0, int(cur[1]), int(prev[1]) if prev else None, e)
def ribbon(c, t, t0, yr, pyr, e):
    x0, x1, y = 660, 1260, 52
    c.drawRoundRect(skia.Rect(x0 - 70, y - 24, x1 + 70, y + 24), 24, 24, fp(CHAR, 150 * e))
    c.drawLine(x0, y, x1, y, sp(ICE, 120 * e, 3))
    for yy in (1916, 1940, 1963, 1974, 1998, 2025):
        xx = x0 + (x1 - x0) * (yy - 1916) / (2025 - 1916); c.drawLine(xx, y - 7, xx, y + 7, sp(ICE, 150 * e, 2))
    txt(c, '1916', x0 - 38, y, 20, ICE, 200 * e, face='Poppins-Bold.ttf'); txt(c, '2025', x1 + 38, y, 20, ICE, 200 * e, face='Poppins-Bold.ttf')
    v = eout((t - t0) / .6); cy_ = (pyr if pyr else yr) + (yr - (pyr if pyr else yr)) * v
    xx = x0 + (x1 - x0) * (cy_ - 1916) / (2025 - 1916)
    c.drawLine(x0, y, xx, y, sp(CRIMSON, 255 * e, 4)); c.drawCircle(xx, y, 9, fp(CRIMSON, 255 * e)); c.drawCircle(xx, y, 9, sp('#FFFFFF', 255 * e, 3))

# ================================================================ call-outs: ring, lens, VS, counters, bars, car cards
def ring(c, t, t0, t1, x, y, rx, ry, label, side=1):
    e = env(t, t0, t1, .3, .3)
    if not e: return
    u = eout((t - t0) / .6); p = sp(CREAM, 255 * e, 6); p.setStrokeCap(skia.Paint.kRound_Cap)
    pa = skia.Path(); pa.addArc(skia.Rect(x - rx, y - ry, x + rx, y + ry), -120, 350 * u); c.drawPath(pa, p)
    if u > .7:
        g = eout((t - t0 - .4) / .4); ex = x + side * (rx + 40); ey = y - ry - 30
        c.drawLine(x + side * rx * .7, y - ry * .7, ex, ey, sp(CREAM, 255 * e * g, 4))
        lw = sprite(label, 36, '#FFFFFF', 4, CHAR)[1]; glass_tag(c, label, t, t0 + .4, t1, ex + side * (lw / 2 + 20), ey, ROYAL, 36)
def lens(c, t, t0, t1, sx, sy, x, y, r=210, mag=2.4, label=None):
    e = env(t, t0, t1, .35, .3)
    if not e or CUR['surf'] is None: return
    k = back((t - t0) / .45); rr = r * k
    src = skia.IRect.MakeXYWH(int(sx - r / mag), int(sy - r / mag), int(2 * r / mag), int(2 * r / mag))
    snap = CUR['surf'].makeImageSnapshot(src)
    if rr < 4: return
    c.drawLine(sx, sy, x, y, sp(CREAM, 200 * e, 3)); c.drawCircle(sx, sy, r / mag, sp(CREAM, 220 * e, 4))
    shd = fp('#000000', 120 * e); shd.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 20)); c.drawCircle(x + 8, y + 14, rr, shd)
    c.save(); pth = skia.Path(); pth.addCircle(x, y, rr); c.clipPath(pth, True)
    p = skia.Paint(); p.setAlphaf(e); c.drawImageRect(snap, skia.Rect(x - rr, y - rr, x + rr, y + rr), LIN, p); c.restore()
    c.drawCircle(x, y, rr, sp('#FFFFFF', 255 * e, 10)); c.drawCircle(x, y, rr + 6, sp(CHAR, 120 * e, 3))
    if label: glass_tag(c, label, t, t0 + .3, t1, x, y + rr + 50, CRIMSON, 34)
def vs_split(c, t, a, b):
    u = ease((t - a) / (b - a)); c.drawRect(skia.Rect(0, 0, W, H), fp(CHAR))
    for i, (key, fx) in enumerate((('p23', .5), ('p25', .5))):
        e = eout((t - a - .15 * i) / .5); x0 = i * W / 2
        c.save(); c.clipRect(skia.Rect(x0 + (1 - e) * (W / 2 if i else -W / 2), 0, x0 + W / 2 + (1 - e) * (W / 2 if i else -W / 2), H))
        c.translate((1 - e) * (W / 2 if i else -W / 2), 0)
        im = warp(key, True, 1.12 + .05 * u, fx, .35, (-700 if i == 0 else 60), 0, (1 if i else -1) * 40 * (u - .5), 0, 0)
        c.drawImage(im, 0, 0); c.restore()
    c.drawRect(skia.Rect(W / 2 - 5, 0, W / 2 + 5, H), fp(CREAM))
    k = back((t - a - .5) / .4)
    if t > a + .5:
        c.save(); c.translate(W / 2, H * .45); c.scale(k, k); c.rotate(-6)
        c.drawRoundRect(skia.Rect(-110, -78, 110, 78), 20, 20, fp(CRIMSON)); c.drawRoundRect(skia.Rect(-110, -78, 110, 78), 20, 20, sp(CREAM, 255, 6))
        txt(c, 'VS', 0, 0, 100, '#FFFFFF', face='Montserrat-Black.ttf'); c.restore()
    name_card(c, t, a + .7, b - .1, 'Ferruccio Lamborghini', 'ट्रैक्टर और heating का मालिक', 90, 760, SKY)
    name_card(c, t, a + 1.1, b - .1, 'Enzo Ferrari', 'पूर्व racing driver, Ferrari के founder', W / 2 + 90, 760, CRIMSON)
def glow_counter(c, t, t0, val, x, y, size, fill=CREAM, dur=1.6, fmt='{:,}', glow=AMBER):
    if t < t0: return
    v = val * eout((t - t0) / dur); s = fmt.format(int(round(v)))
    img, w, h, pad = sprite(s, size, glow, 0, CHAR, 'Montserrat-Black.ttf')
    p = skia.Paint(); p.setImageFilter(skia.ImageFilters.Blur(22, 22)); p.setAlphaf(.75); c.drawImage(img, x - w / 2, y - h / 2, LIN, p)
    txt(c, s, x, y, size, fill, 255, stroke=8, face='Montserrat-Black.ttf')
def bars(c, t, a, b, t1, t2):
    e = env(t, a, b, .3, .3)
    if not e: return
    r = skia.Rect(1080, 250, 1800, 720); c.saveLayerAlpha(None, int(255 * e)); frosted(c, r, 26); c.restore()
    txt(c, 'ट्रैक्टर प्रति साल', 1440, 300, 40, '#FFFFFF', 255 * e)
    for i, (lab, val, tt, colr, big) in enumerate((('शुरुआत में', 52, t1, SKY, '1 / हफ़्ता'), ('कुछ साल बाद', 200, t2, CRIMSON, '~200 / साल'))):
        g = eout((t - tt) / .9) if t > tt else 0; x = 1200 + i * 260; base = 640; hgt = 230 * val / 200 * g
        c.drawRoundRect(skia.Rect(x, base - hgt, x + 160, base), 10, 10, fp(colr, 255 * e))
        if g: txt(c, big, x + 80, base - hgt - 36, 40, '#FFFFFF', 255 * e * g, stroke=5)
        txt(c, lab, x + 80, base + 40, 28, ICE, 255 * e, face='Mukta-Bold.ttf')
    txt(c, 'लगभग · bar की ऊँचाई सांकेतिक', 1440, 700, 22, ICE, 180 * e, face='Mukta-Bold.ttf')
def car_cards(c, t, items):
    for i, (name, t0) in enumerate(items):
        if t < t0: continue
        k = back((t - t0) / .4); x = 420 + i * 360; rot = (-6, 4, -3, 5)[i % 4]
        c.save(); c.translate(x, 470 + 30 * (1 - eout((t - t0) / .4))); c.rotate(rot); c.scale(k, k)
        shd = fp('#000000', 130); shd.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 16)); c.drawRect(skia.Rect(-150, -170, 160, 190), shd)
        c.drawRect(skia.Rect(-160, -180, 160, 180), fp('#FFFDF7')); c.drawRect(skia.Rect(-140, -160, 140, 90), fp((SKY, CRIMSON, CHAR, ROYAL)[i % 4]))
        txt(c, name.split(' ')[0], 0, -40, 48 if len(name.split(' ')[0]) < 9 else 40, '#FFFFFF', face='Montserrat-Black.ttf')
        if ' ' in name: txt(c, name.split(' ', 1)[1], 0, 20, 38, CREAM, face='Montserrat-Black.ttf')
        txt(c, ('सोम', 'मंगल', 'बुध', 'गुरु')[i], 0, 135, 40, CHAR); c.restore()
    if items and t > items[0][1]: txt(c, 'नाम सिर्फ़ text में · कोई logo नहीं', W / 2, 760, 24, ICE, 170, face='Mukta-Bold.ttf')

# ================================================================ chapter cards (cinematic)
CHBG = {4: 'p04', 7: 'p08', 12: 'p12', 22: 'p22', 31: 'p30', 45: 'p45', 53: 'p53'}
ROMAN = {4: '01', 7: '02', 12: '03', 22: '04', 31: '05', 45: '06', 53: '07'}
def chapter_card2(c, t, a, b, n):
    num, title = CHAP[n]; u = (t - a) / max(.1, b - a)
    im = warp(CHBG[n], False, 1.18 - .06 * u, .5, .5, 0, 0, 40 * (u - .5), 0, 0)
    p = skia.Paint(); p.setImageFilter(skia.ImageFilters.Blur(14, 14, skia.TileMode.kClamp)); c.drawImage(im, 0, 0, LIN, p)
    c.drawRect(skia.Rect(0, 0, W, H), fp(CHAR, 150))
    e = env(t, a, b, .2, .3)
    txt(c, ROMAN[n], W / 2, H / 2 - 20, 520, '#FFFFFF', 34 * e, face='Montserrat-Black.ttf')
    k = eout((t - a - .1) / .6)
    c.drawRect(skia.Rect(W / 2 - 330 * k, 360, W / 2 + 330 * k, 363), fp(CREAM, 220 * e))
    c.drawRect(skia.Rect(W / 2 - 330 * k, 690, W / 2 + 330 * k, 693), fp(CREAM, 220 * e))
    txt(c, num, W / 2, 420, 54, CRIMSON if n == 45 else SKY, 255 * e * ease((t - a) / .3))
    words = title.split(' '); sps = [sprite(w, 124, CREAM, 0, CHAR, 'Mukta-ExtraBold.ttf') for w in words]
    lw = sum(s_[1] - 2 * s_[3] for s_ in sps) + 30 * (len(sps) - 1); x = W / 2 - lw / 2
    for i, (img, w_, h_, pad) in enumerate(sps):
        d = t - a - .15 - i * .09; kk = eout(d / .4)
        if d > 0:
            q = skia.Paint(); q.setAlphaf(e * min(1, d / .25))
            if d < .3: q.setImageFilter(skia.ImageFilters.Blur(8 * (1 - d / .3), 8 * (1 - d / .3)))
            c.drawImage(img, x - pad, 545 - h_ / 2 + 50 * (1 - kk), LIN, q)
        x += w_ - 2 * pad + 30
    txt(c, 'Lamborghini: ट्रैक्टर से supercar तक', W / 2, 650, 30, ICE, 200 * e, face='Mukta-Bold.ttf')
    flare(c, t, a + .25, 362, 1.4); leak(c, t, a, 2.2, 1, .7)
    dust(c, t, .8)

# ================================================================ scene plan for v2
L.SCENES[24] = ('vs', {})                 # Ferruccio vs Enzo (story frame still applies)
MOVE.update({1: 'push', 4: 'rise', 11: 'push', 19: 'push', 30: 'pull', 42: 'push', 54: 'pull', 58: 'truck', 53: 'rise', 56: 'push'})
TRANS = {}
def build_trans():
    cyc = ['whip', 'zoom', 'leak', 'whip-', 'slide', 'zoom']
    for i, s in enumerate(ORDER):
        if i == 0: continue
        TRANS[s] = 'chapter' if s in CHAP else cyc[i % len(cyc)]
    TRANS.update({19: 'flash', 42: 'flash', 56: 'flash', 11: 'leak', 54: 'leak', 58: 'leak', 59: 'zoom', 2: 'zoom', 3: 'whip'})
KIN = []
def build_kinetic():
    def K(s, w, lines, hl=(), sub=None, dur=2.6, n=1, size=118, hlc=CRIMSON):
        t0 = wt(s, w, n) - .25; t1 = min(t0 + dur, SCT[s][1] - .15); KIN.append((t0, t1, lines, hl, sub, size, hlc))
    K(1, 'ट्रैक्टर', ['एक ट्रैक्टर', 'बनाने वाला'], ('ट्रैक्टर',), dur=3.0)
    K(13, 'idea', ['सेना का कबाड़', 'बना ट्रैक्टर'], ('ट्रैक्टर',), dur=3.2)
    K(25, 'ट्रैक्टर', ['ट्रैक्टर बनाने वाला', 'sports cars के बारे में', 'क्या जानता है?'], ('sports', 'cars'),
      'कहानी के मुताबिक़ · Enzo के असली शब्द पक्के नहीं', dur=4.2, size=100)
    K(29, 'बेहतर', ['एक बेहतर', 'grand touring car'], ('बेहतर',), dur=2.4)
    K(30, 'जोखिम', ['ये जोखिम', 'छोटा नहीं था'], ('जोखिम',), dur=2.4)
    K(39, 'नुक़सान', ['हर बिकी car पर', 'नुक़सान'], ('नुक़सान',), dur=2.8)
    K(40, 'technical', ['not a', 'technical bomb'], ('bomb',), 'Ferruccio के शब्द, जैसा बताए जाते हैं (W1 dossier F28)', dur=3.0, size=124, hlc=ROYAL)
    K(43, 'दुनिया', ['दुनिया की सबसे तेज़', 'production car'], ('तेज़',), 'अपने समय में', dur=3.2, size=110)
    K(51, 'अब', ['अपनी ही company में', 'कुछ नहीं बचा'], ('कुछ', 'नहीं'), dur=3.2, size=108)
    K(58, 'बैल', ['बैल आज भी', 'दौड़ता है'], ('बैल',), dur=3.4, size=130)

# ================================================================ draw
_orig_draw = L.draw_scene
def draw_scene2(c, s, t, a, b):
    kind, kw = L.SCENES[s]
    ce = chap_end(s) if s in CHAP else None
    if ce and t < ce: chapter_card2(c, t, a, ce, s); return
    a2 = ce or a
    if kind == 'plate':
        k = dict(kw); key = k.pop('key')
        if s == 19: k['punch'] = wt(19, 'restaurant') + .2
        plate2(c, key, t, a2, b, scene=s, **k); dust(c, t, .55)
    elif kind == 'vs': vs_split(c, t, a2, b)
    else: _orig_draw(c, s, t, a, b)
L.draw_scene = draw_scene2
L.tag = glass_tag
SKIP_OV = {13, 21, 43, 6, 10, 17, 32, 34, 9, 15, 19}           # handled below with v2 graphics
_orig_ov = L.scene_overlays
def scene_overlays2(c, s, t, a, b):
    ce = chap_end(s) if s in CHAP else None
    if ce and t < ce: return
    a2 = ce or a
    if s not in SKIP_OV: _orig_ov(c, s, t, a, b)
    elif s in (24, 25, 26, 36): L.story_frame(c, t, a2)
    if s == 6: name_card(c, t, wt(6, 'Fratelli') - .2, b - .2, 'Fratelli Taddia', 'technical school · Bologna के पास')
    elif s == 10: name_card(c, t, wt(10, 'Clelia') - .2, b - .2, 'Clelia Monti', 'शादी · 1946 · Pieve di Cento में garage', accent=SKY)
    elif s == 13: glass_tag(c, 'युद्ध के बाद बची military गाड़ियाँ', t, wt(13, 'युद्ध') - .2, wt(13, 'idea') - .3, W / 2, 800, CHAR)
    elif s == 15: glass_tag(c, 'Lamborghini Trattori · 1948', t, wt(15, 'Lamborghini') - .2, b - .2, W / 2, 120)
    elif s == 19: glass_tag(c, 'Mille Miglia · Fano', t, a + .2, b - .2, W / 2, 120, CRIMSON)
    elif s == 17: name_card(c, t, wt(17, 'Annita') - .2, b - .2, 'Annita Borgatti', '30+ साल कारोबार में साथ')
    elif s == 21: car_cards(c, t, [(n, wt(21, w)) for n, w in (('Alfa Romeo', 'Alfa'), ('Lancia', 'Lancia'), ('Mercedes 300SL', 'Mercedes'), ('Maserati', 'Maserati'))])
    elif s == 32:
        name_card(c, t, wt(32, 'Giotto') - .2, b - .2, 'Giotto Bizzarrini', 'engineer · Ferrari 250 GTO पर काम किया था', accent=CRIMSON)
        lens(c, t, wt(32, '3.5') - .3, b - .2, 420, 480, 1150, 560, 190, 2.2, 'V12 · 3.5 litre')
    elif s == 34:
        for i, (nm, sub, w, n) in enumerate((('Gian Paolo Dallara', 'chief engineer', 'Gian', 1), ('Paolo Stanzani', 'engineer', 'Paolo', 2), ('Bob Wallace', 'test driver · New Zealand', 'Bob', 1))):
            t0 = wt(34, w, n) - .1; t1 = wt(34, ('Paolo', 'Bob', 'Bob')[i], (2, 1, 1)[i]) - .15 if i < 2 else b - .2
            name_card(c, t, t0, t1, nm, sub, accent=(ROYAL, SKY, CRIMSON)[i])
    # extra v2 call-outs on top of the long01 overlays
    if s == 15: bars(c, t, wt(15, 'शुरुआत') - .3, b - .2, wt(15, 'शुरुआत'), wt(15, '200') - .2)
    elif s == 19: glow_counter(c, t, a + .3, 1100, W / 2, 300, 130, CREAM, 1.4, '~{:,} km') if t < wt(19, 'restaurant') else None
    elif s == 22: ring(c, t, wt(22, 'Ferrari', 2) + .2, b - .3, 420, 800, 330, 150, 'Ferrari 250 GT', 1)
    elif s == 25: ring(c, t, wt(25, 'Enzo') - .1, wt(25, 'ट्रैक्टर') - .4, 1310, 470, 160, 210, 'Enzo Ferrari', -1)
    elif s == 26: lens(c, t, wt(26, 'clutch') - .3, b - .2, 1690, 230, 560, 470, 230, 2.0, 'clutch')
    elif s == 37: name_card(c, t, wt(37, 'Eduardo') - .2, b - .2, 'Eduardo Miura', 'fighting bulls का ranch · Seville', accent=CRIMSON)
L.scene_overlays = scene_overlays2

def scene_img(s, t):
    """render one scene (plate/graphic + overlays) into its own image, for transitions"""
    surf = skia.Surface(W, H); c = surf.getCanvas(); prev = CUR['surf']; CUR['surf'] = surf
    a, b = SCT[s]; draw_scene2(c, s, t, a, b)
    if L.SCENES[s][0] == 'plate': L.lowband(c)
    scene_overlays2(c, s, t, a, b); CUR['surf'] = prev
    return surf.makeImageSnapshot()
TD = {'whip': .42, 'whip-': .42, 'zoom': .45, 'leak': .9, 'slide': .5, 'flash': .3, 'chapter': .5}
def frame2(c, t):
    s = next(k for k in ORDER if SCT[k][0] <= t < SCT[k][1]) if t < SCT[ORDER[-1]][1] else ORDER[-1]
    a, b = SCT[s]; i = ORDER.index(s); tr = TRANS.get(s); dur = TD.get(tr, 0)
    if i > 0 and tr and t - a < dur:
        u = (t - a) / dur; e = ease(u); ps = ORDER[i - 1]
        cur = scene_img(s, t); prv = scene_img(ps, t)
        if tr in ('whip', 'whip-'):
            sg = 1 if tr == 'whip' else -1; bl = 70 * math.sin(math.pi * u)
            p = skia.Paint(); p.setImageFilter(skia.ImageFilters.Blur(bl + .01, 1.0))
            c.drawImage(prv, -sg * W * e, 0, LIN, p); c.drawImage(cur, sg * W * (1 - e), 0, LIN, p)
        elif tr == 'zoom' or tr == 'chapter':
            p = skia.Paint(); p.setImageFilter(skia.ImageFilters.Blur(22 * u + .01, 22 * u + .01)); p.setAlphaf(1 - e)
            c.save(); c.translate(W / 2, H / 2); c.scale(1 + .35 * e, 1 + .35 * e); c.translate(-W / 2, -H / 2); c.drawImage(prv, 0, 0, LIN, p); c.restore()
            q = skia.Paint(); q.setImageFilter(skia.ImageFilters.Blur(22 * (1 - u) + .01, 22 * (1 - u) + .01)); q.setAlphaf(e)
            c.save(); c.translate(W / 2, H / 2); z = 1.25 - .25 * e; c.scale(z, z); c.translate(-W / 2, -H / 2); c.drawImage(cur, 0, 0, LIN, q); c.restore()
            c.drawRect(skia.Rect(0, 0, W, H), fp('#FFFFFF', 90 * math.sin(math.pi * u)))
        elif tr == 'leak':
            c.drawImage(prv, 0, 0); p = skia.Paint(); p.setAlphaf(e); c.drawImage(cur, 0, 0, LIN, p); leak(c, t, a, dur, 1 if i % 2 else -1, 1.0)
        elif tr == 'slide':
            c.drawImage(prv, 0, -H * .3 * e); c.drawRect(skia.Rect(0, 0, W, H), fp(CHAR, 140 * e)); c.drawImage(cur, 0, H * (1 - e))
            c.drawRect(skia.Rect(0, H * (1 - e) - 10, W, H * (1 - e)), fp(CRIMSON))
        elif tr == 'flash':
            c.drawImage(cur, 0, 0); c.drawRect(skia.Rect(0, 0, W, H), fp('#FFFFFF', 255 * (1 - u)))
    else:
        draw_scene2(c, s, t, a, b)
        if L.SCENES[s][0] == 'plate': L.lowband(c)
        scene_overlays2(c, s, t, a, b)
    in_chap = s in CHAP and t < (chap_end(s) or 0)
    if not in_chap and s != 59:
        for (k0, k1, lines, hl, sub, size, hlc) in KIN:
            if k0 <= t <= k1: kinetic(c, t, k0, k1, lines, hl, sub, size, hlc)
        flipdate(c, t)
    if s in (42, 56): flare(c, t, a + .1, H * .45, 1.3)
    if s in (1, 31, 53, 58): leak(c, t, a + .4, 2.4, -1, .5)
    if s != 59 and not in_chap: L.brand(c, t)
    L.ai_label(c, t); grade(c); L.overlays(c, t)
    if not any(k0 <= t <= k1 for (k0, k1, *_r) in KIN): captions2(c, t)
    else: captions2(c, t, y=1010)
    if t < .8: c.drawRect(skia.Rect(0, 0, W, H), fp('#000000', 255 * (1 - t / .8)))
    if t > END - .8: c.drawRect(skia.Rect(0, 0, W, H), fp('#000000', 255 * ease((t - (END - .8)) / .8)))

def captions2(c, t, y=990):
    if any(a <= t < b for a, b in L.NOCAP): return
    for a, b, ch in L.CHUNKS:
        if not (a <= t < b): continue
        al = 255 * min(1, (t - a) / .06) * min(1, (b - t) / .06)
        size = 52; ws = [w[2].rstrip('।') for w in ch]
        sps = [sprite(w, size, '#FFFFFF', 7, CHAR) for w in ws]; gap = 16
        lw = sum(s_[1] - 2 * s_[3] for s_ in sps) + gap * (len(sps) - 1); x = W / 2 - lw / 2
        for i, (img, w, h, pad) in enumerate(sps):
            ww = w - 2 * pad; w0 = ch[i][0]; w1 = ch[i + 1][0] if i + 1 < len(ch) else b
            if w0 <= t < w1:
                k = back((t - w0) / .18); cx_ = x + ww / 2
                c.save(); c.translate(cx_, y); c.scale(.9 + .1 * k, .9 + .1 * k); c.translate(-cx_, -y)
                c.drawRoundRect(skia.Rect(x - 10, y - 35, x + ww + 10, y + 39), 14, 14, fp(ROYAL, al * .95))
                p = skia.Paint(); p.setAlphaf(al / 255); c.drawImage(img, x - pad, y - h / 2, LIN, p); c.restore()
            else:
                p = skia.Paint(); p.setAlphaf(al / 255 * (1 if t >= w0 else .82)); c.drawImage(img, x - pad, y - h / 2, LIN, p)
            x += ww + gap

def events():
    """sound cues for the v2 picture: transitions, kinetic cards, flips, call-outs"""
    ev = []
    for s, tr in TRANS.items():
        a = SCT[s][0]
        ev.append(({'whip': 'whoosh', 'whip-': 'whoosh', 'zoom': 'whoosh', 'leak': 'glide', 'slide': 'whoosh', 'flash': 'hit', 'chapter': 'boom'}[tr], a - (.05 if tr != 'flash' else 0)))
    for (k0, *_r) in KIN: ev.append(('thud', k0 + .05))
    for (tt, _l) in DATES: ev.append(('tick', tt))
    return ev

def setup2():
    L.setup(); build_dates(); build_trans(); build_kinetic()
def render(out, t0=0, t1=None, stills=None):
    setup2(); t1 = t1 or END; surf = skia.Surface(W, H); c = surf.getCanvas(); CUR['surf'] = surf
    if stills:
        for t in stills:
            c.clear(skia.ColorBLACK); frame2(c, t); surf.makeImageSnapshot().save(f'{out}_{t:07.2f}.png', skia.kPNG)
        return
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    for n in range(int(round(t0 * FPS)), int(round(t1 * FPS))):
        t = n / FPS; c.clear(skia.ColorBLACK); frame2(c, t)
        p.stdin.write(surf.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType).tobytes())
        if n % 300 == 0: print(f'{t:.1f}s', flush=True)
    p.stdin.close(); p.wait()

if __name__ == '__main__':
    a = sys.argv[2:]
    if a and a[0] == 'stills':
        os.makedirs(os.path.join(WD, 'qa2'), exist_ok=True); render(os.path.join(WD, 'qa2', 'f'), stills=[float(x) for x in a[1:]])
    elif a and a[0] == 'events':
        L.setup = lambda: None; build_dates(); build_trans(); build_kinetic()
        json.dump(events(), open(os.path.join(WD, 'events_v2.json'), 'w')); print('events', len(events()))
    elif len(a) == 3: render(os.path.join(WD, a[2]), float(a[0]), float(a[1]))
    print('END', round(END, 2))
