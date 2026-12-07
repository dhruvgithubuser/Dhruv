"""Depth maps for the 2.5D parallax in long02.py (Depth-Anything-V2-Small, CPU, ~5 s per plate).
usage: python depth_maps.py WORKDIR   -> WORKDIR/media/depth/<key>.png (8-bit, near = white)"""
import os, sys, glob, numpy as np
os.environ.setdefault('HF_HUB_DISABLE_XET', '1')
from transformers import pipeline
from PIL import Image
WD = sys.argv[1]; out = os.path.join(WD, 'media/depth'); os.makedirs(out, exist_ok=True)
srcs = sorted(glob.glob(os.path.join(WD, 'media/ai/p??.png'))) + ['/root/FinanceStudio/bu_short01/media/ai/s1.png', '/root/FinanceStudio/bu_short01/media/ai/s7.png']
pipe = pipeline('depth-estimation', model='depth-anything/Depth-Anything-V2-Small-hf', device='cpu')
for p in srcs:
    k = os.path.basename(p)[:-4]; o = os.path.join(out, k + '.png')
    if os.path.exists(o): continue
    im = Image.open(p).convert('RGB'); d = pipe(im)['predicted_depth'].squeeze().numpy()
    d = (d - np.percentile(d, 1)) / (np.percentile(d, 99) - np.percentile(d, 1) + 1e-6)
    Image.fromarray((np.clip(d, 0, 1) * 255).astype('uint8')).resize(im.size, Image.BICUBIC).save(o); print(k, flush=True)
print('DONE')
