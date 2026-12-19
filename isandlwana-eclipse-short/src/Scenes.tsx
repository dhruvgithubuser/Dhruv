import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Counter, Quote, Stamp, Note } from './kit';
import { ClockStamp, INK, Paper, Slate, Strip, TornPhoto } from './ink';
import { C, HEAD, SCENES, TYPE, ease, hash01, lin, wf } from './theme';

/*
 * "The Battle Fought Under a Solar Eclipse (1879)": parchment documentary Short, 9:16.
 * A hand-inked, schematic battle map carries the story (camp, Chelmsford's march, the hidden Zulu army,
 * the horns of the buffalo), cut with real images (Isandlwana hill, Lord Chelmsford, Fripp's 1885 painting)
 * and AI reconstruction clips, each labelled DRAMATIZED RECONSTRUCTION. The eclipse was PARTIAL over the battlefield,
 * so the drawn moon never covers the whole sun.
 */
type Pt = [number, number];
const end = (n: number) => SCENES[n - 1].frames + 12;
const GRADE = 'saturate(0.7) sepia(0.22) contrast(1.1) brightness(0.95)';

/* ───────────── AI clip, cropped to 9:16, always labelled ───────────── */
const ClipInner: React.FC<{ id: string; dur: number; fadeIn: number; pos: string }> = ({ id, dur, fadeIn, pos }) => {
  const f = useCurrentFrame();
  const rate = Math.min(1, (14 * 30 - 4) / Math.max(1, dur));
  return (
    <AbsoluteFill style={{ opacity: fadeIn ? lin(f, 0, fadeIn) : 1, background: '#000' }}>
      <OffthreadVideo src={staticFile(`assets/clips/${id}.mp4`)} playbackRate={rate} muted style={{ width: 1080, height: 1920, objectFit: 'cover', objectPosition: pos, filter: GRADE }} />
    </AbsoluteFill>
  );
};
const Clip: React.FC<{ id: string; from?: number; to: number; fadeIn?: number; pos?: string }> = ({ id, from = 0, to, fadeIn = 8, pos = '50% 50%' }) => (
  <Sequence from={from} durationInFrames={Math.max(1, to - from)} layout="none"><ClipInner id={id} dur={to - from} fadeIn={fadeIn} pos={pos} /></Sequence>
);
const Label: React.FC = () => (
  <div style={{ position: 'absolute', right: 40, top: 1180, fontFamily: TYPE, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: 'rgba(246,236,212,0.95)', background: 'rgba(14,10,6,0.6)', padding: '5px 14px' }}>DRAMATIZED RECONSTRUCTION</div>
);
const Dim: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.45, bottom = 0.6 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,${top}) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 55%, rgba(0,0,0,${bottom}) 100%)` }} />
);
/** Eclipse light: the whole frame dims and warms (k 0..1). Partial eclipse, so never black. */
const Darken: React.FC<{ k: number }> = ({ k }) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 30%, rgba(40,30,10,${0.22 * k}) 0%, rgba(8,6,3,${0.55 * k}) 85%)` }} />
    <AbsoluteFill style={{ background: `rgba(120,80,20,${0.12 * k})`, mixBlendMode: 'color' }} />
  </AbsoluteFill>
);

/** Ink sun with the moon sliding across it. k = 0 (no bite) .. 1 (deepest partial phase; a crescent always remains). */
const Sun: React.FC<{ x: number; y: number; r: number; k: number; ink?: boolean; o?: number }> = ({ x, y, r, k, ink, o = 1 }) => {
  const off = r * (2.05 - 1.4 * k);
  const id = `sun${Math.round(x)}${Math.round(y)}`;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: o }}>
      <defs>
        <clipPath id={id}><circle cx={x} cy={y} r={r} /></clipPath>
        <radialGradient id={`${id}g`}><stop offset="0.6" stopColor="#ffe9b0" stopOpacity="0.85" /><stop offset="1" stopColor="#ffb347" stopOpacity="0" /></radialGradient>
      </defs>
      {!ink && <circle cx={x} cy={y} r={r * 1.7} fill={`url(#${id}g)`} opacity={0.75 - 0.35 * k} />}
      {ink && Array.from({ length: 24 }, (_, i) => { const th = (i / 24) * Math.PI * 2; return <line key={i} x1={x + Math.cos(th) * (r + 26)} y1={y + Math.sin(th) * (r + 26)} x2={x + Math.cos(th) * (r + 70 + 18 * (i % 2))} y2={y + Math.sin(th) * (r + 70 + 18 * (i % 2))} stroke={INK} strokeWidth={6} opacity={1 - 0.6 * k} />; })}
      <circle cx={x} cy={y} r={r} fill={ink ? '#e8b84a' : '#fff1c8'} stroke={ink ? INK : 'none'} strokeWidth={6} />
      <circle cx={x + off} cy={y - r * 0.1} r={r * 0.99} fill={ink ? '#1c140c' : '#120d06'} clipPath={`url(#${id})`} />
      {ink && <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={6} />}
    </svg>
  );
};

