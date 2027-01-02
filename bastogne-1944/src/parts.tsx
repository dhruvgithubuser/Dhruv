import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ArtDefs, GI, Landscape, Pal, Sherman, Truck } from './art2d';
import { ROADS, tear } from './ink';
import { usePop } from './kit';
import { C, HEAD, SERIF, TYPE, ease, hash01, lin } from './theme';
import { Explosion, Fire, Tracers, VfxDefs } from './vfx';

/*
 * Bastogne-specific motion graphics: the schematic ring of seven roads, day cards, and the 2D winter illustration
 * kit (snow landscapes, C-47s and parachutes, bombers, foxholes, silhouettes). Illustrations are always labelled
 * ILLUSTRATION and never show a real person's likeness.
 */
const INK = '#2a2117';

/* ───────────── the ring ───────────── */
export const RC: [number, number] = [960, 560];
const ROAD_L = 470, PERIM = 225, GER = 330;
const pol = (deg: number, r: number): [number, number] => [RC[0] + r * Math.sin((deg * Math.PI) / 180), RC[1] - r * Math.cos((deg * Math.PI) / 180)];
type Attack = { deg: number; at: number; pen?: boolean; hold?: number };
/**
 * Schematic map of Bastogne: seven roads (drawn at `roads`), each cut in turn from `cut` (red X), the American
 * perimeter (from `perim`), the German ring (from `ring`), German attacks (red arrows; `pen` = breaks in, `hold` =
 * frame the attack is stopped), the armored reserve dashing out (`tank`), artillery firing all round (`guns`)
 * and the relief corridor from the southwest (`relief`).
 */
