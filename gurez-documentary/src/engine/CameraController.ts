import { Ctx, E, H, W, clamp, lerp, noise, reset, canvas } from './core';
export type Key = { t: number; x?: number; y?: number; z?: number; r?: number; e?: (x: number) => number };
export type Cam = { x: number; y: number; z: number; r: number; sx: number; sy: number };
/** Keyframed camera: pan (x,y), zoom/dolly (z), roll (r), handheld drift and impact shake. */
export const camera = (keys: Key[], t: number, opt: { drift?: number; shake?: number; seed?: number } = {}): Cam => {
  const full = keys.reduce<Required<Key>[]>((a, k) => { const p = a[a.length - 1] ?? { x: 0, y: 0, z: 1, r: 0, e: E.io }; a.push({ ...p, e: E.io, ...k } as Required<Key>); return a; }, []);
  let i = 0; while (i < full.length - 2 && t > full[i + 1].t) i++;
  const a = full[i], b = full[Math.min(i + 1, full.length - 1)];
  const u = b.t === a.t ? 1 : b.e(clamp((t - a.t) / (b.t - a.t)));
  const d = opt.drift ?? 6, s = opt.shake ?? 0, q = opt.seed ?? 0;
  return {
    x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: a.z * Math.pow(b.z / a.z, u),
    r: lerp(a.r, b.r, u) + noise(t * 0.4, 31 + q) * 0.0006 * d + noise(t * 17, 7) * 0.008 * s,
    sx: noise(t * 0.5, 11 + q) * d + noise(t * 19, 3) * 34 * s, sy: noise(t * 0.45, 12 + q) * d + noise(t * 23, 4) * 42 * s,
  };
};
/** Parallax: par 0 = infinity, 1 = subject plane, >1 = foreground. */
export const applyCam = (ctx: Ctx, c: Cam, par = 1, ax = W / 2, ay = H / 2) => {
  const z = Math.pow(c.z, par);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.translate(ax + c.sx * (0.4 + par * 0.6), ay + c.sy * (0.4 + par * 0.6)); ctx.rotate(c.r * (0.5 + par * 0.5)); ctx.scale(z, z); ctx.translate(-ax - c.x * par, -ay - c.y * par);
};
let tmp: HTMLCanvasElement | null = null;
/** Directional + radial motion blur of everything drawn so far. */
export const motionBlur = (ctx: Ctx, dx: number, dy: number, zoom = 0, n = 5, cx = W / 2, cy = H / 2) => {
  if (Math.hypot(dx, dy) < 1.5 && Math.abs(zoom) < 0.003) return;
  tmp = tmp ?? canvas(W, H); const c = tmp.getContext('2d')!; c.globalCompositeOperation = 'copy'; c.drawImage(ctx.canvas, 0, 0);
  reset(ctx);
  for (let i = 1; i <= n; i++) {
    const k = i / n, z = 1 + zoom * k; ctx.globalAlpha = 1 / (i + 1);
    ctx.setTransform(z, 0, 0, z, cx - cx * z + dx * (k - 0.5), cy - cy * z + dy * (k - 0.5)); ctx.drawImage(tmp, 0, 0);
  }
  reset(ctx);
};
