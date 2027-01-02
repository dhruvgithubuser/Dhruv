import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import maps from './data/maps.json';
import { Cam, Parchment, usePop } from './kit';
import { C, HEAD, SERIF, TYPE, ease, hash01, lin } from './theme';
import { Explosion, VfxDefs } from './vfx';

/*
 * Ink, parchment and torn-paper kit for "Pearl Harbor: 5 Warnings America Ignored" (16:9).
 * Every element is a pure function of the frame: maps draw themselves in ink, photos arrive as torn scraps.
 */
export type Pt = [number, number];
const INK = '#2a2117';
type MapKey = 'pacific' | 'oahu' | 'usa';
const MAPS = maps as unknown as Record<MapKey, { lon0: number; lon1: number; lat0: number; lat1: number; d: string }>;
export const proj = (k: MapKey) => { const m = MAPS[k]; return (lon: number, lat: number): Pt => [((lon - m.lon0) / (m.lon1 - m.lon0)) * 1920, ((m.lat1 - lat) / (m.lat1 - m.lat0)) * 1080]; };
// Places (lon east-positive; Pacific view uses 0..360 east longitudes for Hawaii).
export const PL = {
  tokyo: [139.69, 35.69] as Pt, hitokappu: [147.6, 44.9] as Pt, oahuE: [202.0, 21.45] as Pt, launch: [202.0, 25.2] as Pt,
  opana: [-157.97, 21.70] as Pt, pearl: [-157.97, 21.36] as Pt, shafter: [-157.88, 21.35] as Pt, hickam: [-157.95, 21.33] as Pt,
  wheeler: [-158.04, 21.48] as Pt, kaneohe: [-157.77, 21.45] as Pt, honolulu: [-157.86, 21.31] as Pt, entrance: [-157.97, 21.31] as Pt,
  dc: [-77.04, 38.9] as Pt, sf: [-122.42, 37.77] as Pt, honoluluUS: [-157.86, 21.31] as Pt,
};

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
        <path d={mp.d} fill="none" stroke={INK} strokeWidth={m === 'oahu' ? 4 : 2.4} strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 1`} />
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

/** Persistent tag, top-right: WARNING n OF 5. */
export const Badge: React.FC<{ n: number | string; label?: string }> = ({ n, label }) => {
  const f = useCurrentFrame(); const t = label ?? `WARNING ${n} OF 5`; const w = Math.max(330, t.length * 25 + 70);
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

/** Ink diagram of Pearl Harbor (schematic): the lochs, Ford Island, Battleship Row; optional zone grid, bursts, smoke. */
export const SHIPS: Pt[] = Array.from({ length: 8 }, (_, i) => [995 + (i - 3.5) * 92 * 0.866, 590 - (i - 3.5) * 92 * 0.5] as Pt);
const WATER = 'M960,1130 L960,860 C880,840 760,870 640,860 C460,850 300,800 300,700 C300,600 420,560 560,580 C640,590 700,560 700,520 C640,480 520,420 520,320 C520,220 660,180 780,220 C860,250 900,300 960,300 C1020,240 1140,200 1280,220 C1460,250 1600,340 1600,480 C1600,640 1450,760 1280,800 C1180,830 1100,850 1060,860 L1060,1130 Z';
const ZONES: [string, number, number, number, number][] = [['A', 1180, 520, 360, 210], ['B', 720, 250, 380, 150], ['C', 1160, 250, 380, 190], ['D', 440, 240, 250, 250], ['E', 320, 610, 320, 200]];
export const Harbor: React.FC<{ zones?: number; grid?: number; hits?: number[]; sunk?: number; smoke?: number; label?: boolean; aim?: number }> = ({ zones = 0, grid = 0, hits = [], sunk, smoke = 0, label = true, aim }) => {
  const f = useCurrentFrame();
  const lab = (x: number, y: number, t: string, sz = 34) => <text x={x} y={y} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={sz} fill="#2a2117" stroke="#efe6d2" strokeWidth={6} paintOrder="stroke">{t}</text>;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
      <defs><VfxDefs /><pattern id="hatchH" width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1={0} y1={0} x2={0} y2={12} stroke="rgba(42,33,23,0.38)" strokeWidth={2.4} /></pattern></defs>
      <path fillRule="evenodd" d={`M-50,-50 L1970,-50 L1970,1130 L-50,1130 Z ${WATER}`} fill="rgba(190,168,118,0.55)" />
      <path fillRule="evenodd" d={`M-50,-50 L1970,-50 L1970,1130 L-50,1130 Z ${WATER}`} fill="url(#hatchH)" />
      <path d={WATER} fill="rgba(239,232,214,0.35)" stroke="#2a2117" strokeWidth={5} strokeLinejoin="round" />
      {Array.from({ length: 16 }, (_, i) => { const x = 380 + (i * 397) % 1150, y = 300 + (i * 211) % 520; return <path key={`w${i}`} d={`M${x},${y} q12,-8 24,0 t24,0`} fill="none" stroke="rgba(42,33,23,0.25)" strokeWidth={2.5} />; })}
      <ellipse cx={920} cy={460} rx={210} ry={95} transform="rotate(-30 920 460)" fill="rgba(200,180,130,0.95)" stroke="#2a2117" strokeWidth={5} />
      <ellipse cx={920} cy={460} rx={210} ry={95} transform="rotate(-30 920 460)" fill="url(#hatchH)" />
      {label && <text x={920} y={472} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={38} fill="#2a2117" stroke="#efe6d2" strokeWidth={6} paintOrder="stroke" transform="rotate(-30 920 460)">Ford Island</text>}
      {SHIPS.map(([x, y], i) => <ShipIcon key={i} x={x} y={y} l={82} rot={-30} color={sunk !== undefined && f >= sunk + i * 4 && i % 2 === 0 ? '#16110d' : '#4a4a4a'} />)}
      {label && <>{lab(1250, 690, 'Battleship Row')}{lab(1420, 380, 'East Loch', 30)}{lab(610, 300, 'Middle Loch', 30)}{lab(430, 720, 'West Loch', 30)}{lab(1180, 920, 'Entrance channel', 26)}</>}
      {zones > 0 && ZONES.map(([z, x, y, w, h], i) => <g key={z} opacity={lin(zones, i * 0.16, i * 0.16 + 0.2)}><rect x={x} y={y} width={w} height={h} fill="rgba(142,27,22,0.08)" stroke={C.red} strokeWidth={4} strokeDasharray="14 10" /><text x={x + 16} y={y + 56} fontFamily={HEAD} fontWeight={700} fontSize={56} fill={C.red}>{z}</text></g>)}
      {grid > 0 && Array.from({ length: 13 }, (_, i) => <g key={`g${i}`} opacity={lin(grid, i / 13, i / 13 + 0.2) * 0.8}><line x1={330 + i * 110} y1={200} x2={330 + i * 110} y2={850} stroke="rgba(142,27,22,0.35)" strokeWidth={2} /><line x1={300} y1={200 + i * 55} x2={1700} y2={200 + i * 55} stroke="rgba(142,27,22,0.35)" strokeWidth={2} /></g>)}
      {aim !== undefined && SHIPS.map(([x, y], i) => { const k = ease(f, aim + i * 6, aim + i * 6 + 8); return k > 0 ? <g key={`a${i}`} opacity={k}><circle cx={x} cy={y} r={60 - 20 * k} fill="none" stroke={C.red} strokeWidth={5} /><line x1={x - 50} y1={y} x2={x + 50} y2={y} stroke={C.red} strokeWidth={3} /><line x1={x} y1={y - 50} x2={x} y2={y + 50} stroke={C.red} strokeWidth={3} /></g> : null; })}
      {smoke > 0 && Array.from({ length: 14 }, (_, i) => { const k = ((f * 0.7 + i * 17) % 120) / 120; const [x, y] = SHIPS[i % 8]; return <circle key={`s${i}`} cx={x + k * 80} cy={y - k * 420} r={22 + k * 100} fill="#2e2924" opacity={smoke * 0.4 * (1 - k)} />; })}
      {hits.map((h, i) => <Explosion key={i} at={h} x={SHIPS[i % 8][0] + (hash01(i, 3) - 0.5) * 40} y={SHIPS[i % 8][1] + (hash01(i, 5) - 0.5) * 24} s={0.6} seed={i + 2} />)}
    </svg>
  );
};

/** Airfield sketch: planes parked close together near the centre. */
export const Airfield: React.FC<{ at: number; burn?: number; target?: number }> = ({ at, burn, target }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + 30);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
      <defs><VfxDefs /></defs>
      <rect x={260} y={300} width={1400} height={520} fill="rgba(214,196,150,0.5)" stroke="#2a2117" strokeWidth={4} strokeDasharray="18 10" opacity={k} />
      <rect x={300} y={520} width={1320} height={80} fill="rgba(42,33,23,0.12)" />
      {Array.from({ length: 30 }, (_, i) => { const c = i % 10, r = Math.floor(i / 10); const x = 720 + c * 52, y = 430 + r * 78; return <g key={i} opacity={lin(f, at + i, at + i + 6)}><PlaneIcon x={x} y={y} s={0.9} rot={-90} color={burn !== undefined && f >= burn + i ? '#1a1410' : '#2a2117'} /></g>; })}
      {target !== undefined && f >= target && <g opacity={lin(f, target, target + 8)}><circle cx={950} cy={510} r={230} fill="none" stroke={C.red} strokeWidth={8} /><circle cx={950} cy={510} r={140} fill="none" stroke={C.red} strokeWidth={6} /><line x1={950} y1={250} x2={950} y2={770} stroke={C.red} strokeWidth={4} /><line x1={690} y1={510} x2={1210} y2={510} stroke={C.red} strokeWidth={4} /></g>}
      {burn !== undefined && [0, 1, 2, 3, 4].map((i) => <Explosion key={i} at={burn + i * 9} x={760 + i * 100} y={470 + (i % 2) * 90} s={0.8} seed={i + 9} />)}
    </svg>
  );
};

/** Ink-drawn radar range trace (SCR-270 A-scope). */
export const Scope: React.FC<{ at: number; r0: number; r1: number; dur: number; lost?: number }> = ({ at, r0, r1, dur, lost }) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const X0 = 360, X1 = 1560, Y0 = 640; const range = r0 + (r1 - r0) * ease(f, at, at + dur); const sx = X0 + ((X1 - X0) * range) / 150;
  const amp = lost !== undefined ? 1 - lin(f, lost, lost + 10) : 1;
  const pts: string[] = [];
  for (let x = X0; x <= X1; x += 8) { const g = 9 * (hash01(x * 7 + f, 3) - 0.5) + (x < X0 + 80 ? 160 * Math.exp(-(x - X0) / 26) : 0); const dd = x - sx; pts.push(`${x},${Y0 - g - amp * 260 * Math.exp(-(dd * dd) / 180)}`); }
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: lin(f, at, at + 8) }}>
      <rect x={300} y={300} width={1320} height={460} rx={30} fill="rgba(20,28,20,0.86)" stroke="#2a2117" strokeWidth={6} />
      {Array.from({ length: 16 }, (_, i) => <line key={i} x1={X0 + ((X1 - X0) * i) / 15} y1={330} x2={X0 + ((X1 - X0) * i) / 15} y2={720} stroke="rgba(150,255,170,0.12)" strokeWidth={2} />)}
      <polyline points={pts.join(' ')} fill="none" stroke="#9dffb0" strokeWidth={4} />
      {[0, 50, 100, 150].map((m) => <text key={m} x={X0 + ((X1 - X0) * m) / 150} y={800} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={28} fill="#2a2117">{m} MI</text>)}
      {amp > 0.05 && <text x={sx - 30} y={Y0 - 190} textAnchor="end" fontFamily={HEAD} fontWeight={700} fontSize={46} fill="#e9ffe9" opacity={amp}>{Math.round(range)} MILES</text>}
      <text x={340} y={350} fontFamily={TYPE} fontWeight={700} fontSize={24} letterSpacing={3} fill="rgba(157,255,176,0.55)">SCR-270 RANGE TRACE · RECONSTRUCTION</text>
    </svg>
  );
};

/** The five warnings as torn cards; optional red string connecting them (and breaking). */
const CARDS: [string, string, string][] = [['1', 'JAN 1941', 'THE RUMOR'], ['2', 'SEPT 1941', 'THE SHIP GRID'], ['3', 'NOV 1941', 'THE WAR WARNING'], ['4', '6:37 AM', 'THE SUBMARINE'], ['5', '7:02 AM', 'THE RADAR']];
export const Five: React.FC<{ at: number[]; failed?: number; string?: number; snap?: number; y?: number }> = ({ at, failed, string: st, snap, y = 360 }) => {
  const f = useCurrentFrame();
  const pos = CARDS.map((_, i) => [110 + i * 350, y + (i % 2 ? 50 : 0)] as Pt);
  const sp = st !== undefined ? ease(f, st, st + 60) : 0; const br = snap !== undefined ? ease(f, snap, snap + 14) : 0;
  return (
    <AbsoluteFill>
      {CARDS.map(([n, d, t], i) => { const k = ease(f, at[i], at[i] + 12); if (k <= 0) return null;
        return (
          <div key={n} style={{ position: 'absolute', left: pos[i][0], top: pos[i][1], width: 330, height: 390, opacity: k, transform: `translateY(${(1 - k) * 80}px) rotate(${(hash01(i, 4) - 0.5) * 8}deg)`, filter: 'drop-shadow(0 16px 18px rgba(20,12,4,0.5))' }}>
            <div style={{ position: 'absolute', inset: 0, background: '#efe6d2', clipPath: tear(330, 390, i + 21, 8, 24), padding: '28px 28px' }}>
              <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 120, lineHeight: 1, color: C.red }}>{n}</div>
              <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 34, color: INK, marginTop: 14 }}>{d}</div>
              <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 48, lineHeight: 1.05, color: INK, marginTop: 10 }}>{t}</div>
            </div>
            {failed !== undefined && f >= failed + i * 5 && <div style={{ position: 'absolute', left: 50, top: 318, transform: `rotate(-8deg) scale(${1.6 - 0.6 * ease(f, failed + i * 5, failed + i * 5 + 6)})`, border: `5px solid ${C.red}`, color: C.red, fontFamily: HEAD, fontWeight: 700, fontSize: 38, padding: '0 14px', background: 'rgba(239,230,210,0.85)' }}>FAILED</div>}
          </div>
        ); })}
      {sp > 0 && <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {pos.slice(0, -1).map((p, i) => { const q = pos[i + 1]; const seg = Math.max(0, Math.min(1, sp * 4 - i)); const sag = 40 + br * 260 * (i === 2 ? 1 : 0.3);
          const ax = p[0] + 165, ay = p[1] + 30, bx = q[0] + 165, by = q[1] + 30;
          return seg > 0 ? <path key={i} d={`M${ax},${ay} Q${(ax + bx) / 2},${Math.max(ay, by) + sag} ${ax + (bx - ax) * seg},${ay + (by - ay) * seg}`} fill="none" stroke={C.redHi} strokeWidth={6} opacity={i === 2 && br > 0.5 ? 1 - br : 1} /> : null; })}
        {pos.map((p, i) => <circle key={`n${i}`} cx={p[0] + 165} cy={p[1] + 30} r={12} fill="#7a6b55" stroke="#2a2117" strokeWidth={3} opacity={ease(f, at[i], at[i] + 12)} />)}
      </svg>}
    </AbsoluteFill>
  );
};

/** Ink-blot reveal over the whole frame (for scene openers). */
export const InkWash: React.FC<{ at: number; o?: number }> = ({ at, o = 0.35 }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + 30);
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, rgba(20,14,8,${o}) ${k * 70}%, rgba(20,14,8,0) ${k * 90}%)`, mixBlendMode: 'multiply', pointerEvents: 'none' }} />;
};
