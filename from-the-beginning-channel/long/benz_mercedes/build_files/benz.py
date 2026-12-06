"""How A Poor Boy Invented The Car (Mercedes-Benz): 16:9 Hindi documentary, CapCut-style.
usage: python benz.py                    -> video.mp4 (video only)
       python benz.py stills t1 t2 ..    -> qa/s_<t>.png
       python benz.py seg N K            -> segment N of K (parallel render) -> seg_N.mp4"""
import sys, subprocess
from engine import *

BEATS = json.load(open(os.path.join(D, 'beats.json')))
END = BEATS[-1]['end'] + 1.6
def S(i): return BEATS[i]['start']
def E(i): return BEATS[i + 1]['start'] if i + 1 < len(BEATS) else END
def Wd(i, frag, default=None):
    for a, b, w in BEATS[i]['words']:
        if frag in w: return a
    return S(i) if default is None else S(i) + default

CITY = dict(Mannheim=(8.466, 49.488), Karlsruhe=(8.404, 49.007), Pforzheim=(8.695, 48.892), Heidelberg=(8.672, 49.399), Wiesloch=(8.698, 49.294),
            Bruchsal=(8.598, 49.125), Bauschlott=(8.720, 48.973), Cannstatt=(9.214, 48.805), Vienna=(16.374, 48.208), Paris=(2.352, 48.857),
            Nice=(7.262, 43.710), Reutlingen=(9.204, 48.491), Ladenburg=(8.609, 49.472), Berlin=(13.405, 52.52))
V = dict(EU=(9.5, 50.0, 30), DE=(10.2, 50.6, 11.5), BADEN=(8.62, 49.18, 2.4), KA=(8.55, 49.05, 3.2), MA=(8.5, 49.42, 3.0), JOBS=(12.0, 48.9, 11.5),
         MAC=(8.85, 49.15, 2.8), PARIS=(5.0, 48.9, 11), NICE=(7.7, 45.4, 9.5), REUT=(9.0, 48.65, 2.6), ROUTE=(8.6, 49.19, 2.25))
BERTHA_ROUTE = [CITY[k] for k in ('Mannheim', 'Heidelberg', 'Wiesloch', 'Bruchsal', 'Bauschlott', 'Pforzheim')]

AI = ['crowd1885', 'railway1840', 'mother_boy', 'workshop_empty', 'night_engine', 'bicycle_shop', 'night_road', 'empty_showroom', 'dawn_departure',
      'dirt_road', 'pharmacy', 'boys_hill', 'factory1890s', 'riviera_race', 'inflation', 'modern_road', 'courtroom_dark']
CRED = json.load(open(os.path.join(D, 'media/real/credits.json')))
def credit_of(key):
    cr = CRED.get(key)
    if not cr: return None
    lic = cr['license'].replace('Public domain', 'PUBLIC DOMAIN'); art = cr['artist'][:38]
    return f'PHOTO: {art} · {lic}' if art and 'PUBLIC' not in lic else f'PHOTO: WIKIMEDIA COMMONS · {lic}'
REAL = {k: v['path'] for k, v in CRED.items()}
MAPS = None
MISSING = set()
ALIAS = {}
RT = None

# ================================================================= custom cards
def parchment_bg(c):
    g = skia.GradientShader.MakeRadial((W / 2, H / 2), W * .7, [col('#2A1E14'), col('#120C08')], [0, 1])
    p = skia.Paint(); p.setShader(g); c.drawRect(skia.Rect(0, 0, W, H), p)

def card_title(c, t, a, b):
    draw_full(c, 'motorwagen_ill', t, a, b, 1.15, 1.25); c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col('#0B0805', 150)))
    k = back((t - a) / .5); e = env(t, a, b, .05, .3)
    c.save(); c.translate(W / 2, H / 2 - 40); c.scale(.8 + .2 * k, .8 + .2 * k)
    text(c, 'HOW A POOR BOY', 0, -70, font('mont', 96), '#FFFFFF', 255 * e, 6, shadow=16)
    text(c, 'INVENTED THE CAR', 0, 50, font('mont', 118), ACC, 255 * e, 6, shadow=16, stroke=6)
    htext(c, 'एक गरीब लड़के ने कैसे बनाई दुनिया की पहली कार', 0, 140, 54, CREAM, 255 * e * ease((t - a - .5) / .4), shadow=8)
    c.restore()

def card_cast(c, t, a, b, i):
    parchment_bg(c)
    items = [('bertha', 'पत्नी', Wd(i, 'पत्नी')), ('maybach', 'अनाथ इंजीनियर', Wd(i, 'अनाथ')), (MGIRL, 'एक बच्ची', Wd(i, 'बच्ची')), (None, '?', Wd(i, 'पर', 7.5))]
    xs = [W * .14, W * .38, W * .62, W * .86]
    for (key, lab, t0), x in zip(items, xs):
        if t < t0 - .05: continue
        k = back((t - t0) / .4); active = (t0 <= t < t0 + 2.2) or key is None
        c.save(); c.translate(x, H / 2 - 30); s = (.85 + .15 * k) * (1.08 if active else .96); c.scale(s, s)
        if key: x0, y0, fw, fh = framed_rect(key, 0, 0, 360, 470); draw_photo_card(c, key, x0, y0, fw, fh, 1.04, rot=(-2 if x < W / 2 else 2), bw=not active)
        else:
            c.drawRect(skia.Rect(-170, -230, 170, 230), skia.Paint(AntiAlias=True, Color=col('#F3E7CF')))
            c.drawRect(skia.Rect(-158, -218, 158, 218), skia.Paint(AntiAlias=True, Color=col('#1d1510')))
            text(c, '?', 0, 70, font('mont', 220), ACC, 255 * ease((t - t0) / .3), 0)
        htext(c, lab, 0, 300, 50, ACC if active else CREAM, 255 * ease((t - t0) / .3), stroke=4, shadow=6)
        c.restore()

def card_sting(c, t, a, b):
    parchment_bg(c); e = env(t, a, b, .05, .2); k = back((t - a) / .35)
    c.save(); c.translate(W / 2, H / 2); c.scale(.7 + .3 * k, .7 + .3 * k)
    text(c, 'FROM THE BEGINNING', 0, 20, font('cinzel', 110), GOLD, 255 * e, 10, shadow=14)
    htext(c, 'शुरू से', 0, 120, 60, CREAM, 255 * e, shadow=6); c.restore()

def card_name(c, t, a, b):
    parchment_bg(c)
    full = 'KARL FRIEDRICH MICHAEL VAILLANT'; f = font('pop', 70); n = int(len(full) * min(1, (t - a) / 2.2))
    x0 = W / 2 - tw(full, f, 3) / 2; y = H / 2 - 40
    text(c, full[:n], x0, y, f, CREAM, 255, 3, 'left', shadow=8)
    ts = a + 4.3   # strike + BENZ when the narration reaches "Benz नाम"
    for a_, b_, w in BEATS[8]['words']:
        if 'Benz' in w and a_ > a + 6: ts = a_; break
    if t > ts:
        u = ease((t - ts) / .35); vx = x0 + tw('KARL FRIEDRICH MICHAEL ', f, 3); vw = tw('VAILLANT', f, 3)
        c.drawLine(vx - 8, y - 22, vx - 8 + (vw + 16) * u, y - 22, skia.Paint(AntiAlias=True, Color=col(RED), StrokeWidth=8))
        if t > ts + .3: bigword(c, t, ts + .3, b, 'BENZ', W / 2, H / 2 + 120, 130, ACC, hindi=False)
    htext(c, 'जन्म के समय का नाम', W / 2, H / 2 - 170, 50, GOLD, 255 * ease((t - a) / .4), shadow=6)

def card_ages(c, t, a, b, i):
    draw_bg(c, 'mother_boy', t, a, b, 40)
    nodes = [(Wd(i, 'नौ'), '9', 'Lyceum'), (Wd(i, 'पंद्रह'), '15', 'Polytechnic'), (Wd(i, 'उन्नीस'), '19', 'Mechanical Engineer')]
    y = H / 2; x0, x1 = W * .18, W * .82
    c.drawLine(x0, y, x0 + (x1 - x0) * ease((t - a) / 1.0), y, skia.Paint(AntiAlias=True, Color=col(CREAM, 160), StrokeWidth=4))
    for k_, (t0, age, lab) in enumerate(nodes):
        x = x0 + (x1 - x0) * k_ / 2
        if t < t0: c.drawCircle(x, y, 12, skia.Paint(AntiAlias=True, Color=col(CREAM, 120))); continue
        kk = back((t - t0) / .35)
        c.drawCircle(x, y, 22 * kk, skia.Paint(AntiAlias=True, Color=col(ACC)))
        text(c, age, x, y - 60, font('mont', int(130 * (.6 + .4 * kk))), '#FFFFFF', 255, 2, shadow=12)
        htext(c, 'साल', x, y + 70, 44, GOLD, 255, shadow=5); text(c, lab.upper(), x, y + 150, font('pop', 34), CREAM, 255 * ease((t - t0) / .3), 3)

