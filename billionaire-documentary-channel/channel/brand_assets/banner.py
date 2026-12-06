"""Billionaires Unfold YouTube banner (2560x1440). Text lives inside the 1546x423 centre safe area.
usage: python banner.py media/ai/banner_a.png out.png"""
import sys, math, os
import numpy as np, skia
from PIL import Image, ImageFilter, ImageEnhance

W, H = 2560, 1440
SX0, SY0, SW, SH = (W - 1546) // 2, (H - 423) // 2, 1546, 423          # mobile safe area
FD = '/root/.claude/skills/finance-documentary-studio/assets/fonts/'
FD2 = '/root/.claude/skills/clipper/assets/fonts/'
TF = {k: skia.Typeface.MakeFromFile(p) for k, p in dict(cinzel=FD + 'Cinzel-Variable.ttf', mont=FD2 + 'Montserrat-Black.ttf',
      ital=FD + 'CormorantGaramond-Italic-Variable.ttf', pop=FD2 + 'Poppins-Bold.ttf').items()}
GOLD, GOLD2, CRIMSON, NAVY, WHITE = '#E7C26A', '#C9A55A', '#E63946', '#1D3557', '#FFFFFF'

def col(h, a=255): h = h.lstrip('#'); return skia.Color(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), int(a))
def font(tf, size, wght=None):
    f = skia.Font(TF[tf], size)
    if wght:
        try:
            pos = skia.FontArguments.VariationPosition([skia.FontArguments.VariationPosition.Coordinate(skia.FourByteTag('wght'), wght)])
            f = skia.Font(TF[tf].makeClone(skia.FontArguments().setVariationDesignPosition(pos)), size)
        except Exception: pass
    f.setEdging(skia.Font.Edging.kAntiAlias); return f
def tw(s, f, track=0): return f.measureText(s) + track * max(0, len(s) - 1)
def text(c, s, x, y, f, h, a=255, track=0, align='left', shadow=0):
    w = tw(s, f, track); x0 = x - w / 2 if align == 'center' else x - w if align == 'right' else x
    if shadow:
        p = skia.Paint(AntiAlias=True, Color=col('#000000', 160)); p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, shadow))
        xx = x0
        for ch in s: c.drawString(ch, xx + 4, y + 6, f, p); xx += f.measureText(ch) + track
    p = skia.Paint(AntiAlias=True, Color=col(h, a)); xx = x0
    for ch in s: c.drawString(ch, xx, y, f, p); xx += f.measureText(ch) + track
    return w

def seal(c, cx, cy, r):
    """gold wax-seal medallion with the BU monogram"""
    pts = []
    for i in range(48):
        rr = r * (1.0 + (.045 if i % 2 else 0)); a = i / 48 * 2 * math.pi; pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    path = skia.Path(); path.moveTo(*pts[0]); [path.lineTo(*p) for p in pts[1:]]; path.close()
    sh = skia.Paint(AntiAlias=True, Color=col('#000000', 150)); sh.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 18))
    c.save(); c.translate(8, 14); c.drawPath(path, sh); c.restore()
    g = skia.GradientShader.MakeRadial((cx - r * .35, cy - r * .4), r * 1.6, [col('#FFF1C4'), col(GOLD), col('#9C7A33')], [0, .45, 1])
    p = skia.Paint(AntiAlias=True); p.setShader(g); c.drawPath(path, p)
    for rr, wdt in ((r * .86, 5), (r * .78, 2)):
        q = skia.Paint(AntiAlias=True, Color=col('#7A5C22', 230), Style=skia.Paint.kStroke_Style, StrokeWidth=wdt); c.drawCircle(cx, cy, rr, q)
    f = font('cinzel', r * .78, 800)
    text(c, 'BU', cx + 3, cy + r * .28 + 4, f, '#FFF3D0', 120, 4, 'center')
    text(c, 'BU', cx, cy + r * .28, f, '#5A4218', 255, 4, 'center')

