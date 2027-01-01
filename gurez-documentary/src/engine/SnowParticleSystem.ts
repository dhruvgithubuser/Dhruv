import { Ctx, H, W, cached, clamp, hash, mod } from './core';
/** Three-depth stateless snow. intensity 0..1 may change every frame; wind = px/s at the mid layer. */
export type Snow = { intensity: number; wind?: number; fall?: number; gust?: number; seed?: number; alpha?: number; layers?: [boolean, boolean, boolean]; dist?: number };
export const flake = (soft: number, v: number) => cached(`flake${soft}_${v}`, 96, 96, (c) => {
  c.translate(48, 48);
  // irregular clumped crystal: overlapping blobs, so rotation is visible
  for (let i = 0; i < 7; i++) {
    const a = hash(i, v) * 6.28, r = hash(i, v + 9) * 13, R = 9 + hash(i, v + 5) * 11, g = c.createRadialGradient(Math.cos(a) * r, Math.sin(a) * r, 0, Math.cos(a) * r, Math.sin(a) * r, R * (1 + soft));
    g.addColorStop(0, `rgba(255,255,255,${soft > 0.5 ? 0.35 : 0.8})`); g.addColorStop(soft > 0.5 ? 0.35 : 0.6, `rgba(246,250,255,${soft > 0.5 ? 0.2 : 0.45})`); g.addColorStop(1, 'rgba(240,246,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, R * (1 + soft), 0, 7); c.fill();
  }
});
const L = [ // background, midground, foreground
  { n: 620, s: [3, 7], k: 0.42, a: 0.55, soft: 0.1, blur: 0.012 },
  { n: 300, s: [9, 20], k: 1, a: 0.85, soft: 0.2, blur: 0.02 },
  { n: 46, s: [44, 120], k: 2.35, a: 0.42, soft: 0.9, blur: 0.03 },
];
export const snow = (ctx: Ctx, t: number, o: Snow) => {
  const wind = o.wind ?? 60, fall = o.fall ?? 230, gust = o.gust ?? 0.35, seed = o.seed ?? 0;
  // wind is integrated analytically so flakes keep continuous paths while direction swings
  const wInt = o.dist !== undefined ? o.dist : wind * (t + (gust / 0.9) * (1 - Math.cos(t * 0.9)) + (gust * 0.5 / 2.3) * (1 - Math.cos(t * 2.3)));
  const vNow = wind * (1 + gust * Math.sin(t * 0.9) + gust * 0.5 * Math.sin(t * 2.3));
  L.forEach((l, li) => {
    if (o.layers && !o.layers[li]) return;
    const count = l.n * clamp(o.intensity), N = Math.ceil(count);
    for (let i = 0; i < N; i++) {
      const s = l.s[0] + (l.s[1] - l.s[0]) * hash(i, 1 + li + seed) ** 1.6, sp = 0.72 + 0.56 * hash(i, 2 + li + seed), m = s * 2;
      const sway = Math.sin(t * (0.7 + hash(i, 3) * 1.6) + hash(i, 4) * 6.28) * (10 + 16 * l.k);
      const x = mod(hash(i, 5 + li + seed) * (W + 2 * m) + wInt * l.k * sp + sway, W + 2 * m) - m;
      const y = mod(hash(i, 6 + li + seed) * (H + 2 * m) + fall * l.k * sp * t, H + 2 * m) - m;
      const vx = vNow * l.k * sp, vy = fall * l.k * sp, v = Math.hypot(vx, vy), len = 1 + Math.min(3.2, (v * l.blur) / s * 1.2);
      ctx.globalAlpha = l.a * (o.alpha ?? 1) * (0.55 + 0.45 * hash(i, 7)) * clamp(count - i) / Math.sqrt(len);
      const ang = Math.atan2(vy, vx), rot = hash(i, 8) * 6.28 + t * (hash(i, 9) - 0.5) * 3;
      ctx.setTransform(1, 0, 0, 1, x, y); ctx.rotate(ang); ctx.scale(len, 1); ctx.rotate(rot);
      ctx.drawImage(flake(l.soft, i % 3), -s / 2, -s / 2, s, s);
    }
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
};
