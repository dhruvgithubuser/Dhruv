import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import eu from './data/europe.json';
import { CutoutDefs, Person, Pigeon } from './Characters';
import { Counter, Note, Parchment, Particles, Photo, Stamp, Troops } from './kit';
import { C, HEAD, SANS, SERIF, TYPE, ease, hash01, lin, wf } from './theme';
import { Explosion, Shake, Tracers, VfxDefs } from './vfx';

/*
 * "Did a Pigeon Really Save 194 Americans in 1918?" - Vox-style parchment Short, Western Front 1918 variant:
 * olive-drab doughboys, field-grey Germans, khaki parchment maps with red shell bursts, a cut-out homing pigeon.
 * Real photos (Whittlesey, the survivors, a WWI pigeon loft, Cher Ami in the Smithsonian) as polaroids.
 */
type Pt = [number, number];
const INK = '#2a2117';
const Vig = () => <AbsoluteFill style={{ background: 'radial-gradient(ellipse 85% 70% at 50% 50%, rgba(0,0,0,0) 50%, rgba(20,12,4,0.6) 100%)', pointerEvents: 'none' }} />;
const Smoke: React.FC<{ o?: number }> = ({ o = 0.35 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: o }}>
      {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: 'absolute', left: -500 + ((f * (0.6 + i * 0.3) + i * 420) % 1900), top: 700 + i * 260, width: 1000, height: 460, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(70,60,50,0.55), rgba(70,60,50,0) 70%)', filter: 'blur(16px)' }} />)}
    </AbsoluteFill>
  );
};
/** Full-frame SVG layer with the cut-out and VFX defs. */
const Layer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}><CutoutDefs /><VfxDefs />{children}</svg>
);
const Flash: React.FC<{ at: number[] }> = ({ at }) => {
  const f = useCurrentFrame(); let e = 0; for (const a of at) { const t = f - a; if (t >= 0 && t < 10) e = Math.max(e, 1 - t / 10); }
  return e > 0 ? <AbsoluteFill style={{ background: `rgba(255,214,150,${0.55 * e})`, mixBlendMode: 'screen' }} /> : null;
};

/** The hook as a headline, fully visible on frame 0 (matches the YouTube title). */
const HookTitle: React.FC<{ out: number }> = ({ out }) => {
  const f = useCurrentFrame();
  if (f >= out) return null;
  const o = 1 - lin(f, out - 8, out);
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: 170, opacity: o, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 88, lineHeight: 1.02, color: '#fff', textShadow: '0 6px 0 #000, 0 10px 30px rgba(0,0,0,0.9)', whiteSpace: 'nowrap' }}>DID A PIGEON REALLY</div>
      <div style={{ display: 'inline-block', marginTop: 14, background: 'rgba(142,27,22,0.92)', border: '5px solid #f0c96a', padding: '4px 26px', fontFamily: HEAD, fontWeight: 700, fontSize: 88, color: '#fff', whiteSpace: 'nowrap' }}>SAVE 194 AMERICANS?</div>
      <div style={{ marginTop: 16, fontFamily: TYPE, fontWeight: 700, fontSize: 32, letterSpacing: 4, color: C.gold, textShadow: '0 3px 10px #000' }}>ARGONNE FOREST · OCTOBER 1918</div>
    </div>
  );
};