def card_dowry(c, t, a, b):
    draw_bg(c, 'workshop_empty', t, a, b, 60)
    e = env(t, a, b, .2, .2); lx, rx, y = W * .25, W * .75, H / 2
    for x, lab, sub in ((lx, 'BERTHA', 'का दहेज़'), (rx, 'KARL', 'की कंपनी')):
        c.drawRoundRect(skia.Rect(x - 230, y - 150, x + 230, y + 150), 24, 24, skia.Paint(AntiAlias=True, Color=col('#0B0805', 190 * e)))
        c.drawRoundRect(skia.Rect(x - 230, y - 150, x + 230, y + 150), 24, 24, skia.Paint(AntiAlias=True, Color=col(GOLD, 230 * e), Style=skia.Paint.kStroke_Style, StrokeWidth=4))
        text(c, lab, x, y - 10, font('mont', 78), '#FFFFFF', 255 * e, 4); htext(c, sub, x, y + 70, 54, GOLD, 255 * e, shadow=4)
    for k_ in range(9):   # coins flowing left -> right
        u = ((t - a) * .9 - k_ * .12) % 1.0
        if t - a < k_ * .12: continue
        x = lx + 240 + (rx - lx - 480) * u; yy = y - 40 * math.sin(u * math.pi)
        c.drawCircle(x, yy, 20, skia.Paint(AntiAlias=True, Color=col('#F2C14E', 230 * e))); c.drawCircle(x, yy, 20, skia.Paint(AntiAlias=True, Color=col('#8A5A12', 230 * e), Style=skia.Paint.kStroke_Style, StrokeWidth=3))
    tr = Wd(16 + 2, 'Ritter', 3)   # beat 18 says "Ritter का हिस्सा"
    if t > tr:
        u = ease((t - tr) / .6); x = rx + 180 * u
        c.save(); c.translate(x, y - 230); c.rotate(12 * u); text(c, 'RITTER  ✕'.replace('✕', 'X'), 0, 0, font('mont', 54), RED, 255 * (1 - u * .7), 3); c.restore()

def card_law(c, t, a, b):
    parchment_bg(c); e = env(t, a, b, .2, .25)
    cw, ch = 900, 600; x0, y0 = W / 2 - cw / 2, H / 2 - ch / 2 + 40
    c.save(); c.translate(W / 2, H / 2); c.rotate(-1.5); c.translate(-W / 2, -H / 2)
    c.drawRect(skia.Rect(x0, y0, x0 + cw, y0 + ch), skia.Paint(AntiAlias=True, Color=col('#EFE4CC', 255 * e)))
    text(c, '1872', W / 2, y0 + 110, font('cinzel', 90), '#3b2a12', 255 * e, 6)
    htext(c, 'शादी के बाद', W / 2, y0 + 190, 50, '#3b2a12', 255 * e, shadow=0)
    u = ease((t - a - 1.2) / .5)
    htext(c, 'निवेशक: Bertha', W / 2, y0 + 300, 62, '#1d2a55', 255 * e * (1 - .55 * u), shadow=0)
    c.drawLine(W / 2 - 230, y0 + 300, W / 2 - 230 + 460 * u, y0 + 300, skia.Paint(AntiAlias=True, Color=col(RED, 255 * e), StrokeWidth=7))
    htext(c, 'मालिक: Karl', W / 2, y0 + 420, 62, '#1d2a55', 255 * e * ease((t - a - 2.0) / .4), shadow=0)
    htext(c, 'चित्रण', W / 2, y0 + ch - 40, 34, '#7a6340', 255 * e, shadow=0); c.restore()

def card_piston(c, t, a, b):
    draw_bg(c, 'night_engine', t, a, b, 70)
    cx, cy = W * .5, H * .58; ph = (t - a) * 2.2 * 2 * math.pi
    c.drawRect(skia.Rect(cx - 120, cy - 300, cx + 120, cy + 60), skia.Paint(AntiAlias=True, Color=col(CREAM, 230), Style=skia.Paint.kStroke_Style, StrokeWidth=8))
    py = cy - 150 + 90 * math.cos(ph)
    c.drawRect(skia.Rect(cx - 108, py - 40, cx + 108, py + 40), skia.Paint(AntiAlias=True, Color=col('#9AA4AD')))
    wx, wy = cx, cy + 210; c.drawCircle(wx, wy, 120, skia.Paint(AntiAlias=True, Color=col(CREAM, 200), Style=skia.Paint.kStroke_Style, StrokeWidth=6))
    kx, ky = wx + 90 * math.sin(ph), wy - 90 * math.cos(ph)
    c.drawLine(cx, py + 30, kx, ky, skia.Paint(AntiAlias=True, Color=col('#C8CED3'), StrokeWidth=14, StrokeCap=skia.Paint.kRound_Cap))
    if math.cos(ph) > .92: c.drawCircle(cx, cy - 270, 46, skia.Paint(AntiAlias=True, Color=col('#FFD54A', 220)))
    text(c, 'TWO-STROKE ENGINE', W * .5, H * .1 + 40, font('mont', 54), ACC, 255, 6, shadow=10)

def card_pie(c, t, a, b):
    draw_bg(c, 'share', t, a, b, 90)
    u = eout((t - a - .5) / 1.6); pct = 100 - 95 * u; cx, cy, r = W / 2, H / 2 + 20, 270
    c.drawCircle(cx, cy, r, skia.Paint(AntiAlias=True, Color=col('#2a2520')))
    p = skia.Path(); p.moveTo(cx, cy); p.arcTo(skia.Rect(cx - r, cy - r, cx + r, cy + r), -90, 360 * pct / 100, False); p.close()
    c.drawPath(p, skia.Paint(AntiAlias=True, Color=col(RED if u > .9 else ACC)))
    c.drawCircle(cx, cy, r * .58, skia.Paint(AntiAlias=True, Color=col('#120C08')))
    text(c, f'{pct:.0f}%', cx, cy + 40, font('mont', 120), '#FFFFFF', 255, 2)
    htext(c, 'Karl के शेयर', cx, cy - r - 70, 60, CREAM, 255, shadow=8)

def card_zero(c, t, a, b, i):
    draw_full(c, 'workshop_empty', t, a, b, 1.1, 1.2, bw=True); c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col('#000000', 120)))
    t0 = Wd(i, 'उनतालीस'); t1 = Wd(i, 'ज़ीरो')
    if t >= t0: bigword(c, t, t0, b, '39', W * .3, H * .5, 230, '#FFFFFF', sub='साल की उम्र', hindi=False)
    if t >= t1: bigword(c, t, t1, b, '0', W * .7, H * .5, 300, RED, sub='फिर से ज़ीरो', hindi=False)

def card_patent(c, t, a, b):
    draw_bg(c, 'patent', t, a, b, 40)
    x0, y0, fw, fh = framed_rect('patent', W * .67, H / 2, 820, 880); u = ease((t - a) / (b - a))
    draw_photo_card(c, 'patent', x0, y0, fw, fh, 1.0 + .12 * u, rot=1.5)
    e = env(t, a + .3, b, .3, .25)
    text(c, 'DRP 37435', W * .25, H * .48, font('mont', 96), ACC, 255 * e, 4, shadow=14, stroke=6)
    htext(c, 'पेटेंट: गैस इंजन से चलने वाला वाहन', W * .27, H * .48 + 90, 46, CREAM, 255 * e, shadow=6)
    text(c, 'PATENT DRAWING · DRP 37435', W * .67, y0 + fh + 50, font('pop', 22), CREAM, 220 * e, 2)

def card_split(c, t, a, b):
    parchment_bg(c)
    for key, x, lab in (('karl', W * .27, 'KARL BENZ'), ('daimler', W * .73, 'GOTTLIEB DAIMLER')):
        x0, y0, fw, fh = framed_rect(key, x, H / 2 - 40, 560, 720); draw_photo_card(c, key, x0, y0, fw, fh, 1.03)
        text(c, lab, x, y0 + fh + 70, font('mont', 46), '#FFFFFF', 255, 3, shadow=8)
    k = back((t - a - .4) / .4); c.save(); c.translate(W / 2, H / 2); c.scale(k, k)
    text(c, '?', 0, 70, font('mont', 240), ACC, 255, 0, shadow=18, stroke=10); c.restore()
    text(c, '~100 KM', W / 2, H * .85, font('pop', 40), GOLD, 255 * ease((t - a) / .5), 4)