/* ───────────── the schematic battle map (north up, not to scale) ───────────── */
const HILL: Pt = [420, 860], CAMP: Pt = [610, 905], VALLEY: Pt = [790, 300];
const bez = (a: Pt, b: Pt, c: Pt, d: Pt, t: number): Pt => {
  const u = 1 - t;
  return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]];
};
const mix = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const ND = 210;
const RING = { c: [520, 925] as Pt, rx: 290, ry: 235 };
const DOTS = Array.from({ length: ND }, (_, i) => {
  const g = i % 3; // 0 chest, 1 north horn, 2 south horn
  const a = hash01(i, 3) * Math.PI * 2, rr = Math.sqrt(hash01(i, 5));
  const start: Pt = [VALLEY[0] + Math.cos(a) * 150 * rr, VALLEY[1] + Math.sin(a) * 55 * rr];
  const h1 = hash01(i, 7) - 0.5, h2 = hash01(i, 9) - 0.5;
  const j: Pt = g === 0 ? [h1 * 90, h2 * 330] : [h1 * 46, h2 * 46];
  const tEnd = g === 0 ? 1 : 0.42 + 0.58 * hash01(i, 13); // horns string out along their paths
  // encirclement: chest holds the east, the north horn the north-west and west, the south horn the south
  const span: [number, number] = g === 0 ? [-75, 55] : g === 1 ? [175, 290] : [55, 175];
  const ang = ((span[0] + (span[1] - span[0]) * hash01(i, 15)) * Math.PI) / 180;
  const rj = 1 + (hash01(i, 17) - 0.5) * 0.16;
  const ring: Pt = [RING.c[0] + Math.cos(ang) * RING.rx * rj, RING.c[1] + Math.sin(ang) * RING.ry * rj];
  return { g, start, j, tEnd, ring, delay: hash01(i, 11) * 0.25 };
});
// horn paths: the north horn swings round behind the hill; the south horn sweeps below the camp; they meet west of it.
const PATH: Record<number, [Pt, Pt, Pt]> = { 0: [[820, 520], [840, 700], [820, 860]], 1: [[520, 420], [230, 560], [250, 860]], 2: [[1000, 650], [930, 1130], [560, 1110]] };
const FIRE: Pt[] = Array.from({ length: 16 }, (_, i) => { const t = i / 15; return [690 + 230 * Math.sin(t * 1.4), 690 + 300 * t]; });

