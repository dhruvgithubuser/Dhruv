"""Crop the real archival images to 9:16 motion-still frames (1080x1920 PNG) for scripts/parallax.py.

    python3 scripts/prep-real.py <src_dir> <out_dir>

Each shot: (source file, centre x, centre y, scale). Scale 1 = the largest 9:16 crop the image allows; smaller = tighter.
Sources are public-domain images from Wikimedia Commons (see output/research-script-sceneplan.md for the list).
"""
import sys
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps

SHOTS = {
    "r01_prince":   ("prince1878.jpg", 0.50, 0.42, 1.00),
    "r01_painting": ("princedeath.jpg", 0.46, 0.55, 1.00),
    "r01_warriors": ("zulusoldiers1882.jpg", 0.40, 0.44, 0.90),
    "r02_tuileries": ("tuileries.jpg", 0.55, 0.50, 1.00),
    "r02_family":   ("family1858.jpg", 0.50, 0.50, 1.00),
    "r03_sedan":    ("sedan.jpg", 0.55, 0.50, 1.00),
    "r03_exile":    ("exile1872.jpg", 0.50, 0.50, 1.00),
    "r04_young":    ("prince1870.jpg", 0.50, 0.40, 1.00),
    "r05_map":      ("zulumap1879.jpg", 0.45, 0.45, 0.90),
    "r05_eugenie":  ("eugenie1880.jpg", 0.50, 0.50, 1.00),
    "r06_campaign": ("campaign1879.jpg", 0.50, 0.45, 1.00),
    "r06_carey":    ("carey.jpg", 0.45, 0.45, 1.00),
    "r06_kraal":    ("zulusoldiers1882.jpg", 0.80, 0.44, 0.90),
    "r07_horse":    ("princedeath.jpg", 0.68, 0.40, 0.75),
    "r08_close":    ("princedeath.jpg", 0.47, 0.42, 0.62),
    "r13_prince":   ("prince1878.jpg", 0.50, 0.35, 0.80),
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
