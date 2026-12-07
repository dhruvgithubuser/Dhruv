"""W1 thumbnail, 1280x720: 2D illustration with text. Tractor (left) -> wedge supercar (right), Ferruccio as a sticker
cut-out (from plate p23 using its depth map), text "ट्रैक्टर से SUPERCAR". Same plates as the film; no logos, no photos.
usage: python thumb_w1.py WORKDIR OUT.jpg [variant]"""
import os, sys, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageChops
WD = sys.argv[1]; OUT = sys.argv[2]; VAR = sys.argv[3] if len(sys.argv) > 3 else 'a'
TW, TH = 1280, 720
HF = '/root/FinanceStudio/fonts/'; FD2 = '/root/.claude/skills/clipper/assets/fonts/'
CREAM, CRIMSON, CHAR, SKY, ROYAL = (245, 235, 221), (230, 57, 70), (32, 33, 36), (77, 168, 218), (47, 111, 237)
ai = lambda k: Image.open(os.path.join(WD, 'media/ai', k + '.png')).convert('RGB')
dep = lambda k: Image.open(os.path.join(WD, 'media/depth', k + '.png')).convert('L')

def fit(im, w, h, fx=.5, fy=.5, z=1.0):
    k = max(w / im.width, h / im.height) * z; im = im.resize((int(im.width * k) + 1, int(im.height * k) + 1), Image.LANCZOS)
    x = int((im.width - w) * fx); y = int((im.height - h) * fy); return im.crop((x, y, x + w, y + h))
def pop(im, sat=1.15, con=1.08): return ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(sat)).enhance(con)

# background: diagonal split
left = pop(fit(ai('p16'), TW, TH, .5, .6, 1.0)); left.paste(pop(fit(ai('p16'), 980, TH, .5, .62, 1.05)), (-170, 0)); right = pop(fit(ai('p52' if VAR == 'a' else 'p43'), TW, TH, .55, .62, 1.15))
mask = Image.new('L', (TW, TH), 0); ImageDraw.Draw(mask).polygon([(TW * .58, 0), (TW, 0), (TW, TH), (TW * .42, TH)], fill=255)
bg = Image.composite(right, left, mask)
d = ImageDraw.Draw(bg); d.line([(TW * .58, 0), (TW * .42, TH)], fill=CREAM, width=14)
vg = Image.new('L', (TW, TH), 0); ImageDraw.Draw(vg).ellipse((-200, -160, TW + 200, TH + 160), fill=255)
vg = vg.filter(ImageFilter.GaussianBlur(120)); bg = Image.composite(bg, ImageEnhance.Brightness(bg).enhance(.55), vg)

# Ferruccio sticker from p23 (depth: near = white)
src = ai('p23'); dm = np.asarray(dep('p23').resize(src.size), np.float32) / 255
m = (dm > .52).astype(np.uint8); m[:, : int(src.width * .40)] = 0; m[int(src.height * .93):, :] = 0
n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8); big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); m = (lab == big).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
x0, y0, w0, h0 = cv2.boundingRect(m)
cut = Image.fromarray(np.dstack([np.asarray(src), (m * 255).astype(np.uint8)]), 'RGBA').crop((x0, y0, x0 + w0, y0 + h0))
cut = pop(cut.convert('RGB')).convert('RGBA'); cut.putalpha(Image.fromarray((m[y0:y0 + h0, x0:x0 + w0] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)))
sc = 600 / cut.height; cut = cut.resize((int(cut.width * sc), 600), Image.LANCZOS)
a = cut.split()[3]; ring = a.filter(ImageFilter.MaxFilter(17))
sticker = Image.new('RGBA', cut.size, CREAM + (0,)); sticker.putalpha(ring)
shadow = Image.new('RGBA', cut.size, (0, 0, 0, 0)); shadow.putalpha(ring.point(lambda v: v * .6)); shadow = shadow.filter(ImageFilter.GaussianBlur(16))
px, py = int(TW * .6 - cut.width * .5), TH - cut.height + 6
canvas = bg.convert('RGBA')
canvas.alpha_composite(shadow, (px + 14, py + 14)); canvas.alpha_composite(sticker, (px, py)); canvas.alpha_composite(cut, (px, py))

# text
d = ImageDraw.Draw(canvas)
fh = ImageFont.truetype(HF + 'Mukta-ExtraBold.ttf', 132, layout_engine=ImageFont.Layout.RAQM)
fe = ImageFont.truetype(FD2 + 'Montserrat-Black.ttf', 108)
def boxed(xy, s, font, fill, box, pad=(26, 8), stroke=0, rot=0):
    l, t, r, b = d.textbbox((0, 0), s, font=font, stroke_width=stroke); w, h = r - l, b - t
    layer = Image.new('RGBA', (w + pad[0] * 2 + 20, h + pad[1] * 2 + 34), (0, 0, 0, 0)); ld = ImageDraw.Draw(layer)
    if box: ld.rounded_rectangle((10, 10, 10 + w + pad[0] * 2, 10 + h + pad[1] * 2 + 14), 18, fill=box)
    ld.text((10 + pad[0] - l, 10 + pad[1] - t + 6), s, font=font, fill=fill, stroke_width=stroke, stroke_fill=CHAR)
    layer = layer.rotate(rot, expand=True, resample=Image.BICUBIC)
    sh = Image.new('RGBA', layer.size, (0, 0, 0, 0)); sh.putalpha(layer.split()[3].point(lambda v: v * .55)); sh = sh.filter(ImageFilter.GaussianBlur(10))
    canvas.alpha_composite(sh, (xy[0] + 8, xy[1] + 10)); canvas.alpha_composite(layer, xy)
boxed((26, 18), 'ट्रैक्टर से', fh, CREAM, None, stroke=10, rot=2)
sw_ = d.textbbox((0, 0), 'SUPERCAR', font=fe)[2] + 90
boxed((TW - sw_ - 40, TH - 215), 'SUPERCAR', fe, (255, 255, 255), CRIMSON, rot=-3)
canvas.convert('RGB').save(OUT, quality=92); print('ok', OUT)
