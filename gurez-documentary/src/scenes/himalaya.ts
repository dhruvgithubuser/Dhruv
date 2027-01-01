import { Assets, Ctx, E, H, W, glow, graded, hash, lerp, mix, rgb, reset, seg, vgrad } from '../engine/core';
import { applyCam, camera } from '../engine/CameraController';
import { plate } from '../engine/MountainParallax';
import { fog } from '../engine/AtmosphericFog';
import { snow } from '../engine/SnowParticleSystem';
/** Dawn over the range: crane up and push through the valley mouth; sun finds the summit; weather closes in. */
export const himalaya = (ctx: Ctx, A: Assets, t: number) => {
  const cam = camera([{ t: -1, x: -60, y: 330, z: 1.0, r: 0.012 }, { t: 2.2, x: 10, y: 40, z: 1.10, r: 0.004, e: E.out }, { t: 5.2, x: 60, y: -70, z: 1.34, r: -0.006, e: E.sine }, { t: 7.0, x: 40, y: -90, z: 1.80, r: -0.01, e: E.in2 }], t, { drift: 7 });
  const s = seg(t, 0, 3.2, E.sine), dark = seg(t, 3.0, 6.4, E.sine);
  const top = mix(mix([12, 22, 48], [52, 88, 136], s), [60, 78, 104], dark), mid = mix(mix([58, 62, 104], [232, 164, 128], s), [140, 156, 178], dark), low = mix(mix([120, 92, 120], [255, 214, 168], s), [188, 200, 214], dark);
  ctx.fillStyle = vgrad(ctx, 0, 1150, [[0, rgb(top)], [0.62, rgb(mid)], [1, rgb(low)]]); ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 130; i++) { ctx.globalAlpha = (1 - s) * (0.3 + 0.7 * hash(i, 1)) * (0.6 + 0.4 * Math.sin(t * 5 + i)); ctx.fillStyle = '#fff'; ctx.fillRect(hash(i, 2) * W, hash(i, 3) * 900, 2 + hash(i, 4) * 2, 2 + hash(i, 4) * 2); } ctx.globalAlpha = 1;
  applyCam(ctx, cam, 0.1); ctx.globalCompositeOperation = 'screen'; glow(ctx, 250, 900 - 170 * s, 900, [255, 190, 130], 0.75 * s * (1 - dark)); ctx.globalCompositeOperation = 'source-over'; reset(ctx);
  const far = graded('him_far', A.far, [[0, '#ffd9c2'], [0.5, '#c6bfd6'], [1, '#a9bbd6']]), midP = graded('him_mid', A.mid, [[0, '#fff0e2'], [0.4, '#e6dce6'], [1, '#aebfdb']], 'multiply', (c, w, h) => { const g = c.createLinearGradient(0, 0, w * 0.9, h); g.addColorStop(0.3, 'rgba(255,170,96,.55)'); g.addColorStop(0.62, 'rgba(255,170,96,0)'); c.globalCompositeOperation = 'soft-light'; c.fillStyle = g; c.fillRect(0, 0, w, h); }), nearP = graded('him_near', A.near, [[0, '#8fa3c8'], [1, '#c9d8ee']]);
  plate(ctx, cam, { img: far, x: 760, y: 1330, w: 2900, par: 0.22 }); reset(ctx);
  fog(ctx, A, t, { y: 760, h: 620, a: 0.55 + 0.3 * dark, c: [214, 216, 232], speed: 26 });
  plate(ctx, cam, { img: midP, x: 250, y: 1680, w: 3000, par: 0.5 }); reset(ctx);
  // moving light: a warm sweep rakes the face as the sun clears the ridge
  ctx.globalCompositeOperation = 'overlay'; const g = ctx.createLinearGradient(0, lerp(1500, 500, s), W, lerp(1900, 1100, s)); g.addColorStop(0, `rgba(255,190,120,${0.42 * (1 - dark)})`); g.addColorStop(0.5, 'rgba(60,80,140,.16)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  fog(ctx, A, t, { y: 1060, h: 560, a: 0.62, c: [208, 218, 236], speed: 48, seed: 2 });
  plate(ctx, cam, { img: nearP, x: 540, y: 1960, w: 2500, par: 1.0 }); reset(ctx);
  fog(ctx, A, t, { y: 1420, h: 620, a: 0.5 + 0.4 * dark, c: [222, 230, 243], speed: 80, seed: 5 });
  // big foreground ridge slides past to sell the crane move
  applyCam(ctx, cam, 1.7); ctx.fillStyle = '#16233c'; ctx.beginPath(); ctx.moveTo(-500, 2600); for (let i = 0; i <= 40; i++) ctx.lineTo(-500 + i * 52, 1840 + i * i * 0.35 - 90 * hash(i, 9) * (1 - i / 50)); ctx.lineTo(1700, 2700); ctx.fill(); reset(ctx);
  if (dark > 0) fog(ctx, A, t, { y: -200, h: 2200, a: 0.5 * dark, c: [206, 218, 232], speed: 160, scale: 2, seed: 7 });
  snow(ctx, t, { intensity: 0.16 + 0.84 * seg(t, 1.5, 5.8, E.in2), dist: 40 * t + 26 * Math.max(0, t - 2) ** 2.1, wind: 60 + 90 * Math.max(0, t - 2), fall: 260 });
};