type FieldP = { chelm?: number; route?: number; zulu?: number; attack?: number; close?: number; line?: number; broke?: number; dim?: number; miles?: number; cam?: { z: number; x: number; y: number }; labels?: number };
const Field: React.FC<FieldP> = ({ chelm = 0, route = 0, zulu = 0, attack = 0, close = 0, line = 0, broke = 0, dim = 0, miles = 0, cam = { z: 1, x: 540, y: 700 }, labels = 1 }) => {
  const f = useCurrentFrame();
  const tents = Array.from({ length: 24 }, (_, i) => [CAMP[0] - 70 + (i % 6) * 30 + (Math.floor(i / 6) % 2) * 14, CAMP[1] - 50 + Math.floor(i / 6) * 30] as Pt);
  const rp: Pt[] = [[650, 980], [760, 1060], [860, 1130], [980, 1210]];
  const routeD = `M${rp.map((p) => p.join(',')).join(' L')}`;
  return (
    <AbsoluteFill style={{ transform: `translate(${540 - cam.x * cam.z}px, ${700 - cam.y * cam.z}px) scale(${cam.z})`, transformOrigin: '0 0' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <defs>
          <pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="10" stroke={INK} strokeWidth="3" /></pattern>
          <marker id="ah" markerWidth="5" markerHeight="5" refX="2.5" refY="2.5" orient="auto"><path d="M0,0 L5,2.5 L0,5 Z" fill={C.red} /></marker>
        </defs>
        {/* ridges */}
        <path d="M120,560 C300,500 520,470 700,480 S980,520 1040,560" fill="none" stroke="rgba(42,33,23,0.35)" strokeWidth={4} strokeDasharray="2 12" strokeLinecap="round" />
        <text x={150} y={530} fontFamily={TYPE} fontWeight={700} fontSize={24} letterSpacing={3} fill="rgba(42,33,23,0.6)" opacity={labels}>THE PLATEAU</text>
        {/* Isandlwana hill */}
        <path d={`M${HILL[0] - 110},${HILL[1] + 40} C${HILL[0] - 120},${HILL[1] - 60} ${HILL[0] - 40},${HILL[1] - 120} ${HILL[0] + 30},${HILL[1] - 100} C${HILL[0] + 100},${HILL[1] - 80} ${HILL[0] + 90},${HILL[1] + 20} ${HILL[0] + 40},${HILL[1] + 70} C${HILL[0] - 10},${HILL[1] + 110} ${HILL[0] - 100},${HILL[1] + 100} ${HILL[0] - 110},${HILL[1] + 40} Z`} fill="url(#hatch)" stroke={INK} strokeWidth={6} />
        <text x={HILL[0] - 10} y={HILL[1] + 150} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={34} fill={INK} opacity={labels}>ISANDLWANA</text>
        {/* camp */}
        {tents.map((p, i) => <path key={i} d={`M${p[0] - 11},${p[1] + 10} L${p[0]},${p[1] - 12} L${p[0] + 11},${p[1] + 10} Z`} fill="#f3ead4" stroke={INK} strokeWidth={3} />)}
        <text x={CAMP[0] + 120} y={CAMP[1] + 10} fontFamily={HEAD} fontWeight={700} fontSize={34} fill={C.red} opacity={labels}>BRITISH CAMP</text>
        {/* Chelmsford's march out (south-east) */}
        {route > 0 && <path opacity={1 - 0.7 * chelm} d={routeD} fill="none" stroke={C.red} strokeWidth={9} strokeDasharray="22 14" pathLength={1} strokeDashoffset={0} markerEnd={route > 0.95 ? 'url(#ah)' : undefined} style={{ clipPath: `inset(0 ${100 - 100 * route}% 0 0)` }} />}
        {route > 0.5 && <text x={170} y={1110} fontFamily={TYPE} fontWeight={700} fontSize={30} letterSpacing={2} fill={C.red} opacity={lin(route, 0.5, 0.8) * (1 - chelm)}>CHELMSFORD · ~2,800 MEN →</text>}
        {/* 7 miles */}
        {miles > 0 && <>
          <line x1={CAMP[0] + 40} y1={CAMP[1] - 70} x2={CAMP[0] + 40 + (VALLEY[0] - 60 - CAMP[0] - 40) * miles} y2={CAMP[1] - 70 + (VALLEY[1] + 80 - CAMP[1] + 70) * miles} stroke={INK} strokeWidth={5} strokeDasharray="14 10" />
          <text x={520} y={620} fontFamily={HEAD} fontWeight={700} fontSize={44} fill={INK} opacity={lin(miles, 0.6, 1)} transform="rotate(-62 520 620)">≈ 7 MILES</text>
        </>}
        {/* the hidden valley */}
        {zulu > 0 && <text x={VALLEY[0]} y={VALLEY[1] + 105} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={28} letterSpacing={3} fill={INK} opacity={zulu * labels * (1 - attack)}>NGWEBENI VALLEY</text>}
        {/* British firing line */}
        {line > 0 && FIRE.map((p, i) => {
          const q = mix(p, [CAMP[0] + (hash01(i, 21) - 0.5) * 120, CAMP[1] + (hash01(i, 23) - 0.5) * 90], ease(broke, 0, 1));
          return <rect key={i} x={q[0] - 9} y={q[1] - 9} width={18} height={18} fill={C.red} stroke={INK} strokeWidth={2} opacity={lin(line, i / 20, i / 20 + 0.3) * (1 - 0.6 * broke)} />;
        })}
        {line > 0.6 && broke < 0.5 && <text x={950} y={700} textAnchor="end" fontFamily={TYPE} fontWeight={700} fontSize={26} letterSpacing={2} fill={C.red} opacity={lin(line, 0.6, 1) * (1 - lin(broke, 0, 0.5))}>FIRING LINE</text>}
        {/* Zulu army */}
        {zulu > 0 && DOTS.map((d, i) => {
          const t = ease(lin(attack, d.delay, d.delay + 0.75), 0, 1) * d.tEnd;
          const P = PATH[d.g];
          const jj = d.g === 0 ? lin(t, 0.5, 1) : t > 0 ? 1 : 0.3;
          let p: Pt = bez(d.start, P[0], P[1], P[2], t);
          p = [p[0] + d.j[0] * jj, p[1] + d.j[1] * jj];
          if (close > 0) p = mix(p, d.ring, ease(close, 0, 1));
          const o = lin(zulu, (i % 30) / 40, (i % 30) / 40 + 0.25);
          return <circle key={i} cx={p[0]} cy={p[1]} r={7} fill="#3b2a18" opacity={o} />;
        })}
        {attack > 0.4 && <g opacity={lin(attack, 0.4, 0.7) * labels * (1 - close)} fontFamily={HEAD} fontWeight={700} fontSize={44}>
          <text x={900} y={640} textAnchor="middle" fill={INK}>CHEST</text>
          <text x={190} y={600} fill={INK}>HORN</text>
          <text x={860} y={1210} fill={INK}>HORN</text>
        </g>}
        {close > 0.5 && <ellipse cx={RING.c[0]} cy={RING.c[1]} rx={RING.rx + 55} ry={RING.ry + 50} fill="none" stroke={C.red} strokeWidth={8} strokeDasharray="30 16" opacity={lin(close, 0.5, 0.9)} transform={`rotate(${f * 0.2} ${RING.c[0]} ${RING.c[1]})`} />}
        <text x={540} y={1236} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={22} letterSpacing={3} fill="rgba(42,33,23,0.6)" opacity={labels}>SCHEMATIC · NOT TO SCALE</text>
      </svg>
      {dim > 0 && <Darken k={dim} />}
    </AbsoluteFill>
  );
};

/* 1 · Hook: mid-battle, something starts eating the sun */
const S01: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Clip id="i30_eclipse" to={end(1)} fadeIn={0} />
      <Dim top={0.2} bottom={0.5} />
      <Darken k={0.25 + 0.35 * ease(f, 0, 80)} />
      <Sun x={540} y={430} r={170} k={0.15 + 0.5 * ease(f, 0, 90)} />
      <Strip at={-10} y={1270} kicker="POV · 2:30 PM · 22 JANUARY 1879" title="You're surrounded, and something is eating the sun" size={70} />
      <Label />
    </AbsoluteFill>
  );
};