def card_brake(c, t, a, b):
    draw_bg(c, 'dirt_road', t, a, b, 80)
    cx, cy, r = W * .42, H * .55, 300
    c.drawCircle(cx, cy, r, skia.Paint(AntiAlias=True, Color=col(CREAM, 220), Style=skia.Paint.kStroke_Style, StrokeWidth=10))
    for k_ in range(12):
        an = k_ * math.pi / 6 + (t - a) * 1.5; c.drawLine(cx, cy, cx + r * math.cos(an), cy + r * math.sin(an), skia.Paint(AntiAlias=True, Color=col(CREAM, 140), StrokeWidth=4))
    bx = cx + r + 20; c.drawRect(skia.Rect(bx, cy - 90, bx + 70, cy + 90), skia.Paint(AntiAlias=True, Color=col('#8B5A2B')))
    text(c, 'WOOD', bx + 35, cy + 140, font('pop', 30), CREAM, 255, 2)
    u = ease((t - a - 1.6) / .6)
    if u > 0:
        c.drawRect(skia.Rect(bx - 16, cy - 90, bx, cy - 90 + 180 * u), skia.Paint(AntiAlias=True, Color=col(ACC)))
        text(c, 'LEATHER', bx + 100, cy + 10, font('mont', 46), ACC, 255 * u, 4, 'left', shadow=8)
        htext(c, 'दुनिया की पहली brake lining', W * .5, H * .12 + 30, 64, '#FFFFFF', 255 * u, stroke=6, shadow=8)

def card_telegram(c, t, a, b):
    draw_full(c, 'dirt_road', t, a, b, 1.15, 1.25, bw=True); c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col('#000000', 110)))
    s = 'TELEGRAM  ·  PFORZHEIM  →  MANNHEIM  ·  5 AUG 1888'.replace('→', '>'); n = int(len(s) * min(1, (t - a) / 1.6))
    c.save(); c.translate(W / 2, H / 2); c.rotate(-2)
    c.drawRect(skia.Rect(-760, -70, 760, 70), skia.Paint(AntiAlias=True, Color=col('#EFE2C2')))
    text(c, s[:n], -720, 18, font('pop', 44), '#2a1f12', 255, 2, 'left'); c.restore()
    htext(c, 'शाम ढलने के बाद · Pforzheim', W / 2, H * .75, 56, CREAM, 255 * ease((t - a - .6) / .4), stroke=5, shadow=8)

def gear(c, x, y, r, teeth, ang, colr, a=255):
    p = skia.Path()
    for k_ in range(teeth * 2):
        an = ang + k_ * math.pi / teeth; rr = r if k_ % 2 == 0 else r * .82
        an2 = an + math.pi / teeth
        (p.moveTo if k_ == 0 else p.lineTo)(x + rr * math.cos(an), y + rr * math.sin(an)); p.lineTo(x + rr * math.cos(an2), y + rr * math.sin(an2))
    p.close(); c.drawPath(p, skia.Paint(AntiAlias=True, Color=col(colr, a))); c.drawCircle(x, y, r * .3, skia.Paint(AntiAlias=True, Color=col('#120C08', a)))
def card_gear(c, t, a, b):
    draw_full(c, 'motorwagen3', t, a, b, 1.05, 1.12); c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col('#000000', 90)))
    ang = (t - a) * 1.2; gear(c, W * .78, H * .42, 120, 12, ang, '#C8CED3'); gear(c, W * .78 + 190, H * .42 + 40, 80, 9, -ang * 1.5, '#C8CED3')
    tp = a + (b - a) * .55
    if t > tp:
        k = back((t - tp) / .4); gear(c, W * .78 + 40, H * .42 + 210, 95 * k, 10, ang * 1.3, ACC)
        text(c, '+1 GEAR', W * .78, H * .85, font('mont', 70), ACC, 255 * ease((t - tp) / .3), 4, shadow=12, stroke=6)

def card_order(c, t, a, b):
    draw_full(c, 'riviera_race', t, a, b, 1.05, 1.15, bw=True); c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col('#000000', 120)))
    e = env(t, a, b, .2, .25); k = back((t - a) / .45)
    c.save(); c.translate(W / 2, H / 2); c.rotate(-2); c.scale(.85 + .15 * k, .85 + .15 * k)
    c.drawRect(skia.Rect(-520, -330, 520, 330), skia.Paint(AntiAlias=True, Color=col('#EFE4CC', 255 * e)))
    text(c, 'ORDER · 1900', 0, -230, font('cinzel', 64), '#3b2a12', 255 * e, 6)
    text(c, '36 CARS', 0, -110, font('mont', 96), '#1d2a55', 255 * e, 3)
    text(c, '550,000 GOLDMARK', 0, -10, font('mont', 64), RED, 255 * e, 3)
    for k_, (tt, s) in enumerate(((a + 2.2, '1. MAYBACH DESIGNS IT'), (a + 3.6, '2. NAME: "MERCEDES"'))):
        if t > tt: text(c, s, -430, 110 + k_ * 80, font('pop', 46), '#1d2a55', 255 * e * ease((t - tt) / .3), 2, 'left')
    text(c, 'RECREATED · चित्रण'.split(' · ')[0], 0, 300, font('pop', 22), '#7a6340', 255 * e, 3)
    c.restore()

def card_speed(c, t, a, b):
    draw_full(c, 'blitzen', t, a, b, 1.05, 1.18); c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col('#000000', 110)))
    u = eout((t - a - .6) / 2.2); v = 226.91 * u; cx, cy, r = W * .5, H * .62, 330
    c.drawArc(skia.Rect(cx - r, cy - r, cx + r, cy + r), 150, 240, False, skia.Paint(AntiAlias=True, Color=col(CREAM, 120), Style=skia.Paint.kStroke_Style, StrokeWidth=16))
    c.drawArc(skia.Rect(cx - r, cy - r, cx + r, cy + r), 150, 240 * u, False, skia.Paint(AntiAlias=True, Color=col(ACC), Style=skia.Paint.kStroke_Style, StrokeWidth=16, StrokeCap=skia.Paint.kRound_Cap))
    an = math.radians(150 + 240 * u); c.drawLine(cx, cy, cx + (r - 40) * math.cos(an), cy + (r - 40) * math.sin(an), skia.Paint(AntiAlias=True, Color=col('#FFFFFF'), StrokeWidth=8, StrokeCap=skia.Paint.kRound_Cap))
    text(c, f'{v:.2f}', cx, cy + 150, font('mont', 110), ACC if u > .99 else '#FFFFFF', 255, 3, shadow=12)
    text(c, 'KM/H · 1909', cx, cy + 215, font('pop', 36), CREAM, 255, 4)

def card_merge(c, t, a, b, i):
    parchment_bg(c); u = ease((t - a - .4) / 1.4)
    for s, sx in (('BENZ & CIE.', -1), ('DMG', 1)):
        x = W / 2 + sx * (560 - 300 * u)
        text(c, s, x, H / 2 + 20, font('mont', 92), CREAM, 255 * (1 - ease((t - a - 1.9) / .3)), 4, shadow=10)
    tm = a + 2.0
    if t > tm:
        bigword(c, t, tm, b, 'DAIMLER-BENZ', W / 2, H * .42, 120, GOLD, hindi=False)
        tm2 = Wd(i, 'Mercedes-Benz', 5.5)
        if t > tm2: bigword(c, t, tm2, b, 'MERCEDES-BENZ', W / 2, H * .66, 120, ACC, hindi=False)
    datecard(c, t, a, b, '28 JUNE 1926', y=H * .16, size=70)

def card_star(c, t, a, b):
    parchment_bg(c); cx, cy, r = W / 2, H / 2 - 20, 300; u = ease((t - a) / 1.6)
    p = skia.Paint(AntiAlias=True, Color=col('#D9D4CC'), Style=skia.Paint.kStroke_Style, StrokeWidth=14, StrokeCap=skia.Paint.kRound_Cap)
    for k_, lab in enumerate(('ज़मीन', 'पानी', 'हवा')):
        an = math.radians(-90 + 120 * k_); uu = ease((t - a - k_ * .35) / .6)
        c.drawLine(cx, cy, cx + r * .8 * uu * math.cos(an), cy + r * .8 * uu * math.sin(an), p)
        htext(c, lab, cx + (r + 120) * math.cos(an), cy + (r + 90) * math.sin(an), 52, GOLD, 255 * uu, stroke=4, shadow=6)
    lt = a + 2.6; lu = ease((t - lt) / 1.4)
    if lu > 0:
        for side in (-1, 1):   # laurel: leaves along the lower circle
            for k_ in range(9):
                f = k_ / 8
                if f > lu: break
                an = math.radians(90 + side * (20 + 140 * f)); x = cx + r * math.cos(an); y = cy + r * math.sin(an)
                c.save(); c.translate(x, y); c.rotate(math.degrees(an) + 90 + side * 35)
                c.drawOval(skia.Rect(-14, -34, 14, 34), skia.Paint(AntiAlias=True, Color=col('#8DB04A'))); c.restore()
        text(c, 'DAIMLER  ·  STAR', cx - 520, H * .9, font('pop', 30), CREAM, 255 * lu, 3)
        text(c, 'BENZ  ·  LAUREL', cx + 520, H * .9, font('pop', 30), '#8DB04A', 255 * lu, 3)
    text(c, 'SIMPLIFIED DRAWING', W - 160, H - 30, font('pop', 18), CREAM, 120, 2)

