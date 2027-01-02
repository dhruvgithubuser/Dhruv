import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Counter, Note, Quote, Stamp } from './kit';
import { INK, Slate, Strip } from './ink';
import { C, HEAD, SCENES, TYPE, ease, hash01, lin, wf } from './theme';

/*
 * "A Rainstorm and a Bribe Won a Company an Empire (1757)": every picture is a real public-domain image from Wikimedia
 * Commons: Francis Hayman, Clive and Mir Jafar after Plassey (c.1760); Nathaniel Dance, Robert Clive; Thomas Malton,
 * East India House (c.1800); Benjamin West, Shah Alam conveying the Diwani (1818); Allan Stewart, The battle of
 * Plassey (Hutchinson's Story of the Nations, c.1915); British India 1837/1857 (Edinburgh Geographical Institute, 1907).
 * Motion = depth-parallax clips (scripts/parallax.py) and slow zooms. No AI images of real people.
 */
const end = (n: number) => SCENES[n - 1].frames + 12;
const GRADE = 'contrast(1.06) saturate(0.88) brightness(0.97)';
const CLIP_FRAMES = 8 * 30;

const ShotInner: React.FC<{ id: string; dur: number; fadeIn: number }> = ({ id, dur, fadeIn }) => {
  const f = useCurrentFrame();
  const rate = Math.min(1, (CLIP_FRAMES - 4) / Math.max(1, dur));
  return (
    <AbsoluteFill style={{ opacity: fadeIn ? lin(f, 0, fadeIn) : 1, background: '#000' }}>
      <OffthreadVideo src={staticFile(`assets/clips/${id}.mp4`)} playbackRate={rate} muted style={{ width: 1080, height: 1920, filter: GRADE }} />
    </AbsoluteFill>
  );
};
/** A depth-parallax motion still of a real image. */
const Shot: React.FC<{ id: string; from?: number; to: number; fadeIn?: number }> = ({ id, from = 0, to, fadeIn = 6 }) => (
  <Sequence from={from} durationInFrames={Math.max(1, to - from)} layout="none"><ShotInner id={id} dur={to - from} fadeIn={fadeIn} /></Sequence>
);

/** A wide (landscape) real image shown whole: blurred copy behind, the picture itself slowly zooming / panning. */
const WideInner: React.FC<{ src: string; dur: number; fadeIn: number; z: [number, number]; px: [number, number]; y: number; h: number; dark: number }> = ({ src, dur, fadeIn, z, px, y, h, dark }) => {
  const f = useCurrentFrame(); const k = ease(f, 0, dur);
  const s = z[0] + (z[1] - z[0]) * k, x = px[0] + (px[1] - px[0]) * k;
  return (
    <AbsoluteFill style={{ opacity: fadeIn ? lin(f, 0, fadeIn) : 1, background: '#0d0b09', overflow: 'hidden' }}>
      <Img src={staticFile(src)} style={{ position: 'absolute', inset: -80, width: 1240, height: 2080, objectFit: 'cover', filter: `blur(34px) brightness(${0.45 - dark}) ${GRADE}`, transform: `scale(${1.05 + 0.05 * k})` }} />
      <div style={{ position: 'absolute', left: 0, top: y, width: 1080, height: h, overflow: 'hidden', boxShadow: '0 0 60px rgba(0,0,0,0.8)' }}>
        <Img src={staticFile(src)} style={{ width: 1080, height: h, objectFit: 'cover', filter: `${GRADE} brightness(${1 - dark})`, transform: `scale(${s}) translateX(${x}px)` }} />
      </div>
    </AbsoluteFill>
  );
};
const Wide: React.FC<{ src: string; from?: number; to: number; fadeIn?: number; z?: [number, number]; px?: [number, number]; y?: number; h?: number; dark?: number }> = ({ src, from = 0, to, fadeIn = 6, z = [1, 1.12], px = [0, 0], y = 430, h = 780, dark = 0 }) => (
  <Sequence from={from} durationInFrames={Math.max(1, to - from)} layout="none"><WideInner src={src} dur={to - from} fadeIn={fadeIn} z={z} px={px} y={y} h={h} dark={dark} /></Sequence>
);

