import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import maps from './data/maps.json';
import { Cam, Parchment, usePop } from './kit';
import { C, HEAD, SERIF, TYPE, ease, hash01, lin } from './theme';
import { Explosion, VfxDefs } from './vfx';

/*
 * Ink, parchment and torn-paper kit (16:9), reused from the Anglo-Zulu War film for the siege of Bastogne.
 * Every element is a pure function of the frame: maps draw themselves in ink, photos arrive as torn scraps.
 */
export type Pt = [number, number];
const INK = '#2a2117';
export type MapKey = 'front' | 'ardennes';
const MAPS = maps as unknown as Record<MapKey, { lon0: number; lon1: number; lat0: number; lat1: number; d: string; b: string }>;
export const proj = (k: MapKey) => { const m = MAPS[k]; return (lon: number, lat: number): Pt => [((lon - m.lon0) / (m.lon1 - m.lon0)) * 1920, ((m.lat1 - lat) / (m.lat1 - m.lat0)) * 1080]; };
// Places (lon east, lat north).
export const PL = {
  bastogne: [5.7154, 50.0003] as Pt, noville: [5.7614, 50.0614] as Pt, wiltz: [5.932, 49.966] as Pt, champs: [5.655, 50.03] as Pt, assenois: [5.684, 49.968] as Pt,
  antwerp: [4.40, 51.22] as Pt, brussels: [4.35, 50.85] as Pt, liege: [5.57, 50.63] as Pt, namur: [4.87, 50.47] as Pt, dinant: [4.912, 50.26] as Pt,
  verdun: [5.38, 49.16] as Pt, paris: [2.35, 48.86] as Pt, reims: [4.03, 49.26] as Pt, mourmelon: [4.37, 49.13] as Pt, stvith: [6.13, 50.28] as Pt,
  houffalize: [5.79, 50.13] as Pt, arlon: [5.81, 49.68] as Pt, marche: [5.34, 50.23] as Pt, neufchateau: [5.43, 49.84] as Pt, clervaux: [6.03, 50.05] as Pt,
  martelange: [5.74, 49.83] as Pt, monschau: [6.24, 50.55] as Pt, echternach: [6.42, 49.81] as Pt, aachen: [6.08, 50.78] as Pt, celles: [5.01, 50.23] as Pt,
  sthubert: [5.37, 50.03] as Pt, ettelbruck: [6.1, 49.85] as Pt, libramont: [5.38, 49.92] as Pt, sibret: [5.63, 49.97] as Pt, longvilly: [5.84, 50.03] as Pt,
};
/** The Meuse (schematic, through its main towns), south to north. */
export const MEUSE: Pt[] = [[5.38, 49.16], [5.2, 49.45], [4.94, 49.70], [4.72, 49.77], [4.83, 50.14], [4.91, 50.26], [4.87, 50.47], [5.24, 50.52], [5.57, 50.63], [5.69, 50.85], [5.9, 51.1], [6.17, 51.37]];
/** Front line on 16 December 1944 (schematic): Monschau south along the German border to Echternach. */
export const FRONT16: Pt[] = [[6.24, 50.55], [6.27, 50.38], [6.2, 50.22], [6.13, 50.1], [6.2, 49.95], [6.42, 49.81]];
/** The Bulge at its deepest, around 25-26 December (schematic outline). */
export const BULGE: Pt[] = [[6.24, 50.55], [5.93, 50.39], [5.67, 50.29], [5.34, 50.23], [5.01, 50.23], [5.22, 50.13], [5.37, 50.03], [5.5, 49.93], [5.62, 49.9], [5.8, 49.88], [6.1, 49.85], [6.42, 49.81], [6.2, 49.95], [6.13, 50.1], [6.2, 50.22], [6.27, 50.38]];
/** The seven main roads out of Bastogne (compass bearings, degrees from north) and where they lead. */
export const ROADS: { deg: number; to: string }[] = [
  { deg: 10, to: 'HOUFFALIZE' }, { deg: 55, to: 'ST. VITH' }, { deg: 100, to: 'WILTZ' }, { deg: 160, to: 'ARLON' },
  { deg: 215, to: 'NEUFCHÂTEAU' }, { deg: 265, to: 'ST. HUBERT' }, { deg: 315, to: 'MARCHE' },
];

