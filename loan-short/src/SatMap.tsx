import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, HEAD, TYPE, ease, lin } from './theme';
import sat from './data/sat.json';

/*
 * Buried Chronicles signature PARCHMENT MAP (16:9): real Sentinel-2 imagery (EOX s2cloudless 2016, CC BY 4.0) graded to
 * aged parchment, with arrows that draw themselves, an encirclement ring that snaps shut and contracts, place markers that
 * stamp in, and a slow 2.5D camera. Front lines and arrows are drawn as APPROXIMATE (labelled on screen).
 */
export type LL = [number, number];
export type Lv = '4' | '5' | '8' | '10';
const meta = sat.levels as Record<Lv, { z: number; x0: number; y0: number; w: number; h: number }>;
export const px = (lv: Lv, [lat, lon]: LL) => {
  const s = 256 * 2 ** meta[lv].z;
  const x = ((lon + 180) / 360) * s, r = (lat * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * s;
  return { x: x - meta[lv].x0, y: y - meta[lv].y0 };
};
export const P: Record<string, LL> = {
  stalingrad: [48.708, 44.513], kalach: [48.689, 43.53], sovetsky: [48.6, 43.78], serafimovich: [49.582, 42.736], kletskaya: [49.313, 43.065],
  sarpa: [48.1, 44.8], kotelnikovo: [47.633, 43.142], myshkova: [48.17, 43.77], tatsinskaya: [48.2, 41.28], boguchar: [49.93, 40.55], rostov: [47.235, 39.7],
  pitomnik: [48.67, 44.16], gumrak: [48.785, 44.35], berlin: [52.52, 13.4], wolfslair: [54.08, 21.5], moscow: [55.75, 37.62], kharkov: [49.99, 36.23],
  voronezh: [51.66, 39.2], maikop: [44.61, 40.1], grozny: [43.32, 45.69], kursk: [51.73, 36.19], kiev: [50.45, 30.52], warsaw: [52.23, 21.01],
};
// approximate outline of the Stalingrad pocket, late November 1942
export const POCKET: LL[] = [[48.86, 44.62], [48.95, 44.33], [48.9, 44.04], [48.74, 43.9], [48.6, 44.02], [48.55, 44.33], [48.62, 44.56], [48.74, 44.6]];

export type Cam = { c: LL; z: number };
export type Path = { pts: LL[]; color: string; draw: [number, number]; w?: number; label?: string; arrow?: boolean; dash?: boolean; retract?: [number, number] };
export type Mark = { at: LL; label: string; t: number; kind?: 'dot' | 'x' | 'hq' | 'plane'; sub?: string; side?: 'l' | 'r'; size?: number };
export type Area = { pts: LL[]; t: number; color?: string; label?: string; shrink?: [number, number, number]; cut?: { t: number; lines: [LL, LL][] } };
export type Tag = { at: LL; text: string; t: number; color?: string; size?: number; rot?: number };

const polyLen = (p: { x: number; y: number }[]) => p.slice(1).reduce((a, q, i) => a + Math.hypot(q.x - p[i].x, q.y - p[i].y), 0);
const along = (p: { x: number; y: number }[], k: number) => {
  let d = polyLen(p) * k;
  for (let i = 1; i < p.length; i++) {
    const s = Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
    if (d <= s || i === p.length - 1) { const t = s ? Math.min(1, d / s) : 0; return { x: p[i - 1].x + (p[i].x - p[i - 1].x) * t, y: p[i - 1].y + (p[i].y - p[i - 1].y) * t, a: Math.atan2(p[i].y - p[i - 1].y, p[i].x - p[i - 1].x) }; }
    d -= s;
  }
  return { ...p[0], a: 0 };
};
// smooth a polyline (Chaikin) so arrows read as hand-drawn sweeps
const smooth = (p: { x: number; y: number }[], it = 2) => {
  let q = p;
  for (let k = 0; k < it; k++) {
    const r = [q[0]];
    for (let i = 0; i < q.length - 1; i++) { const a = q[i], b = q[i + 1]; r.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 }, { x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 }); }
    r.push(q[q.length - 1]); q = r;
  }
  return q;
};