/* ───────────── parchment map of north-east France (9:16) ───────────── */
type View = { lon: number; lat: number; k: number };
const mix = (a: View, b: View, t: number): View => ({ lon: a.lon + (b.lon - a.lon) * t, lat: a.lat + (b.lat - a.lat) * t, k: a.k * Math.pow(b.k / a.k, t) });
const projF = (v: View) => { const c = Math.cos((v.lat * Math.PI) / 180); return (lon: number, lat: number): Pt => [540 + (lon - v.lon) * v.k * c, 900 - (lat - v.lat) * v.k]; };
const dpath = (pts: Pt[], close = false) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('') + (close ? 'Z' : '');
const PLACES: Record<string, Pt> = { paris: [2.35, 48.86], verdun: [5.39, 49.16], argonne: [4.9, 49.25], rampont: [5.27, 49.13], reims: [4.03, 49.26], metz: [6.18, 49.12] };
// Approximate Western Front, autumn 1918 (schematic).
const FRONT: Pt[] = [[2.6, 51.1], [3.0, 50.6], [3.3, 50.0], [3.5, 49.6], [4.0, 49.4], [4.6, 49.3], [5.0, 49.25], [5.4, 49.25], [5.9, 49.0], [6.6, 48.8], [7.1, 48.3], [7.2, 47.6]];
const FranceMap: React.FC<{ view: View; front?: number; pins?: { k: string; label: string; o: number; c?: string }[]; children?: (P: (a: number, b: number) => Pt) => React.ReactNode }> = ({ view, front = 0, pins = [], children }) => {
  const fl = useCurrentFrame();
  const P = projF(view);
  const land = (eu as unknown as { land: Pt[][] }).land.map((r) => dpath(r.map(([a, b]) => P(a, b)), true)).join('');
  const fr = FRONT.map(([a, b]) => P(a, b));
  return (
    <AbsoluteFill>
      <Parchment />
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <path d={land} fill="rgba(214,196,150,0.75)" fillRule="evenodd" />
        <path d={land} fill="none" stroke="rgba(52,36,22,0.85)" strokeWidth={3} fillRule="evenodd" strokeLinejoin="round" />
        {front > 0 && <path d={dpath([...fr, [1400, -400], [1400, -400]], true)} fill="rgba(142,27,22,0.10)" opacity={front} />}
        {front > 0 && <text x={P(5.3, 50.2)[0]} y={P(5.3, 50.2)[1]} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={36} fill="rgba(142,27,22,0.75)" letterSpacing={4} opacity={front}>GERMAN LINES</text>}
        {front > 0 && fr.map(([x, y], i) => { const ph = (fl + i * 7) % 22; return ph < 3 ? <circle key={`fl${i}`} cx={x + (hash01(i, 5) - 0.5) * 30} cy={y} r={22} fill="#ffd36a" opacity={(1 - ph / 3) * front} /> : null; })}
        {front > 0 && <><path d={dpath(fr)} fill="none" stroke="rgba(142,27,22,0.25)" strokeWidth={26} strokeDasharray={`${2600 * front} 9000`} /><path d={dpath(fr)} fill="none" stroke={C.red} strokeWidth={7} strokeDasharray={`${2600 * front} 9000`} strokeLinecap="round" /></>}
        {pins.map((p) => { const [x, y] = P(...PLACES[p.k]); return p.o > 0 ? (
          <g key={p.k} opacity={p.o}><circle cx={x} cy={y} r={16} fill={p.c ?? C.red} stroke="#f6eedb" strokeWidth={5} /><text x={x + 28} y={y + 12} fontFamily={HEAD} fontWeight={700} fontSize={40} fill={INK} stroke="#efe6d2" strokeWidth={8} paintOrder="stroke">{p.label}</text></g>) : null; })}
        {children && children(P)}
      </svg>
    </AbsoluteFill>
  );
};

