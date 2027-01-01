import { Assets, Ctx, E, H, W, clamp, hash, lerp, noise, seg } from './core';
import { flake } from './SnowParticleSystem';
const puff = (A: Assets, i: number) => A['puff' + (i % 10)];
/** One lit, rotating, expanding powder puff. */
export const drawPuff = (ctx: Ctx, A: Assets, i: number, x: number, y: number, s: number, a: number, rot: number) => {
  if (a <= 0.01 || s < 2) return; ctx.globalAlpha = clamp(a); const c = Math.cos(rot), n = Math.sin(rot), m = ctx.getTransform();
  ctx.transform(c, n, -n, c, x, y); ctx.drawImage(puff(A, i), -s / 2, -s / 2, s, s); ctx.setTransform(m);
};
/** Slide path on the face plate (plate px, 2000x2600): u 0 = crown, 1 = valley floor. */
export const path = (u: number) => ({ x: 1000 + 60 * Math.sin(u * 5), y: lerp(1080, 2600, u), w: lerp(330, 800, u ** 0.8), s: lerp(120, 400, u ** 1.1) });
/** Crown fracture: a jagged line that creeps across the slab, then opens. */
export const crown = Array.from({ length: 41 }, (_, i) => { const u = i / 40; return [lerp(640, 1330, u), 1120 - 95 * Math.sin(u * Math.PI) + noise(i * 0.9, 50) * 26 + noise(i * 2.3, 51) * 10] as [number, number]; });
export const fracture = (ctx: Ctx, grow: number, open: number) => {
  if (grow <= 0) return; const n = Math.max(2, Math.ceil(grow * 41)), P = crown.slice(0, n);
  ctx.lineJoin = 'round';
  ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  for (let i = P.length - 1; i >= 0; i--) { const e = Math.sin((i / 40) * Math.PI) ** 0.6; ctx.lineTo(P[i][0], P[i][1] + 5 + open * 64 * e); }
  ctx.closePath(); const g = ctx.createLinearGradient(0, 1000, 0, 1190); g.addColorStop(0, '#2c4d78'); g.addColorStop(1, '#7ea3c9'); ctx.fillStyle = g; ctx.globalAlpha = 1; ctx.fill();
  ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = '#142844'; ctx.lineWidth = 5; ctx.stroke();
  // side cracks branching down-slope
  for (let k = 0; k < 12; k++) { const u = (k + 0.5) / 12; if (u > grow) break; const g2 = clamp((grow - u) * 3), p = crown[Math.floor(u * 40)]; ctx.beginPath(); ctx.moveTo(p[0], p[1]); let x = p[0], y = p[1];
    for (let j = 0; j < 7 * g2; j++) { x += noise(j * 1.3 + k * 9, 60) * 22; y += 20 + 14 * hash(j, k); ctx.lineTo(x, y); } ctx.lineWidth = 2.5; ctx.globalAlpha = 0.7; ctx.strokeStyle = '#3a5f8c'; ctx.stroke(); }
  ctx.globalAlpha = 1;
};
/** Moving slab: irregular plates that share edges (seamless at rest), then part, tilt and crumble. */
const SC = 11, SR = 8;
const vert = (c: number, r: number): [number, number] => { const u = clamp(c / SC), p = crown[Math.round(u * 40)], k = r * 99 + c, in_ = c > 0 && c < SC ? 1 : 0.5; return [p[0] + (hash(k, 71) - 0.5) * 52 * in_ + (c === 0 ? -1 : c === SC ? 1 : 0) * r * 9, p[1] + (r === 0 ? 0 : r * 62 + (hash(k, 72) - 0.5) * 50)]; };
export const slab = (ctx: Ctx, A: Assets, face: CanvasImageSource, s: number) => {
  if (s <= 0) return;
  const pos = (r: number, c: number) => { const id = r * 31 + c, q = Math.max(0, s - (SR - r) * 0.022 - hash(id, 2) * 0.10); return { id, q, dy: 860 * q * q + 26 * q, dx: (hash(id, 3) - 0.5) * 150 * q * q }; };
  for (let r = SR - 1; r >= 0; r--) for (let c = 0; c < SC; c++) {
    const { id, q, dy, dx } = pos(r, c), a = 1 - seg(q, 0.42, 0.85, E.lin); if (a <= 0) continue;
    const P = [vert(c, r), vert(c + 1, r), vert(c + 1, r + 1), vert(c, r + 1)], mx = (P[0][0] + P[2][0]) / 2, my = (P[0][1] + P[2][1]) / 2, k = clamp(q * 5), sh = 1 - 0.25 * clamp(q * 1.6);
    const poly = () => { ctx.beginPath(); P.forEach(([x, y]) => ctx.lineTo((x - mx) * sh, (y - my) * sh)); ctx.closePath(); };
    ctx.save(); ctx.globalAlpha = a; ctx.translate(mx + dx, my + dy); ctx.rotate((hash(id, 4) - 0.5) * 1.5 * q * q);
    ctx.translate(0, 12 * k); poly(); ctx.fillStyle = '#5f82ab'; ctx.globalAlpha = a * k; ctx.fill(); ctx.translate(0, -12 * k); ctx.globalAlpha = a; // broken lower edge: slab thickness
    poly(); ctx.save(); ctx.clip(); ctx.drawImage(face, -mx, -my, 2000, 2600); ctx.fillStyle = hash(id, 5) > 0.5 ? '#fff' : '#45699a'; ctx.globalAlpha = a * k * 0.22 * hash(id, 6); ctx.fillRect(-150, -150, 300, 300); ctx.restore();
    ctx.globalAlpha = a * k * 0.5; ctx.strokeStyle = '#38598a'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  }
  // snow dust boiling up between the plates as they grind
  for (let i = 0; i < 150; i++) { const r = Math.floor(hash(i, 81) * SR), c = Math.floor(hash(i, 82) * SC), { q, dy, dx } = pos(r, c), d0 = 0.05 + hash(i, 83) * 0.4, v = (s - d0) / 0.9; if (v <= 0 || v >= 1 || q <= 0) continue; const p = vert(c, r); drawPuff(ctx, A, i, p[0] + 30 + dx, p[1] + dy * 0.85 + 20 - v * 40, (60 + 150 * hash(i, 84)) * (0.5 + 1.3 * v), Math.sin(Math.min(1, v * 1.6) * 1.57) * (1 - v * v) * 0.95, hash(i, 85) * 6.28 + v); }
  ctx.globalAlpha = 1;
};
/** front position along the path for slide clock q (s) */
export const front = (q: number, T: number) => clamp((q / T) ** 1.75, 0, 1.15);
/** Dense powder cloud pouring down the face: shaded wake + boiling head. Drawn in plate space. */
export const powder = (ctx: Ctx, A: Assets, q: number, T: number) => {
  if (q <= 0) return; const N = 430, list: [number, () => void][] = [];
  for (let i = 0; i < N; i++) { // wake
    const tb = (i / N) * T * 1.02, age = q - tb; if (age < 0) continue;
    const u = front(tb, T), lane = (hash(i, 21) * 2 - 1), p = path(u + 0.05 * Math.min(1, age)), g = E.out(clamp(age / 1.6));
    const s = p.s * (0.40 + 0.95 * g) * (0.45 + 0.95 * hash(i, 22) ** 1.5), a = 0.95 * Math.min(1, age * 9) * (1 - 0.55 * clamp(age / 3.2));
    const x = p.x + lane * p.w * (0.8 + 0.35 * g) + noise(age * 1.3 + i, 23) * 24, y = p.y - s * (0.10 + 0.42 * g) * (0.5 + hash(i, 24)) + 20;
    list.push([u - g * 0.02, () => drawPuff(ctx, A, i, x, y, s, a, hash(i, 25) * 6.28 + age * (hash(i, 26) - 0.5) * 1.5)]);
  }
  const M = 230, life = 0.62; // head: recycled puffs roll up and over the leading edge
  for (let i = 0; i < M; i++) {
    const ph = q / life + hash(i, 31), cyc = Math.floor(ph), v = ph - cyc, id = i + cyc * 131, uf = front(q, T), p = path(uf), lane = hash(id, 32) * 2 - 1, edge = Math.sqrt(1 - lane * lane * 0.85);
    const lobe = noise(lane * 3.2 + 7, 35) * 0.75 + noise(lane * 8 + q * 0.5, 36) * 0.35, bulge = (edge - 0.55) * p.w * 0.55 + lobe * p.s * 0.9; const roll = v * Math.PI, s = p.s * (0.45 + 0.65 * v) * (0.45 + 0.9 * hash(id, 33) ** 1.4), a = Math.sin(v * Math.PI) ** 0.5;
    const x = p.x + lane * p.w * 1.08, y = p.y + bulge - (1 - Math.cos(roll)) * p.s * 0.38 + 30;
    list.push([uf + 0.02 + edge * 0.02 - v * 0.03, () => drawPuff(ctx, A, id, x, y, s, a, hash(id, 34) * 6.28 + v * 1.4 * (lane > 0 ? 1 : -1))]);
  }
  list.sort((a, b) => a[0] - b[0]).forEach((l) => l[1]());
  // ejecta: lumps thrown ahead of the front
  ctx.fillStyle = '#eef4fa';
  for (let i = 0; i < 70; i++) { const ph = q / 0.7 + hash(i, 41), cyc = Math.floor(ph), v = ph - cyc, id = i + cyc * 151, p = path(front(q, T)), lane = hash(id, 42) * 2 - 1; ctx.globalAlpha = (1 - v) * 0.7; const r = (3 + 8 * hash(id, 43) ** 2) * p.s / 260;
    ctx.beginPath(); ctx.ellipse(p.x + lane * p.w * (1 + v * 0.5), p.y + p.s * 0.3 + noise(lane * 3.2 + 7, 35) * p.s * 0.7 + v * p.s * (0.9 + hash(id, 44)) - Math.sin(v * 3.14) * p.s * 0.8, r, r * 1.25, lane * -0.6, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
};
/** Approaching powder wall seen from the valley floor. k 0..1 = growth; z -1 back ranks, +1 front ranks. */
export const wall = (ctx: Ctx, A: Assets, t: number, k: number, rank: 'back' | 'front', ground: number) => {
  const N = rank === 'back' ? 300 : 170, top = lerp(ground - 120, -500, E.in2(k) * 0.55 + k * 0.45), R = lerp(130, 560, k);
  const L: [number, number, number, number, number, number][] = [];
  for (let i = 0; i < N; i++) {
    const life = 0.9 + hash(i, 1) * 0.8, ph = t / life + hash(i, 2), cyc = Math.floor(ph), v = ph - cyc, id = i + cyc * 211 + (rank === 'back' ? 0 : 5000), lane = hash(id, 3), dep = hash(id, 4);
    const env = 0.72 + 0.28 * Math.sin(lane * 5 + 1.2 + t * 0.35) + noise(lane * 7 + t * 0.5, 9) * 0.16, yTop = lerp(ground, top, clamp(env));
    const y = rank === 'back' ? lerp(ground + 40, yTop, Math.sqrt(hash(id, 5)) * 0.98) - v * R * 0.35 : lerp(ground + 260 + 200 * k, yTop + 300, hash(id, 5) * k) - v * R * 0.3;
    const s = R * (0.55 + 0.75 * hash(id, 6)) * (0.7 + 0.5 * v) * (rank === 'back' ? 1 : 1.25);
    L.push([y - dep * 60, lane * (W + 500) - 250 + (v - 0.5) * 90, y, s, Math.sin(v * Math.PI) ** 0.45 * (rank === 'back' ? 1 : clamp(k * 2.2 - 0.5)), id]);
  }
  L.sort((a, b) => a[0] - b[0]).forEach(([, x, y, s, a, id]) => drawPuff(ctx, A, id, x, y, s, a, hash(id, 7) * 6.28 + t * (hash(id, 8) - 0.5)));
  ctx.globalAlpha = 1;
};
/** Foreground debris: soft snow lumps with directional blur, flying past the lens. */
export const debris = (ctx: Ctx, t: number, k: number, dir = 1) => {
  for (let i = 0; i < 170 * k; i++) {
    const life = 0.28 + hash(i, 61) * 0.4, ph = t / life + hash(i, 62), cyc = Math.floor(ph), v = ph - cyc, id = i + cyc * 173, a0 = -0.9 + 1.8 * hash(id, 63) + (dir > 0 ? 0.6 : 2.5), r = E.in2(v) * 1500, cx = W * (0.3 + 0.4 * hash(id, 64)), cy = H * 0.5;
    const x = cx + Math.cos(a0) * r, y = cy + Math.sin(a0) * r * 1.1, s = (14 + 70 * hash(id, 65) ** 3) * (0.3 + v * 2), fl = flake(hash(id, 67) > 0.5 ? 0.2 : 0.9, id % 3);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a0); ctx.scale(1.2 + v * 2.6, 1); ctx.rotate(hash(id, 68) * 6); ctx.globalAlpha = (1 - v) * 0.8 * clamp(v * 5); ctx.drawImage(fl, -s / 2, -s / 2, s, s); ctx.restore();
  }
  ctx.globalAlpha = 1;
};