export const Ring: React.FC<{ roads?: number; labels?: number; cut?: number; cutStep?: number; perim?: number; ring?: number; attacks?: Attack[]; tank?: { deg: number; at: number }; guns?: number; relief?: number; title?: string; foxholes?: number; dark?: boolean }> = ({
  roads = -100, labels = -100, cut, cutStep = 8, perim, ring, attacks = [], tank, guns, relief, title, foxholes, dark,
}) => {
  const f = useCurrentFrame();
  const fg = dark ? '#efe6d2' : INK;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
      <defs><VfxDefs /><radialGradient id="ringGlow"><stop offset="0.6" stopColor="rgba(142,27,22,0)" /><stop offset="0.85" stopColor="rgba(142,27,22,0.32)" /><stop offset="1" stopColor="rgba(142,27,22,0)" /></radialGradient></defs>
      {/* roads */}
      {ROADS.map((r, i) => {
        const p = ease(f, roads + i * 4, roads + i * 4 + 26); const [x, y] = pol(r.deg, ROAD_L * p);
        const isCut = cut !== undefined && f >= cut + i * cutStep; const k = cut !== undefined ? ease(f, cut + i * cutStep, cut + i * cutStep + 8) : 0;
        const [lx, ly] = pol(r.deg, ROAD_L + 40); const [cx, cy] = pol(r.deg, GER);
        return (
          <g key={r.to}>
            <line x1={RC[0]} y1={RC[1]} x2={x} y2={y} stroke={fg} strokeWidth={14} strokeLinecap="round" opacity={0.9} />
            <line x1={RC[0]} y1={RC[1]} x2={x} y2={y} stroke={dark ? '#1d1b19' : '#e8dcbf'} strokeWidth={6} strokeDasharray="18 14" />
            {f >= labels + i * 4 && <text x={lx} y={ly + 12} textAnchor={Math.abs(lx - RC[0]) < 60 ? 'middle' : lx > RC[0] ? 'start' : 'end'} fontFamily={TYPE} fontWeight={700} fontSize={30} fill={fg} opacity={lin(f, labels + i * 4, labels + i * 4 + 10)} stroke={dark ? '#1d1b19' : '#efe6d2'} strokeWidth={6} paintOrder="stroke">{r.to}</text>}
            {isCut && <g transform={`translate(${cx},${cy}) scale(${1.6 - 0.6 * k}) rotate(${r.deg})`} opacity={k}><path d="M-34,-34 L34,34 M34,-34 L-34,34" stroke={C.redHi} strokeWidth={16} strokeLinecap="round" /></g>}
          </g>
        );
      })}
      {/* German ring */}
      {ring !== undefined && f >= ring && <>
        <circle cx={RC[0]} cy={RC[1]} r={GER + 60} fill="url(#ringGlow)" opacity={lin(f, ring, ring + 20)} />
        <circle cx={RC[0]} cy={RC[1]} r={GER} fill="none" stroke={C.redHi} strokeWidth={16} pathLength={1} strokeDasharray={`${ease(f, ring, ring + 40)} 1`} transform={`rotate(-90 ${RC[0]} ${RC[1]})`} />
        {Array.from({ length: 24 }, (_, i) => { const [x, y] = pol(i * 15, GER + 22); return <path key={i} d={`M${x},${y} l0,0`} stroke={C.redHi} strokeWidth={14} strokeLinecap="round" opacity={lin(f, ring + 20 + i, ring + 26 + i)} />; })}
      </>}
      {/* American perimeter */}
      {perim !== undefined && f >= perim && <>
        <circle cx={RC[0]} cy={RC[1]} r={PERIM} fill="rgba(47,79,122,0.16)" stroke={C.blue} strokeWidth={10} pathLength={1} strokeDasharray={`${ease(f, perim, perim + 40)} 1`} transform={`rotate(-90 ${RC[0]} ${RC[1]})`} />
        {foxholes !== undefined && Array.from({ length: 40 }, (_, i) => { const [x, y] = pol(i * 9 + 4, PERIM + (hash01(i, 3) - 0.5) * 16); return <ellipse key={i} cx={x} cy={y} rx={9} ry={6} fill={C.blue} opacity={lin(f, foxholes + i, foxholes + i + 6)} />; })}
      </>}
      {/* town */}
      <circle cx={RC[0]} cy={RC[1]} r={46} fill={C.red} stroke={dark ? '#1d1b19' : '#efe6d2'} strokeWidth={8} />
      <text x={RC[0]} y={RC[1] + 96} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={50} letterSpacing={4} fill={fg} stroke={dark ? '#1d1b19' : '#efe6d2'} strokeWidth={8} paintOrder="stroke">BASTOGNE</text>
      {/* artillery firing in every direction */}
      {guns !== undefined && f >= guns && Array.from({ length: 8 }, (_, i) => {
        const deg = i * 45 + 20; const t = ((f - guns + i * 7) % 40) / 40; const [x, y] = pol(deg, 50 + (GER + 40) * t);
        return <g key={i}><circle cx={x} cy={y} r={9} fill="#ffcf6a" opacity={1 - t * 0.6} />{t > 0.9 && <circle cx={x} cy={y} r={40} fill="url(#fireball)" opacity={0.9} />}</g>;
      })}
      {/* attacks */}
      {attacks.map((a, i) => {
        if (f < a.at) return null;
        const stop = a.hold !== undefined && f >= a.hold;
        const reach = a.pen ? PERIM - 110 : PERIM + 40;
        const p = ease(f, a.at, a.at + 34); const r = GER + 230 - (GER + 230 - reach) * p;
        const [x0, y0] = pol(a.deg, GER + 230); const [x1, y1] = pol(a.deg, r);
        const ang = a.deg + 180;
        return (
          <g key={i} opacity={stop ? 1 - lin(f, a.hold!, a.hold! + 24) * 0.75 : 1}>
            <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={C.redHi} strokeWidth={26} strokeLinecap="round" opacity={0.9} />
            <path d="M-34,-10 L0,40 L34,-10 Z" transform={`translate(${x1},${y1}) rotate(${ang + 180})`} fill={C.redHi} />
            {stop && <Explosion at={a.hold!} x={x1} y={y1} s={0.45} seed={i + 3} />}
          </g>
        );
      })}
      {/* armored reserve */}
      {tank && (() => { const p = ease(f, tank.at, tank.at + 22); const [x, y] = pol(tank.deg, (PERIM - 40) * p);
        return <g transform={`translate(${x},${y}) rotate(${tank.deg})`}><rect x={-26} y={-36} width={52} height={72} rx={8} fill={C.blue} stroke="#efe6d2" strokeWidth={5} /><rect x={-5} y={-70} width={10} height={44} fill={C.blue} /><circle r={16} fill="#3e6496" /></g>; })()}
      {/* relief corridor */}
      {relief !== undefined && f >= relief && (() => { const p = ease(f, relief, relief + 40); const [x0, y0] = pol(215, ROAD_L + 60); const [x1, y1] = pol(215, ROAD_L + 60 - (ROAD_L + 10) * p);
        return <g><line x1={x0} y1={y0} x2={x1} y2={y1} stroke={C.blue} strokeWidth={60} strokeLinecap="round" opacity={0.85} /><line x1={x0} y1={y0} x2={x1} y2={y1} stroke="#cfe0f5" strokeWidth={10} strokeDasharray="20 16" /></g>; })()}
      {title && <text x={960} y={70} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={56} letterSpacing={5} fill={fg} opacity={lin(f, 0, 10)}>{title}</text>}
      <text x={1880} y={1050} textAnchor="end" fontFamily={TYPE} fontWeight={700} fontSize={20} letterSpacing={2} fill={fg} opacity={0.55}>SCHEMATIC · NOT TO SCALE</text>
    </svg>
  );
};