/* ───────────── "the pocket": schematic battle map ───────────── */
const PX = 540, PY = 980;
const Pocket: React.FC<{ ring: number; shells?: number[]; children?: React.ReactNode }> = ({ ring, shells = [], children }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Parchment />
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <VfxDefs />
        {/* forest */}
        {Array.from({ length: 90 }, (_, i) => { const x = 40 + hash01(i, 3) * 1000, y = 560 + hash01(i, 5) * 900; const d = Math.hypot(x - PX, (y - PY) * 1.4); return d < 230 ? null : <g key={i} opacity={0.55}><circle cx={x} cy={y} r={16 + 10 * hash01(i, 7)} fill="#7d8656" stroke="#3f4428" strokeWidth={2} /></g>; })}
        {/* ravine and the road */}
        <path d="M60,1080 C300,1010 420,1000 560,990 C720,980 860,940 1040,900" fill="none" stroke="#8a6a3a" strokeWidth={16} strokeDasharray="4 10" opacity={0.7} />
        <text x={70} y={1060} fontFamily={TYPE} fontWeight={700} fontSize={26} fill={INK}>CHARLEVAUX RAVINE</text>
        {/* the pocket */}
        <ellipse cx={PX} cy={PY} rx={190} ry={120} fill="rgba(75,90,58,0.35)" stroke="#4b5a3a" strokeWidth={5} />
        <text x={PX} y={PY - 140} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={40} fill="#3a4a2a">"THE POCKET"</text>
        {Array.from({ length: 22 }, (_, i) => { const a = hash01(i, 9) * Math.PI * 2, r = 30 + 120 * hash01(i, 11); return <circle key={i} cx={PX + Math.cos(a) * r} cy={PY + Math.sin(a) * r * 0.6} r={9} fill="#4b5a3a" stroke="#f6eedb" strokeWidth={3} />; })}
        {/* German ring closing */}
        {ring > 0 && Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2; const r = 520 - 200 * ring; const x = PX + Math.cos(a) * r, y = PY + Math.sin(a) * r * 0.7;
          const tx = PX + Math.cos(a) * (r - 90), ty = PY + Math.sin(a) * (r - 90) * 0.7;
          return <g key={i} opacity={lin(ring, i * 0.05, 0.3 + i * 0.05)}><line x1={x} y1={y} x2={tx} y2={ty} stroke={C.redHi} strokeWidth={12} strokeLinecap="round" /><path d={`M${tx},${ty} l${Math.cos(a + 2.6) * 30},${Math.sin(a + 2.6) * 30} l${Math.cos(a - 2.6) * 30 - Math.cos(a + 2.6) * 30},${Math.sin(a - 2.6) * 30 - Math.sin(a + 2.6) * 30} z`} fill={C.redHi} /></g>;
        })}
        {shells.map((at, i) => <Explosion key={i} at={at} x={PX + (hash01(i, 21) - 0.5) * 300} y={PY + (hash01(i, 23) - 0.5) * 170} s={0.95} seed={i + 3} />)}
        {shells.map((at, i) => { const t = f - at; return t > -12 && t < 0 ? <line key={`in${i}`} x1={PX + (hash01(i, 21) - 0.5) * 300 - 160 * (-t / 12)} y1={PY + (hash01(i, 23) - 0.5) * 170 - 600 * (-t / 12)} x2={PX + (hash01(i, 21) - 0.5) * 300 - 160 * (-t / 12) + 12} y2={PY + (hash01(i, 23) - 0.5) * 170 - 600 * (-t / 12) + 46} stroke="#2a2018" strokeWidth={6} /> : null; })}
        {children}
      </svg>
    </AbsoluteFill>
  );
};

/* 01: the hook - trapped doughboys, shells bursting, one pigeon in a basket */
export const S01: React.FC = () => {
  const f = useCurrentFrame();
  const hits = [-8, 52, 96, 140, 182, 214];
  return (
    <Shake hits={hits} amp={16}>
      <AbsoluteFill>
        <Parchment dark={0.55} />
        <Smoke o={0.5} />
        <Layer>
          {hits.map((h, i) => <Explosion key={i} at={h} x={[230, 850, 380, 720, 160, 930][i]} y={[1050, 980, 1120, 1100, 1180, 1060][i]} s={1.5} seed={i + 1} />)}
          {[[170, 1640, 0], [350, 1680, 1], [730, 1680, 2], [910, 1640, 3]].map(([x, y, i]) => (
            <Person key={i} x={x} y={y} s={0.85} coat="olive" hat="brodie" armL={14 + 8 * Math.sin(f / 9 + i)} armR={i % 2 ? 92 : 25} breathe={f / 5 + i} nod={-14 + 8 * Math.sin(f / 14 + i)} flip={x > 540} />
          ))}
          <rect x={480} y={1440} width={120} height={110} rx={14} fill="#b08a55" stroke={INK} strokeWidth={4} filter="url(#cutout)" />
          {Array.from({ length: 5 }, (_, i) => <line key={i} x1={490 + i * 25} y1={1446} x2={490 + i * 25} y2={1544} stroke="#7a5a36" strokeWidth={4} />)}
          <Pigeon x={540} y={1420} s={0.9} fly={0} />
        </Layer>
        <Particles kind="embers" n={70} o={0.9} />
        <Flash at={hits} />
        <HookTitle out={wf(1, 'why')} />
        <Stamp text="WHY DIDN'T THEY DIE?" at={wf(1, 'why')} x={540} y={420} size={74} rot={-5} />
        <Vig />
      </AbsoluteFill>
    </Shake>
  );
};