/** Slow Ken Burns zoom on a still, full frame (cover). */
const KBInner: React.FC<{ src: string; dur: number; fadeIn: number; z: [number, number]; pos: string; origin: string }> = ({ src, dur, fadeIn, z, pos, origin }) => {
  const f = useCurrentFrame(); const k = ease(f, 0, dur);
  return (
    <AbsoluteFill style={{ opacity: fadeIn ? lin(f, 0, fadeIn) : 1, background: '#000', overflow: 'hidden' }}>
      <Img src={staticFile(src)} style={{ width: 1080, height: 1920, objectFit: 'cover', objectPosition: pos, filter: GRADE, transform: `scale(${z[0] + (z[1] - z[0]) * k})`, transformOrigin: origin }} />
    </AbsoluteFill>
  );
};
const KB: React.FC<{ src: string; from?: number; to: number; fadeIn?: number; z?: [number, number]; pos?: string; origin?: string }> = ({ src, from = 0, to, fadeIn = 6, z = [1.08, 1.22], pos = '50% 30%', origin = '50% 35%' }) => (
  <Sequence from={from} durationInFrames={Math.max(1, to - from)} layout="none"><KBInner src={src} dur={to - from} fadeIn={fadeIn} z={z} pos={pos} origin={origin} /></Sequence>
);