def card_1929(c, t, a, b, i):
    parchment_bg(c)
    text(c, '1929', W / 2, H * .25, font('cinzel', 150), GOLD, 255 * ease((t - a) / .4), 10, shadow=12)
    items = [(Wd(i, 'फ़रवरी'), 'FEB', MGIRL, 'MERCÉDÈS JELLINEK', '39'), (Wd(i + 1, 'अप्रैल'), 'APR', 'karl', 'KARL BENZ', '84'), (Wd(i + 1, 'दिसंबर'), 'DEC', 'maybach', 'WILHELM MAYBACH', '83')]
    for k_, (t0, mon, key, name, age) in enumerate(items):
        x = W * (.22 + .28 * k_)
        if t < t0: continue
        kk = back((t - t0) / .4); c.save(); c.translate(x, H * .6); c.scale(.8 + .2 * kk, .8 + .2 * kk)
        x0, y0, fw, fh = framed_rect(key, 0, 0, 300, 360); draw_photo_card(c, key, x0, y0, fw, fh, bw=True)
        text(c, mon, 0, y0 - 30, font('mont', 54), ACC, 255, 4, shadow=8); text(c, name, 0, y0 + fh + 56, font('pop', 30), '#FFFFFF', 255, 2)
        c.restore()

def card_dark(c, t, a, b):
    c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col('#070605')))
    draw_full(c, 'courtroom_dark', t, a, b, 1.05, 1.12, bw=True); c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col('#000000', 170)))

def card_end(c, t, a, b):
    parchment_bg(c)
    htext(c, 'अगली Poor Boy कहानी?', W / 2, H * .2, 80, '#FFFFFF', 255 * ease((t - a) / .4), stroke=6, shadow=10)
    for k_, s in enumerate(('KFC', 'TOYOTA', 'PANASONIC')):
        t0 = a + 1.2 + k_ * .5
        if t < t0: continue
        x = W * (.25 + .25 * k_); kk = back((t - t0) / .4); c.save(); c.translate(x, H * .52); c.scale(kk, kk)
        c.drawRoundRect(skia.Rect(-210, -120, 210, 120), 26, 26, skia.Paint(AntiAlias=True, Color=col('#0B0805', 220)))
        c.drawRoundRect(skia.Rect(-210, -120, 210, 120), 26, 26, skia.Paint(AntiAlias=True, Color=col(ACC), Style=skia.Paint.kStroke_Style, StrokeWidth=5))
        text(c, s, 0, 22, font('mont', 64 if len(s) < 8 else 50), '#FFFFFF', 255, 3); c.restore()
    ts = a + 4.5
    if t > ts:
        kk = back((t - ts) / .4); c.save(); c.translate(W / 2, H * .82); c.scale(kk, kk)
        c.drawRoundRect(skia.Rect(-260, -60, 260, 50), 30, 30, skia.Paint(AntiAlias=True, Color=col(RED)))
        text(c, 'SUBSCRIBE', 0, 16, font('mont', 54), '#FFFFFF', 255, 4); c.restore()

MGIRL = 'jellinek_girl'
# ================================================================= the edit
SH = []        # (a, b, kind, kw, trans)
OV = []        # overlay callables f(c, t)
IMP = []       # impact times (zoom punch + shake)
GL = []        # glitch windows
FL = []        # flash times
def add(a, b, kind, tr='cut', **kw): SH.append([a, b, kind, kw, tr])
def split(i, specs, t_from=None, t_to=None):
    a = S(i) if t_from is None else t_from; b = E(i) if t_to is None else t_to; tot = sum(s[0] for s in specs); x = a
    for wgt, kind, tr, kw in specs:
        y = x + (b - x) * 0 + (b - a) * wgt / tot; add(x, y, kind, tr, **kw); x = y
def ov(f): OV.append(f); return f

