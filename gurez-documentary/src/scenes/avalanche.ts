import { Assets, Ctx, E, H, W, clamp, glow, graded, lerp, noise, reset, rgb, seg, vgrad } from '../engine/core';
import { applyCam, camera, motionBlur } from '../engine/CameraController';
import { debris, front, fracture, path, powder, slab, wall as powderWall } from '../engine/AvalancheSimulation';
import { fog, whiteout } from '../engine/AtmosphericFog';
import { plate } from '../engine/MountainParallax';
import { snow } from '../engine/SnowParticleSystem';
import { house } from '../engine/Figures';
import { HOUSES, bank } from './village';
import { w } from '../timeline';
const C0 = 34.35, GO = w(6, 1), T = 3.9; // crack starts, slab releases on "mountain", time to valley floor
/** Shot 1: the face. tilt up -> fracture creeps -> release -> chase the front down -> push. */
export const face = (ctx: Ctx, A: Assets, t: number) => {
  const q = t - GO, S = 1.02, u = front(q, T), pf = path(u), track = seg(q, 0.5, 2.4, E.sine);
  const cam = camera([{ t: 29.8, x: 0, y: 1150, z: 1.05, r: 0.01 }, { t: 33.9, x: 0, y: -420, z: 1.12, r: -0.008 }, { t: 35.55, x: -10, y: -300, z: 1.85, r: 0, e: E.io }, { t: 36.5, x: 0, y: -330, z: 1.2, e: E.io }, { t: 40, x: 0, y: -330, z: 1.2 }], t, { drift: 8, shake: 0.12 * seg(t, C0, GO) + 0.35 * seg(q, 0, 0.5) + 0.75 * seg(q, 1.5, T) });
  if (q > 0.5) { cam.y = lerp(cam.y, (pf.y - 1300) * S - 190 * (1 - u), track); cam.z = lerp(cam.z, lerp(1.15, 1.6, seg(q, 1.4, T, E.in2)), track); }
  const dawn = seg(t, 30, 34, E.sine); ctx.fillStyle = vgrad(ctx, 0, H, [[0, rgb([lerp(20, 78, dawn), lerp(32, 104, dawn), lerp(62, 142, dawn)])], [1, rgb([lerp(70, 196, dawn), lerp(84, 190, dawn), lerp(124, 200, dawn)])]]); ctx.fillRect(0, 0, W, H);
  plate(ctx, cam, { img: graded('fc_far', A.far, [[0, '#c9cfe2'], [1, '#aebfd8']]), x: 300, y: 1500, w: 2900, par: 0.35 }); reset(ctx); fog(ctx, A, t, { y: 500, h: 900, a: 0.5, c: [176, 192, 214], speed: 60 });
  const ox = W / 2 - 1000 * S, oy = H / 2 - 1300 * S; const base = (): void => { applyCam(ctx, cam, 1); ctx.transform(S, 0, 0, S, ox, oy); };
  base(); ctx.drawImage(graded('fc', A.face, [[0, '#f4ecf2'], [0.5, '#d7dff0'], [1, '#b9c9e2']]), 0, 0, 2000, 2600); ctx.fillStyle = '#b4c6dd'; ctx.fillRect(-1600, 2590, 5200, 1600); { const fl = ctx.createLinearGradient(0, 2300, 0, 2592); fl.addColorStop(0, 'rgba(180,198,221,0)'); fl.addColorStop(1, 'rgba(180,198,221,1)'); ctx.fillStyle = fl; ctx.fillRect(-1600, 2300, 5200, 292); }
  // cloud shadow crawling over the slope keeps the wide alive
  ctx.globalCompositeOperation = 'multiply'; const sx = 300 + 190 * (t - 30); const g = ctx.createRadialGradient(sx, 1100, 100, sx, 1100, 900); g.addColorStop(0, `rgba(70,92,140,${0.5})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.save(); ctx.beginPath(); ctx.rect(0, 500, 2000, 2100); ctx.clip(); ctx.fillStyle = g; ctx.fillRect(0, 300, 2000, 2300); ctx.restore(); ctx.globalCompositeOperation = 'source-over';
  const grow = seg(t, C0, GO - 0.1, E.io), open = seg(t, C0 + 0.6, GO, E.in2) * 0.35 + seg(q, 0, 0.8, E.out) * 2.4;
  if (q > 0) { // bed surface left bare behind the slab
    const b = seg(q, 0, 1.5, E.sine); ctx.globalAlpha = 0.62 * b; const g2 = ctx.createLinearGradient(0, 1060, 0, 1060 + 1540 * clamp(u * 1.2)); g2.addColorStop(0, '#6f93bd'); g2.addColorStop(0.7, '#9db6d4'); g2.addColorStop(1, 'rgba(170,190,214,0)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(640, 1125); ctx.quadraticCurveTo(985, 940, 1330, 1125); ctx.lineTo(1000 + pf.w * 0.9, pf.y); ctx.lineTo(1000 - pf.w * 0.9, pf.y); ctx.fill(); ctx.globalAlpha = 1; for (let i = 0; i < 26; i++) { ctx.globalAlpha = 0.25 * b; ctx.fillStyle = '#4a6c98'; const x = 660 + i * 24; ctx.fillRect(x + noise(i, 3) * 10, 1130, 3, 1200 * clamp(u) * (0.5 + 0.5 * Math.abs(noise(i * 3, 2)))); } ctx.globalAlpha = 1; }
  slab(ctx, A, graded('fc', A.face, []), clamp(q / 1.25, 0, 1.4)); fracture(ctx, grow, open); powder(ctx, A, q - 0.3, T - 0.3); reset(ctx);
  // dust puffs hissing out of the crack before release
  if (t > C0 + 0.3 && q < 0.6) { base(); for (let i = 0; i < 26; i++) { const ph = ((t * 1.5 + i * 0.37) % 1), x = 640 + (i / 26) * 650 * grow; ctx.globalAlpha = (1 - ph) * 0.5 * grow; glow(ctx, x, 1120 - 95 * Math.sin((i / 26) * 3.14) + ph * 60, 30 + 70 * ph, [255, 255, 255], 0.8); } reset(ctx); }
  fog(ctx, A, t, { y: 1350, h: 800, a: 0.45 * (1 - u), c: [206, 216, 230], speed: 90, seed: 3 });
  const v = clamp((q - 1) / 2.8); if (q > 0.9) motionBlur(ctx, 0, 20 * v, 0.03 * v, 5, W / 2, H * 0.6); if (q > 2.0) debris(ctx, t, seg(q, 2.0, 3.6));
  snow(ctx, t, { intensity: 0.35 + 0.65 * v, wind: 150 + 200 * v, fall: 260, dist: 150 * t + 700 * Math.max(0, q - 1) ** 2 });
  const flash = seg(q, 0, 0.05) * (1 - seg(q, 0.05, 0.5)); if (flash > 0) { ctx.globalAlpha = 0.10 * flash; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  whiteout(ctx, A, t, seg(q, 3.2, T + 0.1, E.in2), [226, 234, 243]);
};
/** Shot 2: from the valley floor. The cloud swallows house after house, then the lens. */
export const wallShot = (ctx: Ctx, A: Assets, t: number) => {
  const k = seg(t, 39.8, 45.2, E.lin), hit = w(7, 3), sh = 0.3 + 0.7 * seg(t, 40, 43.5) - 0.6 * seg(t, 45, 47);
  const cam = camera([{ t: 39.7, x: -50, y: -120, z: 1.24, r: 0.02 }, { t: 42.6, x: 20, y: -60, z: 1.02, r: -0.01, e: E.out }, { t: 46.5, x: 0, y: -150, z: 1.3, r: 0.012 }], t, { drift: 6, shake: sh });
  ctx.fillStyle = vgrad(ctx, 0, 1200, [[0, '#5b7394'], [1, '#b9c6d6']]); ctx.fillRect(0, 0, W, H);
  plate(ctx, cam, { img: graded('d_mid', A.mid, [[0, '#8fa2bd'], [1, '#8fa5c4']]), x: 300, y: 1260, w: 2500, par: 0.35 }); applyCam(ctx, cam, 0.55); powderWall(ctx, A, t, 0.12 + 0.88 * k, 'back', 1130); reset(ctx);
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = vgrad(ctx, 500, 1500, [[0, 'rgba(255,255,255,1)'], [1, rgb([lerp(230, 150, k), lerp(238, 172, k), lerp(248, 205, k)])]]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  applyCam(ctx, cam, 0.7); bank(ctx, 1080, 26, 3, '#a9bdd6', '#7f9abd', 24);
  const gone = [w(7, 0) - 0.5, w(7, 0), w(7, 0) + 0.25, w(7, 1), w(7, 2), w(7, 2) + 0.45, hit, hit + 0.45]; const order = [1, 0, 2, 4, 3, 5, 6, 7];
  HOUSES.forEach(([x, y, s, par], i) => { if (i === 3) { applyCam(ctx, cam, 0.86); bank(ctx, 1216, 22, 8, '#b7c9de', '#87a2c4', 36); } if (i === 6) { applyCam(ctx, cam, 1); bank(ctx, 1392, 26, 12, '#c6d5e6', '#8ca7c9', 54); }
    const g = gone[order.indexOf(i)], q = t - g; applyCam(ctx, cam, par); if (q < 0.9) { const m = E.in2(clamp(q / 0.9)); house(ctx, x + noise(t * 30, i) * 5 * clamp(q * 8 + 0.3), y - 18 + 70 * m, s, { cap: 1.1, bury: 0.38 + 0.62 * clamp(q / 0.5), lit: q < 0.08 ? 0.5 : 0, t, id: i, tone: 0.3, tilt: -0.12 * m }); }
    if (q > -0.1) { const e = clamp((q + 0.1) / 1.4); const N = 15; for (let j = 0; j < N; j++) { const a = (j / N) * 6.28 + i, R = (70 + 210 * E.out(e)) * s * 1.5; ctx.globalAlpha = 1; const px = x + Math.cos(a) * R * 1.15 + 20 * s, py = y - 70 * s - Math.abs(Math.sin(a)) * R * 0.95 + 20, sz = (300 + 330 * E.out(e)) * s; const im = A['puff' + ((j + i) % 10)]; ctx.save(); ctx.globalAlpha = clamp(e * 6) * 0.95; ctx.translate(px, py); ctx.rotate(a + t * 0.6); ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz); ctx.restore(); } } });
  applyCam(ctx, cam, 1.12); bank(ctx, 1560, 40, 20, '#d3dfec', '#93adcd', 78); reset(ctx);
  applyCam(ctx, cam, 1.2); powderWall(ctx, A, t + 9, seg(t, 41.4, 45.6, E.lin), 'front', 1420); reset(ctx);
  motionBlur(ctx, 12 * sh, 6, 0.03 * seg(t, 42, 45.5), 4); debris(ctx, t, 0.35 + 0.65 * k); snow(ctx, t, { intensity: 1, wind: 900, gust: 0.25, fall: 260 });
  whiteout(ctx, A, t, Math.max(1 - seg(t, 39.7, 40.35), seg(t, 44.9, 46.5, E.in2)), [232, 238, 245]);
};
