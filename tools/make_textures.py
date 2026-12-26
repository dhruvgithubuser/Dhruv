"""Renders the velvet, valance, wax seal and paper textures from height fields.
Run with `npm run art` (needs numpy and pillow). Output goes to src/art."""
import numpy as np
from PIL import Image

OUT = "src/art/"
rng = np.random.default_rng(7)

def smooth_noise(n, k, seed):
    r = np.random.default_rng(seed)
    pts = r.uniform(-1, 1, k + 3)
    x = np.linspace(0, k, n)
    i = x.astype(int)
    f = x - i
    f = f * f * (3 - 2 * f)
    return pts[i] * (1 - f) + pts[i + 1] * f

def ramp(t, stops):
    t = np.clip(t, 0, 1)
    xs = [s[0] for s in stops]
    return np.stack([np.interp(t, xs, [s[1][c] for s in stops]) for c in range(3)], -1)

VELVET = [(0, (14, 1, 5)), (.25, (48, 4, 14)), (.5, (104, 10, 28)), (.75, (158, 24, 44)), (.92, (200, 58, 70)), (1, (226, 104, 104))]
GOLD = [(0, (38, 18, 4)), (.3, (112, 66, 18)), (.55, (190, 132, 48)), (.78, (238, 196, 104)), (1, (255, 244, 200))]

def save(rgb, a, name, q=84):
    im = np.dstack([rgb, a * 255]) if a is not None else rgb
    Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).save(OUT + name, quality=q, method=6)

# ---------- curtain (left panel; its leading edge is on the right) ----------
def curtain():
    W, SH, H = 900, 60, 1500
    x = np.linspace(0, 1, W)[None, :]
    y = np.linspace(0, 1, H)[:, None]
    drift = smooth_noise(H, 3, 1)[:, None] * .05 * (x + .2)
    warp = smooth_noise(W, 9, 2)[None, :] * .018
    u = x + warp + drift * .35
    ph = 2 * np.pi * 9.5 * u
    amp = (.72 + .28 * smooth_noise(W, 10, 3))[None, :]
    h = amp * (np.sin(ph) + .28 * np.sin(2 * ph + 1.1) + .10 * np.sin(5 * ph + 3 * y + 2))
    h = h + .10 * np.sin(2 * np.pi * (23 * u + 1.2 * y)) * (.4 + .6 * y)
    dx = np.gradient(h, axis=1) * W / 38
    nz = 1 / np.sqrt(1 + dx ** 2)
    nx = -dx * nz
    diff = np.clip(nx * .55 + nz * .55, 0, 1)            # key light from the centre of the stage
    occ = np.clip((h + 1.35) / 2.5, 0, 1) ** 1.25         # valleys fall into shadow
    sheen = np.clip(1 - nz, 0, 1) ** 2 * np.clip(nx + .25, 0, 1)
    nap = rng.normal(0, 1, (H, W))
    nap = (nap + np.roll(nap, 1, 0) + np.roll(nap, 2, 0) + np.roll(nap, 3, 0)) / 4
    fall = np.interp(y, [0, .12, .4, .8, 1], [.45, .72, 1, .92, .68])
    lit = (.09 + .98 * diff * occ + .55 * sheen * occ) * fall + nap * .018
    rgb = ramp(lit, VELVET)

    # small woven gold buti, following the folds
    gu, gv = u * 11, y * 19
    row = np.floor(gv)
    fu = (gu + .5 * (row % 2)) % 1 - .5
    fv = gv % 1 - .5
    r = np.hypot(fu * 1.0, fv * 1.05); th = np.arctan2(fv, fu)
    petal = (r < .10 + .065 * np.abs(np.cos(2 * th))) & (r > .035) | (r < .02)
    m = (petal * .62 * (y < .86))[..., None]
    gold = ramp(lit * 1.25 + .06 + nap * .05, GOLD)
    rgb = rgb * (1 - m) + gold * m

    def braid(mask, t, s):
        """t runs across the braid 0..1, s along it"""
        pat = .5 + .5 * np.cos(2 * np.pi * s) * np.cos(np.pi * (t - .5) * 2)
        edge = (np.abs(t - .5) > .40)
        e = np.where(edge, .95, .45 + .6 * pat)
        g = ramp((lit * .95 + .20) * e + nap * .05, GOLD)
        mm = mask[..., None].astype(float)
        return mm, g
    def lay(mask, t, s):
        nonlocal rgb
        mm, g = braid(mask, t, s); rgb = rgb * (1 - mm) + g * mm
    X = np.broadcast_to(x, (H, W)); Y = np.broadcast_to(y, (H, W))
    lay((Y > .885) & (Y < .925), (Y - .885) / .04, u * 40)
    lay((Y > .938) & (Y < .950), (Y - .938) / .012, u * 90)
    lay((X > .945) & (X < .985), (X - .945) / .04, Y * 46)

    # bullion fringe along the hem
    strand = .5 + .5 * np.sin(2 * np.pi * 150 * u)
    f = ((Y > .95))[..., None].astype(float)
    rgb = rgb * (1 - f) + ramp((lit * .9 + .14) * (.35 + .75 * strand), GOLD) * f
    a = np.ones((H, W))
    # soft shadow that the leading edge throws on whatever is behind it
    sh = np.zeros((H, SH, 3)); sa = np.linspace(.75, 0, SH)[None, :] ** 1.6 * np.ones((H, 1))
    save(np.concatenate([rgb, sh], 1), np.concatenate([a, sa], 1), "curtain.webp", 80)