def build():
    global MGIRL
    if MGIRL in MISSING:
        if 'mercedes_adult' not in MISSING: MGIRL = 'mercedes_adult'
        else:   # no photo of her: a plain name card, never someone else's photo
            im = Image.new('RGB', (900, 1200), '#E9DDC4'); d = ImageDraw.Draw(im)
            fb = ImageFont.truetype(FD2 + 'Montserrat-Black.ttf', 92); fs = ImageFont.truetype(FD2 + 'Poppins-Bold.ttf', 54)
            for y_, s_, f_ in ((470, 'MERCÉDÈS', fb), (580, 'JELLINEK', fb), (720, '1889 – 1929', fs)):
                w_ = d.textlength(s_, font=f_); d.text(((900 - w_) / 2, y_), s_, fill='#3b2a12', font=f_)
            im.save(os.path.join(D, 'media/real/_mcard.png')); prep('mcard', 'media/real/_mcard.png', 'photo', bw=True); MGIRL = 'mcard'
    m = MAPS
    global RT
    RT = [S(42) + .8, S(43) + 2.0, S(45) + 3.0, Wd(46, 'लोहार', 8), E(47) - 3.6, S(49) + .5]
    # ---------------- PART 1: hook
    i = 0
    split(i, [(6, 'map', 'cut', dict(v0=V['EU'], v1=V['MA'], hi=('Germany',), pins=[('Mannheim', S(0) + 3.0, 'MANNHEIM', 'जर्मनी')])),
              (4.5, 'full', 'zoom', dict(key='crowd1885', z0=1.04, z1=1.14))])
    ov(lambda c, t: datecard(c, t, S(0) + .4, S(0) + 5.6, 'AUTUMN 1885', sub='शरद ऋतु · 1885'))
    split(1, [(4, 'full', 'cut', dict(key='crowd1885', z0=1.14, z1=1.32, dx=-60)), (3, 'full', 'flash', dict(key='crowd1885', z0=1.25, z1=1.30, bw=True))])
    tc = Wd(1, 'टकराती'); IMP.extend([tc, tc + .35]); FL.append(tc); GL.append((tc, tc + .4))
    ov(lambda c, t: clipping(c, t, Wd(1, 'टकराती') + .9, E(1) - .1, 'When it finally started, Benz wasn\'t paying attention and crashed it into a wall.', 'en.wikipedia.org · Benz Patent-Motorwagen', 'crashed it into a wall', y=H * .52, width=1100))
    split(2, [(1, 'framed', 'whip', dict(key='karl', side='right', bw=True, name='KARL BENZ', sub='1844 – 1929'))])
    split(3, [(1, 'full', 'zoom', dict(key='modern_road', z0=1.03, z1=1.15))])
    ov(lambda c, t: counter(c, t, Wd(3, 'अठारह', 2.5), E(3) - .2, 0, 1801291, intl, label='कारें · सिर्फ़ 2025 में', sub='MERCEDES-BENZ CARS · SALES 2025'))
    IMP.append(Wd(3, 'अठारह', 2.5) + 1.3)
    split(4, [(1, 'card', 'flash', dict(fn=card_title))]); FL.append(S(4))
    add(S(5), E(5), 'card', 'zoom', fn=lambda c, t, a, b: card_cast(c, t, a, b, 5))
    for w_ in ('पत्नी', 'अनाथ', 'बच्ची'): IMP.append(Wd(5, w_))
    add(S(6), E(6), 'card', 'whip', fn=card_sting)
    # ---------------- PART 2: the poor boy
    split(7, [(1, 'map', 'zoom', dict(v0=V['DE'], v1=V['KA'], hi=('Germany',), pins=[('Karlsruhe', S(7) + 2.0, 'MÜHLBURG', 'Karlsruhe')]))])
    ov(lambda c, t: datecard(c, t, S(7) + .3, E(7) - .2, '25 NOV 1844', sub='Karl का जन्म', y=H * .16, size=80))
    add(S(8), E(8), 'card', 'zoom', fn=card_name)
    split(9, [(5, 'full', 'whip', dict(key='railway1840', z0=1.04, z1=1.14, dx=80)), (5, 'full', 'cut', dict(key='railway1840', z0=1.16, z1=1.24, drain=(Wd(9, 'मौत') - .2, Wd(9, 'मौत') + .8)))])
    IMP.append(Wd(9, 'मौत'))
    ov(lambda c, t: bigword(c, t, Wd(9, 'दो'), E(9) - .2, 'सिर्फ़ 2 साल', W / 2, H * .78, 110, '#FFFFFF', sub='पिता की मौत'))
    split(10, [(1, 'full', 'zoom', dict(key='mother_boy', z0=1.03, z1=1.16, dy=-40))])
    ov(lambda c, t: clipping(c, t, S(10) + 2.4, E(10) - .1, 'Despite living in near poverty, his mother strove to give him a good education.', 'en.wikipedia.org · Karl Benz', 'near poverty', x=W * .5, y=H * .5, width=1040))
    split(11, [(1, 'full', 'zoom', dict(key='mother_boy', z0=1.20, z1=1.34, fy=.55))])
    ov(lambda c, t: bigword(c, t, Wd(11, 'बेटा'), E(11) - .1, 'बेटा पढ़ेगा।', W / 2, H * .8, 120, ACC))
    add(S(12), E(12), 'card', 'cut', fn=lambda c, t, a, b: card_ages(c, t, a, b, 12))
    for w_ in ('नौ', 'पंद्रह', 'उन्नीस'): IMP.append(Wd(12, w_))
    split(13, [(4, 'full', 'whip', dict(key='railway1840', z0=1.20, z1=1.10)), (5, 'framed', 'flash', dict(key='karl_car', side='center', maxh=900))])
    # ---------------- PART 3: failures + Bertha
    split(14, [(1, 'map', 'zoom', dict(v0=V['DE'], v1=V['JOBS'], hi=('Germany',), hi2=('Austria',),
               hop=[CITY['Karlsruhe'], CITY['Mannheim'], CITY['Pforzheim'], CITY['Vienna']], hop_t=(S(14) + 1.5, E(14) - 1.5),
               pins=[('Karlsruhe', S(14) + .6, 'KARLSRUHE', None), ('Mannheim', Wd(14, 'Mannheim', 3), 'MANNHEIM', None),
                     ('Pforzheim', Wd(14, 'Pforzheim', 4), 'PFORZHEIM', None), ('Vienna', Wd(14, 'Vienna', 5), 'VIENNA', None)]))])
    ov(lambda c, t: bigword(c, t, S(14) + .4, E(14) - .2, '7 साल', W * .78, H * .2, 110, ACC, sub='कई नौकरियाँ'))
    split(15, [(6, 'full', 'zoom', dict(key='workshop_empty', z0=1.03, z1=1.14)), (4, 'full', 'cut', dict(key='workshop_empty', z0=1.2, z1=1.3, bw=True))])
    ov(lambda c, t: stamp(c, t, Wd(15, 'ज़ब्त'), E(15) - .1, 'ज़ब्त', W / 2, H * .5, -9, RED, 220, hindi=True)); IMP.append(Wd(15, 'ज़ब्त'))
    ov(lambda c, t: datecard(c, t, S(15) + .3, S(15) + 4.0, '1871', sub='Mannheim · August Ritter के साथ'))
    split(16, [(1, 'framed', 'flash', dict(key='bertha', side='right', name='BERTHA RINGER', sub='बाद में Bertha Benz'))]); FL.append(S(16))
    split(17, [(1, 'framed', 'cut', dict(key='bertha18', side='left', maxh=820))])
    ov(lambda c, t: clipping(c, t, Wd(17, 'उस', 4), E(17) - .1, '...Carl Benz, who was five years her senior and penniless, but had a head full of crazy ideas...', 'en.wikipedia.org · Bertha Benz', 'penniless, but had a head full of crazy ideas', x=W * .66, y=H * .5, width=1000, size=42, rot=1.8))
    add(S(18), E(18), 'card', 'whip', fn=card_dowry)
    split(19, [(4, 'card', 'zoom', dict(fn=card_law)), (3, 'framed', 'cut', dict(key='bertha', side='center', drain=(E(19) - 3.5, E(19) - 2.3), z0=1.1, z1=1.2))])
    ov(lambda c, t: datecard(c, t, S(19) + .2, S(19) + 3.5, '20 JULY 1872', sub='Karl और Bertha की शादी', y=H * .16, size=70))
    # ---------------- PART 4: the engine
    split(20, [(1, 'full', 'zoom', dict(key='night_engine', z0=1.03, z1=1.18, dx=-50))])
    ov(lambda c, t: datecard(c, t, Wd(20, '1878', 6), E(20) - .2, '1878', sub='एक भरोसेमंद petrol engine'))
    add(S(21), E(21), 'card', 'flash', fn=card_piston); FL.append(S(21))
    ov(lambda c, t: datecard(c, t, S(21) + .2, S(21) + 4.5, '31 DEC 1879', sub='नए साल से ठीक पहले', y=H * .84, size=80))
    split(22, [(1, 'full', 'zoom', dict(key='night_engine', z0=1.25, z1=1.32, bw=True))])
    ov(lambda c, t: chips(c, t, [(Wd(22, 'ignition'), 'IGNITION', ACC), (Wd(22, 'carburettor'), 'CARBURETTOR', '#FFFFFF'), (Wd(22, 'clutch'), 'CLUTCH', ACC), (Wd(22, 'gear'), 'GEAR SHIFT', '#FFFFFF')], E(22) - .1, y=H * .55, size=48))
    add(S(23), E(23), 'card', 'whip', fn=card_pie); IMP.append(Wd(23, 'पाँच'))
    ov(lambda c, t: datecard(c, t, S(23) + .2, S(23) + 3.5, '1882', sub='बैंकों का दबाव', y=H * .14, size=70))
    add(S(24), E(24), 'card', 'cut', fn=lambda c, t, a, b: card_zero(c, t, a, b, 24)); IMP.extend([Wd(24, 'उनतालीस'), Wd(24, 'ज़ीरो')]); GL.append((Wd(24, 'ज़ीरो'), Wd(24, 'ज़ीरो') + .35))
    split(25, [(1, 'full', 'whip', dict(key='bicycle_shop', z0=1.02, z1=1.14))])
    # ---------------- PART 5: the first car
    split(26, [(9, 'full', 'cut', dict(key='bicycle_shop', z0=1.14, z1=1.24, dx=-60)), (8, 'full', 'zoom', dict(key='factory1890s', z0=1.04, z1=1.14))])
    ov(lambda c, t: datecard(c, t, Wd(26, '1883'), Wd(26, '1883') + 4, '1883', sub='Benz & Cie. की शुरुआत'))
    ov(lambda c, t: counter(c, t, Wd(26, 'पच्चीस') - .3, E(26) - .1, 0, 25, lambda v: f'{v:.0f}', label='कर्मचारी', y=H * .55))
    split(27, [(1, 'full', 'zoom', dict(key='motorwagen_ill', z0=1.04, z1=1.16))])
    split(28, [(1, 'full', 'whip', dict(key='motorwagen', z0=1.02, z1=1.14, dx=-40))])
    ov(lambda c, t: chips(c, t, [(Wd(28, 'तार'), 'WIRE WHEELS', '#FFFFFF'), (Wd(28, 'हल्का'), 'LIGHT FRAME', ACC), (Wd(28, 'तीन'), '3 WHEELS', '#FFFFFF'), (Wd(28, 'four-stroke'), '4-STROKE ENGINE', ACC)], E(28) - .1, y=H * .86, size=40))
    split(29, [(3, 'full', 'flash', dict(key='crowd1885', z0=1.3, z1=1.34, bw=True)), (7, 'full', 'whip', dict(key='night_road', z0=1.03, z1=1.16, dx=60))])
    FL.append(S(29)); tw_ = Wd(29, 'दीवार'); IMP.append(tw_); GL.append((tw_, tw_ + .3))
    ov(lambda c, t: datecard(c, t, S(29) + .2, S(29) + 3.0, 'SPRING 1885', sub='पहली बार अपने दम पर', y=H * .16, size=70))
    add(S(30), E(30), 'card', 'zoom', fn=card_patent); IMP.append(Wd(30, '37435', 9))
    ov(lambda c, t: datecard(c, t, S(30) + .2, S(30) + 4.5, '29 JAN 1886', sub='Berlin · Imperial Patent Office', x=W * .27, y=H * .2, size=70))
    split(31, [(1, 'map', 'flash', dict(v0=V['BADEN'], v1=V['MA'], hi=('Germany',), pins=[('Mannheim', S(31) + .5, 'MANNHEIM', 'Ringstrasse')]))])
    ov(lambda c, t: datecard(c, t, S(31) + .2, E(31) - .2, '3 JULY 1886', sub='पहली public drive', y=H * .82))
    split(32, [(6, 'map', 'zoom', dict(v0=V['MA'], v1=V['MAC'], hi=('Germany',), line=(CITY['Mannheim'], CITY['Cannstatt'], S(32) + 2.0, '~100 KM'),
               pins=[('Mannheim', S(32) + .3, 'MANNHEIM', 'Benz'), ('Cannstatt', S(32) + 2.4, 'CANNSTATT', 'Daimler + Maybach')])),
              (5, 'card', 'whip', dict(fn=lambda c, t, a, b: two_photos(c, t, a, b, 'daimler', 'maybach', 'GOTTLIEB DAIMLER', 'WILHELM MAYBACH')))])
    split(33, [(1, 'full', 'zoom', dict(key='daimler_carriage', z0=1.03, z1=1.16, dx=50))])
    ov(lambda c, t: bigword(c, t, Wd(33, 'birthday'), E(33) - .2, 'BIRTHDAY GIFT?', W / 2, H * .8, 110, ACC, hindi=False)); IMP.append(Wd(33, 'birthday'))
    ov(lambda c, t: datecard(c, t, S(33) + .2, S(33) + 3.2, 'MARCH 1886', sub='Cannstatt', y=H * .16, size=70))
    add(S(34), E(34), 'card', 'flash', fn=card_split); IMP.append(S(34) + .45)
    # ---------------- PART 6: nobody buys it
    split(35, [(1, 'full', 'zoom', dict(key='empty_showroom', z0=1.03, z1=1.15))])
    ov(lambda c, t: counter(c, t, Wd(35, 'ग्राहक'), E(35) - .1, 9, 0, lambda v: f'{v:.0f}', label='ग्राहक', color=RED, dur=.9)); IMP.append(Wd(35, 'एक', 4))
    split(36, [(1, 'full', 'whip', dict(key='night_road', z0=1.2, z1=1.32, bw=True))])
    ov(lambda c, t: clipping(c, t, S(36) + 1.0, E(36) - .1, '...he talks about his own experiences driving around Germany, where people shouted "witch\'s cart" at his vehicle.', 'en.wikipedia.org · Benz Patent-Motorwagen (on Benz\'s memoir)', '"witch\'s cart"', width=1150))
    tw2 = Wd(36, 'चुड़ैल'); GL.append((tw2, tw2 + .45)); IMP.append(tw2)
    ov(lambda c, t: bigword(c, t, Wd(36, 'चुड़ैल'), E(36) - .1, 'चुड़ैल की गाड़ी!', W / 2, H * .85, 100, RED))
    split(37, [(1, 'map', 'zoom', dict(v0=V['MA'], v1=V['PARIS'], hi=('Germany',), hi2=('France',), route=([CITY['Mannheim'], CITY['Paris']], S(37) + 1.0, S(37) + 4.0),
               pins=[('Mannheim', S(37) + .3, 'MANNHEIM', None), ('Paris', S(37) + 3.8, 'PARIS', 'Émile Roger · 1887')]))])
    split(38, [(1, 'full', 'cut', dict(key='empty_showroom', z0=1.18, z1=1.28, bw=True))])
    ov(lambda c, t: stamp(c, t, Wd(38, 'रद्द'), E(38) - .1, 'रद्द', W / 2, H * .45, -10, RED, 230, hindi=True)); IMP.append(Wd(38, 'रद्द'))
    split(39, [(1, 'full', 'zoom', dict(key='empty_showroom', z0=1.08, z1=1.0, drain=(S(39) + 1, E(39) - 1)))])
    split(40, [(1, 'framed', 'whip', dict(key='bertha', side='center', z0=1.0, z1=1.25, maxh=900))])
    # ---------------- PART 7: Bertha's drive
    split(41, [(1, 'full', 'flash', dict(key='dawn_departure', z0=2.3, z1=2.45, fx=.335, fy=.58))]); FL.append(S(41))
    ov(lambda c, t: datecard(c, t, S(41) + .2, S(41) + 5, '5 AUGUST 1888', sub='सुबह-सुबह · Karl को बताए बिना'))
    split(42, [(1, 'map', 'zoom', dict(v0=V['BADEN'], v1=V['ROUTE'], hi=('Germany',), route=(BERTHA_ROUTE, RT, None),
               pins=[('Mannheim', S(42) + .2, 'MANNHEIM', 'सुबह'), ('Pforzheim', S(42) + 2.2, 'PFORZHEIM', 'Bertha की माँ का घर')]))])
    ov(lambda c, t: bigword(c, t, S(42) + 1.2, E(42) - .1, '~106 KM', W * .8, H * .2, 110, ACC, hindi=False))
    split(43, [(1, 'full', 'whip', dict(key='dirt_road', z0=1.03, z1=1.15, dx=60))])
    ov(lambda c, t: stamp(c, t, Wd(43, 'इजाज़त'), E(43) - .1, 'NO PERMISSION', W / 2, H * .42, -8, RED, 96)); IMP.append(Wd(43, 'इजाज़त'))
    split(44, [(1, 'full', 'zoom', dict(key='pharmacy', z0=1.03, z1=1.16))])
    ov(lambda c, t: bigword(c, t, Wd(44, 'ligroin'), E(44) - .1, 'LIGROIN', W / 2, H * .78, 120, ACC, sub='सिर्फ़ दवा की दुकानों पर', hindi=False))
    split(45, [(5, 'full', 'cut', dict(key='apotheke', z0=1.03, z1=1.12)), (5, 'map', 'zoom', dict(v0=V['ROUTE'], v1=V['ROUTE'], hi=('Germany',), route=(BERTHA_ROUTE, RT, None),
               pins=[('Wiesloch', S(45) + 5.0, 'WIESLOCH', 'दुनिया का पहला fuel station')]))])
    ov(lambda c, t: clipping(c, t, Wd(45, 'दुनिया', 5) - .3, S(45) + (E(45) - S(45)) * .5 - .05, '...and so this is how the chemist in Wiesloch became the first fuel station in the world.', 'en.wikipedia.org · Bertha Benz', 'the first fuel station in the world', width=1080, size=44))
    split(46, [(1, 'map', 'cut', dict(v0=V['ROUTE'], v1=V['ROUTE'], hi=('Germany',), route=(BERTHA_ROUTE, RT, None), dim=True,
               pins=[('Wiesloch', S(46) - 3, 'WIESLOCH', None), ('Bruchsal', Wd(46, 'लोहार', 8), 'BRUCHSAL', 'लोहार ने चेन ठीक की')]))])
    ov(lambda c, t: chips(c, t, [(Wd(46, 'hat'), 'HAT PIN', ACC), (Wd(46, 'garter'), 'GARTER', '#FFFFFF'), (Wd(46, 'लोहार'), 'BLACKSMITH', ACC)], E(46) - .1, y=H * .86, size=50))
    for w_ in ('hat', 'garter', 'लोहार'): IMP.append(Wd(46, w_))
    split(47, [(4, 'card', 'whip', dict(fn=card_brake)), (3, 'map', 'cut', dict(v0=V['ROUTE'], v1=V['ROUTE'], hi=('Germany',), route=(BERTHA_ROUTE, RT, None), dim=True,
               pins=[('Bauschlott', E(47) - 3.6, 'BAUSCHLOTT', 'मोची: चमड़े की brake lining')]))])
    split(48, [(1, 'full', 'zoom', dict(key='boys_hill', z0=1.03, z1=1.16, dy=-40))])
    ov(lambda c, t: bigword(c, t, Wd(48, 'धक्का'), E(48) - .1, 'धक्का!', W * .78, H * .25, 120, ACC)); IMP.append(Wd(48, 'धक्का'))
    add(S(49), E(49), 'card', 'flash', fn=card_telegram)
    split(50, [(1, 'card', 'zoom', dict(fn=card_gear))])
    split(51, [(5, 'full', 'whip', dict(key='factory1890s', z0=1.15, z1=1.05)), (5, 'full', 'cut', dict(key='velo', z0=1.02, z1=1.12))])
    ov(lambda c, t: datecard(c, t, S(51) + .2, S(51) + 3.5, '1889', sub='Paris World\'s Fair', y=H * .16, size=70))
    ov(lambda c, t: counter(c, t, Wd(51, '572', 6), E(51) - .1, 0, 572, lambda v: f'{v:.0f}', label='कारें · 1899', x=W * .3, size=150))
    ov(lambda c, t: counter(c, t, Wd(51, '430', 8), E(51) - .1, 0, 430, lambda v: f'{v:.0f}', label='कर्मचारी', x=W * .7, size=150))
    ov(lambda c, t: bigword(c, t, Wd(51, 'सबसे'), E(51) - .1, '#1 IN THE WORLD', W / 2, H * .82, 80, GOLD, hindi=False))
    # ---------------- PART 8: rivals + the name
    add(S(52), E(52), 'card', 'whip', fn=lambda c, t, a, b: two_photos(c, t, a, b, 'daimler', 'maybach', 'GOTTLIEB DAIMLER', 'WILHELM MAYBACH'))
    split(53, [(5, 'framed', 'flash', dict(key='daimler', side='right', name='GOTTLIEB DAIMLER', sub='बेकरी वाले का बेटा')),
               (6, 'framed', 'whip', dict(key='maybach', side='left', name='WILHELM MAYBACH', sub='10 साल में अनाथ', bw=True))])
    split(54, [(1, 'map', 'zoom', dict(v0=V['DE'], v1=V['REUT'], hi=('Germany',), pins=[('Reutlingen', S(54) + 2.0, 'REUTLINGEN', 'धर्मार्थ संस्था'), ('Cannstatt', Wd(54, 'Daimler', 6), 'CANNSTATT', None)]))])
    split(55, [(1, 'framed', 'cut', dict(key='daimler', side='center', drain=(Wd(55, 'मौत') - .4, Wd(55, 'मौत') + .5), z0=1.05, z1=1.2))])
    ov(lambda c, t: datecard(c, t, Wd(55, '1890') - .2, Wd(55, '1890') + 3.2, '1890', sub='DMG की शुरुआत', y=H * .16, size=70))
    ov(lambda c, t: datecard(c, t, Wd(55, 'मार्च', 6) - .5, E(55) - .1, '6 MARCH 1900', sub='Gottlieb Daimler की मौत', y=H * .86, size=70))
    split(56, [(6, 'framed', 'flash', dict(key='jellinek', side='right', name='EMIL JELLINEK', sub='Nice का अमीर बिज़नेसमैन')),
               (5, 'map', 'zoom', dict(v0=V['DE'], v1=V['NICE'], hi=('France',), pins=[('Nice', E(56) - 4.5, 'NICE', 'French Riviera')]))])
    ov(lambda c, t: bigword(c, t, Wd(56, 'Monsieur'), E(56) - .1, '"MONSIEUR MERCEDES"', W / 2, H * .82, 86, ACC, hindi=False))
    split(57, [(1, 'framed', 'whip', dict(key=MGIRL, side='right', name='MERCÉDÈS JELLINEK', sub='Jellinek की बेटी'))])
    ov(lambda c, t: chips(c, t, [(Wd(57, 'घर'), 'VILLA MERCEDES', '#FFFFFF'), (Wd(57, 'कारें'), 'CARS', ACC), (Wd(57, 'रेसिंग'), 'RACING TEAM', '#FFFFFF')], E(57) - .1, y=H * .9, size=40))
    add(S(58), E(58), 'card', 'zoom', fn=card_order); IMP.append(Wd(58, 'Mercedes', 12))
    split(59, [(1, 'full', 'flash', dict(key='mercedes35', z0=1.03, z1=1.16, dx=-50))]); FL.append(S(59))
    ov(lambda c, t: datecard(c, t, S(59) + .2, S(59) + 4.0, '22 DEC 1900', sub='Mercedes 35 hp'))
    ov(lambda c, t: bigword(c, t, Wd(59, 'modern'), Wd(59, 'modern') + 3.6, 'FIRST MODERN CAR', W / 2, H * .82, 90, ACC, hindi=False))
    ov(lambda c, t: datecard(c, t, Wd(59, '1902') - .2, E(59) - .1, '1902', sub='"MERCEDES" ट्रेडमार्क', y=H * .84, size=70))
    split(60, [(1, 'framed', 'whip', dict(key='karl', side='center', z0=1.2, z1=1.0, drain=(S(60) + 2, S(60) + 4)))])
    ov(lambda c, t: datecard(c, t, Wd(60, '1903'), Wd(60, '1903') + 3.5, '1903', sub='Karl ने design छोड़ा', x=W * .8, y=H * .45, size=70))
    split(61, [(1, 'framed', 'cut', dict(key='karl', side='center', bw=True, z0=1.0, z1=.94))])
    # ---------------- PART 9: merger, 1929, today
    add(S(62), E(62), 'card', 'flash', fn=card_speed); FL.append(S(62)); IMP.append(S(62) + 2.9)
    split(63, [(1, 'full', 'zoom', dict(key='inflation', z0=1.03, z1=1.18))])
    ov(lambda c, t: counter(c, t, Wd(63, 'ढाई', 6) - .3, E(63) - .1, 0, 25000000, intl, label='MARK · एक कार · 1923', color=RED, dur=1.6)); IMP.append(Wd(63, 'ढाई', 6) + 1.3)
    add(S(64), E(64), 'card', 'whip', fn=lambda c, t, a, b: card_merge(c, t, a, b, 65))
    add(S(65), E(65), 'card', 'cut', fn=lambda c, t, a, b: card_merge(c, t, a - 3.0, b, 65))
    IMP.append(Wd(65, 'Mercedes-Benz', 5.5))
    add(S(66), E(66), 'card', 'flash', fn=card_star)
    add(S(67), E(68), 'card', 'zoom', fn=lambda c, t, a, b: card_1929(c, t, a, b, 67))
    ov(lambda c, t: clipping(c, t, Wd(67, 'कार', 13) - .2, E(67) - .1, 'She never shared her father\'s passion for automobiles and never owned an automobile.', 'en.wikipedia.org · Mercédès Jellinek', 'never owned an automobile', y=H * .3, width=1100, size=42))
    split(69, [(1, 'framed', 'flash', dict(key='bertha95', side='center', maxh=900))])
    ov(lambda c, t: bigword(c, t, S(69) + .3, E(69), '95 साल', W * .8, H * .5, 140, GOLD))
    add(S(70), E(70), 'card', 'fade', fn=card_dark)
    ov(lambda c, t: clipping(c, t, S(70) + 4.0, E(70) - .2, '...in 1944, almost half of its 63,610 employees were forced labourers, prisoners of war, or concentration-camp detainees.', 'en.wikipedia.org · Mercedes-Benz (company\'s own statement)', 'almost half of its 63,610 employees', width=1250, size=44, rot=-1))
    split(71, [(5, 'full', 'zoom', dict(key='modern_road', z0=1.05, z1=1.16)), (5, 'full', 'cut', dict(key='route_sign', z0=1.02, z1=1.1))])
    ov(lambda c, t: counter(c, t, S(71) + .3, S(71) + 4.6, 0, 1801291, intl, label='कारें · 2025', size=130))
    mont = [('karl', 'railway1840'), ('mother_boy', None), ('bertha', None), ('maybach', None), (MGIRL, None)]
    tws = [S(72), Wd(72, 'माँ'), Wd(72, 'पत्नी'), Wd(72, 'अनाथ'), Wd(72, 'बच्ची'), E(72)]
    for k_, (key, _) in enumerate(mont):
        kind = 'full' if key in AI else 'framed'
        kw = dict(key=key, z0=1.04, z1=1.14) if kind == 'full' else dict(key=key, side='center', maxh=880)
        add(tws[k_], tws[k_ + 1], kind, 'flash' if k_ else 'whip', **kw); IMP.append(tws[k_])
    split(73, [(3, 'full', 'flash', dict(key='crowd1885', z0=1.25, z1=1.3, bw=True)), (4, 'full', 'zoom', dict(key='modern_road', z0=1.2, z1=1.05))])
    add(S(74), END, 'card', 'whip', fn=card_end)
    # chapter cards
    CH = {2: ('I', 'गरीब लड़का', '1844 – 1864'), 3: ('II', 'नाकामी और Bertha', '1864 – 1872'), 4: ('III', 'इंजन', '1872 – 1883'), 5: ('IV', 'पहली कार', '1883 – 1886'),
          6: ('V', 'कोई ख़रीदार नहीं', '1886 – 1888'), 7: ('VI', 'Bertha का सफ़र', '1888'), 8: ('VII', 'अनाथ, दुश्मन और एक नाम', '1890 – 1903'), 9: ('VIII', 'Mercedes-Benz', '1903 – आज')}
    for p, (rn, title, yrs) in CH.items():
        i0 = next(k for k, b in enumerate(BEATS) if b['part'] == p); t0 = S(i0) - .9
        ov(lambda c, t, t0=t0, rn=rn, title=title, yrs=yrs: chapter(c, t, t0, rn, title, yrs))
    SH.sort(key=lambda s: s[0])
    for k in range(len(SH) - 1): SH[k][1] = SH[k + 1][0]   # no gaps
    SH[-1][1] = END