/* 2 · January 22, 1879: a British camp in Zululand, below Isandlwana */
const S02: React.FC = () => {
  const f = useCurrentFrame();
  const tI = wf(2, 'isandlwana'), tB = wf(2, 'british');
  return (
    <Paper>
      <Slate at={4} a="22 JANUARY 1879" b="ZULULAND · SOUTHERN AFRICA" y={150} />
      <TornPhoto src="assets/archival/battlefield.jpg" at={tB - 4} x={30} y={420} w={990} h={400} rot={-1.5} pos="55% 60%" caption="REAL PHOTO · THE BATTLEFIELD, SEEN FROM ISANDLWANA TODAY" seed={4} />
      <Note text="WHITE CAIRNS MARK THE BRITISH GRAVES" at={tB + 16} x={90} y={930} size={32} />
      {f >= tI && <Stamp text="ISANDLWANA" at={tI} x={560} y={1120} size={92} rot={-5} />}
    </Paper>
  );
};

/* 3 · Before dawn, Chelmsford marches out with much of the army */
const S03: React.FC = () => {
  const f = useCurrentFrame();
  const tC = wf(3, 'chelmsford'), tM = wf(3, 'marches');
  return (
    <AbsoluteFill>
      <Field route={lin(f, tM, tM + 50)} cam={{ z: 1.05, x: 600, y: 760 }} />
      <TornPhoto src="assets/archival/chelmsford.jpg" at={tC - 4} x={40} y={130} w={380} h={460} rot={-3} pos="50% 25%" caption="LORD CHELMSFORD (REAL)" seed={8} />
      <Note text="BEFORE DAWN" at={4} x={560} y={170} size={40} />
    </AbsoluteFill>
  );
};

