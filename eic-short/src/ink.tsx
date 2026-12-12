import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { Cam, Parchment, usePop } from './kit';
import { C, HEAD, SERIF, TYPE, ease, hash01, lin } from './theme';
import { Explosion, Fire, VfxDefs } from './vfx';

/*
 * 9:16 ink, parchment and torn-paper kit (shared with the USS Nevada Short; its harbour map is unused here).
 * The harbour map is a hand-drawn SCHEMATIC (labelled on screen), north up: Ford Island, Battleship Row,
 * the channel south past the Navy Yard and Ten-Ten Dock, Hospital Point near the entrance.
 */
export type Pt = [number, number];
export const INK = '#2a2117';
const PAPERC = '#efe6d2';

/** Parchment stage with slow drift, ink stains and a warm vignette. */
export const Paper: React.FC<{ dark?: number; push?: number; children?: React.ReactNode }> = ({ dark = 0, push = 0.03, children }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Parchment dark={dark} />
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 14% 86%, rgba(60,40,20,0.2), transparent 20%), radial-gradient(circle at 86% 10%, rgba(60,40,20,0.14), transparent 16%)' }} />
      <Cam push={push * lin(f, 0, 300)}>{children}</Cam>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 90% 80% at 50% 45%, rgba(0,0,0,0) 60%, rgba(40,26,12,0.55) 100%)', pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};

/** Jagged torn-paper polygon (CSS clip-path) for a w x h box. */
export const tear = (w: number, h: number, seed = 1, amp = 9, step = 26) => {
  const p: string[] = [];
  for (let x = 0; x <= w; x += step) p.push(`${x}px ${amp * hash01(x, seed)}px`);
  for (let y = 0; y <= h; y += step) p.push(`${w - amp * hash01(y, seed + 1)}px ${y}px`);
  for (let x = w; x >= 0; x -= step) p.push(`${x}px ${h - amp * hash01(x, seed + 2)}px`);
  for (let y = h; y >= 0; y -= step) p.push(`${amp * hash01(y, seed + 3)}px ${y}px`);
  return `polygon(${p.join(',')})`;
};

/** Real photo on a torn paper scrap with a typed caption; drops in, slow push. */
export const TornPhoto: React.FC<{ src: string; at: number; out?: number; x: number; y: number; w: number; h: number; rot?: number; caption?: string; pos?: string; seed?: number; zoom?: [number, number] }> = ({
  src, at, out, x, y, w, h, rot = -2, caption, pos = '50% 50%', seed = 3, zoom = [1.03, 1.12],
}) => {
  const f = useCurrentFrame(); const k = usePop(at, 14);
  if (k <= 0 || (out !== undefined && f >= out)) return null;
  const o = Math.min(1, k * 1.4) * (out !== undefined ? 1 - lin(f, out - 8, out) : 1);
  const Hh = h + (caption ? 70 : 32), Ww = w + 32;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: Ww, height: Hh, opacity: o, transform: `translateY(${(1 - k) * 70}px) rotate(${rot + (1 - k) * 7}deg)`, filter: 'drop-shadow(0 20px 24px rgba(20,12,4,0.6))' }}>
      <div style={{ position: 'absolute', inset: 0, background: PAPERC, clipPath: tear(Ww, Hh, seed) }}>
        <div style={{ position: 'absolute', left: 16, top: 16, width: w, height: h, overflow: 'hidden', clipPath: tear(w, h, seed + 7, 5, 34) }}>
          <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: 'grayscale(1) sepia(0.3) contrast(1.12)', transform: `scale(${zoom[0] + (zoom[1] - zoom[0]) * lin(f, at, at + 240)})` }} />
        </div>
        {caption && <div style={{ position: 'absolute', left: 22, right: 18, bottom: 20, fontFamily: TYPE, fontWeight: 700, fontSize: 22, letterSpacing: 1, color: INK, whiteSpace: 'nowrap', overflow: 'hidden' }}>{caption}</div>}
      </div>
    </div>
  );
};