/* ───────────── day card / chapter strip ───────────── */
export const DayStrip: React.FC<{ at?: number; out: number; kicker: string; title: string; sub?: string }> = ({ at = 0, out, kicker, title, sub }) => {
  const f = useCurrentFrame();
  if (f < at || f >= out) return null;
  const k = ease(f, at, at + 14); const o = 1 - lin(f, out - 10, out);
  const W = 1300, H = 330;
  return (
    <div style={{ position: 'absolute', left: 310, top: 360, width: W, height: H, opacity: o, transform: `translateX(${(1 - k) * -1500}px) rotate(-1.5deg)`, filter: 'drop-shadow(0 22px 26px rgba(10,8,4,0.6))' }}>
      <div style={{ position: 'absolute', inset: 0, background: '#efe6d2', clipPath: tear(W, H, 23, 16, 30), padding: '40px 70px', boxSizing: 'border-box' }}>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 34, letterSpacing: 8, color: C.red }}>{kicker}</div>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: Math.min(130, 1160 / (title.length * 0.5)), lineHeight: 1.0, color: INK, marginTop: 4, whiteSpace: 'nowrap' }}>{title}</div>
        {sub && <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 42, color: 'rgba(42,33,23,0.8)', marginTop: 6 }}>{sub}</div>}
      </div>
    </div>
  );
};

/* ───────────── 2D winter illustration kit ───────────── */
export const SNOW: Pal = { skyTop: '#7f8996', skyBot: '#d6dadf', far: '#a3abb4', mid: '#78838a', near: '#566064', ground: '#eef1f3', groundDk: '#c7ced4' };
export const SNOW_SUN: Pal = { skyTop: '#5f86b3', skyBot: '#e8eef2', far: '#a9b6c2', mid: '#7d8c95', near: '#57656c', ground: '#f4f7f9', groundDk: '#cfd8df' };
export const SNOW_NIGHT: Pal = { skyTop: '#070b16', skyBot: '#1f2a40', far: '#28324a', mid: '#1c2434', near: '#141a26', ground: '#4e586b', groundDk: '#2b3242' };

