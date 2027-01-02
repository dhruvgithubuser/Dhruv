"""Real archival photographs (U.S. Army / NARA, public domain, via Wikimedia Commons) -> project assets.

    python3 scripts/prep-archival.py <downloaded_dir>

1. Copies every photo, as an RGB JPEG, to public/assets/archival/<name>.jpg (framed prints, documents, maps).
2. Crops the landscape photos to 16:9 stills (1920x1080 PNG) in stills/ for scripts/parallax.py.
Crop: (source, centre x, centre y, scale); scale 1 = the largest 16:9 crop the image allows.
"""
import json
import sys
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SHOTS = {
    "p_airdrop_sky": ("airdrop", 0.5, 0.30, 1.0), "p_airdrop_men": ("airdrop", 0.62, 0.80, 0.62),
    "p_germans": ("germans_advance", 0.5, 0.55, 1.0), "p_tds": ("tds", 0.5, 0.55, 1.0), "p_wiltz": ("wiltz", 0.5, 0.56, 1.0),
    "p_krinkelt": ("krinkelt", 0.5, 0.5, 1.0), "p_stvith": ("stvith", 0.5, 0.5, 1.0), "p_cobraking": ("cobraking", 0.5, 0.5, 1.0),
    "p_xmas": ("xmasdinner", 0.5, 0.45, 1.0), "p_supply": ("supply2", 0.5, 0.5, 1.0), "p_houff": ("houffalize", 0.5, 0.5, 1.0),
    "p_panther": ("panther_pow", 0.5, 0.5, 1.0), "p_infantry": ("infantry", 0.5, 0.42, 1.0), "p_inftanks": ("inftanks", 0.55, 0.5, 1.0),
}


def crop(im, cx, cy, s):
    w, h = im.size
    cw = min(w, h * 16 / 9) * s
    ch = cw * 9 / 16
    x0 = min(max(0, cx * w - cw / 2), w - cw)
    y0 = min(max(0, cy * h - ch / 2), h - ch)
    return im.crop((round(x0), round(y0), round(x0 + cw), round(y0 + ch)))


def main():
    src = Path(sys.argv[1])
    arch = ROOT / "public/assets/archival"; arch.mkdir(parents=True, exist_ok=True)
    stills = ROOT / "stills"; stills.mkdir(exist_ok=True)
    names = []
    for p in sorted(src.iterdir()):
        im = ImageOps.exif_transpose(Image.open(p)).convert("RGB")
        im.save(arch / f"{p.stem}.jpg", quality=92); names.append(f"{p.stem}.jpg")
    (ROOT / "src/data/assets.json").write_text(json.dumps(names))
    for name, (f, cx, cy, s) in SHOTS.items():
        im = Image.open(arch / f"{f}.jpg")
        c = crop(im, cx, cy, s)
        up = 1920 / c.size[0]
        c = c.resize((1920, 1080), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 50 if up < 2 else 80, 2))
        c.save(stills / f"{name}.png")
        print(name, f, "upscale", round(up, 2))


if __name__ == "__main__":
    main()
