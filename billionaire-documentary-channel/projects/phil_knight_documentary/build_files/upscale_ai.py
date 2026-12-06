"""Upscale AI stills 2x (Lanczos + unsharp mask + fine grain) so zoom-ins stay crisp: media/ai/*.png -> media/ai/up/*.jpg"""
import os, glob, numpy as np
from PIL import Image, ImageFilter, ImageEnhance
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'media', 'ai'); os.makedirs(os.path.join(D, 'up'), exist_ok=True)
rng = np.random.default_rng(3)
for p in sorted(glob.glob(os.path.join(D, '*.png'))):
    out = os.path.join(D, 'up', os.path.basename(p)[:-4] + '.jpg')
    if os.path.exists(out) or 'test_' in p: continue
    im = Image.open(p).convert('RGB'); im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=2.2, percent=90, threshold=2))
    im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.06)).enhance(1.04)
    a = np.asarray(im).astype(np.float32); a += rng.normal(0, 3.2, a.shape[:2])[..., None]
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(out, quality=93); print('up', os.path.basename(out))