def two_photos(c, t, a, b, k1, k2, n1, n2):
    parchment_bg(c)
    for key, x, lab, d in ((k1, W * .3, n1, 0), (k2, W * .7, n2, .35)):
        if t < a + d: continue
        kk = back((t - a - d) / .4); c.save(); c.translate(x, H / 2 - 30); c.scale(.85 + .15 * kk, .85 + .15 * kk)
        x0, y0, fw, fh = framed_rect(key, 0, 0, 600, 740); draw_photo_card(c, key, x0, y0, fw, fh, 1.03 + .05 * ease((t - a) / (b - a)), rot=(-2 if x < W / 2 else 2))
        text(c, lab, 0, y0 + fh + 64, font('mont', 44), '#FFFFFF', 255, 3, shadow=8); c.restore()

def chapter(c, t, t0, rn, title, yrs, dur=2.6):
    e = env(t, t0, t0 + dur, .25, .35)
    if not e: return
    c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col('#0B0805', 170 * e)))
    k = eout((t - t0) / .6)
    text(c, rn, W / 2, H / 2 - 40, font('cinzel', int(170 - 20 * k)), GOLD, 255 * e, 6, shadow=14)
    c.drawLine(W / 2 - 300 * k, H / 2 + 10, W / 2 + 300 * k, H / 2 + 10, skia.Paint(AntiAlias=True, Color=col(GOLD, 220 * e), StrokeWidth=3))
    htext(c, title, W / 2, H / 2 + 90, 76, '#FFFFFF', 255 * e, shadow=10)
    text(c, yrs, W / 2, H / 2 + 185, font('pop', 36), CREAM, 255 * e, 6)