/* 02: zoom from France to the Argonne; the Western Front; Whittlesey */
export const S02: React.FC = () => {
  const f = useCurrentFrame(); const ar = wf(2, 'argonne'), wh = wf(2, 'major'), fw = wf(2, 'too');
  const v = mix({ lon: 4.2, lat: 49.4, k: 260 }, { lon: 4.95, lat: 49.25, k: 900 }, ease(f, ar - 10, ar + 50));
  return (
    <AbsoluteFill>
      <FranceMap view={v} front={ease(f, 4, 60)} pins={[{ k: 'paris', label: 'PARIS', o: lin(f, 8, 14) * (1 - lin(f, ar, ar + 20)), c: INK }, { k: 'argonne', label: 'ARGONNE FOREST', o: lin(f, ar, ar + 8) }, { k: 'verdun', label: 'VERDUN', o: lin(f, ar + 20, ar + 30), c: INK }]}>
        {() => null}
      </FranceMap>
      <Note text="WESTERN FRONT · OCTOBER 1918" at={4} x={60} y={160} size={32} />
      <Note text="MEUSE-ARGONNE OFFENSIVE" at={14} x={60} y={222} size={26} />
      <Photo src="assets/archival/whittlesey.jpg" at={wh} x={560} y={330} w={460} h={400} rot={3} pos="78% 30%" caption="MAJ. WHITTLESEY (RIGHT)" credit="US Army Signal Corps, 1918 · NARA" grade="sepia" />
      <Counter to={554} at={wf(2, 'over')} x={60} y={330} size={120} align="left" prefix="~" label="MEN" />
      <Stamp text="TOO FAR FORWARD" at={fw} x={540} y={1130} size={64} rot={-6} />
      <Vig />
    </AbsoluteFill>
  );
};

/* 03: surrounded; all they have left is a basket of pigeons */
export const S03: React.FC = () => {
  const f = useCurrentFrame(); const g = wf(3, 'germans'), ba = wf(3, 'basket');
  return (
    <AbsoluteFill>
      <Pocket ring={ease(f, g, g + 50)} />
      <Note text="SURROUNDED · 2–3 OCTOBER" at={g} x={60} y={160} size={32} />
      <Note text="GERMAN TROOPS ON EVERY SIDE" at={g + 12} x={60} y={222} size={26} />
      <Layer>
        {f >= ba && <g transform={`translate(${540},${1500}) scale(${ease(f, ba, ba + 10)})`}>
          <rect x={-110} y={-40} width={220} height={150} rx={18} fill="#b08a55" stroke={INK} strokeWidth={5} filter="url(#cutout)" />
          {Array.from({ length: 7 }, (_, i) => <line key={i} x1={-96 + i * 32} y1={-34} x2={-96 + i * 32} y2={104} stroke="#7a5a36" strokeWidth={5} />)}
          {[-60, 0, 60].map((x, i) => <Pigeon key={i} x={x} y={-50} s={0.7} fly={0} flip={i === 2} />)}
        </g>}
      </Layer>
      <Note text="NO RADIO · ONLY HOMING PIGEONS" at={ba + 4} x={60} y={1700} size={28} />
      <Vig />
    </AbsoluteFill>
  );
};