/** Typed time inside an ink ring that slams in. */
export const ClockStamp: React.FC<{ at: number; t: string; label?: string; x: number; y: number; out?: number; color?: string; size?: number; rot?: number }> = ({ at, t, label, x, y, out, color = C.red, size = 150, rot = -4 }) => {
  const f = useCurrentFrame(); const k = usePop(at, 12);
  if (k <= 0 || (out !== undefined && f >= out)) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,0) rotate(${rot}deg) scale(${1.35 - 0.35 * k})`, opacity: Math.min(1, k * 1.6) * (out !== undefined ? 1 - lin(f, out - 6, out) : 1), textAlign: 'center' }}>
      <div style={{ display: 'inline-block', border: `9px solid ${color}`, borderRadius: 28, padding: '4px 36px', background: 'rgba(239,230,210,0.95)', fontFamily: HEAD, fontWeight: 700, fontSize: size, lineHeight: 1.02, color, boxShadow: '0 14px 30px rgba(20,12,4,0.45)' }}>{t}</div>
      {label && <div style={{ marginTop: 10, fontFamily: TYPE, fontWeight: 700, fontSize: 34, letterSpacing: 5, color: INK, background: 'rgba(239,230,210,0.85)', padding: '2px 14px', display: 'inline-block' }}>{label}</div>}
    </div>
  );
};

/** Typewritten card (only verified wording is ever typed). */
export const Doc: React.FC<{ at: number; out?: number; x: number; y: number; w: number; head: string; lines?: string[]; quote?: string; foot?: string; rot?: number; size?: number; stamp?: { at: number; t: string; color?: string } }> = ({ at, out, x, y, w, head, lines = [], quote, foot, rot = -1.5, size = 44, stamp }) => {
  const f = useCurrentFrame(); const k = usePop(at, 14);
  if (k <= 0 || (out !== undefined && f >= out)) return null;
  const typed = (s: string, a: number) => s.slice(0, Math.ceil(s.length * lin(f, a, a + Math.max(8, s.length * 0.55))));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: Math.min(1, k * 1.5) * (out !== undefined ? 1 - lin(f, out - 8, out) : 1), transform: `translateY(${(1 - k) * 60}px) rotate(${rot}deg)`, filter: 'drop-shadow(0 18px 22px rgba(20,12,4,0.5))' }}>
      <div style={{ background: 'linear-gradient(170deg,#f4ebd5,#e2d3ae)', padding: '34px 44px 40px', clipPath: tear(w, 1200, 11, 7, 30) }}>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 28, letterSpacing: 4, color: C.red, borderBottom: `3px solid ${INK}`, paddingBottom: 10 }}>{head}</div>
        {quote && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: size, lineHeight: 1.28, color: INK, marginTop: 18 }}>“{typed(quote, at + 8)}”</div>}
        {lines.map((l, i) => <div key={i} style={{ fontFamily: TYPE, fontWeight: 700, fontSize: size, lineHeight: 1.2, color: INK, marginTop: 14 }}>{typed(l, at + 8 + i * 12)}</div>)}
        {foot && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 22, letterSpacing: 2, color: 'rgba(42,33,23,0.7)', marginTop: 18 }}>{foot}</div>}
      </div>
      {stamp && f >= stamp.at && <div style={{ position: 'absolute', right: 26, bottom: 30, transform: `rotate(-9deg) scale(${1.8 - 0.8 * ease(f, stamp.at, stamp.at + 7)})`, border: `7px solid ${stamp.color ?? C.red}`, color: stamp.color ?? C.red, fontFamily: HEAD, fontWeight: 700, fontSize: 52, letterSpacing: 3, padding: '0 18px', background: 'rgba(243,234,212,0.9)' }}>{stamp.t}</div>}
    </div>
  );
};

/** Torn paper headline strip. */
export const Strip: React.FC<{ at: number; out?: number; y: number; kicker?: string; title: string; size?: number; color?: string; rot?: number; from?: 'left' | 'right' }> = ({ at, out, y, kicker, title, size = 96, color = INK, rot = -1.5, from = 'left' }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + 12);
  if (k <= 0 || (out !== undefined && f >= out)) return null;
  const Ww = 1000, Hh = (kicker ? 56 : 0) + size * 1.08 * Math.ceil(title.length / 17) + 60;
  return (
    <div style={{ position: 'absolute', left: 40, top: y, width: Ww, height: Hh, opacity: out !== undefined ? 1 - lin(f, out - 8, out) : 1, transform: `translateX(${(1 - k) * (from === 'left' ? -1200 : 1200)}px) rotate(${rot}deg)`, filter: 'drop-shadow(0 18px 22px rgba(20,12,4,0.5))' }}>
      <div style={{ position: 'absolute', inset: 0, background: PAPERC, clipPath: tear(Ww, Hh, 17, 14, 30), padding: '26px 46px' }}>
        {kicker && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 32, letterSpacing: 7, color: C.red }}>{kicker}</div>}
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: size, lineHeight: 1.04, color, textTransform: 'uppercase' }}>{title}</div>
      </div>
    </div>
  );
};

/** Date / place slate typed onto a paper tab (top-left). */
export const Slate: React.FC<{ at: number; out?: number; a: string; b: string; y?: number }> = ({ at, out, a, b, y = 150 }) => {
  const f = useCurrentFrame(); const o = lin(f, at, at + 6) * (out !== undefined ? 1 - lin(f, out - 8, out) : 1);
  if (o <= 0) return null;
  const n = Math.ceil(lin(f, at, at + 16) * a.length);
  return (
    <div style={{ position: 'absolute', left: 50, top: y, opacity: o, transform: 'rotate(-2deg)', background: 'rgba(239,230,210,0.94)', padding: '14px 28px', borderLeft: `10px solid ${C.red}`, boxShadow: '0 12px 24px rgba(20,12,4,0.4)' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 64, lineHeight: 1, color: INK }}>{a.slice(0, n)}</div>
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 30, letterSpacing: 5, color: C.red, marginTop: 6, opacity: lin(f, at + 12, at + 20) }}>{b}</div>
    </div>
  );
};

/** Small ink plane silhouette (top-down, nose pointing along +x), rotated by `rot`. */
export const PlaneIcon: React.FC<{ x: number; y: number; s?: number; rot?: number; color?: string }> = ({ x, y, s = 1, rot = 0, color = INK }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-30,0 L22,-3 L32,0 L22,3 Z M-4,-2 L-12,-24 L-4,-24 L8,-2 Z M-4,2 L-12,24 L-4,24 L8,2 Z M-28,-1 L-34,-10 L-30,-10 L-22,-1 Z M-28,1 L-34,10 L-30,10 L-22,1 Z" fill={color} />
    <circle cx={-2} cy={-14} r={3.4} fill="#c0392b" /><circle cx={-2} cy={14} r={3.4} fill="#c0392b" />
  </g>
);

/** Ship silhouette (top-down), length l. */
export const ShipIcon: React.FC<{ x: number; y: number; l?: number; rot?: number; color?: string; stroke?: string }> = ({ x, y, l = 70, rot = 0, color = '#4a4a4a', stroke = INK }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <path d={`M${-l / 2},0 Q${-l / 2 + 6},${-l / 9} ${-l / 2 + 16},${-l / 8} L${l / 2 - 14},${-l / 8} Q${l / 2},0 ${l / 2 - 14},${l / 8} L${-l / 2 + 16},${l / 8} Q${-l / 2 + 6},${l / 9} ${-l / 2},0 Z`} fill={color} stroke={stroke} strokeWidth={2} />
    <rect x={-l / 10} y={-l / 22} width={l / 5} height={l / 11} fill="rgba(255,255,255,0.25)" />
  </g>
);

/* ───────────── the harbour (map space 1080 x 1250, drawn with y + 60 on screen) ───────────── */
const WATER = 'M120,200 C200,90 520,60 760,130 C900,170 960,300 900,420 C860,520 820,600 760,680 C720,740 700,800 680,880 C660,960 640,1040 632,1250 L495,1250 C500,1100 520,960 520,900 C510,820 420,780 330,740 C220,690 120,620 90,500 C60,380 70,280 120,200 Z';
const FI: Pt = [420, 380];
const U: Pt = [0.819, -0.574], NRM: Pt = [0.574, 0.819];
const row = (s: number, off = 0): Pt => [FI[0] + NRM[0] * (165 + off) + U[0] * s, FI[1] + NRM[1] * (165 + off) + U[1] * s];
export const NEV0 = row(175);
export const ARIZONA = row(95);
// Battleship Row, north to south (Wikipedia, USS Nevada note "BBrow moorings")
export const ROW: { name: string; p: Pt; out?: Pt }[] = [
  { name: 'Arizona', p: row(95), out: row(95, 40) }, { name: 'Tennessee', p: row(15), out: row(15, 40) },
  { name: 'Maryland', p: row(-65), out: row(-65, 40) }, { name: 'California', p: row(-160) },
];
export const DRYDOCK: Pt = [858, 730];
export const ROUTE: Pt[] = [NEV0, [700, 488], [447, 697], [470, 780], [545, 860], [600, 930], [640, 972]];
const SEG = ROUTE.slice(1).map((q, i) => Math.hypot(q[0] - ROUTE[i][0], q[1] - ROUTE[i][1]));
const TOTAL = SEG.reduce((a, b) => a + b, 0);
export const routeAt = (p: number): { x: number; y: number; a: number } => {
  let d = Math.max(0, Math.min(1, p)) * TOTAL;
  for (let i = 0; i < SEG.length; i++) {
    if (d <= SEG[i] || i === SEG.length - 1) {
      const [a, b] = [ROUTE[i], ROUTE[i + 1]]; const t = Math.min(1, d / SEG[i]);
      return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, a: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI };
    }
    d -= SEG[i];
  }
  return { x: NEV0[0], y: NEV0[1], a: 0 };
};
const routePath = (p: number) => {
  const pts: string[] = [`${ROUTE[0][0]},${ROUTE[0][1]}`]; let d = p * TOTAL;
  for (let i = 0; i < SEG.length && d > 0; i++) {
    const [a, b] = [ROUTE[i], ROUTE[i + 1]]; const t = Math.min(1, d / SEG[i]);
    pts.push(`${a[0] + (b[0] - a[0]) * t},${a[1] + (b[1] - a[1]) * t}`); d -= SEG[i];
  }
  return 'M' + pts.join(' L');
};
export type Cam2 = { z: number; x: number; y: number };
export const camMix = (a: Cam2, b: Cam2, k: number): Cam2 => ({ z: a.z + (b.z - a.z) * k, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
export const FULL: Cam2 = { z: 1, x: 540, y: 630 };

const lab = (x: number, y: number, t: string, sz = 30, anchor: 'start' | 'middle' | 'end' = 'middle', rot = 0) => (
  <text x={x} y={y} textAnchor={anchor} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={sz} fill={INK} stroke={PAPERC} strokeWidth={6} paintOrder="stroke">{t}</text>
);

/** Ink pin with a hand-lettered label (map space). */
export const Pin: React.FC<{ p: Pt; label: string; at: number; color?: string; dx?: number; dy?: number; size?: number; anchor?: 'start' | 'end' | 'middle' }> = ({ p, label, at, color = C.red, dx = 24, dy = 11, size = 34, anchor = 'start' }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + 10);
  if (k <= 0) return null;
  return (
    <g opacity={k}>
      <circle cx={p[0]} cy={p[1]} r={18 * k + 4 * Math.sin(f / 7)} fill="none" stroke={color} strokeWidth={3} opacity={0.6} />
      <circle cx={p[0]} cy={p[1]} r={9} fill={color} stroke={PAPERC} strokeWidth={3.5} />
      <text x={p[0] + dx} y={p[1] + dy} textAnchor={anchor} fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={size} fill={INK} stroke={PAPERC} strokeWidth={7} paintOrder="stroke">{label}</text>
    </g>
  );
};

/** Boxed ink tag with a leader line (map space). */
export const Tag: React.FC<{ at: number; out?: number; p: Pt; to: Pt; text: string; color?: string; size?: number }> = ({ at, out, p, to, text, color = C.red, size = 26 }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + 10);
  if (k <= 0 || (out !== undefined && f >= out)) return null;
  const w = text.length * size * 0.62 + 28;
  return (
    <g opacity={k * (out !== undefined ? 1 - lin(f, out - 6, out) : 1)}>
      <line x1={p[0]} y1={p[1]} x2={p[0] + (to[0] - p[0]) * k} y2={p[1] + (to[1] - p[1]) * k} stroke={color} strokeWidth={3.5} />
      <rect x={to[0] - w / 2} y={to[1] - size * 0.95} width={w} height={size * 1.5} fill={PAPERC} stroke={color} strokeWidth={3.5} />
      <text x={to[0]} y={to[1] + size * 0.2} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={size} letterSpacing={1.5} fill={color}>{text}</text>
    </g>
  );
};

/**
 * The schematic harbour. `draw`: frame the coastline starts inking in (undefined = already drawn).
 * `nev`: Nevada's progress along ROUTE (0..1); `cam`: camera in map space; `children` draw in map space.
 */
export const HarborMap: React.FC<{ draw?: number; nev?: number; trail?: boolean; cam?: Cam2; ships?: number; burn?: number; nevColor?: string; labels?: number; children?: React.ReactNode; dim?: number }> = ({
  draw, nev = 0, trail = true, cam = FULL, ships, burn, nevColor = C.red, labels = 0, children, dim = 0,
}) => {
  const f = useCurrentFrame();
  const p = draw === undefined ? 1 : ease(f, draw, draw + 40);
  const fillO = draw === undefined ? 1 : lin(f, draw + 16, draw + 40);
  const shipK = (i: number) => (ships === undefined ? 1 : ease(f, ships + i * 4, ships + i * 4 + 8));
  const N = routeAt(nev);
  const wakes = Array.from({ length: 6 }, (_, i) => routeAt(Math.max(0, nev - 0.012 * (i + 1))));
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <VfxDefs />
        <pattern id="hatchN" width={13} height={13} patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1={0} y1={0} x2={0} y2={13} stroke="rgba(42,33,23,0.32)" strokeWidth={2.2} /></pattern>
        <clipPath id="mapclip"><rect x={34} y={128} width={1012} height={1112} /></clipPath>
      </defs>
      <rect x={34} y={128} width={1012} height={1112} fill="rgba(239,230,210,0.55)" />
      <g clipPath="url(#mapclip)">
        <g transform={`translate(540 690) scale(${cam.z}) translate(${-cam.x} ${-cam.y}) translate(0 0)`}>
          <path fillRule="evenodd" d={`M-400,-400 L1500,-400 L1500,1700 L-400,1700 Z ${WATER}`} fill="rgba(196,174,124,0.6)" opacity={fillO} />
          <path fillRule="evenodd" d={`M-400,-400 L1500,-400 L1500,1700 L-400,1700 Z ${WATER}`} fill="url(#hatchN)" opacity={fillO} />
          <path d={WATER} fill="rgba(222,226,214,0.45)" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 1`} />
          {Array.from({ length: 18 }, (_, i) => { const x = 180 + (i * 397) % 640, y = 160 + (i * 211) % 520; return <path key={`w${i}`} d={`M${x},${y} q10,-7 20,0 t20,0`} fill="none" stroke="rgba(42,33,23,0.22)" strokeWidth={2.4} opacity={fillO} />; })}
          {[0, 1, 2, 3, 4].map((i) => <path key={`c${i}`} d={`M${555 + (i % 2) * 30},${980 + i * 55} q10,-7 20,0 t20,0`} fill="none" stroke="rgba(42,33,23,0.22)" strokeWidth={2.4} opacity={fillO} />)}
          <g opacity={fillO}>
            <ellipse cx={FI[0]} cy={FI[1]} rx={225} ry={112} transform={`rotate(-35 ${FI[0]} ${FI[1]})`} fill="rgba(206,186,136,0.95)" stroke={INK} strokeWidth={4.5} />
            <ellipse cx={FI[0]} cy={FI[1]} rx={225} ry={112} transform={`rotate(-35 ${FI[0]} ${FI[1]})`} fill="url(#hatchN)" />
            <line x1={FI[0] - 120} y1={FI[1] + 84} x2={FI[0] + 120} y2={FI[1] - 84} stroke="rgba(42,33,23,0.35)" strokeWidth={10} strokeDasharray="30 12" />
            {lab(FI[0] - 18, FI[1] + 12, 'Ford Island', 36, 'middle', -35)}
            {/* dry dock (Navy Yard) */}
            <rect x={DRYDOCK[0] - 52} y={DRYDOCK[1] - 20} width={104} height={40} fill="rgba(222,226,214,0.7)" stroke={INK} strokeWidth={3} />
            <rect x={758} y={858} width={120} height={60} fill="none" stroke="rgba(42,33,23,0.45)" strokeWidth={3} strokeDasharray="8 6" />
            <rect x={900} y={830} width={80} height={110} fill="none" stroke="rgba(42,33,23,0.45)" strokeWidth={3} strokeDasharray="8 6" />
            <line x1={731} y1={706} x2={705} y2={790} stroke={INK} strokeWidth={8} />
          </g>
          {labels > 0 && <g opacity={lin(f, labels, labels + 10)}>
            {lab(560, 150, 'East Loch', 30)}{lab(900, 640, 'Navy Yard', 30)}{lab(345, 1040, 'Waipio Point', 28)}{lab(800, 1035, 'Hospital Point', 28)}
            {lab(565, 1200, '↓ to the open sea', 26)}
          </g>}
          {/* Battleship Row */}
          {ROW.map((s, i) => (
            <g key={s.name} opacity={shipK(i + 1)}>
              <ShipIcon x={s.p[0]} y={s.p[1]} l={66} rot={-35} />
              {s.out && <ShipIcon x={s.out[0]} y={s.out[1]} l={62} rot={-35} color="#6a6a6a" />}
            </g>
          ))}
          <g opacity={shipK(5)}><ShipIcon x={DRYDOCK[0]} y={DRYDOCK[1]} l={84} color="#4a4a4a" /></g>
          {burn !== undefined && f >= burn && <g>
            {Array.from({ length: 10 }, (_, i) => { const k = ((f - burn) * 0.6 + i * 13) % 110 / 110; return <circle key={`az${i}`} cx={ARIZONA[0] + k * 60} cy={ARIZONA[1] - k * 300} r={14 + k * 70} fill="#2e2924" opacity={0.45 * (1 - k) * lin(f, burn, burn + 15)} />; })}
            <Fire x={ARIZONA[0]} y={ARIZONA[1] - 6} s={0.45} seed={4} />
          </g>}
          {/* Nevada */}
          {trail && nev > 0.002 && <path d={routePath(nev)} fill="none" stroke={nevColor} strokeWidth={7} strokeLinecap="round" strokeDasharray="2 14" opacity={0.9} />}
          {nev > 0.005 && wakes.map((w, i) => <circle key={`wk${i}`} cx={w.x} cy={w.y} r={6 + i * 3} fill="none" stroke="rgba(42,33,23,0.35)" strokeWidth={2} opacity={1 - i / 6} />)}
          <g opacity={shipK(0)}>
            <circle cx={N.x} cy={N.y} r={46 + 6 * Math.sin(f / 6)} fill="none" stroke={nevColor} strokeWidth={4} opacity={0.55} />
            <ShipIcon x={N.x} y={N.y} l={72} rot={nev > 0.005 ? N.a : -35} color={nevColor} />
          </g>
          {children}
        </g>
      </g>
      {/* frame, compass, schematic tag */}
      <rect x={34} y={128} width={1012} height={1112} fill="none" stroke={INK} strokeWidth={5} />
      <rect x={46} y={140} width={988} height={1088} fill="none" stroke={INK} strokeWidth={1.6} />
      <g transform="translate(960,1150)" opacity={0.8}>
        <circle r={40} fill="rgba(239,230,210,0.8)" stroke={INK} strokeWidth={2} />
        <path d="M0,-48 L9,0 L0,48 L-9,0 Z" fill={INK} /><text x={0} y={-54} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={22} fill={INK}>N</text>
      </g>
      <text x={64} y={1222} fontFamily={TYPE} fontWeight={700} fontSize={20} letterSpacing={3} fill="rgba(42,33,23,0.7)">PEARL HARBOR · SCHEMATIC MAP · NOT TO SCALE</text>
      {dim > 0 && <rect x={34} y={128} width={1012} height={1112} fill={`rgba(29,27,25,${dim})`} />}
    </svg>
  );
};