/** Parchment stage with slow camera drift and ink stains. */
export const Paper: React.FC<{ dark?: number; push?: number; children?: React.ReactNode }> = ({ dark = 0, push = 0.03, children }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Parchment dark={dark} />
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 12% 82%, rgba(60,40,20,0.18), transparent 22%), radial-gradient(circle at 88% 14%, rgba(60,40,20,0.12), transparent 18%)' }} />
      <Cam push={push * lin(f, 0, 400)}>{children}</Cam>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 85% 75% at 50% 50%, rgba(0,0,0,0) 60%, rgba(40,26,12,0.55) 100%)', pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};

/** A jagged torn-paper polygon (CSS clip-path) for a w x h box. */
export const tear = (w: number, h: number, seed = 1, amp = 9, step = 26) => {
  const p: string[] = [];
  for (let x = 0; x <= w; x += step) p.push(`${x}px ${amp * hash01(x, seed)}px`);
  for (let y = 0; y <= h; y += step) p.push(`${w - amp * hash01(y, seed + 1)}px ${y}px`);
  for (let x = w; x >= 0; x -= step) p.push(`${x}px ${h - amp * hash01(x, seed + 2)}px`);
  for (let y = h; y >= 0; y -= step) p.push(`${amp * hash01(y, seed + 3)}px ${y}px`);
  return `polygon(${p.join(',')})`;
};

/** Archival photo on a torn paper scrap; drops in, slow push. */
export const TornPhoto: React.FC<{ src: string; at: number; out?: number; x: number; y: number; w: number; h: number; rot?: number; caption?: string; credit?: string; pos?: string; seed?: number; tone?: 'bw' | 'sepia' }> = ({
  src, at, out, x, y, w, h, rot = -2, caption, credit, pos = '50% 50%', seed = 3, tone = 'bw',
}) => {
  const f = useCurrentFrame(); const k = usePop(at, 14);
  if (k <= 0 || (out !== undefined && f >= out)) return null;
  const o = Math.min(1, k * 1.4) * (out !== undefined ? 1 - lin(f, out - 8, out) : 1);
  const H = h + (caption ? 74 : 32), W = w + 32;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: W, height: H, opacity: o, transform: `translateY(${(1 - k) * 60}px) rotate(${rot + (1 - k) * 6}deg)`, filter: 'drop-shadow(0 18px 22px rgba(20,12,4,0.55))' }}>
      <div style={{ position: 'absolute', inset: 0, background: '#efe6d2', clipPath: tear(W, H, seed) }}>
        <div style={{ position: 'absolute', left: 16, top: 16, width: w, height: h, overflow: 'hidden', clipPath: tear(w, h, seed + 7, 5, 34) }}>
          <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: tone === 'bw' ? 'grayscale(1) sepia(0.28) contrast(1.12)' : 'sepia(0.55) contrast(1.08)', transform: `scale(${1.04 + 0.06 * lin(f, at, at + 360)})` }} />
        </div>
        {caption && <div style={{ position: 'absolute', left: 22, right: 18, bottom: 22, fontFamily: TYPE, fontWeight: 700, fontSize: 24, color: INK, whiteSpace: 'nowrap', overflow: 'hidden' }}>{caption}</div>}
      </div>
      {credit && <div style={{ position: 'absolute', left: 24, top: H + 6, fontFamily: TYPE, fontSize: 16, color: 'rgba(42,33,23,0.75)', whiteSpace: 'nowrap' }}>{credit}</div>}
    </div>
  );
};

