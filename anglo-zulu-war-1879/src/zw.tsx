import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { NATAL, PL, Pt, RIVERS, ZULULAND, tear } from './ink';
import { usePop } from './kit';
import { C, HEAD, SERIF, TYPE, ease, hash01, lin } from './theme';

/*
 * Motion-graphic diagrams for "The ENTIRE Anglo-Zulu War" (1879). All schematic, labelled as such, and drawn in ink
 * on parchment; every figure shown comes from the research brief.
 */
const INK = '#2a2117';
const PAPER = '#efe6d2';
type P = (lon: number, lat: number) => Pt;
const dpath = (pts: Pt[]) => pts.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join('');
const lab = (x: number, y: number, t: string, o: { size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; font?: string; italic?: boolean; op?: number; ls?: number } = {}) => (
  <text x={x} y={y} textAnchor={o.anchor ?? 'middle'} fontFamily={o.font ?? SERIF} fontStyle={o.italic === false ? undefined : 'italic'} fontWeight={700} fontSize={o.size ?? 36}
    fill={o.color ?? INK} stroke={PAPER} strokeWidth={7} paintOrder="stroke" opacity={o.op ?? 1} letterSpacing={o.ls}>{t}</text>
);

/** Zulu kingdom (red hatch, clipped to land), Natal, border rivers and labels on the parchment map of Zululand. */
export const ZuluLayers: React.FC<{ P: P; land: string; at?: number; natal?: boolean; rivers?: boolean; labels?: boolean; kingdom?: number }> = ({ P, land, at = 0, natal = true, rivers = true, labels = true, kingdom = 1 }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + 30);
  const zl = ZULULAND.map(([a, b]) => P(a, b)); const nt = NATAL.map(([a, b]) => P(a, b));
  return (
    <g>
      <defs>
        <clipPath id="landclip"><path d={land} fillRule="evenodd" /></clipPath>
        <pattern id="redhatch" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><line x1={0} y1={0} x2={0} y2={16} stroke="rgba(142,27,22,0.4)" strokeWidth={3} /></pattern>
      </defs>
      <g clipPath="url(#landclip)" opacity={k * kingdom}>
        <path d={dpath(zl) + 'Z'} fill="rgba(142,27,22,0.10)" />
        <path d={dpath(zl) + 'Z'} fill="url(#redhatch)" />
        {natal && <path d={dpath(nt) + 'Z'} fill="rgba(47,79,122,0.10)" />}
      </g>
      {rivers && RIVERS.map((r) => <path key={r.name} d={dpath(r.pts.map(([a, b]) => P(a, b)))} fill="none" stroke={C.blue} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${k} 1`} opacity={0.85} />)}
      {labels && <g opacity={k}>
        {lab(...P(31.35, -27.95), 'ZULU KINGDOM', { size: 60, color: C.red, font: HEAD, italic: false, ls: 10 })}
        {natal && lab(...P(29.75, -29.25), 'NATAL', { size: 54, color: C.blue, font: HEAD, italic: false, ls: 10 })}
        {natal && lab(...P(29.75, -29.42), '(BRITISH)', { size: 28, color: C.blue, font: TYPE, italic: false, ls: 4 })}
        {lab(...P(33.0, -29.6), 'INDIAN OCEAN', { size: 30, color: 'rgba(42,33,23,0.6)', font: TYPE, italic: false, ls: 6 })}
        {rivers && lab(...P(30.95, -29.12), 'Thukela R.', { size: 28, color: C.blue })}
        {rivers && lab(...P(30.25, -28.05), 'Buffalo R.', { size: 28, color: C.blue })}
      </g>}
    </g>
  );
};

/** Southern Africa, 1878: the British colonies, the Boer republics, the Zulu kingdom (approximate). */
export const SafricaLayers: React.FC<{ P: P; land: string; at?: number; hi?: 'zulu' | 'british' | 'all' }> = ({ P, land, at = 0, hi = 'all' }) => {
  const f = useCurrentFrame();
  const o = (i: number) => lin(f, at + i * 10, at + i * 10 + 12);
  const dimZ = hi === 'british' ? 0.35 : 1, dimB = hi === 'zulu' ? 0.35 : 1;
  const zl = ZULULAND.map(([a, b]) => P(a, b));
  return (
    <g>
      <defs>
        <clipPath id="landclipS"><path d={land} fillRule="evenodd" /></clipPath>
        <pattern id="redhatchS" width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><line x1={0} y1={0} x2={0} y2={12} stroke="rgba(142,27,22,0.55)" strokeWidth={3} /></pattern>
      </defs>
      <g clipPath="url(#landclipS)" opacity={o(4) * dimZ}><path d={dpath(zl) + 'Z'} fill="url(#redhatchS)" stroke={C.red} strokeWidth={4} /></g>
      <g opacity={dimB}>
        <g opacity={o(0)}>{lab(...P(21.5, -32.0), 'CAPE COLONY', { size: 54, color: C.blue, font: HEAD, italic: false, ls: 8 })}{lab(...P(21.5, -32.9), 'BRITISH', { size: 26, color: C.blue, font: TYPE, italic: false, ls: 5 })}</g>
        <g opacity={o(1)}>{lab(...P(29.9, -30.0), 'NATAL', { size: 40, color: C.blue, font: HEAD, italic: false, ls: 6 })}{lab(...P(29.9, -30.55), 'BRITISH', { size: 22, color: C.blue, font: TYPE, italic: false, ls: 4 })}</g>
        <g opacity={o(2)}>{lab(...P(26.2, -28.85), 'ORANGE FREE STATE', { size: 34, color: INK, font: HEAD, italic: false, ls: 4 })}{lab(...P(26.2, -29.4), 'BOER REPUBLIC', { size: 22, color: INK, font: TYPE, italic: false, ls: 4 })}</g>
        <g opacity={o(3)}>{lab(...P(28.4, -24.9), 'TRANSVAAL', { size: 44, color: INK, font: HEAD, italic: false, ls: 6 })}{lab(...P(28.4, -25.55), 'ANNEXED BY BRITAIN, 1877', { size: 24, color: C.red, font: TYPE, italic: false, ls: 3 })}</g>
      </g>
      <g opacity={o(4) * dimZ}>{lab(...P(32.9, -27.0), 'ZULU KINGDOM', { size: 40, color: C.red, font: HEAD, italic: false, ls: 5 })}{lab(...P(32.9, -27.55), 'INDEPENDENT', { size: 22, color: C.red, font: TYPE, italic: false, ls: 4 })}</g>
      {lab(...P(34.4, -33.0), 'INDIAN OCEAN', { size: 30, color: 'rgba(42,33,23,0.55)', font: TYPE, italic: false, ls: 6 })}
      {lab(...P(16.6, -24.8), 'ATLANTIC', { size: 30, color: 'rgba(42,33,23,0.55)', font: TYPE, italic: false, ls: 6 })}
    </g>
  );
};

/** Rorke's Drift mission station (schematic, north up). Phases are frame numbers; each is optional. */
export const Mission: React.FC<{ walls?: number; nnc?: number; attack?: number; fire?: number; fall?: number; redoubt?: number; night?: number; dawn?: number; labels?: boolean }> = ({ walls, nnc, attack, fire, fall, redoubt, night, dawn, labels = true }) => {
  const f = useCurrentFrame();
  const w = walls !== undefined ? ease(f, walls, walls + 40) : 1;
  const fallen = fall !== undefined ? ease(f, fall, fall + 30) : 0;
  const red = redoubt !== undefined ? ease(f, redoubt, redoubt + 20) : 0;
  const nk = nnc !== undefined ? ease(f, nnc, nnc + 40) : 0;
  const atk = attack !== undefined ? ease(f, attack, attack + 50) : 0;
  const dk = night !== undefined ? lin(f, night, night + 40) * (dawn !== undefined ? 1 - lin(f, dawn, dawn + 40) : 1) : 0;
  const wall = (d: string, i: number) => <path key={i} d={d} fill="none" stroke="#7a5a2a" strokeWidth={22} strokeLinecap="round" pathLength={1} strokeDasharray={`${w} 1`} />;
  const bag = (d: string, i: number) => <path key={`b${i}`} d={d} fill="none" stroke="#d8c08a" strokeWidth={10} strokeDasharray="0.012 0.008" pathLength={1} opacity={w} />;
  const WALLS = ['M430,380 L1500,380', 'M1500,380 L1500,700', 'M1500,700 L430,700', 'M430,700 L430,380'];
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
      <defs><pattern id="hatchM" width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1={0} y1={0} x2={0} y2={12} stroke="rgba(42,33,23,0.3)" strokeWidth={2.4} /></pattern></defs>
      {/* Oskarberg (Shiyane) hill to the south, the river to the north-west */}
      <path d="M200,1080 C420,860 760,820 1000,860 C1260,900 1520,860 1760,1080 Z" fill="rgba(160,138,96,0.45)" stroke={INK} strokeWidth={4} />
      <path d="M200,1080 C420,860 760,820 1000,860 C1260,900 1520,860 1760,1080 Z" fill="url(#hatchM)" />
      {labels && lab(980, 990, 'Oskarberg (Shiyane) hill', { size: 34 })}
      <path d="M0,170 C300,130 520,220 760,150 C980,90 1240,140 1500,60" fill="none" stroke={C.blue} strokeWidth={10} opacity={0.6} />
      {labels && lab(330, 120, 'to the Buffalo River ↖', { size: 28, color: C.blue })}
      {/* rocky ledge along the north wall */}
      <path d="M420,360 C600,340 900,350 1200,345 C1350,342 1450,350 1510,360" fill="none" stroke="rgba(42,33,23,0.45)" strokeWidth={6} strokeDasharray="4 10" />
      {/* buildings */}
      <g opacity={1 - 0.55 * fallen}>
        <rect x={500} y={450} width={330} height={150} fill="#cdb98c" stroke={INK} strokeWidth={5} />
        {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={500 + i * 55} y1={450} x2={500 + i * 55} y2={600} stroke="rgba(42,33,23,0.4)" strokeWidth={3} />)}
        {labels && lab(665, 535, 'HOSPITAL', { size: 34, font: HEAD, italic: false, ls: 3 })}
      </g>
      <rect x={1100} y={450} width={330} height={140} fill="#cdb98c" stroke={INK} strokeWidth={5} />
      {labels && lab(1265, 530, 'STOREHOUSE', { size: 34, font: HEAD, italic: false, ls: 3 })}
      {/* stone cattle kraal */}
      <rect x={1500} y={430} width={170} height={230} fill="none" stroke={INK} strokeWidth={6} strokeDasharray="10 6" />
      {labels && lab(1585, 700, 'KRAAL', { size: 26, font: TYPE, italic: false })}
      {/* mealie-bag walls */}
      {WALLS.map(wall)}{WALLS.map(bag)}
      {labels && w > 0.6 && lab(960, 345, 'MEALIE-BAG WALL', { size: 28, font: TYPE, italic: false, color: '#5a3d14', op: lin(w, 0.6, 1) })}
      {/* biscuit-box line */}
      <path d="M1060,380 L1060,700" fill="none" stroke="#a07c3e" strokeWidth={18} strokeDasharray="22 6" pathLength={1} opacity={walls !== undefined ? lin(f, walls + 30, walls + 46) : 1} />
      {labels && lab(1060, 760, 'BISCUIT BOXES', { size: 26, font: TYPE, italic: false, color: '#5a3d14', op: walls !== undefined ? lin(f, walls + 36, walls + 50) : 1 })}
      {/* the inner redoubt */}
      {red > 0 && <g opacity={red}><circle cx={1250} cy={640} r={46 * red} fill="rgba(216,192,138,0.9)" stroke="#7a5a2a" strokeWidth={14} />{labels && lab(1250, 650, 'REDOUBT', { size: 22, font: TYPE, italic: false })}</g>}
      {/* fallen-back area */}
      {fallen > 0 && <g opacity={fallen}><rect x={430} y={380} width={630} height={320} fill="rgba(142,27,22,0.12)" />{lab(745, 650, 'ABANDONED', { size: 40, color: C.red, font: HEAD, italic: false, ls: 6 })}</g>}
      {/* the NNC flee */}
      {nk > 0 && nk < 1 && Array.from({ length: 40 }, (_, i) => { const x = 700 + (i % 10) * 40 - nk * 900, y = 560 + Math.floor(i / 10) * 30 + nk * 380; return <circle key={i} cx={x} cy={y} r={8} fill="#5a6a7a" opacity={1 - nk} />; })}
      {nnc !== undefined && f >= nnc && labels && lab(420, 880, 'NNC FLEE', { size: 32, color: '#40556a', font: HEAD, italic: false, op: lin(f, nnc, nnc + 10) * (1 - lin(f, nnc + 70, nnc + 85)) })}
      {/* Zulu assaults: from the south (Oskarberg) and the north-west, in waves */}
      {atk > 0 && [[[650, 1000], [650, 720]], [[1000, 960], [960, 720]], [[200, 600], [410, 560]], [[260, 260], [450, 360]], [[900, 230], [880, 360]]].map(([a, b], i) => {
        const wave = (f * 0.03 + i * 0.37) % 1; const k = atk * wave;
        return <g key={i}>
          <path d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke={C.red} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${atk} 1`} opacity={0.85} />
          {Array.from({ length: 9 }, (_, j) => <circle key={j} cx={a[0] + (b[0] - a[0]) * k + (hash01(j, i) - 0.5) * 60} cy={a[1] + (b[1] - a[1]) * k + (hash01(j, i + 9) - 0.5) * 40} r={7} fill="#1a120c" opacity={atk * (1 - wave * 0.6)} />)}
        </g>;
      })}
      {/* the hospital roof burns */}
      {fire !== undefined && f >= fire && Array.from({ length: 18 }, (_, i) => { const k = ((f - fire) * 0.9 + i * 13) % 50 / 50; return <circle key={i} cx={510 + (i * 53) % 310 + 10 * Math.sin(f / 5 + i)} cy={450 - k * 140} r={14 + k * 30} fill={k < 0.35 ? '#f0a030' : '#3a2e24'} opacity={lin(f, fire, fire + 10) * (1 - k) * 0.8} />; })}
      {dk > 0 && <rect x={0} y={0} width={1920} height={1080} fill={`rgba(16,12,30,${0.5 * dk})`} />}
      {dk > 0 && fire !== undefined && f >= fire && <><defs><radialGradient id="glow"><stop offset="0%" stopColor="rgba(255,150,60,0.35)" /><stop offset="100%" stopColor="rgba(255,150,60,0)" /></radialGradient></defs><ellipse cx={665} cy={470} rx={420} ry={300} fill="url(#glow)" opacity={dk} /></>}
      <text x={40} y={1050} fontFamily={TYPE} fontSize={20} fill="rgba(42,33,23,0.7)">SCHEMATIC · NOT TO SCALE · NORTH UP</text>
    </svg>
  );
};