/* 4 · The camp holds about 1,800 men. No trenches. No laager. */
const S04: React.FC = () => {
  const tN = wf(4, '1800'), tT = wf(4, 'trenches'), tL = wf(4, 'laager');
  return (
    <AbsoluteFill>
      <Clip id="i12_camp" to={end(4)} />
      <Dim />
      <Counter to={1800} prefix="~" at={tN - 4} dur={22} x={540} y={170} size={190} label="MEN IN CAMP" light />
      <Stamp text="NO TRENCHES" at={tT - 2} x={540} y={720} size={90} rot={-6} />
      <Stamp text="NO LAAGER" at={tL - 2} x={540} y={900} size={90} rot={5} />
      <Note text="LAAGER: A RING OF WAGONS" at={tL + 6} x={300} y={1010} size={30} />
      <Label />
    </AbsoluteFill>
  );
};

/* 5 · The Zulu army isn't where he's looking: ~20,000, hidden seven miles away */
const S05: React.FC = () => {
  const f = useCurrentFrame();
  const tZ = wf(5, '20000'), tS = wf(5, 'seven'), tL = wf(5, 'looking');
  return (
    <AbsoluteFill>
      <Field route={1} chelm={lin(f, tL - 10, tL + 10)} zulu={lin(f, tZ - 6, tZ + 30)} miles={lin(f, tS - 4, tS + 20)} cam={{ z: 0.92, x: 560, y: 600 }} />
      <Counter to={20000} prefix="~" at={tZ - 4} dur={26} x={540} y={140} size={150} label="ZULU WARRIORS · HIDDEN" />
    </AbsoluteFill>
  );
};

/* 6 · Late that morning, British scouts stumble right onto them */
const S06: React.FC = () => {
  const tS = wf(6, 'stumble');
  return (
    <AbsoluteFill>
      <Clip id="i19_patrol" to={tS + 8} pos="40% 50%" />
      <Clip id="i15_valley_hidden" from={tS} to={end(6)} />
      <Dim />
      <Note text="LATE MORNING · THE SCOUTS FIND THEM" at={6} x={60} y={170} size={36} dark />
      <Label />
    </AbsoluteFill>
  );
};

/* 7 · The horns of the buffalo */
const S07: React.FC = () => {
  const f = useCurrentFrame();
  const tA = wf(7, 'attack'), tC = wf(7, 'chest'), tH = wf(7, 'horns', 1);
  const atk = 0.45 * ease(f, tC - 6, tC + 30) + 0.55 * ease(f, tH - 6, tH + 50);
  return (
    <AbsoluteFill>
      <Field route={1} chelm={1} zulu={1} attack={atk} cam={{ z: 1, x: 560, y: 760 }} />
      <Strip at={tA - 6} y={110} kicker="THE ZULU ATTACK" title="The horns of the buffalo" size={78} />
    </AbsoluteFill>
  );
};

/* 8 · The firing line, stretched thin. It falls back. And breaks. */
const S08: React.FC = () => {
  const tF = wf(8, 'falls'), tB = wf(8, 'breaks');
  return (
    <AbsoluteFill>
      <Clip id="i23_firing_line" to={tF + 8} pos="45% 50%" />
      <Clip id="i29_chest_charge" from={tF} to={end(8)} fadeIn={4} />
      <Dim />
      <Note text="THE LINE: LONG, THIN, FAR FROM THE TENTS" at={6} x={50} y={170} size={32} dark />
      <Stamp text="THE LINE BREAKS" at={tB - 2} x={540} y={760} size={96} rot={-6} />
      <Label />
    </AbsoluteFill>
  );
};

