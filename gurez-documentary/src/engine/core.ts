// Deterministic helpers: everything in the film is a pure function of time.
export const W = 1080, H = 1920, FPS = 30;
export type Ctx = CanvasRenderingContext2D;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const E = {
  lin: (x: number) => x,
  io: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  sine: (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x),
  out: (x: number) => 1 - Math.pow(1 - x, 3),
  expo: (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  in: (x: number) => x * x * x,
  in2: (x: number) => x * x,
  back: (x: number) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2),
};
/** eased 0..1 progress of t across [a,b] */
export const seg = (t: number, a: number, b: number, e: (x: number) => number = E.io) => e(clamp((t - a) / (b - a)));
/** up at a..a+f, down at b-f..b */
export const win = (t: number, a: number, b: number, f = 0.4, g = f) => Math.min(seg(t, a, a + f, E.sine), 1 - seg(t, b - g, b, E.sine));
export const hash = (i: number, k = 0) => {
  let h = Math.imul(i + 1, 374761393) ^ Math.imul(k + 1, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};
export const noise = (x: number, s = 0) => {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(hash(i, s), hash(i + 1, s), u) * 2 - 1;
};
export const mod = (a: number, n: number) => ((a % n) + n) % n;
export const mix = (a: number[], b: number[], t: number) => a.map((v, i) => lerp(v, b[i], t));
export const rgb = (c: number[], a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
export const INK = { night: [10, 18, 34], steel: [44, 70, 104], snow: [238, 243, 248], ember: [244, 150, 60], red: [206, 58, 38], paper: [232, 212, 172], sepia: [74, 46, 26] };

export const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const cache = new Map<string, HTMLCanvasElement>();
export const cached = (key: string, w: number, h: number, draw: (c: Ctx) => void) => {
  let c = cache.get(key);
  if (!c) { c = canvas(w, h); draw(c.getContext('2d')!); cache.set(key, c); }
  return c;
};
/** colour-graded copy of a plate: gradient painted only where the plate is opaque */
export const graded = (key: string, img: CanvasImageSource & { width: number; height: number }, stops: [number, string][], mode: GlobalCompositeOperation = 'multiply', extra?: (c: Ctx, w: number, h: number) => void) =>
  cached(key, img.width, img.height, (c) => {
    c.drawImage(img, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, img.height); stops.forEach(([o, s]) => g.addColorStop(o, s));
    c.globalCompositeOperation = mode; c.fillStyle = g; c.fillRect(0, 0, img.width, img.height);
    extra?.(c, img.width, img.height);
    c.globalCompositeOperation = 'destination-in'; c.globalAlpha = 1; c.drawImage(img, 0, 0);
  });
export const vgrad = (ctx: Ctx, y0: number, y1: number, stops: [number, string][]) => {
  const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, s]) => g.addColorStop(o, s)); return g;
};
export const glow = (ctx: Ctx, x: number, y: number, r: number, c: number[], a = 1) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgb(c, a)); g.addColorStop(0.25, rgb(c, a * 0.45)); g.addColorStop(0.6, rgb(c, a * 0.1)); g.addColorStop(1, rgb(c, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
};
export const reset = (ctx: Ctx) => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.setLineDash([]); };
export type Assets = Record<string, HTMLImageElement>;