/** 16:9 window onto the 1080x1920 illustration space (y 640-1247 visible). */
export const Scene2D: React.FC<{ pal?: Pal; camX?: number; road?: boolean; stars?: boolean; label?: boolean; children?: React.ReactNode; fog?: number }> = ({ pal = SNOW, camX = 0, road, stars, label = true, children, fog = 0 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <svg width={1920} height={1080} viewBox="0 640 1080 607" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0 }}>
        <ArtDefs /><VfxDefs />
        <Landscape pal={pal} camX={camX} stars={stars} road={road} />
        {children}
        {fog > 0 && [0, 1, 2].map((i) => <ellipse key={i} cx={((f * (0.6 + i * 0.3) + i * 500) % 1700) - 300} cy={900 + i * 70} rx={520} ry={90} fill="#e9edf1" opacity={fog * 0.5} filter="url(#soft2)" />)}
      </svg>
      {label && <div style={{ position: 'absolute', right: 30, bottom: 22, fontFamily: TYPE, fontWeight: 700, fontSize: 18, letterSpacing: 3, color: 'rgba(246,236,212,0.9)', background: 'rgba(14,10,6,0.5)', padding: '3px 10px' }}>ILLUSTRATION</div>}
    </AbsoluteFill>
  );
};

/** C-47 transport, side view facing right (two engines, tail-dragger). Origin = fuselage centre. */
export const C47: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = '#3b4034' }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill={color}>
    <path d="M-170,-6 C-120,-22 60,-24 120,-16 C150,-12 168,-4 172,4 C160,12 120,16 60,16 L-150,10 Z" />
    <path d="M-150,-6 L-178,-58 L-160,-58 L-120,-10 Z" />
    <path d="M-160,4 L-200,10 L-196,16 L-150,12 Z" />
    <path d="M-20,2 L40,2 L52,10 L-26,10 Z" opacity={0.85} />
    <ellipse cx={10} cy={-2} rx={34} ry={11} /><ellipse cx={30} cy={-2} rx={4} ry={22} opacity={0.5} />
    <path d="M128,-12 L150,-8 L146,-2 L126,-4 Z" fill="#8a929c" />
  </g>
);
/** Supply parachute with a bundle. */
export const Chute: React.FC<{ x: number; y: number; s?: number; tint?: string }> = ({ x, y, s = 1, tint = '#e8e4d8' }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-40,0 C-40,-46 40,-46 40,0 C27,-8 13,-8 0,0 C-13,-8 -27,-8 -40,0 Z" fill={tint} stroke="#6e6a5e" strokeWidth={2} />
    <path d="M-40,0 L-6,58 M40,0 L6,58 M0,0 L0,58 M-20,-4 L-3,58 M20,-4 L3,58" stroke="#5c584c" strokeWidth={1.5} />
    <rect x={-12} y={56} width={24} height={20} fill="#6b6340" stroke={INK} strokeWidth={2} />
  </g>
);
/** Twin-engine bomber silhouette (generic), facing right. */
export const Bomber: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill="#05070c">
    <path d="M-150,-4 C-100,-16 70,-18 130,-8 C150,-4 160,2 150,8 C100,14 -100,10 -150,6 Z" />
    <path d="M-140,-2 L-166,-44 L-150,-44 L-112,-6 Z" /><path d="M-30,0 L60,0 L80,10 L-40,10 Z" />
    <ellipse cx={0} cy={2} rx={30} ry={9} /><ellipse cx={30} cy={2} rx={22} ry={8} />
  </g>
);
/** Fighter-bomber (P-47-like silhouette), facing right. */
export const Fighter: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} fill="#2c3036">
    <path d="M-90,-4 C-60,-16 50,-18 82,-10 C96,-6 98,6 84,10 C50,16 -60,10 -90,4 Z" />
    <path d="M-82,-2 L-100,-34 L-88,-34 L-62,-4 Z" /><path d="M-20,2 L30,2 L40,12 L-28,12 Z" />
    <ellipse cx={92} cy={0} rx={4} ry={26} fill="#666b73" opacity={0.6} />
  </g>
);
/** Generic dark-coated soldier silhouette (no face), walking; `side` 'de' gives the coal-scuttle helmet profile. */
export const Walker: React.FC<{ x: number; y: number; s?: number; phase?: number; flag?: boolean; flip?: boolean; dark?: string; side?: 'de' | 'us'; paper?: boolean; still?: boolean }> = ({ x, y, s = 1, phase = 0, flag, flip, dark = '#2b2f33', side = 'de', paper, still }) => {
  const f = useCurrentFrame(); const sw = still ? 0 : Math.sin(f * 0.25 + phase) * 14;
  return (
    <g transform={`translate(${x},${y}) scale(${(flip ? -1 : 1) * s},${s})`} fill={dark}>
      <ellipse cx={0} cy={4} rx={44} ry={8} fill="rgba(0,0,0,0.25)" />
      <path d={`M-6,-110 L${-10 - sw},-6 M10,-110 L${14 + sw},-6`} stroke={dark} strokeWidth={22} strokeLinecap="round" />
      <path d="M-34,-112 L-30,-206 C-30,-226 34,-226 34,-206 L40,-100 L30,-60 L-30,-60 Z" />
      <path d={`M24,-196 L${34 + (flag ? 6 : -sw * 0.5)},${flag ? -250 : -126}`} stroke={dark} strokeWidth={17} strokeLinecap="round" />
      <path d={`M-24,-196 L${-30 + sw * 0.5},-128`} stroke={dark} strokeWidth={17} strokeLinecap="round" />
      <circle cx={4} cy={-240} r={21} />
      {side === 'de' ? <path d="M-30,-238 C-30,-284 38,-284 38,-238 L46,-226 L-36,-226 Z" /> : <path d="M-28,-246 C-28,-286 36,-286 36,-246 L42,-240 L-34,-240 Z" />}
      {flag && <g><line x1={40} y1={-250} x2={40} y2={-400} stroke="#3a3025" strokeWidth={6} /><path d={`M40,-400 C80,${-404 + 6 * Math.sin(f * 0.3)} 110,${-390 - 6 * Math.sin(f * 0.3 + 1)} 140,-396 L140,-336 C110,-330 80,${-344 + 6 * Math.sin(f * 0.3)} 40,-340 Z`} fill="#f7f6f0" stroke="#9a9a90" strokeWidth={2} /></g>}
      {paper && <rect x={30} y={-150} width={34} height={44} fill="#f4efe2" stroke="#8a8270" strokeWidth={2} transform="rotate(-12 47 -128)" />}
    </g>
  );
};
/** Snow-covered foxhole mound (draw after a GI to hide his lower half). */
export const Mound: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 260 }) => (
  <g transform={`translate(${x},${y})`}>
    <path d={`M${-w / 2},40 C${-w / 2 + 30},-40 ${-w / 6},-70 0,-66 C${w / 6},-70 ${w / 2 - 30},-40 ${w / 2},40 Z`} fill="#e3e8ec" stroke="#9aa4ab" strokeWidth={3} />
    <path d={`M${-w / 2 + 20},10 C${-w / 4},-40 ${w / 4},-44 ${w / 2 - 20},10`} fill="none" stroke="#c4ccd2" strokeWidth={6} />
  </g>
);
/** Small town silhouette with church spire; `cross` marks the aid station building. */
export const Town: React.FC<{ y?: number; color?: string; lit?: boolean; cross?: boolean; s?: number }> = ({ y = 1000, color = '#0e121b', lit, cross, s = 0.55 }) => (
  <g fill={color} transform={`translate(540,${y}) scale(${s}) translate(-540,${-y})`}>
    {[[60, 120, 110], [180, 90, 140], [300, 150, 100], [430, 110, 160], [600, 130, 120], [740, 90, 170], [880, 140, 110], [1000, 120, 130]].map(([x, w, h], i) => (
      <g key={i}><rect x={x} y={y - h} width={w} height={h + 200} /><path d={`M${x - 6},${y - h} L${x + w / 2},${y - h - 54} L${x + w + 6},${y - h} Z`} />
        {lit && <rect x={x + w * 0.3} y={y - h + 30} width={16} height={22} fill="#e8b25a" opacity={0.5 + 0.4 * hash01(i, 5)} />}</g>
    ))}
    <rect x={540} y={y - 300} width={50} height={320} /><path d={`M530,${y - 300} L565,${y - 440} L600,${y - 300} Z`} />
    {cross && <g transform={`translate(${430 + 80},${y - 60})`}><rect x={-34} y={-34} width={68} height={68} fill="#f2f0ea" /><rect x={-9} y={-26} width={18} height={52} fill="#c0392b" /><rect x={-26} y={-9} width={52} height={18} fill="#c0392b" /></g>}
  </g>
);
/** Searchlight beams sweeping up from the town. */
export const Searchlights: React.FC<{ n?: number }> = ({ n = 3 }) => {
  const f = useCurrentFrame();
  return <g>{Array.from({ length: n }, (_, i) => { const a = -90 + 28 * Math.sin(f / 50 + i * 2.1); const x = 200 + i * 340; return <path key={i} d={`M${x},1000 L${x + 900 * Math.cos(((a - 3) * Math.PI) / 180)},${1000 + 900 * Math.sin(((a - 3) * Math.PI) / 180)} L${x + 900 * Math.cos(((a + 3) * Math.PI) / 180)},${1000 + 900 * Math.sin(((a + 3) * Math.PI) / 180)} Z`} fill="rgba(220,230,255,0.13)" />; })}</g>;
};
export { Explosion, Fire, Tracers, GI, Sherman, Truck };

