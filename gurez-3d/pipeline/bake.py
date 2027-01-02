"""Bakes terrain normals, sky visibility and 4 sun-horizon maps, plus the snow-noise and powder-puff textures."""
import numpy as np, json
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter, zoom
M = json.load(open('data/meta.json')); AZ = [118, 165, 240, 40]  # dawn, day, dusk, moon
for name in ('hero', 'far'):
    n, half = M[name]['n'], M[name]['half']; H = np.fromfile(f'data/h_{name}.bin', '<f4').reshape(n, n); d = 2 * half / (n - 1)
    gz, gx = np.gradient(H, d); N = np.stack([-gx, np.ones_like(gx), -gz], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True)
    k = 512; h = zoom(gaussian_filter(H, n / k * .5), k / n, order=1); dd = 2 * half / (k - 1); yy, xx = np.mgrid[0:k, 0:k].astype(np.float32)
    def horizon(az):
        a = np.radians(az); best = np.zeros((k, k), np.float32)
        for r in np.unique(np.round(np.geomspace(1.5, 260, 42), 1)):
            q = map_coordinates(h, [yy - np.cos(a) * r, xx + np.sin(a) * r], order=1, mode='nearest'); best = np.maximum(best, (q - h) / (r * dd))
        return best
    S = np.stack([horizon(a) for a in AZ], -1); Image.fromarray((np.clip(S / 1.5, 0, 1) * 255).astype('uint8'), 'RGBA').save(f'data/sun_{name}.png')
    ao = np.mean([1 - np.sin(np.arctan(horizon(a))) for a in range(0, 360, 30)], 0); ao = zoom(ao, n / k, order=1)
    Image.fromarray(np.stack([(N[..., 0] * .5 + .5) * 255, (N[..., 2] * .5 + .5) * 255, np.clip(ao, 0, 1) * 255], -1).astype('uint8')).save(f'data/nrm_{name}.png'); print(name, 'ao', ao.min(), ao.mean())
R = np.random.default_rng(4); K = 512
def tnoise(c):
    g = R.random((c, c)); g = np.pad(g, ((2, 3), (2, 3)), 'wrap'); u = np.arange(K) / K * c + 2; return map_coordinates(g, np.meshgrid(u, u, indexing='ij'), order=3)
f = sum(tnoise(c) * a for c, a in [(8, 1), (16, .55), (32, .3), (64, .17), (128, .1)]); f = (f - f.min()) / (f.max() - f.min())
r = sum((1 - abs(2 * tnoise(c) - 1)) * a for c, a in [(6, 1), (13, .6), (29, .4), (61, .25), (127, .15)]); r = (r - r.min()) / (r.max() - r.min())
gy = np.roll(f, -1, 0) - np.roll(f, 1, 0); gx = np.roll(f, -1, 1) - np.roll(f, 1, 1); s = 6
Image.fromarray((np.clip(np.stack([f, r, gx * s + .5, gy * s + .5], -1), 0, 1) * 255).astype('uint8'), 'RGBA').save('data/noise.png')
# powder puffs: cauliflower height field -> normal.xy, height, alpha; 2x2 atlas
P = 256; A = np.zeros((P * 2, P * 2, 4), 'uint8'); y, x = (np.mgrid[0:P, 0:P] - P / 2) / (P / 2)
for q in range(4):
    Z = np.zeros((P, P))
    for lvl, (cnt, rad, rr) in enumerate([(5, .42, .26), (22, .25, .5), (80, .13, .66), (240, .065, .74)]):
        for _ in range(cnt):
            a = R.uniform(0, 7); rd = rr * np.sqrt(R.uniform()); cx, cy, rs = rd * np.cos(a), rd * np.sin(a), rad * R.uniform(.7, 1.2); base = .55 * np.sqrt(max(0, 1 - (rd / .85) ** 2)); b = rs ** 2 - (x - cx) ** 2 - (y - cy) ** 2
            Z = np.maximum(Z, np.where(b > 0, np.sqrt(np.maximum(b, 0)) + base, 0))
    al = gaussian_filter((Z > .05).astype(float), 9); al = np.clip(al * 1.5 - .35, 0, 1) * np.clip((1 - np.hypot(x, y)) * 4.5, 0, 1); Zs = gaussian_filter(Z, 2.2); gy, gx = np.gradient(Zs, 2 / P); nn = np.sqrt(gx ** 2 + gy ** 2 + 1.1)
    o = np.stack([-gx / nn * .5 + .5, gy / nn * .5 + .5, np.clip(Zs, 0, 1), al], -1); A[(q // 2) * P:(q // 2 + 1) * P, (q % 2) * P:(q % 2 + 1) * P] = (np.clip(o, 0, 1) * 255).astype('uint8')
A.tofile('data/puff.bin')
H = np.fromfile('data/h_hero.bin', '<f4').reshape(1024, 1024); c = 2 * 4096 / 1023
for a in range(-10, 50, 5): print(a, [int(map_coordinates(H, [[511.5 - np.cos(np.radians(a)) * q / c], [511.5 + np.sin(np.radians(a)) * q / c]], order=1)[0]) for q in range(0, 1700, 100)])
V = json.load(open('src/vo.json')); G = [.6, 1.3, 1.9, .7, 1.7, .8, 1.3, 1.1, 1.6, 4.4, 3.1, .9, 1.1, 1.7, 1.3, .9, 1.2]; t = 0
for v, g in zip(V, G): t += g; v['at'] = round(t, 3); t += v['dur']
json.dump(dict(duration=float(np.ceil(t + 6.2)), lines=V), open('src/clock.json', 'w')); print([v['at'] for v in V], t + 6.2)