# ================================================================= frame composition
def draw_shot(c, sh, t):
    a, b, kind, kw, _ = sh
    if kind == 'full': k = dict(kw); key = k.pop('key'); draw_full(c, key, t, a, b, **k)
    elif kind == 'framed': k = dict(kw); key = k.pop('key'); draw_framed(c, key, t, a, b, **k)
    elif kind == 'card': kw['fn'](c, t, a, b)
    elif kind == 'map': draw_map(c, t, a, b, **kw)

def draw_map(c, t, a, b, v0, v1, hi=('Germany',), hi2=(), pins=(), route=None, hop=None, hop_t=None, line=None, dim=False):
    u = (t - a) / max(.1, b - a); view = MAPS.view_at(v0, v1, min(1, u * 1.35))
    MAPS.draw(c, view, hi, hi2)
    if route:
        pts, ra, rb = route
        if isinstance(ra, (list, tuple)):   # keyframed: ra = arrival time at each point
            for k_, (lo, la) in enumerate(pts):   # ghost town dots
                x, y = MAPS.to_screen(view, lo, la); c.drawCircle(x, y, 6, skia.Paint(AntiAlias=True, Color=col(CREAM, 150)))
            if t >= ra[0]:
                k_ = max(j for j in range(len(ra)) if ra[j] <= t)
                if k_ >= len(pts) - 1: MAPS.route(c, view, pts, 1.0, car=False)
                else:
                    f = ease((t - ra[k_]) / (ra[k_ + 1] - ra[k_])); p0, p1 = pts[k_], pts[k_ + 1]
                    head = (p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f)
                    MAPS.route(c, view, list(pts[:k_ + 1]) + [head], 1.0)
        else: MAPS.route(c, view, pts, (t - ra) / (rb - ra))
    if hop:
        ha, hb = hop_t; MAPS.route(c, view, hop, (t - ha) / (hb - ha), color=GOLD, car=False, width=5)
    if line:
        p1, p2, lt, lab = line; uu = ease((t - lt) / .8)
        if uu > 0:
            x1, y1 = MAPS.to_screen(view, *p1); x2, y2 = MAPS.to_screen(view, *p2)
            c.drawLine(x1, y1, x1 + (x2 - x1) * uu, y1 + (y2 - y1) * uu, skia.Paint(AntiAlias=True, Color=col(GOLD), StrokeWidth=5, PathEffect=skia.DashPathEffect.Make([18, 12], 0)))
            if uu >= 1: text(c, lab, (x1 + x2) / 2 - 40, (y1 + y2) / 2, font('mont', 56), GOLD, 255 * ease((t - lt - .8) / .3), 3, 'right', shadow=10)
    for city, t0, lab, sub in pins:
        lon, lat = CITY[city]; side = -1 if city in ('Vienna', 'Paris', 'Pforzheim', 'Bauschlott', 'Bruchsal') and v1 in (V['JOBS'], V['ROUTE'], V['PARIS']) else 1
        MAPS.pin(c, view, lon, lat, lab, t, t0, sub=sub, side=side if city not in ('Vienna',) else -1)
    if dim: pass
    text(c, 'MAP: PRESENT-DAY BORDERS · NATURAL EARTH', 40, H - 30, font('pop', 18), CREAM, 120, 2, 'left')