/* 9 · About 2:30, the moon slides across the sun. A partial eclipse. */
const S09: React.FC = () => {
  const f = useCurrentFrame();
  const tT = wf(9, '230'), tM = wf(9, 'moon'), tP = wf(9, 'partial');
  return (
    <Paper dark={0.12 + 0.25 * ease(f, tM, tM + 70)}>
      <ClockStamp at={tT - 4} t="2:30 PM" label="22 JANUARY 1879" x={540} y={150} size={120} rot={-3} />
      <Sun x={540} y={740} r={250} k={ease(f, tM - 6, tM + 80)} ink />
      <Note text="A PARTIAL ECLIPSE: THE SUN DIMS" at={tP} x={150} y={1110} size={38} />
    </Paper>
  );
};

/* 10 · "The sun turned black in the middle of the battle." */
const S10: React.FC = () => {
  const tR = wf(10, 'remembered');
  return (
    <AbsoluteFill>
      <Clip id="i31_melee_tents" to={end(10)} />
      <Darken k={0.75} />
      <Sun x={820} y={260} r={95} k={0.85} />
      <Quote at={tR - 2} text="The sun turned black in the middle of the battle." by="A ZULU WARRIOR, REMEMBERING ISANDLWANA" x={60} y={500} w={940} />
      <Label />
    </AbsoluteFill>
  );
};

/* 11 · In the half-light, the horns close. The camp is surrounded. */
const S11: React.FC = () => {
  const f = useCurrentFrame();
  const tC = wf(11, 'close'), tS = wf(11, 'surrounded');
  return (
    <AbsoluteFill>
      <Field route={1} chelm={1} zulu={1} attack={1} line={1} broke={1} close={ease(f, tC - 6, tC + 40)} dim={0.6} labels={0.6} cam={{ z: 1.15, x: 540, y: 880 }} />
      <Sun x={880} y={230} r={80} k={0.8} />
      {f >= tS - 2 && <Stamp text="SURROUNDED" at={tS - 2} x={540} y={330} size={104} rot={-5} />}
    </AbsoluteFill>
  );
};

/* 12 · Of about 1,800 men in the camp, more than 1,300 are killed */
const S12: React.FC = () => {
  const tK = wf(12, '1300');
  return (
    <Paper>
      <TornPhoto src="assets/archival/fripp.jpg" at={2} x={30} y={140} w={990} h={620} rot={1.5} pos="50% 50%" caption="ISANDLWANA · C. E. FRIPP, 1885 (PAINTING)" seed={6} />
      <Counter to={1300} at={tK - 4} dur={26} x={540} y={880} size={200} suffix="+" label="KILLED · OF ~1,800 IN THE CAMP" color={C.red} />
    </Paper>
  );
};

/* 13 · One of the worst defeats in British colonial history */
const S13: React.FC = () => (
  <AbsoluteFill>
    <Clip id="i32_last_stand" to={end(13)} />
    <Dim top={0.3} />
    <Darken k={0.35} />
    <Strip at={wf(13, 'worst') - 8} y={220} kicker="ISANDLWANA · 1879" title="One of Britain's worst colonial defeats" size={80} from="right" rot={1.5} />
    <Label />
  </AbsoluteFill>
);

/* 14 · Loop: it was fought while something was eating the sun (back into the hook) */
const S14: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Clip id="i30_eclipse" to={end(14)} />
      <Dim top={0.2} bottom={0.5} />
      <Darken k={0.25 * ease(f, 0, 60)} />
      <Sun x={540} y={430} r={170} k={0.15 * ease(f, 0, 60)} o={lin(f, 0, 20)} />
      <Label />
    </AbsoluteFill>
  );
};

export const SCENE_COMPS: React.FC[] = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14].map((C0) => () => <AbsoluteFill><Paper /><C0 /></AbsoluteFill>);