/** The Victoria Cross, drawn in ink, with a row of small crosses counting the awards. */
export const VC: React.FC<{ at: number; n?: number; highlight?: number; x?: number; y?: number; s?: number }> = ({ at, n = 11, highlight = 7, x = 560, y = 520, s = 1 }) => {
  const f = useCurrentFrame(); const k = usePop(at, 12);
  if (k <= 0) return null;
  const arm = 'M0,-30 L-36,-150 L36,-150 Z';
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
      <g transform={`translate(${x},${y}) scale(${s * (0.8 + 0.2 * k)})`} opacity={Math.min(1, k * 1.5)}>
        <rect x={-55} y={-420} width={110} height={170} fill="#8e1b2c" stroke={INK} strokeWidth={4} />
        <rect x={-75} y={-262} width={150} height={26} fill="#6b5a3c" stroke={INK} strokeWidth={4} />
        <text x={0} y={-243} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={18} fill="#f3e6c0">FOR VALOUR</text>
        <g transform="translate(0,-30)">
          {[0, 90, 180, 270].map((r) => <path key={r} d={arm} transform={`rotate(${r})`} fill="#7a6248" stroke={INK} strokeWidth={5} />)}
          <circle r={58} fill="#8a7052" stroke={INK} strokeWidth={5} />
          <path d="M-30,10 C-20,-30 20,-30 30,10 Z" fill="#5a4630" />
          <path d="M-26,-26 L-14,-46 L0,-30 L14,-46 L26,-26 Z" fill="#5a4630" />
        </g>
      </g>
      {Array.from({ length: n }, (_, i) => { const kk = ease(f, at + 20 + i * 4, at + 28 + i * 4); const hi = highlight !== undefined && i < highlight; const cx = 940 + (i % 6) * 140, cy = 420 + Math.floor(i / 6) * 170;
        return kk > 0 ? <g key={i} transform={`translate(${cx},${cy}) scale(${0.35 * kk})`}>{[0, 90, 180, 270].map((r) => <path key={r} d={arm} transform={`rotate(${r})`} fill={hi ? '#8e1b2c' : '#7a6248'} stroke={INK} strokeWidth={8} />)}<circle r={58} fill={hi ? '#a8303f' : '#8a7052'} stroke={INK} strokeWidth={8} /></g> : null; })}
    </svg>
  );
};