# ---------- one swag of the valance ----------
def swag():
    W, H = 640, 440
    x = np.linspace(-1, 1, W)[None, :]; y = np.linspace(0, 1, H)[:, None]
    B = .34 + .50 * (1 - np.abs(x) ** 2.2)
    s = y / B
    sag = s + .02 * np.sin(5 * x)
    ph = 2 * np.pi * 5.2 * np.maximum(sag, 0) ** 1.15
    h = np.sin(ph) + .25 * np.sin(2 * ph + .8)
    dy = np.gradient(h, axis=0) * H / 44
    dxx = np.gradient(h, axis=1) * W / 60
    nz = 1 / np.sqrt(1 + dy ** 2 + dxx ** 2); ny = -dy * nz
    occ = np.clip((h + 1.3) / 2.4, 0, 1)
    nap = rng.normal(0, 1, (H, W))
    lit = .07 + .92 * np.clip(-ny * .5 + nz * .5, 0, 1) * occ + .3 * (1 - nz) ** 2 * np.clip(-ny, 0, 1)
    lit = lit * (.62 + .38 * (1 - np.abs(x) ** 3)) + nap * .012
    rgb = ramp(lit, VELVET)
    S = np.broadcast_to(s, (H, W))
    b = ((S > .86) & (S < .97))[..., None]
    t = (S - .86) / .11
    pat = .5 + .5 * np.cos(2 * np.pi * x * 16) * np.cos(np.pi * (t - .5) * 2)
    rgb = np.where(b, ramp(.24 + .55 * np.where(np.abs(t - .5) > .38, 1, pat) * (.5 + lit) + nap * .03, GOLD), rgb)
    fl = .115 + .008 * np.sin(x * 260)
    d = np.broadcast_to(y, (H, W)) - B
    fr = (S >= .97)
    strand = .5 + .5 * np.sin(2 * np.pi * x * 62)
    rgb = np.where(fr[..., None], ramp((.2 + .7 * strand) * (1 - .45 * np.clip(d / .12, 0, 1)), GOLD), rgb)
    a = np.where(S < .97, 1, np.clip((fl - d) * 60, 0, 1) * np.where(d > .02, .55 + .45 * strand, 1))
    save(rgb, a, "swag.webp")

# ---------- gold wax seal (blank centre; the monogram is live text) ----------
def seal():
    N = 560
    c = np.linspace(-1.08, 1.08, N); X, Y = np.meshgrid(c, c)
    r = np.hypot(X, Y); th = np.arctan2(Y, X)
    edge = .94 + .022 * np.sin(3 * th + 1) + .02 * np.sin(5 * th + 2.2) + .016 * np.sin(9 * th + .4)
    k = np.clip((r - .6) / .3, 0, 1)
    q = r / (edge * k + .94 * (1 - k))   # irregular rim, true circles inside
    g = lambda c0, w: np.exp(-((q - c0) / w) ** 2)
    sig = lambda e, w: 1 / (1 + np.exp((q - e) / w))
    h = .16 * sig(.93, .022) + .10 * g(.85, .055) - .06 * sig(.70, .016)
    h += .035 * g(.655, .014)
    h += .035 * g(.565, .040) * np.clip(np.cos(th * 16) * 1.6 + .2, -.2, 1)     # petal ring
    h += .022 * g(.475, .012)
    h += .030 * g(.745, .020) * (np.cos(th * 40) > 0) * .8
    n = np.zeros((N, N))
    for k, (fx, fy, p) in enumerate(rng.uniform(1, 9, (14, 3))):
        n += np.sin(fx * X * 3 + p) * np.sin(fy * Y * 3 + p * 2) / 14
    h += .012 * n
    gy, gx = np.gradient(h, c, c)
    nz = 1 / np.sqrt(1 + (gx * 1.7) ** 2 + (gy * 1.7) ** 2); nx, ny = -gx * 1.7 * nz, -gy * 1.7 * nz
    L = np.array([-.45, -.62, .64])
    d = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)
    spec = np.clip(2 * d * nz - L[2], 0, 1) ** 14
    env = .5 + .5 * np.sin(4.2 * nx - 5 * ny + 1.2 + X * .8 - Y * 1.1)
    lit = .10 + .62 * d + .16 * env + .75 * spec
    rgb = ramp(lit, GOLD)
    save(rgb, np.clip((edge - r) * 70, 0, 1), "seal.webp", 88)

# ---------- tileable handmade-paper grain ----------
def paper():
    N = 200
    f = np.fft.fft2(rng.normal(0, 1, (N, N)))
    k = np.hypot(*np.meshgrid(np.fft.fftfreq(N), np.fft.fftfreq(N)))
    def band(p): 
        z = np.fft.ifft2(f * np.where(k > 0, 1 / np.maximum(k, 1e-3) ** p, 0)).real
        return z / z.std()
    h = band(.9) * .7 + band(.2) * .5
    e = h - np.roll(np.roll(h, 1, 0), 1, 1)
    e = e / e.std()
    a = np.clip(np.abs(e) * .075, 0, .3)
    rgb = np.where(e[..., None] > 0, 255, 30) * np.ones((N, N, 3))
    save(rgb, a, "paper.webp", 70)

curtain(); swag(); seal(); paper()
