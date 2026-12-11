"""Crop the real archival images to 9:16 motion-still frames (1080x1920 PNG) for scripts/parallax.py.

    python3 scripts/prep-real.py <src_dir> <out_dir>

Each shot: (source file, centre x, centre y, scale). Scale 1 = the largest 9:16 crop the image allows; smaller = tighter.
Sources: public-domain paintings, an illustration and a map from Wikimedia Commons (see output/research-script-sceneplan.md).
"""
import sys
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps

SHOTS = {
    "e01_battle":   ("plassey_battle.jpg", 0.42, 0.53, 0.93),
    "e01_meeting":  ("clive_mirjafar.jpg", 0.40, 0.55, 1.00),
    "e02_house":    ("eihouse.jpg", 0.60, 0.50, 1.00),
    "e04_clive":    ("clive_dance.jpg", 0.50, 0.42, 1.00),
    "e04_elephant": ("clive_mirjafar.jpg", 0.55, 0.38, 0.85),
    "e05_mirjafar": ("clive_mirjafar.jpg", 0.62, 0.55, 0.80),
    "e06_battle":   ("plassey_battle.jpg", 0.70, 0.53, 0.93),
    "e08_diwani":   ("diwani.jpg", 0.55, 0.50, 1.00),
    "e11_house":    ("eihouse.jpg", 0.42, 0.55, 0.90),
}


def crop(im, cx, cy, s):
    w, h = im.size
    ch = min(h, w * 16 / 9) * s
    cw = ch * 9 / 16
    x0 = min(max(0, cx * w - cw / 2), w - cw)
    y0 = min(max(0, cy * h - ch / 2), h - ch)
    return im.crop((round(x0), round(y0), round(x0 + cw), round(y0 + ch)))


def main():
    src, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    for name, (f, cx, cy, s) in SHOTS.items():
        p = src / f
        if not p.exists():
            print("missing", f); continue
        im = ImageOps.exif_transpose(Image.open(p)).convert("RGB")
        c = crop(im, cx, cy, s)
        c = c.resize((1080, 1920), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 50, 2))
        c.save(out / f"{name}.png")
        print(name, f, c.size, "from", im.size, "crop", round(1080 / (c.size[0] and crop(im, cx, cy, s).size[0]), 2), "x upscale")


if __name__ == "__main__":
    main()