/** Ulundi: the hollow square. Zulus surge in from every side and stop short; optional lancers ride out. */
export const Square: React.FC<{ at?: number; attack?: number; fire?: number; broken?: number; lancers?: number; burn?: number; label?: string; sub?: string }> = ({ at = 0, attack, fire, broken, lancers, burn, label = 'THE SQUARE', sub = 'more than 5,000 men' }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + 30);
  const cx = 960, cy = 560, h = 230;
  const a = attack !== undefined ? ease(f, attack, attack + 60) : 0;
  const br = broken !== undefined ? ease(f, broken, broken + 50) : 0;
  const ln = lancers !== undefined ? ease(f, lancers, lancers + 50) : 0;
  const firing = fire !== undefined && f >= fire && br < 0.9;
  const ranks = (side: number) => Array.from({ length: 4 }, (_, r) => { const o = h - r * 12; const pts = side === 0 ? [[-o, -o], [o, -o]] : side === 1 ? [[o, -o], [o, o]] : side === 2 ? [[o, o], [-o, o]] : [[-o, o], [-o, -o]];
    return <line key={`${side}${r}`} x1={cx + pts[0][0]} y1={cy + pts[0][1]} x2={cx + pts[1][0]} y2={cy + pts[1][1]} stroke={r === 0 ? C.red : '#a8433a'} strokeWidth={7} strokeDasharray="10 5" opacity={k} />; });
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
      {burn !== undefined && f >= burn && <g opacity={lin(f, burn, burn + 20)}>{Array.from({ length: 26 }, (_, i) => { const q = ((f - burn) * 0.6 + i * 11) % 70 / 70; const bx = 1480 + (i * 37) % 300, by = 210 + (i * 23) % 60; return <circle key={i} cx={bx + q * 40} cy={by - q * 160} r={16 + q * 50} fill={q < 0.3 ? '#e07020' : '#3a2e24'} opacity={(1 - q) * 0.7} />; })}{lab(1630, 330, 'oNdini burns', { size: 40, color: C.red })}</g>}
      {burn === undefined && label === 'THE SQUARE' && lab(1630, 300, 'oNdini ↗', { size: 34, op: k })}
      {[0, 1, 2, 3].map((s) => ranks(s))}
      <rect x={cx - h + 50} y={cy - h + 50} width={2 * h - 100} height={2 * h - 100} fill="rgba(122,107,85,0.15)" opacity={k} />
      {lab(cx, cy - 10, label, { size: 40, font: HEAD, italic: false, ls: 6, op: k })}
      {lab(cx, cy + 34, sub, { size: 30, op: k })}
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy], i) => <g key={i} opacity={k} transform={`translate(${cx + sx * (h + 16)},${cy + sy * (h + 16)})`}><circle r={18} fill={INK} /><line x1={0} y1={0} x2={sx * 40} y2={sy * 40} stroke={INK} strokeWidth={10} /></g>)}
      {[[0, -1], [1, 0], [0, 1], [-1, 0]].map(([sx, sy], i) => <g key={`g${i}`} opacity={k} transform={`translate(${cx + sx * (h + 14)},${cy + sy * (h + 14)})`}><rect x={-14} y={-14} width={28} height={28} fill="#4b5a3a" stroke={INK} strokeWidth={3} /></g>)}
      {firing && Array.from({ length: 32 }, (_, i) => { const s = i % 4; const t = (Math.floor(i / 4) + 0.5) / 8; const ph = (f + i * 5) % 18; const px = s === 0 ? cx - h + 2 * h * t : s === 1 ? cx + h : s === 2 ? cx + h - 2 * h * t : cx - h; const py = s === 0 ? cy - h : s === 1 ? cy - h + 2 * h * t : s === 2 ? cy + h : cy + h - 2 * h * t; const dx = s === 1 ? 1 : s === 3 ? -1 : 0, dy = s === 0 ? -1 : s === 2 ? 1 : 0;
        return <g key={`f${i}`}><circle cx={px + dx * (26 + ph * 3)} cy={py + dy * (26 + ph * 3)} r={10 + ph * 2.5} fill="#ece7dc" opacity={0.5 * (1 - ph / 18)} />{ph < 2 && <circle cx={px + dx * 18} cy={py + dy * 18} r={12} fill="#ffcf70" />}</g>; })}
      {a > 0 && Array.from({ length: 240 }, (_, i) => { const th = (i / 240) * Math.PI * 2 + hash01(i, 2) * 0.03; const r0 = 760 + hash01(i, 3) * 200; const rmin = h * 1.45 + 60 + hash01(i, 4) * 140; const r = r0 - (r0 - rmin) * a + br * (900 * hash01(i, 6)); const fallen = br > 0 && hash01(i, 5) < 0.35;
        return <circle key={`z${i}`} cx={cx + Math.cos(th) * r * 1.35} cy={cy + Math.sin(th) * r * 0.75} r={7} fill={fallen ? 'rgba(26,18,12,0.35)' : '#1a120c'} opacity={Math.min(1, a * 2) * (1 - 0.5 * br)} />; })}
      {a > 0.5 && lab(cx, cy - h - 150, 'NONE REACH THE SQUARE', { size: 44, color: C.red, font: HEAD, italic: false, ls: 4, op: lin(a, 0.6, 1) * (1 - br) })}
      {ln > 0 && <g opacity={Math.min(1, ln * 2)}>{Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${cx - 120 + (i % 7) * 40},${cy + h + 40 + ln * 260 + Math.floor(i / 7) * 34} l10,-24 l10,24 Z`} fill={C.blue} stroke={INK} strokeWidth={2} />)}{lab(cx + 300, cy + h + 220, '17th Lancers', { size: 36, color: C.blue })}</g>}
      <text x={40} y={1050} fontFamily={TYPE} fontSize={20} fill="rgba(42,33,23,0.7)">SCHEMATIC · NOT TO SCALE</text>
    </svg>
  );
};

/** The war on one strip: January to August 1879, events ticked as the story reaches them. */
export const WAR_EVENTS: [number, string][] = [[11, 'INVASION'], [22, 'ISANDLWANA · RORKE\'S DRIFT'], [71, 'NTOMBE'], [87, 'HLOBANE'], [88, 'KAMBULA'], [92, 'GINGINDLOVU'], [152, 'PRINCE IMPERIAL'], [185, 'ULUNDI'], [240, 'KING CAPTURED']];
export const Timeline: React.FC<{ at: number; upto: number; y?: number; focus?: number }> = ({ at, upto, y = 820, focus }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + 20);
  const X0 = 150, X1 = 1770; const day = (d: number) => X0 + ((X1 - X0) * d) / 243;
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG'];
  const mStart = [0, 31, 59, 90, 120, 151, 181, 212];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: k }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <line x1={X0} y1={y} x2={X1} y2={y} stroke={INK} strokeWidth={6} />
        <line x1={X0} y1={y} x2={X0 + (day(WAR_EVENTS[upto][0]) - X0) * ease(f, at + 6, at + 40)} y2={y} stroke={C.red} strokeWidth={10} />
        {months.map((m, i) => <g key={m}><line x1={day(mStart[i])} y1={y - 16} x2={day(mStart[i])} y2={y + 16} stroke={INK} strokeWidth={4} /><text x={day(mStart[i]) + 8} y={y + 54} fontFamily={TYPE} fontWeight={700} fontSize={28} fill={INK}>{m}</text></g>)}
        <text x={X0} y={y + 100} fontFamily={HEAD} fontWeight={700} fontSize={34} fill={C.red}>1879</text>
        {WAR_EVENTS.slice(0, upto + 1).map(([d, t], i) => { const kk = ease(f, at + 10 + i * 5, at + 20 + i * 5); const cur = i === (focus ?? upto); const above = i % 2 === 0;
          return <g key={t} opacity={kk * (cur ? 1 : 0.6)}><circle cx={day(d)} cy={y} r={cur ? 16 : 11} fill={cur ? C.red : INK} stroke={PAPER} strokeWidth={4} />
            <text x={day(d)} y={above ? y - 34 - (cur ? 10 : 0) : y - 34} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={cur ? 40 : 24} fill={cur ? C.red : INK} stroke={PAPER} strokeWidth={6} paintOrder="stroke" transform={above || cur ? undefined : `translate(0,-34)`}>{t}</text></g>; })}
      </svg>
    </div>
  );
};

/** Battle-by-battle ledger of losses (ranges where the sources give ranges). */
export const LEDGER: [string, string, string, string][] = [
  ['22 JAN', 'ISANDLWANA', '1,300+', '1,000–3,000'], ['22–23 JAN', "RORKE'S DRIFT", '17', '351 counted'], ['12 MAR', 'NTOMBE', '80–100', '—'],
  ['29 MAR', 'KAMBULA', '28', 'up to 2,000'], ['2 APR', 'GINGINDLOVU', 'light', '~1,000'], ['4 JUL', 'ULUNDI', '13', '~1,500 casualties'],
];
export const Ledger: React.FC<{ at: number; step?: number; hiZulu?: number }> = ({ at, step = 6, hiZulu }) => {
  const f = useCurrentFrame(); const k = usePop(at, 14);
  if (k <= 0) return null;
  const W = 1360, H = 640;
  return (
    <div style={{ position: 'absolute', left: 280, top: 200, width: W, height: H, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 50}px) rotate(-1deg)`, filter: 'drop-shadow(0 18px 22px rgba(20,12,4,0.5))' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(170deg,#f3ead4,#e2d3ae)', clipPath: tear(W, H, 31, 8, 28), padding: '34px 54px' }}>
        <div style={{ display: 'flex', fontFamily: TYPE, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: C.red, borderBottom: `3px solid ${INK}`, paddingBottom: 10 }}>
          <div style={{ width: 210 }}>DATE</div><div style={{ width: 430 }}>BATTLE</div><div style={{ width: 280 }}>BRITISH DEAD</div><div>ZULU DEAD</div>
        </div>
        {LEDGER.map(([d, b, x, z], i) => { const o = lin(f, at + 10 + i * step, at + 16 + i * step);
          return <div key={b} style={{ display: 'flex', alignItems: 'baseline', fontFamily: TYPE, fontWeight: 700, fontSize: 36, color: INK, marginTop: 18, opacity: o }}>
            <div style={{ width: 210, fontSize: 28 }}>{d}</div><div style={{ width: 430, fontFamily: HEAD, fontSize: 42 }}>{b}</div><div style={{ width: 280, color: C.blue }}>{x}</div>
            <div style={{ color: hiZulu !== undefined && f >= hiZulu ? C.red : INK, fontWeight: 700 }}>{z}</div></div>; })}
        <div style={{ fontFamily: TYPE, fontSize: 20, color: 'rgba(42,33,23,0.7)', marginTop: 22 }}>ZULU FIGURES ARE ESTIMATES · KNIGHT, LABAND, NATIONAL ARMY MUSEUM</div>
      </div>
    </div>
  );
};

/** A heliograph link: flashes travelling along a line between two map points. */
export const Helio: React.FC<{ a: Pt; b: Pt; at: number }> = ({ a, b, at }) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const o = lin(f, at, at + 10);
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.gold} strokeWidth={3} strokeDasharray="8 10" />
      {Array.from({ length: 5 }, (_, i) => { const t = ((f - at) * 0.02 + i * 0.2) % 1; const on = Math.floor((f + i * 7) / 6) % 3 !== 0;
        return on ? <circle key={i} cx={a[0] + (b[0] - a[0]) * t} cy={a[1] + (b[1] - a[1]) * t} r={12} fill="#fff3c0" stroke={C.gold} strokeWidth={3} /> : null; })}
      <circle cx={a[0]} cy={a[1]} r={26 + 8 * Math.sin(f / 3)} fill="rgba(255,240,180,0.45)" />
    </g>
  );
};

