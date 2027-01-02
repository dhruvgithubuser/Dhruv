"""Sentinel-2 cloudless (EOX, 2016, CC BY 4.0) mosaic of Cuba and Hispaniola for the 9:16 parchment map.
   python3 scripts/fetch-sat.py -> public/assets/sat/z7.jpg + src/data/sat.json"""
import io, json, math, subprocess, time
from pathlib import Path
from PIL import Image
OUT = Path('public/assets/sat'); OUT.mkdir(parents=True, exist_ok=True)
URL = "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg"
LEVELS = {7: ((21.5, -76.2), 8, 8)}
def world_px(lat, lon, z):
    s = 256 * 2 ** z
    return (lon + 180) / 360 * s, (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * s
meta = {}
for z, ((lat, lon), COLS, ROWS) in LEVELS.items():
    cx, cy = world_px(lat, lon, z); tx0, ty0 = int(cx // 256) - COLS // 2, int(cy // 256) - ROWS // 2
    m = Image.new("RGB", (COLS * 256, ROWS * 256))
    for j in range(ROWS):
        for i in range(COLS):
            d = subprocess.run(["curl", "-sSf", "-A", "BuriedResearch/1.0 (research script)", URL.format(z=z, y=ty0 + j, x=tx0 + i)], capture_output=True).stdout
            if d: m.paste(Image.open(io.BytesIO(d)).convert("RGB"), (i * 256, j * 256))
            time.sleep(0.05)
    m.save(OUT / f"z{z}.jpg", quality=90); meta[str(z)] = {"z": z, "x0": tx0 * 256, "y0": ty0 * 256, "w": COLS * 256, "h": ROWS * 256}; print('z', z, 'ok')
json.dump({'levels': meta}, open('src/data/sat.json', 'w'), indent=1)
