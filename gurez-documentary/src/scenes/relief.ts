import { Assets, Ctx, E, H, W, clamp, lerp, reset, rgb, seg, vgrad } from '../engine/core';
import { Meta, PLACE, label, pin } from '../engine/ParchmentMap';
import { relief, reliefPoint, topDist } from '../engine/Relief';
import { fog, whiteout } from '../engine/AtmosphericFog';
import { snow } from '../engine/SnowParticleSystem';
import { merc } from '../engine/LocationZoom';
import { drawMap, mapAt } from './map';
import { w } from '../timeline';
/** Match-cut: the flat map lifts into the real valley, ink turns to snow, camera dives to the village. */
export const reliefScene = (ctx: Ctx, A: Assets, M: Meta, t: number) => {
  const c = mapAt(t), u = seg(t, 15.35, 17.5, E.io), d = seg(t, 17.2, 20.1, E.in2), v = merc(PLACE.village[0], PLACE.village[1]);
  ctx.fillStyle = vgrad(ctx, 0, 900, [[0, '#8fa6c2'], [1, '#c6d3e2']]); ctx.fillRect(0, 0, W, H);
  const rise = 0.02 + 1.3 * seg(t, 15.3, 17.0, E.io), k = seg(t, 15.3, 16.8, E.io);
  const gl = relief(A, M, { rise, snow: seg(t, 15.75, 17.6, E.sine), pitch: lerp(Math.PI / 2 - 0.0005, 0.42, u) - 0.10 * d, az: lerp(0, 0.85, u) + 0.22 * seg(t, 16.5, 20, E.lin), dist: lerp(topDist(c.z), 6.2, u) * lerp(1, 0.22, d), cx: lerp(c.mx, v[0], k), cy: lerp(c.my, v[1], k), fog: u, t });
  ctx.drawImage(gl, 0, 0);
  const x = seg(t, 15.3, 15.75, E.sine); if (x < 1) { const b = (ctx.canvas as any)._b2 ?? ((ctx.canvas as any)._b2 = Object.assign(document.createElement('canvas'), { width: W, height: H })), c2 = b.getContext('2d'); reset(c2); drawMap(c2, A, M, t, 1 - x); ctx.globalAlpha = 1 - x; ctx.drawImage(b, 0, 0); ctx.globalAlpha = 1; }
  const s = seg(t, 16, 19.5, E.in2); fog(ctx, A, t, { y: 250, h: 700, a: 0.55 * u, c: [206, 218, 232], speed: 60 }); fog(ctx, A, t, { y: 1300, h: 800, a: 0.45 * s, speed: 120, seed: 3 });
  const p = reliefPoint(PLACE.village[0], PLACE.village[1], rise), nm = w(2, 5); pin(ctx, p[0], p[1], t, w(2, 2), 1 + 0.5 * d);
  const a = seg(t, nm - 0.1, nm + 0.7, E.lin) * (1 - seg(t, 19.2, 19.6)); if (a > 0) { // leader line + name plate
    const lx = p[0], ly = p[1] - 130 * (1 + 0.5 * d), L = E.out(clamp(a * 2)); ctx.strokeStyle = '#fff6e2'; ctx.lineWidth = 4; ctx.globalAlpha = clamp(a * 3); ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly - 110 * L); ctx.stroke(); reset(ctx);
    label(ctx, 'GUND GUL SHEIKH', W / 2, ly - 178, 50, a, { track: 0.03, col: '#ffffff', hc: 'rgba(18,36,70,.80)' }); label(ctx, '34.54° N   75.11° E', W / 2, ly - 228, 32, clamp(a * 1.4 - 0.4), { track: 0.08, col: '#ffe2b4', hc: 'rgba(18,36,70,.80)' }); }
  snow(ctx, t, { intensity: 0.9 * s, wind: 240, fall: 300 }); whiteout(ctx, A, t, seg(t, 19.15, 19.9, E.in2), [196, 208, 224]); void rgb; void H;
};