export const SatMap: React.FC<{ lv: Lv; keys: { at: number; cam: Cam }[]; paths?: Path[]; marks?: Mark[]; areas?: Area[]; tags?: Tag[]; title?: { at: number; out: number; top: string; sub?: string }; snow?: boolean; note?: string }> = ({ lv, keys, paths = [], marks = [], areas = [], tags = [], title, snow = true, note = 'FRONTS AND ARROWS APPROXIMATE · PRESENT-DAY IMAGERY' }) => {
  const f = useCurrentFrame();
  let c = px(lv, keys[0].cam.c), z = keys[0].cam.z;
  for (let i = 1; i < keys.length; i++) {
    if (f >= keys[i - 1].at) {
      const k = ease(f, keys[i - 1].at, keys[i].at), a = px(lv, keys[i - 1].cam.c), b = px(lv, keys[i].cam.c);
      c = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; z = keys[i - 1].cam.z + (keys[i].cam.z - keys[i - 1].cam.z) * k;
    }
  }
  const m = meta[lv];
  return (
    <AbsoluteFill style={{ background: '#2a2117', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: -240, transform: `perspective(2600px) rotateX(11deg) rotateZ(${-0.8 + Math.sin(f / 90) * 0.25}deg)`, transformOrigin: '50% 60%' }}>
        <div style={{ position: 'absolute', left: 240 + 540, top: 240 + 960 }}>
          <div style={{ position: 'absolute', transform: `scale(${z}) translate(${-c.x}px, ${-c.y}px)`, transformOrigin: '0 0' }}>
            <Img src={staticFile('assets/backgrounds/paper.jpg')} style={{ position: 'absolute', left: -3000, top: -3000, width: m.w + 6000, height: m.h + 6000, objectFit: 'cover', filter: 'sepia(0.6) brightness(0.92)' }} />
            <Img src={staticFile(`assets/sat/z${lv}.jpg`)} style={{ position: 'absolute', left: 0, top: 0, width: m.w, height: m.h, filter: 'grayscale(1) sepia(0.7) contrast(1.1) brightness(1.55)', mixBlendMode: 'multiply', WebkitMaskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 72%, transparent 100%)', maskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 72%, transparent 100%)' }} />
            <svg width={m.w} height={m.h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
              <defs><filter id="rough"><feTurbulence baseFrequency="0.05" numOctaves="2" seed="7" /><feDisplacementMap in="SourceGraphic" scale="4" /></filter></defs>
              {Array.from({ length: 7 }, (_, i) => <line key={i} x1={0} y1={((i + 1) * m.h) / 8} x2={m.w} y2={((i + 1) * m.h) / 8} stroke="#3b2a18" strokeOpacity={0.12} strokeWidth={2 / z} strokeDasharray={`${6 / z} ${14 / z}`} />)}
              {areas.map((ar, i) => {
                if (f < ar.t) return null;
                const pts = ar.pts.map((q) => px(lv, q));
                const cx = pts.reduce((a, q) => a + q.x, 0) / pts.length, cy = pts.reduce((a, q) => a + q.y, 0) / pts.length;
                const sh = ar.shrink ? 1 - (1 - ar.shrink[2]) * ease(f, ar.shrink[0], ar.shrink[1]) : 1;
                const snap = 1 + 0.25 * (1 - ease(f, ar.t, ar.t + 14));
                const col = ar.color ?? C.redHi;
                const d = 'M' + smooth(pts.concat([pts[0]]), 2).map((q) => `${cx + (q.x - cx) * sh * snap},${cy + (q.y - cy) * sh * snap}`).join('L') + 'Z';
                return (
                  <g key={i} opacity={lin(f, ar.t, ar.t + 8)} filter="url(#rough)">
                    <path d={d} fill={col} fillOpacity={0.16} stroke={col} strokeWidth={9 / z} />
                    <path d={d} fill="none" stroke={col} strokeWidth={3 / z} strokeDasharray={`${10 / z} ${8 / z}`} transform={`translate(${cx},${cy}) scale(1.06) translate(${-cx},${-cy})`} opacity={0.6} />
                    {ar.cut && f >= ar.cut.t && ar.cut.lines.map(([a, b], j) => { const A = px(lv, a), B = px(lv, b); const k = ease(f, ar.cut!.t + j * 6, ar.cut!.t + j * 6 + 14); return <line key={j} x1={A.x} y1={A.y} x2={A.x + (B.x - A.x) * k} y2={A.y + (B.y - A.y) * k} stroke={C.redHi} strokeWidth={7 / z} strokeLinecap="round" />; })}
                    {ar.label && <text x={cx} y={cy} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={34 / z} letterSpacing={3 / z} fill="#5a1210" stroke="#efe2c4" strokeWidth={8 / z} paintOrder="stroke">{ar.label}</text>}
                  </g>
                );
              })}
              {paths.map((p, i) => {
                const pts = smooth(p.pts.map((q) => px(lv, q)), 2);
                let k = ease(f, p.draw[0], p.draw[1]);
                if (p.retract) k = k * (1 - 0.65 * ease(f, p.retract[0], p.retract[1]));
                const L = polyLen(pts), tip = along(pts, k), sw = (p.w ?? 14) / z;
                const line = pts.map((q) => `${q.x},${q.y}`).join(' ');
                return (
                  <g key={i} filter="url(#rough)">
                    <polyline points={line} fill="none" stroke="#1d140b" strokeOpacity={0.35} strokeWidth={sw + 8 / z} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${L * k} ${L}`} />
                    <polyline points={line} fill="none" stroke={p.color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={p.dash ? `${20 / z} ${14 / z}` : `${L * k} ${L}`} opacity={p.dash ? (k > 0 ? 1 : 0) : 1} />
                    {p.arrow !== false && k > 0.02 && <path d={`M ${42 / z},0 L ${-20 / z},${-26 / z} L ${-8 / z},0 L ${-20 / z},${26 / z} Z`} fill={p.color} stroke="#1d140b" strokeWidth={3 / z} transform={`translate(${tip.x},${tip.y}) rotate(${(tip.a * 180) / Math.PI})`} />}
                    {p.label && k > 0.45 && <text x={along(pts, 0.5).x + 22 / z} y={along(pts, 0.5).y - 14 / z} fontFamily={TYPE} fontWeight={700} fontSize={34 / z} fill={p.color} stroke="#efe2c4" strokeWidth={8 / z} paintOrder="stroke" opacity={lin(f, p.draw[0] + 8, p.draw[0] + 18)}>{p.label}</text>}
                  </g>
                );
              })}
              {tags.map((t, i) => f >= t.t && (
                <text key={i} x={px(lv, t.at).x} y={px(lv, t.at).y} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={(t.size ?? 40) / z} letterSpacing={4 / z} fill={t.color ?? '#3b2a18'} stroke="#efe2c4" strokeWidth={8 / z} paintOrder="stroke" opacity={lin(f, t.t, t.t + 10)} transform={t.rot ? `rotate(${t.rot} ${px(lv, t.at).x} ${px(lv, t.at).y})` : undefined}>{t.text}</text>
              ))}
              {marks.map((mk, i) => {
                if (f < mk.t) return null;
                const q = px(lv, mk.at), s = 1 + 1.4 * (1 - ease(f, mk.t, mk.t + 8)), o = lin(f, mk.t, mk.t + 5);
                const r = (mk.size ?? 15) / z, left = mk.side === 'l';
                const red = mk.kind === 'x' || mk.kind === 'hq';
                return (
                  <g key={i} opacity={o} transform={`translate(${q.x},${q.y}) scale(${s})`}>
                    {mk.kind === 'x'
                      ? <g stroke={C.redHi} strokeWidth={9 / z} strokeLinecap="round"><line x1={-r} y1={-r} x2={r} y2={r} /><line x1={r} y1={-r} x2={-r} y2={r} /></g>
                      : mk.kind === 'plane'
                        ? <path d={`M ${r * 2},0 L ${-r},${-r * 0.4} L ${-r * 1.6},${-r * 1.8} L ${-r * 2.1},${-r * 1.8} L ${-r * 1.6},${-r * 0.4} L ${-r * 2.4},${-r * 0.3} L ${-r * 2.4},${r * 0.3} L ${-r * 1.6},${r * 0.4} L ${-r * 2.1},${r * 1.8} L ${-r * 1.6},${r * 1.8} L ${-r},${r * 0.4} Z`} fill="#1d140b" stroke="#efe2c4" strokeWidth={2 / z} />
                        : <><circle r={r * (mk.kind === 'hq' ? 1.5 : 1)} fill={mk.kind === 'hq' ? C.redHi : '#c9962a'} stroke="#1d140b" strokeWidth={4 / z} />
                          <circle r={r * 2.6 * lin(f, mk.t, mk.t + 24)} fill="none" stroke={mk.kind === 'hq' ? C.redHi : '#c9962a'} strokeWidth={3 / z} opacity={1 - lin(f, mk.t, mk.t + 24)} /></>}
                    <text x={left ? -r * 2.2 : r * 2.2} y={-r * 0.4} textAnchor={left ? 'end' : 'start'} fontFamily={HEAD} fontWeight={700} fontSize={44 / z} letterSpacing={2 / z} fill="#1d140b" stroke="#efe2c4" strokeWidth={10 / z} paintOrder="stroke">{mk.label}</text>
                    {mk.sub && <text x={left ? -r * 2.2 : r * 2.2} y={r * 2.6} textAnchor={left ? 'end' : 'start'} fontFamily={TYPE} fontWeight={700} fontSize={28 / z} fill={red ? C.redHi : '#4a3518'} stroke="#efe2c4" strokeWidth={7 / z} paintOrder="stroke">{mk.sub}</text>}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 75% at 50% 50%, rgba(0,0,0,0) 55%, rgba(28,16,6,0.75) 100%)' }} />
      <AbsoluteFill style={{ boxShadow: 'inset 0 0 140px 40px rgba(20,10,2,0.75)' }} />
      {snow && <Snow n={70} o={0.55} />}
      <div style={{ position: 'absolute', left: 36, top: 150, display: 'flex', gap: 12, flexWrap: 'wrap', width: 1000 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: '#fff', background: C.red, padding: '3px 12px' }}>MAP</div>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 18, letterSpacing: 1.5, color: 'rgba(246,236,212,0.92)', background: 'rgba(14,10,6,0.55)', padding: '4px 10px' }}>{note} · IMAGERY: SENTINEL-2 CLOUDLESS, EOX (CC BY 4.0)</div>
      </div>
      {title && f >= title.at && f < title.out && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', opacity: lin(f, title.at, title.at + 8) * (1 - lin(f, title.out - 8, title.out)) }}>
          <div style={{ display: 'inline-block', fontFamily: HEAD, fontWeight: 700, fontSize: 60, letterSpacing: 5, color: '#2a2117', background: 'rgba(239,226,196,0.94)', padding: '6px 30px', border: '3px solid #2a2117', transform: `translateY(${(1 - ease(f, title.at, title.at + 12)) * -24}px)` }}>{title.top}</div>
          {title.sub && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 28, letterSpacing: 6, color: '#efe6d2', marginTop: 10, textShadow: '0 3px 10px #000' }}>{title.sub}</div>}
        </div>
      )}
    </AbsoluteFill>
  );
};

/** Wind-driven snow in three depth layers (parallax). */
export const Snow: React.FC<{ o?: number; n?: number; wind?: number }> = ({ o = 0.8, n = 110, wind = 1 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: n }, (_, i) => {
        const layer = i % 3, sp = [1.2, 2.3, 4.2][layer], sz = [3, 5, 10][layer];
        const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = Math.abs(Math.sin(i * 78.233) * 12345.678) % 1;
        const y = ((r1 * 2100 + f * sp * 1.6) % 2100) - 60;
        const x = ((r2 * 1300 + f * sp * 1.2 * wind + Math.sin(f / 22 + i) * 16) % 1300) - 90;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: '50%', background: '#f4efe6', opacity: o * [0.45, 0.7, 0.85][layer], filter: layer === 2 ? 'blur(2.5px)' : layer === 1 ? 'blur(0.8px)' : 'none' }} />;
      })}
    </AbsoluteFill>
  );
};