/** Ink side profile of a 1940s battleship (bow right), with optional highlighted compartment and hit markers. */
export const Profile: React.FC<{ at: number; y: number; room?: { at: number; label: string }; hits?: { at: number; x: number; y: number }[]; smoke?: number; torp?: { at: number } }> = ({ at, y, room, hits = [], smoke, torp }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + 26);
  const X0 = 70, X1 = 1010;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <defs><VfxDefs /><pattern id="hatchP" width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1={0} y1={0} x2={0} y2={12} stroke="rgba(42,33,23,0.3)" strokeWidth={2} /></pattern></defs>
      <g transform={`translate(0 ${y})`}>
        <line x1={30} y1={150} x2={1050} y2={150} stroke="rgba(42,33,23,0.5)" strokeWidth={3} strokeDasharray="14 8" opacity={k} />
        <g opacity={lin(f, at, at + 10)}>
          <path d={`M${X0},70 L${X1 - 40},70 L${X1},40 L${X1 - 30},190 L${X0 + 40},190 Q${X0},160 ${X0},70 Z`} fill="rgba(200,186,150,0.9)" stroke={INK} strokeWidth={5} pathLength={1} strokeDasharray={`${k} 1`} />
          <path d={`M${X0},70 L${X1 - 40},70 L${X1},40 L${X1 - 30},190 L${X0 + 40},190 Q${X0},160 ${X0},70 Z`} fill="url(#hatchP)" opacity={k} />
          <g opacity={lin(f, at + 14, at + 30)} fill="rgba(120,110,95,0.95)" stroke={INK} strokeWidth={3}>
            <rect x={760} y={36} width={90} height={34} /><rect x={680} y={16} width={74} height={30} />
            <rect x={200} y={36} width={90} height={34} /><rect x={290} y={16} width={74} height={30} />
            <rect x={430} y={-10} width={200} height={80} /><rect x={500} y={-80} width={46} height={72} />
            <path d="M610,-10 L600,-170 L640,-170 L650,-10 Z" /><path d="M400,-10 L410,-140 L440,-140 L450,-10 Z" />
            <rect x={590} y={-196} width={60} height={28} /><rect x={398} y={-160} width={56} height={22} />
          </g>
          <g stroke={INK} strokeWidth={6} opacity={lin(f, at + 20, at + 32)}>
            <line x1={850} y1={46} x2={930} y2={40} /><line x1={850} y1={58} x2={930} y2={54} /><line x1={754} y1={26} x2={820} y2={12} />
            <line x1={200} y1={46} x2={120} y2={40} /><line x1={200} y1={58} x2={120} y2={54} /><line x1={290} y1={26} x2={226} y2={12} />
          </g>
          <text x={X0 + 10} y={240} fontFamily={TYPE} fontWeight={700} fontSize={22} letterSpacing={3} fill="rgba(42,33,23,0.75)">USS NEVADA (BB-36) · SIDE PROFILE · SCHEMATIC</text>
        </g>
        {room && f >= room.at && <g opacity={lin(f, room.at, room.at + 8)}>
          <rect x={700} y={120} width={110} height={56} fill="rgba(192,57,43,0.55)" stroke={C.red} strokeWidth={5} />
          {Array.from({ length: 8 }, (_, i) => { const kk = ((f - room.at) * 0.9 + i * 11) % 60 / 60; return <circle key={i} cx={715 + (i * 13) % 80 + kk * 10} cy={170 - kk * 50} r={6 + kk * 14} fill="#3a332c" opacity={0.6 * (1 - kk)} />; })}
          <line x1={755} y1={176} x2={755} y2={290} stroke={C.red} strokeWidth={4} />
          <rect x={560} y={290} width={400} height={64} fill="#efe6d2" stroke={C.red} strokeWidth={4} />
          <text x={760} y={334} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={34} letterSpacing={2} fill={C.red}>{room.label}</text>
        </g>}
        {torp && f >= torp.at && <g opacity={lin(f, torp.at, torp.at + 6)}>
          <circle cx={820} cy={168} r={20} fill="none" stroke={INK} strokeWidth={5} /><path d="M808,156 L832,180 M832,156 L808,180" stroke={INK} strokeWidth={5} />
        </g>}
        {hits.map((h, i) => f >= h.at ? <g key={i}>
          <Explosion at={h.at} x={h.x} y={h.y} s={0.32} seed={i + 3} />
          <g opacity={lin(f, h.at + 4, h.at + 10)}><circle cx={h.x} cy={h.y} r={22} fill="none" stroke={C.red} strokeWidth={6} /><path d={`M${h.x - 14},${h.y - 14} L${h.x + 14},${h.y + 14} M${h.x + 14},${h.y - 14} L${h.x - 14},${h.y + 14}`} stroke={C.red} strokeWidth={6} /></g>
        </g> : null)}
        {smoke !== undefined && f >= smoke && Array.from({ length: 12 }, (_, i) => { const kk = ((f - smoke) * 0.6 + i * 9) % 100 / 100; return <circle key={`s${i}`} cx={300 + (i * 61) % 600 + kk * 40} cy={20 - kk * 260} r={16 + kk * 60} fill="#2e2924" opacity={0.4 * (1 - kk)} />; })}
      </g>
    </svg>
  );
};