/* 04: 4 October - American shells fall on the pocket */
export const S04: React.FC = () => {
  const f = useCurrentFrame(); const sh = wf(4, 'shells'), am = wf(4, 'american');
  const shells = Array.from({ length: 9 }, (_, i) => sh + i * 11);
  return (
    <Shake hits={shells} amp={14}>
      <AbsoluteFill>
        <Pocket ring={1} shells={shells} />
        <Note text="4 OCTOBER 1918 · 2:30 PM" at={2} x={60} y={160} size={32} />
        <Layer>
          {Array.from({ length: 5 }, (_, i) => { const t = f - (sh - 6 + i * 14); return t > 0 && t < 40 ? <path key={i} d={`M${200 + i * 160},${200 + 18 * t} l-14,-60 l28,0 z`} fill="#2a2018" opacity={1 - t / 40} /> : null; })}
        </Layer>
        <Flash at={shells} />
        <Particles kind="ash" n={60} o={0.8} />
        <Stamp text="AMERICAN SHELLS" at={am} x={540} y={560} size={84} rot={-6} />
        <Vig />
      </AbsoluteFill>
    </Shake>
  );
};

/* 05: the note */
const MSG = ['We are along the road', 'parallel 276.4.', 'Our artillery is dropping', 'a barrage directly on us.', "For heaven's sake", 'stop it.'];
export const S05: React.FC = () => {
  const f = useCurrentFrame(); const we = wf(5, 'we'); const st = wf(5, 'stop');
  const words = ['we', 'parallel', 'our', 'barrage', 'for', 'stop'];
  return (
    <AbsoluteFill>
      <Parchment dark={0.3} />
      <Layer><Person x={190} y={1900} s={0.95} coat="olive" hat="brodie" prop="pen" armR={70 + 6 * Math.sin(f / 2)} armL={30} nod={20} breathe={f / 7} /></Layer>
      <div style={{ position: 'absolute', left: 120, right: 90, top: 330, transform: `rotate(-2deg) translateY(${(1 - ease(f, we - 8, we + 4)) * 60}px)`, opacity: lin(f, we - 8, we), background: '#f3ead2', padding: '40px 46px 54px', boxShadow: '0 24px 50px rgba(20,12,4,0.55)', backgroundImage: 'repeating-linear-gradient(0deg, rgba(60,80,140,0.18) 0 2px, transparent 2px 62px)' }}>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: C.red, marginBottom: 18 }}>MAJ. WHITTLESEY · 4 OCT 1918, ~3 PM</div>
        {MSG.map((l, i) => <div key={i} style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 56, lineHeight: 1.1, color: i >= 4 ? C.red : '#22304f', opacity: lin(f, wf(5, words[i]) - 4, wf(5, words[i]) + 4) }}>{l}</div>)}
      </div>
      <Stamp text="STOP IT" at={st + 8} x={760} y={1180} size={90} rot={-8} />
      <Note text="REAL MESSAGE · US NATIONAL ARCHIVES" at={we + 20} x={60} y={160} size={26} />
      <Vig />
    </AbsoluteFill>
  );
};

