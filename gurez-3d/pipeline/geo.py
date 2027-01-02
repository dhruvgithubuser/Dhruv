"""Real terrain for the film. AWS Terrain Tiles (elevation) + Sentinel-2 cloudless by EOX (imagery).
Levels share one mercator frame centred on the village. Run from gurez-3d/: python3 pipeline/geo.py <dem dir>"""
import sys, math, io, json, numpy as np, urllib.request
from concurrent.futures import ThreadPoolExecutor as TP
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, zoom
LON, LAT = 75.11389, 34.53889; C = 40075016.686
mx = lambda lon: (lon + 180) / 360; my = lambda lat: (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2
CX, CY = mx(LON), my(LAT)
def tiles(z, x0, y0, nx, ny):
    out = Image.new('RGB', (nx * 256, ny * 256))
    def g(p):
        i, j = p; e = None
        for k in range(5):
            try: return p, urllib.request.urlopen(f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y0 + j}/{x0 + i}.jpg', timeout=30).read()
            except Exception as ex: e = ex
        raise e
    with TP(6) as t:
        for p, b in t.map(g, [(i, j) for i in range(nx) for j in range(ny)]): out.paste(Image.open(io.BytesIO(b)).convert('RGB'), (p[0] * 256, p[1] * 256))
    return out
def level(name, src, half, zt, n=1024, hn=512):
    """square patch of half-width `half` (mercator units) around the village (clamped to the DEM)"""
    d = np.load(f'{D}/{src}.npz'); z = np.nan_to_num(d['z']); Z, X0, Y0 = d['meta'].astype(int); F = 2 ** Z
    a = np.linspace(-half, half, hn); px = ((CX + a) * F - X0) * 256; py = ((CY + a) * F - Y0) * 256; s = max(.6, (px[1] - px[0]) / 2.2)
    zs = gaussian_filter(np.clip(z, 0, 9000), s); H = map_coordinates(zs, np.meshgrid(py, px, indexing='ij'), order=1, mode='nearest')
    inside = (px.min() >= 0, px.max() < z.shape[1], py.min() >= 0, py.max() < z.shape[0])
    G = 2 ** zt; x0, x1, y0, y1 = [int(math.floor(v)) for v in ((CX - half) * G, (CX + half) * G, (CY - half) * G, (CY + half) * G)]
    im = tiles(zt, x0, y0, x1 - x0 + 1, y1 - y0 + 1); box = [((CX - half) * G - x0) * 256, ((CY - half) * G - y0) * 256, ((CX + half) * G - x0) * 256, ((CY + half) * G - y0) * 256]
    im.crop([round(b) for b in box]).resize((n * 2, n * 2), Image.LANCZOS).save(f'data/sat_{name}.jpg', quality=90)
    H.astype('<f4').tofile(f'data/h_{name}.bin'); print(name, 'km', round(2 * half * C * math.cos(math.radians(LAT)) / 1000), 'h', H.min(), H.max(), 'inside', inside, 'tiles', (x1 - x0 + 1) * (y1 - y0 + 1)); return dict(half=half, n=hn)
if __name__ == '__main__':
    D = sys.argv[1]; M = {}
    for name, src, half, zt in [('india', 'india', .0520, 6), ('jk', 'jk', .0068, 9), ('band', 'band', .00155, 11), ('gurez', 'gurez', .00042, 13)]: M[name] = level(name, src, half, zt)
    # hero terrain in metres, origin at the village, y = metres above the village
    d = np.load(f'{D}/tulail.npz'); z = d['z']; Z, X0, Y0 = d['meta'].astype(int); mpp = C * math.cos(math.radians(LAT)) / 2 ** Z / 256; vx = (CX * 2 ** Z - X0) * 256; vy = (CY * 2 ** Z - Y0) * 256
    z = np.where(z < 1500, np.nan, z); z = np.where(np.isnan(z), np.nanmedian(z), z); zs = gaussian_filter(z, 2.3); z0 = float(zs[int(vy), int(vx)])
    for name, half, n, s in [('hero', 4096, 1024, 2.3), ('far', 14000, 700, 3.5)]:
        q = np.linspace(-half, half, n) / mpp; H = map_coordinates(gaussian_filter(z, s), np.meshgrid(vy + q, vx + q, indexing='ij'), order=3, mode='nearest') - z0; H.astype('<f4').tofile(f'data/h_{name}.bin'); M[name] = dict(half=half, n=n); print(name, H.min(), H.max())
    M['z0'] = z0; M['cx'] = CX; M['cy'] = CY; M['mercM'] = C * math.cos(math.radians(LAT)); json.dump(M, open('data/meta.json', 'w'))
