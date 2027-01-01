import admin from '../../public/geo/admin.json';
import lines from '../../public/geo/lines.json';
import route from '../../public/geo/route.json';
import { Assets, Ctx, E, H, W, cached, clamp, reset, rgb, seg, win } from './core';
import { MapCam, merc, project } from './LocationZoom';
type Ring = number[][];
const O = merc(75.1, 34.5), U = 2 ** 22; // path units relative to a local origin keep float precision
const P2 = (rings: Ring[], close = true) => { const p = new Path2D(); for (const r of rings) { r.forEach(([a, b], i) => { const [x, y] = merc(a, b); i ? p.lineTo((x - O[0]) * U, (y - O[1]) * U) : p.moveTo((x - O[0]) * U, (y - O[1]) * U); }); if (close) p.closePath(); } return p; };
const memo = new Map<string, Path2D>(); const path = (k: string, f: () => Path2D) => { let p = memo.get(k); if (!p) memo.set(k, (p = f())); return p; };
const A_ = admin as unknown as { india: Ring[]; states: Record<string, Ring[]>; jk: Ring[]; ladakh: Ring[]; districts: Record<string, Ring[]> };
const L_ = lines as unknown as { rivers: { c: string; n: string; p: Ring }[]; lakes: Ring[]; roads: { c: string; p: Ring }[] };
export const R_ = route as unknown as { bandipora_dawar: Ring; dawar_village: Ring };
export const PLACE = { bandipora: [74.6431, 34.4188], dawar: [74.8294, 34.6334], village: [75.11389, 34.53889], srinagar: [74.7973, 34.0837] } as const;
const TIERS = [['india', -9], ['jk', 6.2], ['band', 8.4], ['gurez', 10.0], ['tulail', 12.0]] as const;
export type Meta = Record<string, { z: number; x0: number; y0: number; tw: number; th: number }>;
/** local path space -> screen; returns px per path unit */
const space = (ctx: Ctx, c: MapCam) => { const s = (256 * 2 ** c.z) / U, k = Math.cos(c.r) * s, n = Math.sin(c.r) * s, dx = (O[0] - c.mx) * U, dy = (O[1] - c.my) * U; ctx.setTransform(k, n, -n, k, W / 2 + dx * k - dy * n, H / 2 + dx * n + dy * k); return s; };
export const baseMap = (ctx: Ctx, A: Assets, M: Meta, c: MapCam) => {
  for (const [k, z0] of TIERS) {
    const a = clamp((c.z - z0) / 0.7); if (a <= 0) continue; const m = M[k], q = 256 * 2 ** (c.z - m.z), full = 2 ** m.z;
    ctx.setTransform(1, 0, 0, 1, W / 2, H / 2); ctx.rotate(c.r); ctx.globalAlpha = a; ctx.drawImage(A['map_' + k], (m.x0 - c.mx * full) * q, (m.y0 - c.my * full) * q, m.tw * q, m.th * q);
  }
  reset(ctx);
};
const ringsFor = (k: string): Ring[] => (k === 'india' ? A_.india : k === 'jk' ? A_.jk : k === 'ladakh' ? A_.ladakh : A_.districts[k]);
/** Spotlight one region: everything else sinks, the border inks itself in, the fill washes over. */
export const region = (ctx: Ctx, c: MapCam, k: string, o: { draw: number; fill: number; dim: number; col?: number[]; w?: number }) => {
  const rings = ringsFor(k), p = path('r' + k, () => P2(rings)), s = space(ctx, c);
  if (o.dim > 0) { const q = path('inv' + k, () => { const a = new Path2D(); a.rect(-U, -U, 2 * U, 2 * U); a.addPath(p); return a; }); ctx.globalAlpha = o.dim; ctx.fillStyle = '#4a3320'; ctx.fill(q, 'evenodd'); }
  const col = o.col ?? [190, 62, 34];
  if (o.fill > 0) { ctx.globalAlpha = o.fill; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgb([236, 168, 120]); ctx.fill(p); ctx.globalCompositeOperation = 'source-over'; }
  if (o.draw > 0) {
    const L = path_len(k, rings); ctx.globalAlpha = 1; ctx.lineJoin = 'round'; ctx.setLineDash([L * o.draw, L]);
    ctx.strokeStyle = 'rgba(255,240,210,.75)'; ctx.lineWidth = ((o.w ?? 6) + 7) / s; ctx.stroke(p); ctx.strokeStyle = rgb(col); ctx.lineWidth = (o.w ?? 6) / s; ctx.stroke(p); ctx.setLineDash([]);
  }
  reset(ctx);
};
const lens = new Map<string, number>();
const path_len = (k: string, rings: Ring[]) => { let v = lens.get(k); if (v === undefined) { v = 0; for (const r of rings) { let l = 0; for (let i = 1; i < r.length; i++) { const a = merc(r[i - 1][0], r[i - 1][1]), b = merc(r[i][0], r[i][1]); l += Math.hypot(a[0] - b[0], a[1] - b[1]) * U; } v = Math.max(v, l); } lens.set(k, v); } return v; };
export const stateLines = (ctx: Ctx, c: MapCam, a: number) => { if (a <= 0) return; const s = space(ctx, c), p = path('states', () => P2(Object.values(A_.states).flat())); ctx.globalAlpha = a; ctx.strokeStyle = '#6b4526'; ctx.lineWidth = 1.6 / s; ctx.setLineDash([7 / s, 5 / s]); ctx.stroke(p); reset(ctx); };
export const districtLines = (ctx: Ctx, c: MapCam, a: number) => { if (a <= 0) return; const s = space(ctx, c), p = path('dist', () => P2(Object.values(A_.districts).flat())); ctx.globalAlpha = a; ctx.strokeStyle = '#6b4526'; ctx.lineWidth = 2 / s; ctx.setLineDash([9 / s, 7 / s]); ctx.stroke(p); reset(ctx); };
export const waters = (ctx: Ctx, c: MapCam, a: number) => {
  if (a <= 0) return; const s = space(ctx, c), big = path('riv', () => P2(L_.rivers.filter((r) => r.c === 'river').map((r) => r.p), false)), sm = path('str', () => P2(L_.rivers.filter((r) => r.c !== 'river').map((r) => r.p), false)), lk = path('lake', () => P2(L_.lakes));
  ctx.lineCap = ctx.lineJoin = 'round'; ctx.globalAlpha = a; ctx.fillStyle = '#8fa9a6'; ctx.fill(lk); ctx.strokeStyle = '#4f7377'; ctx.lineWidth = 1.5 / s; ctx.stroke(lk);
  ctx.globalAlpha = a * clamp((c.z - 11) / 1.2) * 0.7; ctx.lineWidth = 2 / s; ctx.stroke(sm);
  ctx.globalAlpha = a; ctx.strokeStyle = '#3f6468'; ctx.lineWidth = clamp((c.z - 8) * 1.8, 2, 9) / s; ctx.stroke(big); ctx.strokeStyle = '#86a7a6'; ctx.lineWidth = clamp((c.z - 8) * 1.0, 1, 5) / s; ctx.stroke(big); reset(ctx);
};
/** Dashed route revealed along the real road geometry, with a marching head. */
export const routeLine = (ctx: Ctx, c: MapCam, k: keyof typeof R_, u: number, t: number) => {
  if (u <= 0) return; const r = R_[k], n = Math.max(2, Math.floor(u * (r.length - 1)) + 1), p = new Path2D(); let hx = 0, hy = 0, lx = 1e9, ly = 1e9;
  for (let i = 0; i < n; i++) { const [x, y] = project(c, r[i][0], r[i][1]); if (i === n - 1 || Math.hypot(x - lx, y - ly) > 3) { i ? p.lineTo(x, y) : p.moveTo(x, y); lx = x; ly = y; } hx = x; hy = y; }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(255,244,220,.85)'; ctx.lineWidth = 15; ctx.stroke(p); ctx.strokeStyle = '#b5331c'; ctx.lineWidth = 7; ctx.setLineDash([20, 15]); ctx.lineDashOffset = -t * 50; ctx.stroke(p); ctx.setLineDash([]);
  if (u < 1) { ctx.fillStyle = '#b5331c'; ctx.beginPath(); ctx.arc(hx, hy, 11, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff3d8'; ctx.lineWidth = 4; ctx.stroke(); }
  reset(ctx);
};
export const pin = (ctx: Ctx, x: number, y: number, t: number, t0: number, s = 1) => {
  const a = t - t0; if (a < 0) return; const d = E.back(clamp(a / 0.45)), y0 = y - (1 - clamp(d, 0, 2)) * 260;
  for (let k = 0; k < 3; k++) { const q = ((a - 0.3 + k * 0.5) % 1.5) / 1.5; if (a > 0.3 && q > 0) { ctx.globalAlpha = (1 - q) * 0.8; ctx.strokeStyle = '#b5331c'; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.ellipse(x, y, 120 * q * s, 62 * q * s, 0, 0, 7); ctx.stroke(); } }
  ctx.globalAlpha = 0.35 * clamp(a * 5); ctx.fillStyle = '#2a1608'; ctx.beginPath(); ctx.ellipse(x + 8 * s, y + 3, 24 * s, 9 * s, 0, 0, 7); ctx.fill();
  ctx.globalAlpha = clamp(a * 8); ctx.translate(x, y0); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-12, -32, -42, -48, -42, -86); ctx.arc(0, -86, 42, Math.PI, 0); ctx.bezierCurveTo(42, -48, 12, -32, 0, 0);
  const g = ctx.createLinearGradient(-42, 0, 42, 0); g.addColorStop(0, '#dd5233'); g.addColorStop(1, '#8f2210'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#fff1d6'; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#fff1d6'; ctx.beginPath(); ctx.arc(0, -86, 16, 0, 7); ctx.fill(); reset(ctx);
};
/** Antique map lettering: letterspaced, tracks in, ink-soaked halo. */
export const label = (ctx: Ctx, s: string, x: number, y: number, size: number, u: number, o: { track?: number; it?: boolean; col?: string; halo?: number; hc?: string; rot?: number; align?: 'c' | 'l' } = {}) => {
  if (u <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); ctx.font = `${o.it ? 'italic ' : ''}${size}px "IM Fell"`; ctx.textBaseline = 'middle';
  const tr = (o.track ?? 0.16) * size * (1 + 0.9 * (1 - E.out(u))), ws = [...s].map((c) => ctx.measureText(c).width + tr), tot = ws.reduce((a, b) => a + b, 0) - tr; let px = o.align === 'l' ? 0 : -tot / 2; const n = s.length;
  const ch = [...s]; const xs = ws.map((w) => { const v = px; px += w; return v; });
  for (const pass of [0, 1]) ch.forEach((c, i) => { const q = E.out(clamp(u * 1.8 - (i / n) * 0.8)); ctx.globalAlpha = q; const yy = (1 - q) * size * 0.35; if (!pass) { ctx.strokeStyle = o.hc ?? `rgba(240,222,184,${o.halo ?? 0.85})`; ctx.lineWidth = size * 0.22; ctx.lineJoin = 'round'; ctx.strokeText(c, xs[i], yy); } else { ctx.fillStyle = o.col ?? '#3b2110'; ctx.fillText(c, xs[i], yy); } });
  ctx.restore(); ctx.globalAlpha = 1;
};
/** Real named summits, drawn as pen-and-ink peaks. */
const PEAKS: [string, number, number, number, number][] = [['K2', 76.5133, 35.8808, 6.3, 9.3], ['Nanga Parbat', 74.5892, 35.2375, 6.3, 9.8], ['Nun Kun', 76.02, 33.98, 6.5, 9.3], ['Harmukh', 74.9076, 34.4061, 8.6, 11.3]];
export const peaks = (ctx: Ctx, c: MapCam) => PEAKS.forEach(([n, lo, la, z0, z1]) => {
  const a = clamp((c.z - z0) * 2) * clamp((z1 - c.z) * 2); if (a <= 0) return; const [x, y] = project(c, lo, la); if (x < -80 || x > W + 80 || y < -80 || y > H + 80) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(1.25, 1.25); ctx.lineJoin = 'round'; ctx.fillStyle = '#f2e3c0'; ctx.strokeStyle = '#4a2e1a'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-36, 8); ctx.lineTo(-17, -20); ctx.lineTo(-10, -13); ctx.lineTo(4, -42); ctx.lineTo(16, -18); ctx.lineTo(21, -23); ctx.lineTo(40, 8); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 1.5; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(5 + i * 3.4, -36 + i * 5.2); ctx.lineTo(2 + i * 4.6, -14 + i * 3.1); ctx.stroke(); } ctx.restore(); label(ctx, n, x, y + 34, 34, a, { it: true, track: 0.04 });
});
const compass = (sz: number) => cached('compass' + sz, sz, sz, (c) => {
  c.translate(sz / 2, sz / 2); c.scale(sz / 300, sz / 300); c.strokeStyle = '#4a2e1a'; c.fillStyle = '#4a2e1a'; for (const [r, w] of [[140, 3], [132, 1.2], [100, 1.5]]) { c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }
  for (let i = 0; i < 72; i++) { c.save(); c.rotate((i * Math.PI) / 36); c.fillRect(-0.8, -132, 1.6, i % 6 ? 6 : 13); c.restore(); }
  for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { c.save(); c.rotate((i * Math.PI) / 2 + (k ? 0 : Math.PI / 4)); const R = k ? 122 : 78, w = k ? 20 : 14; c.beginPath(); c.moveTo(0, -R); c.lineTo(w, -w); c.lineTo(0, 0); c.closePath(); c.fillStyle = '#5b3a20'; c.fill(); c.beginPath(); c.moveTo(0, -R); c.lineTo(-w, -w); c.lineTo(0, 0); c.closePath(); c.fillStyle = '#efdcb0'; c.fill(); c.lineWidth = 1.5; c.stroke(); c.restore(); }
  c.fillStyle = '#9c2f18'; c.font = '34px "IM Fell"'; c.textAlign = 'center'; c.fillText('N', 0, -104);
});
/** Frame, graticule ticks, true scale bar, settling compass: the cartographer's furniture. */
export const furniture = (ctx: Ctx, c: MapCam, t: number, t0: number, a: number) => {
  if (a <= 0) return; reset(ctx); const v = cached('vig', W, H, (k) => { const g = k.createRadialGradient(W / 2, H / 2, 620, W / 2, H / 2, 1230); g.addColorStop(0, 'rgba(70,38,14,0)'); g.addColorStop(0.7, 'rgba(70,38,14,.28)'); g.addColorStop(1, 'rgba(40,18,4,.82)'); k.fillStyle = g; k.fillRect(0, 0, W, H); }); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(v, 0, 0); ctx.globalCompositeOperation = 'source-over';
  const m = 34; ctx.strokeStyle = '#3f2412'; ctx.lineWidth = 4; ctx.strokeRect(m, m, W - 2 * m, H - 2 * m); ctx.lineWidth = 1.5; ctx.strokeRect(m + 18, m + 18, W - 2 * m - 36, H - 2 * m - 36);
  const deg = 360 / 2 ** c.z / 256, st = [10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01].find((s) => s / deg < 330) ?? 0.01, lon0 = c.mx * 360 - 180; ctx.fillStyle = '#3f2412'; ctx.font = '30px "IM Fell"'; ctx.textAlign = 'center';
  for (let l = Math.ceil((lon0 - (W / 2) * deg) / st); l * st < lon0 + (W / 2) * deg; l++) { const x = W / 2 + (l * st - lon0) / deg; if (x < 90 || x > W - 90) continue; ctx.fillRect(x - 1, m, 2, 18); ctx.fillText(`${+(l * st).toFixed(2)}°E`, x, m + 56); }
  ctx.textAlign = 'left';
  const km = (40075 * Math.cos((34.5 * Math.PI) / 180)) / (256 * 2 ** c.z), L = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1].find((k) => k / km < 300) ?? 1, w = L / km, bx = 92, by = H - 104; for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#efdcb0' : '#3f2412'; ctx.fillRect(bx + (w * i) / 4, by, w / 4, 10); } ctx.strokeStyle = '#3f2412'; ctx.strokeRect(bx, by, w, 10); ctx.fillStyle = '#3f2412'; ctx.font = '42px "IM Fell"'; ctx.fillText(`${L} km`, bx + w + 16, by + 14);
  const q = clamp((t - t0) / 2.4), sw = Math.exp(-q * 4) * Math.sin(q * 16) * 1.6 + c.r, cs = 210; ctx.translate(W - 168, 232); ctx.rotate(sw); ctx.globalAlpha = a * 0.92; ctx.drawImage(compass(420), -cs / 2, -cs / 2, cs, cs); reset(ctx);
};
/** Scroll opens from the middle: u 0..1 */
export const unroll = (ctx: Ctx, u: number, draw: () => void) => {
  const h = (H / 2 + 120) * u; ctx.save(); ctx.beginPath(); ctx.rect(0, H / 2 - h, W, h * 2); ctx.clip(); draw(); ctx.restore(); reset(ctx); if (u >= 1) return;
  const R = 74; for (const s of [-1, 1]) { const y = H / 2 + s * h; const g = ctx.createLinearGradient(0, y - R, 0, y + R); g.addColorStop(0, '#6f4b2a'); g.addColorStop(0.28, '#f3deb0'); g.addColorStop(0.55, '#d9b77e'); g.addColorStop(1, '#573718'); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = s * 14; ctx.fillStyle = g; ctx.fillRect(-20, y - R, W + 40, R * 2); ctx.shadowColor = 'transparent'; ctx.globalAlpha = 0.25; ctx.fillStyle = '#4a2e1a'; for (let i = 0; i < 9; i++) ctx.fillRect(0, y - R + 12 + i * 15 + Math.sin(i * 7) * 4, W, 1.5); ctx.globalAlpha = 1; } reset(ctx);
};
export { win };