/** A sun disc slowly bitten by the moon (ink style, on paper). */
export const InkEclipse: React.FC<{ at: number; dur?: number; x?: number; y?: number; r?: number }> = ({ at, dur = 120, x = 960, y = 470, r = 230 }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + dur);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
      <defs><clipPath id="sunclip"><circle cx={x} cy={y} r={r} /></clipPath></defs>
      {Array.from({ length: 24 }, (_, i) => { const th = (i / 24) * Math.PI * 2; return <line key={i} x1={x + Math.cos(th) * (r + 30)} y1={y + Math.sin(th) * (r + 30)} x2={x + Math.cos(th) * (r + 80 + 20 * (i % 2))} y2={y + Math.sin(th) * (r + 80 + 20 * (i % 2))} stroke={INK} strokeWidth={6} opacity={1 - 0.7 * k} />; })}
      <circle cx={x} cy={y} r={r} fill="#e8b84a" stroke={INK} strokeWidth={6} />
      <circle cx={x + r * 2.1 - r * 1.5 * k} cy={y - r * 0.12} r={r * 0.98} fill="#1c140c" clipPath="url(#sunclip)" />
      <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={6} />
      <text x={x} y={y + r + 140} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={30} letterSpacing={4} fill={INK}>22 JANUARY 1879 · ABOUT 2:30 PM</text>
    </svg>
  );
};

export { PL };