def tag_for(sh):
    kind, kw = sh[2], sh[3]
    key = kw.get('key')
    if kind in ('full', 'framed') and key:
        if key in AI: return 'AI ILLUSTRATION · चित्रण'
        return credit_of(ALIAS.get(key, key))
    return None

def frame(c, t):
    idx = max(0, next((k for k, s in enumerate(SH) if s[0] <= t < s[1]), len(SH) - 1))
    cur = SH[idx]
    c.save(); z = 1.0; sx = sy = 0.0
    for ti in IMP:
        d = t - ti
        if 0 <= d < .32:
            z += .06 * (1 - eout(d / .32)); r = np.random.default_rng(int(t * 1000)); amp = 14 * (1 - d / .32)
            sx += r.uniform(-amp, amp); sy += r.uniform(-amp, amp)
    c.translate(W / 2 + sx, H / 2 + sy); c.scale(z, z); c.translate(-W / 2, -H / 2)
    draw_shot(c, cur, t)
    kind = cur[4]; d = t - cur[0]; TD = {'zoom': .4, 'whip': .32, 'fade': .6, 'flash': 0, 'cut': 0}
    if idx > 0 and kind in TD and d < TD[kind]:
        prev = SH[idx - 1]; u = ease(d / TD[kind])
        if kind in ('zoom', 'fade'):
            c.saveLayerAlpha(None, int(255 * (1 - u)))
            if kind == 'zoom': c.translate(W / 2, H / 2); c.scale(1 + .35 * u, 1 + .35 * u); c.translate(-W / 2, -H / 2)
            draw_shot(c, prev, t); c.restore()
        elif kind == 'whip':
            blur = skia.Paint(); blur.setImageFilter(skia.ImageFilters.Blur(70 * (1 - abs(.5 - u) * 2) + 2, 0))
            c.saveLayer(None, blur); c.clear(skia.ColorBLACK)
            c.save(); c.translate(-W * u, 0); draw_shot(c, prev, t); c.restore()
            c.save(); c.translate(W * (1 - u), 0); draw_shot(c, cur, t); c.restore()
            c.restore()
    c.restore()
    if cur[2] == 'full': scrim_bottom(c, 150)
    if kind == 'flash' and d < .18: flash(c, t, cur[0])
    for ft in FL: flash(c, t, ft, .15)
    for a, b in GL: glitch(c, t, a, b)
    overlays(c, t, .8 if cur[2] != 'map' else .3)
    tg = tag_for(cur)
    if tg and d > .3 and cur[1] - t > .2: pill(c, tg, 36, H - 34, 18, 150)
    for f in OV: f(c, t)
    if t < .5: c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col('#000000', 255 * (1 - t / .5))))
    if t > END - .8: c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=col('#000000', 255 * ease((t - (END - .8)) / .8))))

def setup():
    global MAPS
    for k in AI: prep(k, f'media/ai/{k}.png', 'ai')
    for k, p in REAL.items():
        if os.path.exists(os.path.join(D, p)) and os.path.getsize(os.path.join(D, p)) > 5000: prep(k, p, 'photo', bw=True)
    for k in AI + list(REAL):   # QA fallback: alias anything not yet available
        if k not in IMG:
            src = 'motorwagen_ill' if k in REAL else 'crowd1885'
            IMG[k] = IMG[src]; BG[k] = BG[src]; BW[k] = BW.get(src, IMG[src]); MISSING.add(k); ALIAS[k] = src
    if MISSING: print('MISSING (aliased):', sorted(MISSING), flush=True)
    MAPS = Map(); build()

def render(out, t0=0, t1=None, stills=None):
    setup(); t1 = END if t1 is None else t1; surf = skia.Surface(W, H); c = surf.getCanvas()
    if stills:
        os.makedirs(os.path.dirname(out), exist_ok=True)
        for t in stills:
            c.clear(skia.ColorBLACK); frame(c, t); surf.makeImageSnapshot().save(f'{out}_{t:06.1f}.png', skia.kPNG)
        return
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    for n in range(int(round(t0 * FPS)), int(round(t1 * FPS))):
        t = n / FPS; c.clear(skia.ColorBLACK); frame(c, t)
        p.stdin.write(surf.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType).tobytes())
        if n % 300 == 0: print(f'{t:.1f}s', flush=True)
    p.stdin.close(); p.wait()

if __name__ == '__main__':
    a = sys.argv
    if len(a) > 1 and a[1] == 'stills': render(os.path.join(D, 'qa', 's'), stills=[float(x) for x in a[2:]])
    elif len(a) > 1 and a[1] == 'seg':
        n, k = int(a[2]), int(a[3]); setup_end = json.load(open(os.path.join(D, 'beats.json')))[-1]['end'] + 1.6
        seg = setup_end / k; render(os.path.join(D, f'seg_{n}.mp4'), round(seg * n * FPS) / FPS, round(seg * (n + 1) * FPS) / FPS)
    else: render(os.path.join(D, 'video.mp4'))