def main(src, out, zoom=1.0, fx=.5, shoe=None):
    im = Image.open(src).convert('RGB')
    s = max(W / im.width, H / im.height) * zoom; im = im.resize((int(im.width * s) + 1, int(im.height * s) + 1), Image.LANCZOS)
    x = int(min(max(fx * im.width - W / 2, 0), im.width - W)); y = (im.height - H) // 2; im = im.crop((x, y, x + W, y + H))
    im = ImageEnhance.Color(im).enhance(1.08); im = im.filter(ImageFilter.UnsharpMask(2, 70, 2))
    arr = np.asarray(im).astype(np.float32)
    surf = skia.Surface(W, H); c = surf.getCanvas()
    c.drawImage(skia.Image.fromarray(np.dstack([arr, np.full((H, W), 255, np.float32)]).astype(np.uint8), colorType=skia.kRGBA_8888_ColorType), 0, 0)
    # soften + darken the centre band so text reads on any background
    band = skia.GradientShader.MakeLinear([(0, SY0 - 220), (0, SY0 + SH + 220)], [col('#000000', 0), col('#0B0A12', 165), col('#0B0A12', 165), col('#000000', 0)], [0, .3, .7, 1])
    p = skia.Paint(); p.setShader(band); c.drawRect(skia.Rect(0, SY0 - 220, W, SY0 + SH + 220), p)
    vg = skia.GradientShader.MakeRadial((W / 2, H / 2), W * .75, [col('#000000', 0), col('#000000', 140)], [.5, 1])
    p = skia.Paint(); p.setShader(vg); c.drawRect(skia.Rect(0, 0, W, H), p)
    if shoe:   # product hero on the right, outside the phone safe area (shows on desktop and TV)
        sh_im = Image.open(shoe).convert('RGBA'); SHH = 300; k = SHH / sh_im.height; sh_im = sh_im.resize((int(sh_im.width * k), SHH), Image.LANCZOS)
        si = skia.Image.fromarray(np.asarray(sh_im), colorType=skia.kRGBA_8888_ColorType)
        bx = W - sh_im.width - 60; by = H / 2 - 110
        g = skia.GradientShader.MakeRadial((bx + sh_im.width / 2, by + SHH / 2), 330, [col('#F3D27A', 120), col('#F3D27A', 0)], [0, 1])
        gp = skia.Paint(); gp.setShader(g); c.drawCircle(bx + sh_im.width / 2, by + SHH / 2, 330, gp)
        c.drawImage(si, bx, by)
        c.save(); c.translate(0, by * 2 + SHH * 2 + 6); c.scale(1, -1); rp = skia.Paint(); rp.setAlphaf(.22); c.drawImage(si, bx, by, skia.SamplingOptions(), rp); c.restore()
    # layout inside the safe area: seal on the left, text block to its right
    r = 150; cx = SX0 + r + 20; cy = SY0 + SH / 2
    seal(c, cx, cy, r)
    tx = cx + r + 60
    ft = font('mont', 112); title = 'BILLIONAIRES UNFOLD'
    while tw(title, ft, 4) > SX0 + SW - tx - 10: ft = font('mont', ft.getSize() - 4)
    text(c, 'BILLIONAIRES', tx, SY0 + 150, ft, WHITE, 255, 4, shadow=10)
    wb = tw('BILLIONAIRES ', ft, 4); text(c, 'UNFOLD', tx + wb, SY0 + 150, ft, GOLD, 255, 4, shadow=10)
    text(c, 'Before the billions, there was a story.', tx + 4, SY0 + 236, font('ital', 64, 500), '#F6EBD6', 255, 1, shadow=8)
    fp = font('pop', 34); lab = 'NEW DOCUMENTARY EVERY SATURDAY'; pw = tw(lab, fp, 3) + 70
    c.drawRoundRect(skia.Rect(tx, SY0 + 290, tx + pw, SY0 + 360), 35, 35, skia.Paint(AntiAlias=True, Color=col(CRIMSON)))
    text(c, lab, tx + 35, SY0 + 337, fp, WHITE, 255, 3)
    surf.makeImageSnapshot().save(out, skia.kPNG)
    # preview: how it looks on a phone (safe area only) and on desktop
    full = Image.open(out); full.crop((SX0, SY0, SX0 + SW, SY0 + SH)).save(out.replace('.png', '_mobile_preview.png'))
    print('wrote', out)

if __name__ == '__main__':
    a = sys.argv; main(a[1], a[2], float(a[3]) if len(a) > 3 else 1.0, float(a[4]) if len(a) > 4 else .5, a[5] if len(a) > 5 else None)