/** Darken top and bottom so overlays and captions stay readable. */
const Dim: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.55, bottom = 0.55 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,${top}) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 52%, rgba(0,0,0,${bottom}) 78%, rgba(0,0,0,${bottom * 0.6}) 100%)` }} />
);
/** Honest source tag on every real image. */
const Src: React.FC<{ text: string; from?: number; to?: number }> = ({ text, from = 0, to = 99999 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', left: 40, top: 1150, fontFamily: TYPE, fontWeight: 700, fontSize: 23, letterSpacing: 2, color: 'rgba(246,236,212,0.92)', background: 'rgba(10,8,6,0.62)', padding: '5px 12px', opacity: lin(f, from, from + 6) }}>{text}</div>;
};
/** Big white headline on dark images. */
const Big: React.FC<{ text: string; at: number; y: number; size?: number; color?: string }> = ({ text, at, y, size = 110, color = '#fff' }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + 8);
  if (k <= 0) return null;
  return <div style={{ position: 'absolute', left: 30, right: 30, top: y, textAlign: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: size, lineHeight: 1.02, color, textShadow: '0 6px 22px rgba(0,0,0,0.9)', opacity: k, transform: `scale(${1.15 - 0.15 * k})` }}>{text}</div>;
};
/** Musket / revolver muzzle flashes over a shot. */
const Flashes: React.FC<{ at: number[]; pts: [number, number][] }> = ({ at, pts }) => {
  const f = useCurrentFrame();
  return (
    <>{at.map((a, i) => {
      const o = f >= a && f < a + 5 ? 1 - (f - a) / 5 : 0;
      if (!o) return null;
      const [x, y] = pts[i % pts.length];
      return <AbsoluteFill key={i} style={{ background: `radial-gradient(circle at ${x}px ${y}px, rgba(255,236,180,${0.9 * o}) 0, rgba(255,170,60,${0.45 * o}) 90px, rgba(0,0,0,0) 320px)`, mixBlendMode: 'screen' }} />;
    })}</>
  );
};
/** Five revolver rounds; each gets a red cross when it misses. */
const Shots5: React.FC<{ at: number; miss: number; y: number }> = ({ at, miss, y }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: 5 }, (_, i) => {
        const x = 190 + i * 175; const o = lin(f, at + i * 4, at + i * 4 + 5); const m = ease(f, miss + i * 3, miss + i * 3 + 6);
        return (
          <g key={i} opacity={o}>
            <path d={`M${x - 24},${y + 80} L${x - 24},${y - 18} Q${x},${y - 92} ${x + 24},${y - 18} L${x + 24},${y + 80} Z`} fill="#d4ad55" stroke={INK} strokeWidth={5} />
            <rect x={x - 28} y={y + 80} width={56} height={20} fill="#a07a30" stroke={INK} strokeWidth={5} />
            {m > 0 && <g stroke={C.redHi} strokeWidth={15} strokeLinecap="round"><line x1={x - 52 * m} y1={y - 56 * m} x2={x + 52 * m} y2={y + 56 * m} /><line x1={x + 52 * m} y1={y - 56 * m} x2={x - 52 * m} y2={y + 56 * m} /></g>}
          </g>
        );
      })}
    </svg>
  );
};

/** Rain streaks + a lightning flash (seeded, frame-pure). */
const Rain: React.FC<{ at: number; flash: number }> = ({ at, flash }) => {
  const f = useCurrentFrame(); const k = lin(f, at, at + 10);
  if (k <= 0) return null;
  const fl = f >= flash && f < flash + 8 ? (1 - (f - flash) / 8) * 0.8 : 0;
  return (
    <>
      <AbsoluteFill style={{ background: `rgba(10,14,22,${0.35 * k})` }} />
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: 0.7 * k }}>
        {Array.from({ length: 140 }, (_, i) => {
          const x0 = hash01(i, 3) * 1300 - 110, sp = 60 + hash01(i, 5) * 40, y = ((hash01(i, 7) * 1920 + f * sp) % 2100) - 100;
          return <line key={i} x1={x0 + y * 0.18} y1={y} x2={x0 + y * 0.18 + 14} y2={y + 70} stroke="rgba(210,225,240,0.55)" strokeWidth={2.5} />;
        })}
      </svg>
      <AbsoluteFill style={{ background: `rgba(235,240,255,${fl})` }} />
    </>
  );
};
/** Two powder kegs: the Company's under a tarpaulin, the Nawab's soaked. */
const Kegs: React.FC<{ at: number; soak: number }> = ({ at, soak }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + 10), s = ease(f, soak, soak + 14);
  if (k <= 0) return null;
  const keg = (x: number) => (
    <g transform={`translate(${x},0)`}>
      <path d="M-90,-120 Q-110,0 -90,120 L90,120 Q110,0 90,-120 Z" fill="#8a5a2b" stroke={INK} strokeWidth={7} />
      {[-80, -20, 40, 100].map((y) => <line key={y} x1={-100} y1={y} x2={100} y2={y} stroke="#3b2a18" strokeWidth={9} />)}
      <text y={10} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={40} fill="#f2e2c0">POWDER</text>
    </g>
  );
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: k }}>
      <g transform="translate(0,560)">
        {keg(280)}
        <path d={`M150,-150 Q280,-${210 + 0} 410,-150 L430,${-20 + 150 * k} L130,${-20 + 150 * k} Z`} fill="#5f6b45" stroke={INK} strokeWidth={6} opacity={0.95} />
        {keg(800)}
        {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={720 + (i % 5) * 40} cy={130 + (i * 37 % 60) + 60 * s * ((i % 3) + 1) / 3} rx={7} ry={13} fill="#7fb2d8" opacity={s} />)}
        <text x={280} y={210} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={46} fill="#fff" stroke="#000" strokeWidth={8} paintOrder="stroke">COMPANY: COVERED</text>
        <text x={800} y={210} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={46} fill={C.gold} stroke="#000" strokeWidth={8} paintOrder="stroke" opacity={s}>NAWAB: SOAKED</text>
      </g>
    </svg>
  );
};
/** "3,000 vs 50,000" split counters. */
const VS: React.FC<{ at: number; at2: number; y: number }> = ({ at, at2, y }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Counter to={3000} at={at} dur={14} x={270} y={y} size={150} label="COMPANY" light color={C.gold} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: y + 40, textAlign: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 70, color: '#fff', textShadow: '0 4px 14px #000', opacity: lin(f, at2 - 6, at2) }}>VS</div>
      <Counter to={50000} at={at2} dur={14} x={810} y={y} size={150} label="NAWAB OF BENGAL" light color="#fff" />
    </>
  );
};

/* 1 · Hook: 3,000 company soldiers against 50,000; decided before it began */
const S01: React.FC = () => {
  const tD = wf(1, 'decided') - 8;
  return (
    <AbsoluteFill>
      <Shot id="e01_battle" to={tD} fadeIn={0} />
      <Shot id="e01_meeting" from={tD} to={end(1)} fadeIn={3} />
      <Dim top={0.65} />
      <VS at={wf(1, '3000') - 2} at2={wf(1, '50000') - 4} y={150} />
      <Stamp text="PLASSEY · 1757" at={tD + 4} x={540} y={520} size={80} rot={-4} />
      <Src text="THE BATTLE OF PLASSEY · A. STEWART, c.1915" to={tD} />
      <Src text="CLIVE MEETS MIR JAFAR · F. HAYMAN, c.1760" from={tD} />
      <Flashes at={[wf(1, '3000'), wf(1, '50000')]} pts={[[420, 900], [700, 860]]} />
    </AbsoluteFill>
  );
};

/* 2 · The army belongs to a business: the East India Company */
const S02: React.FC = () => (
  <AbsoluteFill>
    <Shot id="e02_house" to={end(2)} fadeIn={0} />
    <Dim />
    <Big text="NOT A KING'S ARMY" at={wf(2, 'king') - 3} y={170} size={96} />
    <Stamp text="A BUSINESS" at={wf(2, 'business') - 2} x={540} y={350} size={110} rot={-5} />
    <Big text="THE EAST INDIA COMPANY" at={wf(2, 'east') - 3} y={480} size={72} color={C.gold} />
    <Src text="EAST INDIA HOUSE, LONDON · T. MALTON, c.1800" />
  </AbsoluteFill>
);

/* 3 · Founded 1600 to trade spices; armies of 260,000, at times twice the British Army */
const S03: React.FC = () => {
  const f = useCurrentFrame(); const tT = wf(3, 'twice'), k = ease(f, tT - 2, tT + 18);
  return (
    <AbsoluteFill>
      <Wide src="assets/archival/clive_mirjafar.jpg" to={end(3)} fadeIn={0} z={[1.0, 1.15]} px={[30, -30]} y={560} h={640} />
      <Big text="FOUNDED 1600 · TO TRADE SPICES" at={wf(3, 'founded') - 3} y={150} size={58} color={C.gold} />
      <Counter to={260000} prefix="~" at={wf(3, "260000") - 8} dur={18} x={540} y={240} size={150} label="SOLDIERS AT ITS PEAK" light />
      {k > 0 && (
        <div style={{ position: 'absolute', left: 90, right: 90, top: 450, opacity: k }}>
          {[['COMPANY', 1, C.gold], ['BRITISH ARMY (AT TIMES)', 0.5, '#cfc6b4']].map(([l, p, c], i) => (
            <div key={i} style={{ marginBottom: 10 }}>
              <div style={{ height: 34, width: `${(p as number) * 100 * k}%`, background: c as string, border: '3px solid #000' }} />
              <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 24, color: '#fff', textShadow: '0 2px 6px #000', marginTop: 2 }}>{l as string}</div>
            </div>
          ))}
        </div>
      )}
      <Src text="THE COMPANY'S MEN WITH MIR JAFAR · F. HAYMAN, c.1760" />
    </AbsoluteFill>
  );
};

/* 4 · June 1757, Plassey: Clive's 3,000 vs the Nawab's ~50,000 and war elephants */
const S04: React.FC = () => {
  const tN = wf(4, 'nawab') - 6;
  return (
    <AbsoluteFill>
      <Shot id="e04_clive" to={tN} fadeIn={0} />
      <Shot id="e06_battle" from={tN} to={end(4)} fadeIn={3} />
      <Dim />
      <Big text="23 JUNE 1757 · PLASSEY" at={0} y={160} size={80} color={C.gold} />
      <Note text="ROBERT CLIVE: 3,000 MEN" at={wf(4, 'robert') - 2} out={tN} x={70} y={290} size={44} dark />
      <Note text="NAWAB OF BENGAL: ~50,000" at={tN + 4} x={70} y={290} size={44} dark />
      <Note text="+ 40 CANNONS, 10 WAR ELEPHANTS" at={wf(4, 'elephants') - 4} x={70} y={370} size={36} dark />
      <Src text="ROBERT CLIVE · N. DANCE (PAINTING)" to={tN} />
      <Src text="THE BATTLE OF PLASSEY · A. STEWART, c.1915" from={tN} />
    </AbsoluteFill>
  );
};

/* 5 · Clive has bribed Mir Jafar with a promise of the throne; his troops just watch */
const S05: React.FC = () => (
  <AbsoluteFill>
    <Shot id="e05_mirjafar" to={end(5)} fadeIn={0} />
    <Dim />
    <Stamp text="BRIBED" at={wf(5, 'bribed') - 2} x={540} y={240} size={150} rot={-6} />
    <Note text="MIR JAFAR · THE NAWAB'S COMMANDER" at={wf(5, 'mir') - 2} x={70} y={420} size={36} dark />
    <Note text="PROMISED: THE THRONE" at={wf(5, 'throne') - 4} x={70} y={490} size={44} dark />
    <Note text="HIS TROOPS DON'T FIGHT" at={wf(5, 'watch') - 6} x={70} y={570} size={44} dark />
    <Src text="MIR JAFAR (IN GOLD) · F. HAYMAN, c.1760" />
  </AbsoluteFill>
);

/* 6 · A rainstorm: Company gunpowder under tarpaulins, the Nawab's soaked */
const S06: React.FC = () => {
  const tR = wf(6, 'rainstorm');
  return (
    <AbsoluteFill>
      <Wide src="assets/archival/plassey_battle.jpg" to={end(6)} fadeIn={0} z={[1.05, 1.2]} px={[0, -40]} y={1000} h={600} dark={0.2} />
      <Rain at={tR - 8} flash={tR - 2} />
      <Big text="A RAINSTORM" at={tR - 4} y={170} size={110} />
      <Kegs at={wf(6, 'company') - 4} soak={wf(6, 'doesnt') - 6} />
      <Src text="THE BATTLE OF PLASSEY · A. STEWART, c.1915" />
    </AbsoluteFill>
  );
};

/* 7 · The Nawab flees; Clive loses 57; Mir Jafar becomes Nawab, propped up by the Company */
const S07: React.FC = () => (
  <AbsoluteFill>
    <Shot id="e04_elephant" to={end(7)} fadeIn={0} />
    <Dim />
    <Note text="THE NAWAB FLEES" at={wf(7, 'flees') - 4} x={70} y={160} size={44} dark />
    <Counter to={57} at={wf(7, '57') - 6} dur={12} x={540} y={240} size={170} label="CLIVE'S DEAD" light color={C.redHi} />
    <Stamp text="NEW NAWAB: MIR JAFAR" at={wf(7, 'becomes') - 2} x={540} y={560} size={70} rot={-4} />
    <Src text="CLIVE GREETS MIR JAFAR AFTER THE BATTLE · F. HAYMAN, c.1760" />
  </AbsoluteFill>
);

/* 8 · 1765: the Mughal emperor hands the Company the taxes of Bengal, Bihar and Orissa */
const S08: React.FC = () => (
  <AbsoluteFill>
    <Shot id="e08_diwani" to={end(8)} fadeIn={0} />
    <Dim />
    <Big text="1765" at={wf(8, '1765') - 3} y={150} size={130} color={C.gold} />
    <Note text="THE TAXES OF BENGAL, BIHAR & ORISSA" at={wf(8, 'taxes') - 2} x={60} y={310} size={36} dark />
    <Stamp text="A COMPANY GOVERNMENT" at={wf(8, 'government') - 2} x={540} y={480} size={76} rot={-4} />
    <Src text="SHAH ALAM GRANTS THE DIWANI TO CLIVE · B. WEST, 1818" />
  </AbsoluteFill>
);

/* 9 · 1770: a mishandled famine, an estimated 10 million dead (no images: none exist, others would mislead) */
const S09: React.FC = () => (
  <AbsoluteFill style={{ background: '#0b0907' }}>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 40%, rgba(60,40,20,0.5), rgba(0,0,0,0) 70%)' }} />
    <Big text="BENGAL · 1770" at={wf(9, '1770') - 3} y={220} size={96} color={C.gold} />
    <Counter to={10000000} at={wf(9, '10') - 8} dur={30} x={540} y={420} size={150} label="ESTIMATED DEAD IN THE FAMINE" light color={C.redHi} />
    <Note text="MISHANDLED BY THE COMPANY" at={wf(9, 'mishandles') - 2} x={180} y={760} size={40} dark />
  </AbsoluteFill>
);

/* 10 · After 1857 the Crown takes India from the Company */
const S10: React.FC = () => (
  <AbsoluteFill>
    <KB src="assets/archival/map1857.jpg" to={end(10)} fadeIn={0} z={[1.05, 1.18]} pos="100% 50%" origin="60% 45%" />
    <Dim />
    <Big text="REBELLION · 1857" at={wf(10, 'rebellion') - 3} y={160} size={96} color={C.gold} />
    <Stamp text="THE CROWN TAKES OVER" at={wf(10, 'crown') - 2} x={540} y={340} size={84} rot={-5} />
    <Src text="BRITISH INDIA, 1857 · MAP, 1907" />
  </AbsoluteFill>
);

/* 11 · HQ demolished 1861; the Lloyd's building stands there today (loops back to the hook) */
const S11: React.FC = () => {
  const tL = wf(11, 'lloyds');
  return (
    <AbsoluteFill>
      <Shot id="e11_house" to={end(11)} fadeIn={0} />
      <Dim />
      <Note text="EAST INDIA HOUSE · LEADENHALL STREET" at={2} x={70} y={160} size={36} dark />
      <Stamp text="DEMOLISHED 1861" at={wf(11, 'demolished') - 2} x={540} y={330} size={96} rot={-5} />
      <Strip at={tL - 8} y={930} kicker="TODAY, ON THIS SPOT" title="The Lloyd's building" size={80} rot={1.5} from="right" />
      <Src text="EAST INDIA HOUSE · T. MALTON, c.1800" to={tL - 8} />
    </AbsoluteFill>
  );
};

export const SCENE_COMPS: React.FC[] = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11];
