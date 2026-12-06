"""Render the two parchment maps (consistency bible §5.2) as short MP4 clips with the Complete History Studio atlas."""
import sys, os, math, subprocess
sys.path.insert(0, '/root/.claude/skills/complete-history-studio/engine')
import skia
from doc import ParchmentMap, grain, text, fp, ink, fade, K, ease, W, H, SERIF, CINZEL, ITALIC, INK

BRONZE, WAX, BROWN, GOLD = '#A8743A', '#6B1E1E', '#3B2A1E', '#C2A25A'
FPS = 30
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'media')


def compass(c, cx, cy, r, a=1.0):
    for ang, L in ((0, r), (90, r), (180, r), (270, r), (45, r * .55), (135, r * .55), (225, r * .55), (315, r * .55)):
        t_ = math.radians(ang - 90); s_ = t_ + math.pi / 2; w = r * .12
        p = skia.Path(); p.moveTo(cx + L * math.cos(t_), cy + L * math.sin(t_))
        p.lineTo(cx + w * math.cos(s_), cy + w * math.sin(s_)); p.lineTo(cx - w * math.cos(s_), cy - w * math.sin(s_)); p.close()
        c.drawPath(p, fp(BROWN, 230 * a))
    c.drawCircle(cx, cy, r * .15, fp('#EFE6D2', 255 * a)); c.drawCircle(cx, cy, r * .15, ink(2, BROWN, 255 * a))
    text(c, 'N', cx, cy - r - 14, 30, CINZEL, BROWN, 'center', 255 * a)


def wax_pin(c, x, y, r, a):
    pts = [(x + (r + (3 if i % 2 else 0)) * math.cos(i * math.pi / 12), y + (r + (3 if i % 2 else 0)) * math.sin(i * math.pi / 12)) for i in range(24)]
    p = skia.Path(); p.moveTo(*pts[0])
    for q in pts[1:]: p.lineTo(*q)
    p.close(); c.drawPath(p, fp(WAX, 245 * a)); c.drawCircle(x, y, r * .6, ink(2, '#9A4A44', 220 * a))


def render(name, box, cam, routes, pins, labels, heading, sub, dur):
    m = ParchmentMap(*box)
    zf = min(W / m.at.width, H / m.at.height)
    cam = [(t_, lo, la, zf * zz) for (t_, lo, la, zz) in cam]
    world_layers = [m.route(pts, t0, d, color=BRONZE, width=10) for pts, t0, d in routes]
    proc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                             '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', os.path.join(OUT, name)], stdin=subprocess.PIPE)
    surf = skia.Surface(W, H)
    for f in range(int(dur * FPS)):
        t = f / FPS; c = surf.getCanvas(); c.clear(skia.ColorWHITE)
        cx, cy, z = m.camera(cam, t)
        c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-cx, -cy)
        m.draw_base(c, z)
        for L in world_layers: L(c, t, z)
        m.draw_top(c, z); c.restore()
        proj = lambda lo, la: ((m.xy(lo, la)[0] - cx) * z + W / 2, (m.xy(lo, la)[1] - cy) * z + H / 2)
        for (nm, lo, la, t0, dx, dy) in pins:
            a = fade(t, t0, None, .5, .5)
            if a <= 0: continue
            x, y = proj(lo, la); wax_pin(c, x, y, 16, a)
            text(c, nm, x + dx, y + dy, 40, CINZEL, BROWN, 'left' if dx >= 0 else 'right', 255 * a, 4, 700)
        for (nm, lo, la, t0, size) in labels:
            a = fade(t, t0, None, .8, .5) * .8
            if a <= 0: continue
            x, y = proj(lo, la); text(c, nm, x, y, size, CINZEL, '#6B5638', 'center', 255 * a, size * .3)
        a = fade(t, .2, None, .8, .5)
        text(c, heading, 96, 140, 64, CINZEL, BROWN, 'left', 255 * a, 6, 700)
        c.drawLine(98, 165, 98 + 520 * ease(K(t, .4, 1.0)), 165, ink(2, BRONZE, 230 * a))
        text(c, sub, 96, 215, 40, ITALIC, '#6B5638', 'left', 255 * a)
        compass(c, W - 170, H - 190, 80, fade(t, .3, None, .8, .5))
        grain(c, t)
        proc.stdin.write(surf.makeImageSnapshot().tobytes())
    proc.stdin.close(); proc.wait(); print('wrote', name)


# Map 1 - Chapter I: Portland (born 1938) -> Eugene (University of Oregon) -> Stanford (MBA 1962) -> across the Pacific to Kobe
render('map1_westcoast.mp4', (-138, 34.0, -107, 49.0),
       cam=[(0, -124.2, 41.4, 1.22), (10, -124.4, 41.4, 1.28)],
       routes=[([(-122.68, 45.52), (-123.2, 44.9), (-123.09, 44.05)], 1.4, 1.4),
               ([(-123.09, 44.05), (-122.9, 41.0), (-122.17, 37.43)], 3.2, 1.8),
               ([(-122.17, 37.43), (-125.0, 37.9), (-130.4, 38.6)], 5.6, 2.2)],
       pins=[('PORTLAND · 1938', -122.68, 45.52, .6, 30, 12), ('EUGENE · UNIV. OF OREGON', -123.09, 44.05, 2.5, 30, 12),
             ('STANFORD · 1962', -122.17, 37.43, 4.8, 30, 12)],
       labels=[('PACIFIC OCEAN', -130.0, 43.0, 1.0, 44), ('TO KOBE, JAPAN', -129.6, 39.4, 7.2, 40)],
       heading='WHERE IT BEGAN', sub='Portland, Eugene, Stanford, then Japan', dur=10)

# Map 2 - Chapter III: the supply line. Every shoe Blue Ribbon sold came from Onitsuka in Kobe.
render('map2_kobe.mp4', (123, 28, 150, 42),
       cam=[(0, 136.8, 35.3, 1.55), (9, 136.9, 35.3, 1.62)],
       routes=[([(135.19, 34.69), (137.8, 33.6), (141.5, 34.1), (145.6, 35.0)], 2.0, 2.6)],
       pins=[('KOBE · ONITSUKA', 135.19, 34.69, .6, -30, -14)],
       labels=[('JAPAN', 138.6, 36.6, .8, 60), ('PACIFIC OCEAN', 141.0, 31.6, 1.2, 44), ('TO PORTLAND, OREGON', 143.2, 33.2, 4.6, 36)],
       heading='THE SUPPLY LINE', sub='Every shoe Blue Ribbon sold was made by Onitsuka', dur=9)