/** Ink map: hatched land, coastline drawn in by ink, faint graticule, compass rose; children get the projection. */
export const InkMap: React.FC<{ m: MapKey; at?: number; dur?: number; grid?: number; children?: (P: (lon: number, lat: number) => Pt) => React.ReactNode; zoom?: { s: number; x: number; y: number; at: number; dur?: number } }> = ({ m, at = 0, dur = 50, grid = 10, children, zoom }) => {
  const f = useCurrentFrame(); const P = proj(m); const mp = MAPS[m];
  const p = ease(f, at, at + dur);
  const z = zoom ? 1 + (zoom.s - 1) * ease(f, zoom.at, zoom.at + (zoom.dur ?? 60)) : 1;
  const lines: React.ReactNode[] = [];
  const g0 = Math.ceil(mp.lon0 / grid) * grid;
  for (let lo = g0; lo < mp.lon1; lo += grid) { const [x] = P(lo, mp.lat0); lines.push(<line key={`lo${lo}`} x1={x} y1={0} x2={x} y2={1080} stroke="rgba(42,33,23,0.13)" strokeWidth={2} strokeDasharray="6 10" />); }
  for (let la = Math.ceil(mp.lat0 / grid) * grid; la < mp.lat1; la += grid) { const [, y] = P(mp.lon0, la); lines.push(<line key={`la${la}`} x1={0} y1={y} x2={1920} y2={y} stroke="rgba(42,33,23,0.13)" strokeWidth={2} strokeDasharray="6 10" />); }
  return (
    <AbsoluteFill style={{ transform: zoom ? `translate(${(960 - zoom.x) * (z - 1) / (zoom.s - 1 || 1)}px, ${(450 - zoom.y) * (z - 1) / (zoom.s - 1 || 1)}px) scale(${z})` : undefined, transformOrigin: zoom ? `${zoom.x}px ${zoom.y}px` : '50% 50%' }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <defs>
          <pattern id={`hatch-${m}`} width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1={0} y1={0} x2={0} y2={14} stroke="rgba(42,33,23,0.22)" strokeWidth={2} /></pattern>
          <VfxDefs />
        </defs>
        {lines}
        <path d={mp.d} fill="rgba(214,196,150,0.55)" fillRule="evenodd" opacity={lin(f, at + dur * 0.4, at + dur)} />
        <path d={mp.d} fill={`url(#hatch-${m})`} fillRule="evenodd" opacity={lin(f, at + dur * 0.5, at + dur)} />
        <path d={mp.b} fill="none" stroke="rgba(42,33,23,0.55)" strokeWidth={3} strokeDasharray="14 8 3 8" opacity={lin(f, at + dur * 0.6, at + dur)} />
        <path d={mp.d} fill="none" stroke={INK} strokeWidth={m === 'ardennes' ? 3.5 : 2.8} strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 1`} />
        <g transform="translate(1790,950)" opacity={0.75}>
          <circle r={58} fill="none" stroke={INK} strokeWidth={2} />
          <path d="M0,-70 L12,0 L0,70 L-12,0 Z" fill={INK} />
          <path d="M-70,0 L0,-10 L70,0 L0,10 Z" fill="rgba(42,33,23,0.45)" />
          <text x={0} y={-80} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={26} fill={INK}>N</text>
        </g>
        {children && children(P)}
      </svg>
    </AbsoluteFill>
  );
};

/** Ink pin with a hand-lettered label. */
export const Pin: React.FC<{ p: Pt; label: string; at: number; color?: string; dx?: number; dy?: number; size?: number; anchor?: 'start' | 'end' | 'middle' }> = ({ p, label, at, color = C.red, dx = 26, dy = 12, size = 38, anchor = 'start' }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + 10);
  if (k <= 0) return null;
  return (
    <g opacity={k}>
      <circle cx={p[0]} cy={p[1]} r={20 * k + 4 * Math.sin(f / 8)} fill="none" stroke={color} strokeWidth={3} opacity={0.6} />
      <circle cx={p[0]} cy={p[1]} r={11} fill={color} stroke="#f2e8d2" strokeWidth={4} />
      <text x={p[0] + dx} y={p[1] + dy} textAnchor={anchor} fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={size} fill={INK} stroke="#efe6d2" strokeWidth={7} paintOrder="stroke">{label}</text>
    </g>
  );
};

/** Ink route drawn on over time, with an arrowhead. */
export const Route: React.FC<{ pts: Pt[]; at: number; dur?: number; color?: string; width?: number; dashed?: boolean; bend?: number }> = ({ pts, at, dur = 60, color = C.red, width = 7, dashed, bend = 0 }) => {
  const f = useCurrentFrame(); const p = ease(f, at, at + dur);
  if (p <= 0) return null;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  const d = pts.length === 2 ? `M${a[0]},${a[1]} Q${(a[0] + b[0]) / 2},${(a[1] + b[1]) / 2 - bend} ${b[0]},${b[1]}` : 'M' + pts.map((q) => q.join(',')).join(' L');
  const t = p; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - bend;
  const hx = pts.length === 2 ? (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * mx + t * t * b[0] : b[0];
  const hy = pts.length === 2 ? (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * my + t * t * b[1] : b[1];
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray={dashed ? undefined : `${p} 1`} opacity={dashed ? lin(f, at, at + 10) : 1} style={dashed ? { strokeDasharray: '0.012 0.012' } : undefined} />
      <circle cx={hx} cy={hy} r={width * 1.6} fill={color} />
    </g>
  );
};

/** Small ink plane silhouette (side-on, pointing right), rotated by `rot`. */
export const PlaneIcon: React.FC<{ x: number; y: number; s?: number; rot?: number; color?: string }> = ({ x, y, s = 1, rot = 0, color = INK }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-30,0 L22,-3 L32,0 L22,3 Z M-4,-2 L-12,-22 L-4,-22 L8,-2 Z M-4,2 L-12,22 L-4,22 L8,2 Z M-28,-1 L-34,-10 L-30,-10 L-22,-1 Z M-28,1 L-34,10 L-30,10 L-22,1 Z" fill={color} />
  </g>
);

/** Ship silhouette (top-down), length l. */
export const ShipIcon: React.FC<{ x: number; y: number; l?: number; rot?: number; color?: string }> = ({ x, y, l = 120, rot = 0, color = '#3a3a3a' }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <path d={`M${-l / 2},0 Q${-l / 2 + 8},${-l / 10} ${-l / 2 + 22},${-l / 9} L${l / 2 - 18},${-l / 9} Q${l / 2},0 ${l / 2 - 18},${l / 9} L${-l / 2 + 22},${l / 9} Q${-l / 2 + 8},${l / 10} ${-l / 2},0 Z`} fill={color} stroke={INK} strokeWidth={2} />
    <rect x={-l / 10} y={-l / 22} width={l / 5} height={l / 11} fill="#6a6a6a" />
  </g>
);

/** Chapter card: a torn paper strip tears across the frame. */
export const Chapter: React.FC<{ at: number; out: number; kicker: string; title: string; sub?: string }> = ({ at, out, kicker, title, sub }) => {
  const f = useCurrentFrame();
  if (f < at || f >= out) return null;
  const k = ease(f, at, at + 14); const o = 1 - lin(f, out - 10, out);
  const W = 1500, H = 330;
  return (
    <div style={{ position: 'absolute', left: 210, top: 330, width: W, height: H, opacity: o, transform: `translateX(${(1 - k) * -1400}px) rotate(-1.5deg)`, filter: 'drop-shadow(0 22px 26px rgba(20,12,4,0.55))' }}>
      <div style={{ position: 'absolute', inset: 0, background: '#efe6d2', clipPath: tear(W, H, 17, 16, 30), padding: '44px 70px' }}>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 34, letterSpacing: 8, color: C.red }}>{kicker}</div>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 118, lineHeight: 1.02, color: INK, marginTop: 6 }}>{title}</div>
        {sub && <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 40, color: 'rgba(42,33,23,0.8)', marginTop: 8 }}>{sub}</div>}
      </div>
    </div>
  );
};

/** Persistent tag, top-right (chapter name). */
export const Badge: React.FC<{ n: number | string; label?: string }> = ({ n, label }) => {
  const f = useCurrentFrame(); const t = label ?? `PART ${n}`; const w = Math.max(330, t.length * 25 + 70);
  return (
    <div style={{ position: 'absolute', right: 46, top: 40, opacity: lin(f, 8, 18), transform: 'rotate(2deg)', filter: 'drop-shadow(0 8px 10px rgba(20,12,4,0.4))' }}>
      <div style={{ background: C.red, clipPath: tear(w, 76, 5, 6, 22), width: w, height: 76, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 40, letterSpacing: 4, color: '#f6ecd4' }}>{t}</div>
    </div>
  );
};

/** A big typewritten time in an ink ring. */
export const ClockStamp: React.FC<{ at: number; t: string; label?: string; x: number; y: number; out?: number; color?: string }> = ({ at, t, label, x, y, out, color = C.red }) => {
  const f = useCurrentFrame(); const k = usePop(at, 12);
  if (k <= 0 || (out !== undefined && f >= out)) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `rotate(-4deg) scale(${1.3 - 0.3 * k})`, opacity: Math.min(1, k * 1.6) }}>
      <div style={{ border: `8px solid ${color}`, borderRadius: 26, padding: '6px 34px', background: 'rgba(239,230,210,0.94)', fontFamily: HEAD, fontWeight: 700, fontSize: 120, lineHeight: 1, color }}>{t}</div>
      {label && <div style={{ marginTop: 10, fontFamily: TYPE, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: INK, textAlign: 'center' }}>{label}</div>}
    </div>
  );
};

/** Typewritten document on paper (only verified wording is ever typed). */
export const Doc: React.FC<{ at: number; out?: number; x: number; y: number; w: number; head: string; sub?: string; lines?: string[]; quote?: string; ruled?: number; stamp?: { at: number; t: string; color?: string } ; rot?: number }> = ({ at, out, x, y, w, head, sub, lines = [], quote, ruled = 0, stamp, rot = -1.5 }) => {
  const f = useCurrentFrame(); const k = usePop(at, 14);
  if (k <= 0 || (out !== undefined && f >= out)) return null;
  const typed = (s: string, a: number) => s.slice(0, Math.ceil(s.length * lin(f, a, a + Math.max(8, s.length * 0.6))));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: Math.min(1, k * 1.5) * (out !== undefined ? 1 - lin(f, out - 8, out) : 1), transform: `translateY(${(1 - k) * 50}px) rotate(${rot}deg)`, filter: 'drop-shadow(0 18px 22px rgba(20,12,4,0.5))' }}>
      <div style={{ background: 'linear-gradient(170deg,#f3ead4,#e2d3ae)', padding: '40px 54px 50px', clipPath: tear(w, 900, 11, 7, 30) }}>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 36, letterSpacing: 4, color: C.red, borderBottom: `3px solid ${INK}`, paddingBottom: 10 }}>{head}</div>
        {sub && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 30, letterSpacing: 2, color: 'rgba(42,33,23,0.75)', marginTop: 10 }}>{sub}</div>}
        {quote && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 56, lineHeight: 1.3, color: INK, marginTop: 22 }}>"{typed(quote, at + 8)}"</div>}
        {lines.map((l, i) => <div key={i} style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 46, color: INK, marginTop: 16 }}>{typed(l, at + 8 + i * 10)}</div>)}
        {Array.from({ length: ruled }, (_, i) => <div key={`r${i}`} style={{ height: 8, background: 'rgba(42,33,23,0.18)', marginTop: 22, width: `${92 - (i % 3) * 11}%` }} />)}
      </div>
      {stamp && f >= stamp.at && <div style={{ position: 'absolute', right: 30, bottom: 26, transform: `rotate(-10deg) scale(${1.8 - 0.8 * ease(f, stamp.at, stamp.at + 7)})`, border: `8px solid ${stamp.color ?? C.red}`, color: stamp.color ?? C.red, fontFamily: HEAD, fontWeight: 700, fontSize: 64, letterSpacing: 4, padding: '0 22px', background: 'rgba(243,234,212,0.85)' }}>{stamp.t}</div>}
    </div>
  );
};

/** Ink-blot reveal over the whole frame (for scene openers). */
export const InkWash: React.FC<{ at: number; o?: number }> = ({ at, o = 0.35 }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + 30);
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, rgba(20,14,8,${o}) ${k * 70}%, rgba(20,14,8,0) ${k * 90}%)`, mixBlendMode: 'multiply', pointerEvents: 'none' }} />;
};
