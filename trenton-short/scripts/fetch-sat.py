"""Stitch Sentinel-2 cloudless (EOX, 2016 edition, CC BY 4.0) tiles of the Delaware valley into mosaics.
Attribution: "Sentinel-2 cloudless - https://s2maps.eu by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016)".
   python3 scripts/fetch-sat.py     -> public/assets/sat/z{N}.jpg + src/data/sat.json"""
import io, json, math, subprocess, time
from pathlib import Path
from PIL import Image
OUT = Path('public/assets/sat'); OUT.mkdir(parents=True, exist_ok=True)
URL = "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg"
LEVELS = {7: (40.4, -74.6), 10: (40.22, -74.82), 12: (40.25, -74.81)}
COLS, ROWS = 8, 10
def world_px(lat, lon, z):
    s = 256 * 2 ** z
    return (lon + 180) / 360 * s, (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * s
meta = {}
for z, (lat, lon) in LEVELS.items():
    cx, cy = world_px(lat, lon, z); tx0, ty0 = int(cx // 256) - COLS // 2, int(cy // 256) - ROWS // 2
    m = Image.new("RGB", (COLS * 256, ROWS * 256))
    for j in range(ROWS):
        for i in range(COLS):
            d = subprocess.run(["curl", "-sSf", "-A", "BuriedResearch/1.0 (research script)", URL.format(z=z, y=ty0 + j, x=tx0 + i)], capture_output=True).stdout
            if d: m.paste(Image.open(io.BytesIO(d)).convert("RGB"), (i * 256, j * 256))
            time.sleep(0.05)
    m.save(OUT / f"z{z}.jpg", quality=90); meta[z] = {"x0": tx0 * 256, "y0": ty0 * 256, "w": COLS * 256, "h": ROWS * 256}; print('z', z, 'ok')
# places (lat, lon): documented crossing and approach points; routes are approximate
P = {'McKonkey\'s Ferry': (40.2985, -74.8699), 'Johnson\'s Ferry': (40.2958, -74.8662), 'Birmingham': (40.262, -74.812),
     'Trenton': (40.2181, -74.7692), 'Pennington Rd': (40.2445, -74.7900), 'River Rd': (40.2400, -74.8130),
     'Bristol': (40.1007, -74.8518), 'Trenton Ferry': (40.2050, -74.7750), 'Philadelphia': (39.9526, -75.1652), 'New York': (40.7128, -74.0060)}
out = {'levels': meta, 'places': {k: {str(z): [round(world_px(la, lo, z)[0] - meta[z]['x0']), round(world_px(la, lo, z)[1] - meta[z]['y0'])] for z in meta} for k, (la, lo) in P.items()}}
json.dump(out, open('src/data/sat.json', 'w'), indent=1); print(out['places']['Trenton'])