/* ───────────── small paper pieces ───────────── */
/** A row of soldier icons (each = `per` men); from index `lostFrom` they turn red and fall at `lostAt`. */
export const Men: React.FC<{ at: number; n: number; cols: number; x: number; y: number; gap?: number; s?: number; lostFrom?: number; lostAt?: number; color?: string }> = ({ at, n, cols, x, y, gap = 70, s = 1, lostFrom = 1e9, lostAt = 1e9, color = C.blue }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: n }, (_, i) => {
        const k = ease(f, at + i * 0.6, at + i * 0.6 + 8); if (k <= 0) return null;
        const lost = i >= lostFrom && f >= lostAt + (i - lostFrom) * 0.8; const lk = lost ? ease(f, lostAt + (i - lostFrom) * 0.8, lostAt + (i - lostFrom) * 0.8 + 8) : 0;
        const cx = x + (i % cols) * gap, cy = y + Math.floor(i / cols) * gap * 1.25;
        return (
          <g key={i} transform={`translate(${cx},${cy + (1 - k) * 20}) scale(${s})`} opacity={k * (1 - 0.55 * lk)}>
            <circle cx={0} cy={-38} r={12} fill={lost ? C.redHi : color} /><path d="M-18,-22 L18,-22 L14,20 L-14,20 Z" fill={lost ? C.redHi : color} />
          </g>
        );
      })}
    </svg>
  );
};
/** Animated counter in the house style (paper scenes). */
export const Num: React.FC<{ at: number; to: number; x: number; y: number; label: string; color?: string; size?: number; dur?: number; prefix?: string; suffix?: string; align?: 'left' | 'center' | 'right' }> = ({ at, to, x, y, label, color = INK, size = 150, dur = 30, prefix = '', suffix = '', align = 'center' }) => {
  const f = useCurrentFrame(); const k = usePop(at, 14); if (k <= 0) return null;
  const v = Math.round(to * ease(f, at, at + dur));
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - 500 : align === 'right' ? x - 1000 : x, width: 1000, top: y, textAlign: align, opacity: Math.min(1, k * 1.5), transform: `scale(${1.15 - 0.15 * k})` }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: size, lineHeight: 1, color }}>{prefix}{v.toLocaleString('en-US')}{suffix}</div>
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: Math.max(28, size / 4.4), letterSpacing: 4, color: C.red, marginTop: 6 }}>{label}</div>
    </div>
  );
};