/* 06: the bird goes up under rifle fire; legend says it was hit */
export const S06: React.FC = () => {
  const f = useCurrentFrame(); const up = wf(6, 'goes'), ri = wf(6, 'rifles'), hi = wf(6, 'hit');
  const t = ease(f, up, up + 150);
  const px = 300 + 520 * t, py = 1500 - 1150 * t + 40 * Math.sin(f / 6);
  const hitT = f - hi;
  return (
    <Shake hits={[hi]} amp={12}>
      <AbsoluteFill>
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, #a9a28c 0%, #d9ccaa 55%, #8a7a58 100%)' }} />
        <Parchment dark={0} />
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(60,70,80,0.25), rgba(0,0,0,0))' }} />
        <Smoke o={0.3} />
        <Layer>
          {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${i * 80 - 20},1920 L${i * 80 + 40},${1560 - 120 * hash01(i, 4)} L${i * 80 + 100},1920 Z`} fill="#4f5a37" stroke={INK} strokeWidth={3} />)}
          {f >= ri && [180, 420, 680, 900].map((x, i) => <Tracers key={i} x={x} y={1640} n={4} seed={i + 2} />)}
          {f >= ri && [180, 420, 680, 900].map((x, i) => { const p = (f + i * 7) % 18; return p < 3 ? <circle key={`m${i}`} cx={x} cy={1640} r={28} fill="#ffd36a" opacity={1 - p / 3} /> : null; })}
          {Array.from({ length: 10 }, (_, i) => { const k = (f - i * 3); return <circle key={`tr${i}`} cx={300 + 520 * ease(k, up, up + 150)} cy={1500 - 1150 * ease(k, up, up + 150) + 40 * Math.sin(k / 6)} r={4} fill="#efe6d2" opacity={0.6 * (1 - i / 10) * lin(f, up, up + 6)} />; })}
          {hitT >= 0 && hitT < 50 && Array.from({ length: 8 }, (_, i) => <ellipse key={`fe${i}`} cx={px + (hash01(i, 3) - 0.5) * 30 * hitT * 0.3} cy={py + hitT * 3 + i * 4} rx={10} ry={4} fill="#9aa2ad" opacity={1 - hitT / 50} transform={`rotate(${hitT * 10 + i * 40} ${px} ${py})`} />)}
          {hitT >= 0 && hitT < 6 && <circle cx={px} cy={py} r={60} fill="#fff3b0" opacity={1 - hitT / 6} />}
          <Pigeon x={px} y={py} s={1.2} flap={f * 0.9} fly={1} rot={-25 + (hitT > 0 && hitT < 10 ? 25 : 0)} />
        </Layer>
        <Note text="ONE OF THE LAST BIRDS" at={up - 4} x={60} y={160} size={32} />
        <Stamp text="HIT. KEPT FLYING." at={hi + 6} x={540} y={1080} size={78} rot={-6} />
        <Note text="LEGEND · NOT PROVEN" at={hi + 14} x={60} y={222} size={24} />
        <Vig />
      </AbsoluteFill>
    </Shake>
  );
};

/* 07: back to the loft in 25 minutes; rescued 4 days later; 194 of 500+ */
export const S07: React.FC = () => {
  const f = useCurrentFrame(); const m = wf(7, 'minutes'), fo = wf(7, 'four'), of = wf(7, 'of'), wo = wf(7, '194');
  const fly = ease(f, 0, m + 10);
  return (
    <AbsoluteFill>
      {f < fo + 10 ? (
        <>
          <FranceMap view={{ lon: 5.1, lat: 49.2, k: 1700 }} pins={[{ k: 'argonne', label: 'THE POCKET', o: 1 }, { k: 'rampont', label: 'PIGEON LOFT', o: lin(f, m - 6, m + 4), c: C.green }]}>
            {(P) => { const a = P(...PLACES.argonne), b = P(...PLACES.rampont); const pts: Pt[] = Array.from({ length: 30 }, (_, i) => { const t = i / 29; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 140 * Math.sin(Math.PI * t)]; }); const n = Math.max(1, Math.floor(29 * fly)); const h = pts[n];
              return <g><path d={dpath(pts.slice(0, n + 1))} fill="none" stroke={C.blue} strokeWidth={8} strokeDasharray="18 14" /><CutoutDefs /><Pigeon x={h[0]} y={h[1]} s={0.8} flap={f * 0.9} fly={1} rot={10} /></g>; }}
          </FranceMap>
          <Counter to={25} at={4} dur={Math.max(10, m - 4)} x={60} y={160} size={140} align="left" label="MINUTES (BY LEGEND)" />
          <Photo src="assets/archival/loft.jpg" at={m + 2} x={560} y={1240} w={460} h={330} rot={3} caption="A WWI MOBILE PIGEON LOFT" credit="IWM Q 6230 · public domain" grade="bw" />
        </>
      ) : (
        <>
          <Parchment dark={0.15} />
          <Note text="RESCUED · 8 OCTOBER 1918" at={fo + 10} x={60} y={160} size={32} />
          <Troops n={50} cols={10} x={90} y={420} size={82} gap={8} at={of - 6} colorOf={(i) => (i < 19 ? C.green : C.dim)} lost={(i) => (i < 19 ? 0 : lin(f, wo, wo + 14))} />
          <Counter to={194} from={554} at={wo - 4} dur={24} x={540} y={900} size={150} label="WALKED OUT" color={C.green} />
          <Note text="1 FIGURE ≈ 11 MEN" at={of} x={60} y={330} size={22} />
          <Photo src="assets/archival/survivors.jpg" at={wo + 16} x={140} y={1440} w={800} h={290} rot={-2} caption="SURVIVORS OF THE LOST BATTALION, OCT 1918" grade="sepia" pos="50% 60%" />
        </>
      )}
      <Vig />
    </AbsoluteFill>
  );
};

/* 08: Cher Ami - Croix de Guerre - the Smithsonian */
export const S08: React.FC = () => {
  const f = useCurrentFrame(); const ch = wf(8, 'cher'), cr = wf(8, 'croix'), sm = wf(8, 'smithsonian');
  return (
    <AbsoluteFill>
      <Parchment dark={0.35} />
      <Photo src="assets/archival/cherami.jpg" at={ch - 4} x={250} y={300} w={560} h={600} rot={-3} pos="50% 40%" caption="CHER AMI · SMITHSONIAN" credit="National Museum of American History" grade="warm" />
      <Note text="CHER AMI = 'DEAR FRIEND'" at={ch + 6} x={60} y={160} size={32} />
      {f >= cr && <div style={{ position: 'absolute', left: 720, top: 720, transform: `scale(${ease(f, cr, cr + 10)}) rotate(-8deg)` }}>
        <svg width={260} height={320}><rect x={100} y={0} width={60} height={110} fill="#2e7d32" stroke={INK} strokeWidth={4} /><rect x={118} y={0} width={10} height={110} fill="#b3261e" /><rect x={134} y={0} width={10} height={110} fill="#b3261e" /><path d="M130,110 L160,150 L210,150 L170,180 L185,230 L130,200 L75,230 L90,180 L50,150 L100,150 Z" fill="#c9a13b" stroke={INK} strokeWidth={4} /><circle cx={130} cy={175} r={20} fill="#8a6a2a" stroke={INK} strokeWidth={3} /></svg>
      </div>}
      <Note text="CROIX DE GUERRE · FRANCE" at={cr} x={60} y={1050} size={30} />
      <Note text="ON DISPLAY · WASHINGTON, D.C." at={sm} x={60} y={1112} size={26} />
      <Vig />
    </AbsoluteFill>
  );
};

/* 09: the twist - hero or legend? */
export const S09: React.FC = () => {
  const f = useCurrentFrame(); const pr = wf(9, 'prove'), he = wf(9, 'hero'), be = wf(9, 'below');
  const card = (at: number, x: number, k: string, t: string, col: string) => (
    <div style={{ position: 'absolute', left: x, top: 1010, width: 450, padding: '20px 24px', background: '#f3ead2', borderTop: `12px solid ${col}`, boxShadow: '0 16px 40px rgba(0,0,0,0.55)', opacity: lin(f, at - 6, at + 4), transform: `translateY(${(1 - ease(f, at - 6, at + 10)) * 40}px)` }}>
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 28, color: '#5a4a3a' }}>{k}</div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 76, color: col, lineHeight: 1 }}>{t}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <Parchment dark={0.45} />
      <Layer><Pigeon x={540} y={820} s={2.2} fly={0} /></Layer>
      <Note text="'NOTHING CONCLUSIVE' LINKS THE BIRD TO THE NOTE" at={pr} x={60} y={160} size={28} />
      <Note text="— SMITHSONIAN CURATOR FRANK BLAZICH" at={pr + 14} x={60} y={222} size={22} />
      {card(he, 50, 'A', 'HERO', C.green)}
      {card(he + 10, 580, 'B', 'LEGEND', C.redHi)}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1600, textAlign: 'center', opacity: lin(f, be + 6, be + 16) }}>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: '#fff', background: C.red, padding: '12px 30px', letterSpacing: 2 }}>FOLLOW · BURIED CHRONICLES</span>
      </div>
      <Vig />
    </AbsoluteFill>
  );
};

export const SCENE_COMPS = [S01, S02, S03, S04, S05, S06, S07, S08, S09];
