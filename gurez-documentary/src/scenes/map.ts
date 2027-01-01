import { Assets, Ctx, E, W, H, clamp, graded, reset, seg, win } from '../engine/core';
import { MapCam, Stop, mapCam, project } from '../engine/LocationZoom';
import { Meta, PLACE, baseMap, districtLines, furniture, label, peaks, pin, region, routeLine, stateLines, unroll, waters } from '../engine/ParchmentMap';
import { motionBlur } from '../engine/CameraController';
import { w } from '../timeline';
const V = PLACE.village;
export const T = { india: w(1, 2), jk: w(1, 7), band: w(1, 10), gurez: w(1, 13), tulail: w(1, 18) };
export const STOPS: Stop[] = [
  { t0: 0, t1: 0, lon: 81.5, lat: 23.2, z: 5.62, r: -0.05 }, { t0: 6.0, t1: T.india + 0.1, lon: 81.5, lat: 23.2, z: 5.12, r: 0 },
  { t0: T.india + 0.75, t1: T.jk + 0.2, lon: 75.15, lat: 34.3, z: 7.55, r: 0.02 }, { t0: T.jk + 0.62, t1: T.band + 0.15, lon: 74.86, lat: 34.56, z: 9.72, r: -0.015 },
  { t0: T.band + 0.62, t1: T.gurez + 0.2, lon: 74.9, lat: 34.585, z: 10.95, r: 0.02 }, { t0: T.gurez + 0.55, t1: T.tulail + 0.1, lon: V[0] - 0.012, lat: V[1] + 0.006, z: 12.75, r: 0 }, ];
export const mapAt = (t: number) => mapCam(STOPS, t);
export const drawMap = (ctx: Ctx, A: Assets, M: Meta, t: number, furn = 1) => {
  const c: MapCam = mapAt(t); baseMap(ctx, A, M, c);
  const fI = seg(t, T.india - 0.55, T.india + 0.35), kI = 1 - clamp((c.z - 5.6) / 0.9);
  stateLines(ctx, c, 0.55 * fI * (1 - clamp((c.z - 7.2) / 0.8)));
  if (kI > 0) region(ctx, c, 'india', { draw: fI, fill: 0.55 * seg(t, T.india - 0.1, T.india + 0.4) * kI, dim: 0.30 * fI * kI, w: 5 });
  const fJ = seg(t, T.jk - 0.55, T.jk + 0.35), kJ = 1 - clamp((c.z - 8.3) / 0.8); if (fJ > 0 && kJ > 0) { region(ctx, c, 'jk', { draw: fJ, fill: 0.7 * seg(t, T.jk - 0.1, T.jk + 0.3) * kJ, dim: 0.34 * fJ * kJ, w: 6 }); }
  waters(ctx, c, clamp((c.z - 7.6) / 1.2)); void districtLines;
  const fB = seg(t, T.band - 0.5, T.band + 0.4), kB = 1 - clamp((c.z - 11.2) / 0.8); if (fB > 0) region(ctx, c, 'Bandipore', { draw: fB, fill: 0.5 * seg(t, T.band - 0.1, T.band + 0.3) * kB, dim: 0.34 * fB * kB, w: 6 });
  peaks(ctx, c);
  const pj = (p: readonly [number, number]) => project(c, p[0], p[1]);
  routeLine(ctx, c, 'bandipora_dawar', seg(t, T.band + 0.25, T.gurez + 0.1, E.sine), t); routeLine(ctx, c, 'dawar_village', seg(t, T.gurez + 0.25, T.tulail + 0.35, E.sine), t);
  // lettering
  const l = (s: string, x: number, y: number, z: number, a: number, b: number, o = {}) => { const u = seg(t, a - 0.12, a + 0.36, E.lin) * (1 - seg(t, b - 0.28, b, E.sine)); ctx.save(); label(ctx, s, x, y, Math.max(32, z * 0.52), u, o); ctx.restore(); };
  let p = project(c, 79.2, 22.6); l('INDIA', p[0] - 20, p[1], 126, T.india - 0.15, T.india + 1.15, { track: 0.16 });
  p = project(c, 75.1, 32.1); l('JAMMU &', p[0], p[1] - 34, 92, T.jk - 0.1, T.jk + 1.12, { track: 0.14 }); l('KASHMIR', p[0], p[1] + 22, 92, T.jk, T.jk + 1.12, { track: 0.14 });
  p = project(c, 74.95, 34.30); l('BANDIPORA', p[0], p[1] + 190, 104, T.band - 0.1, T.band + 1.08, { track: 0.12 }); l('district', p[0], p[1] + 242, 60, T.band + 0.1, T.band + 1.08, { it: true, track: 0.06 });
  p = pj(PLACE.bandipora); if (c.z < 11.6) { pin(ctx, p[0], p[1], t, T.band + 0.1, 0.62); l('Bandipora', p[0] + 44, p[1] + 20, 38, T.band + 0.2, T.gurez + 0.75, { it: true, align: 'l', track: 0.03 }); }
  p = pj(PLACE.dawar); pin(ctx, p[0], p[1], t, T.gurez - 0.1, 0.72); l('Dawar', p[0] - 40, p[1] - 150 + 30, 40, T.gurez, T.tulail + 0.1, { it: true, track: 0.03 });
  p = project(c, 74.86, 34.72); l('GUREZ VALLEY', p[0] + 20, p[1] - 90, 96, T.gurez - 0.1, T.gurez + 1.25, { track: 0.08 });
  p = pj(V); l('TULAIL', p[0], p[1] - 420, 150, T.tulail - 0.15, 15.6, { track: 0.22 }); l('VALLEY', p[0], p[1] - 352, 62, T.tulail, 15.6, { track: 0.5 });
  const kr = project(c, 75.03, 34.5585); l('Kishanganga R.', kr[0] + 30, kr[1] + 58, 36, T.tulail - 0.1, 15.6, { it: true, col: '#2c5054', track: 0.05, rot: 0.33 });
  if (furn > 0) furniture(ctx, c, t, 6.3, furn);
  const v = c.v; motionBlur(ctx, 0, 0, clamp(v * 0.8, -0.12, 0.12), 9);
};
/** Scroll opens over the blizzard, then the whole zoom chain plays. */
export const map = (ctx: Ctx, A: Assets, M: Meta, t: number) => {
  const u = seg(t, 6.05, 6.95, E.io); if (u >= 1) drawMap(ctx, A, M, t); else if (u > 0) { const b = (ctx.canvas as any)._b ?? ((ctx.canvas as any)._b = Object.assign(document.createElement('canvas'), { width: W, height: H })); const c2 = b.getContext('2d'); reset(c2); drawMap(c2, A, M, t); unroll(ctx, u, () => ctx.drawImage(b, 0, 0)); }
};
void graded; void win;
