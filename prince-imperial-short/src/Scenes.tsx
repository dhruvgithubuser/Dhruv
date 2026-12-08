import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Counter, Note, Quote, Stamp } from './kit';
import { ClockStamp, INK, Paper, Slate, Strip, TornPhoto } from './ink';
import { C, HEAD, SCENES, SERIF, TYPE, ease, hash01, lin, wf } from './theme';

/*
 * "Napoleon's Heir Was Killed by Zulus?": parchment documentary Short, 9:16 (S2 of the Anglo-Zulu War arc).
 * Every fact follows the account in Wikipedia's "Louis-Napoléon, Prince Imperial" (Zulu participants' testimony, the
 * surgeon's count) and the long video's research. No AI image shows the prince or any real person: his story is told
 * with drawn cards, ink diagrams, the real 1882 Jamin painting, and labelled crowd / warrior / column clips.
 */
const end = (n: number) => SCENES[n - 1].frames + 12;
const GRADE = 'saturate(0.7) sepia(0.22) contrast(1.1) brightness(0.95)';
/** Set to true once the real 1878 photograph (BnF / Wikimedia Commons) is in public/assets/archival/prince1878.jpg. */
const PORTRAIT = true;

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

/** Napoleonic cipher: a crowned "N" inside a laurel wreath, drawn in ink. */
const Cipher: React.FC<{ at: number; x: number; y: number; s?: number }> = ({ at, x, y, s = 1 }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + 26);
  if (k <= 0) return null;
  const leaves = (side: number) => Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI * (0.62 + 0.07 * i) * (side < 0 ? 1 : -1) + (side < 0 ? 0 : Math.PI);
    const r = 205; const px = Math.cos(a) * r * side * (side < 0 ? 1 : -1), py = Math.sin(a) * r;
    return <ellipse key={`${side}${i}`} cx={px} cy={py} rx={13} ry={30} fill={C.green} stroke={INK} strokeWidth={3} transform={`rotate(${(a * 180) / Math.PI + 90} ${px} ${py})`} opacity={lin(k, i / 14, i / 14 + 0.2)} />;
  });
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <g transform={`translate(${x},${y}) scale(${s * (0.9 + 0.1 * k)})`} opacity={Math.min(1, k * 1.5)}>
        {leaves(-1)}{leaves(1)}
        <text y={70} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={230} fill={INK}>N</text>
        <path d="M-70,-118 L-50,-170 L-25,-135 L0,-185 L25,-135 L50,-170 L70,-118 Z" fill={C.gold} stroke={INK} strokeWidth={5} />
        <rect x={-74} y={-120} width={148} height={20} fill={C.gold} stroke={INK} strokeWidth={5} />
      </g>
    </svg>
  );
};

/** A Zulu homestead in ink: a ring of beehive huts, tall grass, the patrol's horses. */
const Homestead: React.FC<{ at: number; horses?: number; empty?: boolean }> = ({ at, horses = 0 }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + 30);
  const huts = Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2 - 1.2; return [540 + Math.cos(a) * 230, 820 + Math.sin(a) * 150] as [number, number]; });
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <ellipse cx={540} cy={820} rx={300} ry={210} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="6 10" opacity={k} />
      {huts.map(([x, y], i) => (
        <g key={i} opacity={lin(k, i / 9, i / 9 + 0.3)}>
          <path d={`M${x - 46},${y + 26} Q${x - 46},${y - 50} ${x},${y - 54} Q${x + 46},${y - 50} ${x + 46},${y + 26} Z`} fill="#d8c08a" stroke={INK} strokeWidth={4} />
          {[0, 1, 2].map((j) => <path key={j} d={`M${x - 40 + j * 4},${y + 10 - j * 18} Q${x},${y - 6 - j * 18} ${x + 40 - j * 4},${y + 10 - j * 18}`} fill="none" stroke={INK} strokeWidth={2} opacity={0.6} />)}
        </g>
      ))}
      {Array.from({ length: 70 }, (_, i) => { const x = 120 + hash01(i, 3) * 840, y = 1080 + hash01(i, 5) * 110; return <path key={i} d={`M${x},${y} q${-6 + 12 * hash01(i, 7)},-34 ${-4 + 8 * hash01(i, 9)},-58`} stroke={INK} strokeWidth={3} fill="none" opacity={0.55 * k} />; })}
      {Array.from({ length: 8 }, (_, i) => {
        const x = 170 + (i % 4) * 140, y = 440 + Math.floor(i / 4) * 80; const o = lin(f, horses + i * 3, horses + i * 3 + 10);
        return <g key={i} opacity={o} transform={`translate(${x},${y})`}><path d="M-28,0 Q-24,-22 0,-22 L22,-22 L32,-40 L40,-36 L34,-18 L30,0 M-22,0 L-24,22 M-10,0 L-10,22 M14,0 L16,22 M26,0 L28,22" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" /></g>;
      })}
      <text x={540} y={1236} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={22} letterSpacing={3} fill="rgba(42,33,23,0.6)" opacity={k}>SCHEMATIC</text>
    </svg>
  );
};

/** Five revolver rounds; each gets a red cross when it misses. */
const Shots: React.FC<{ at: number; miss: number }> = ({ at, miss }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: 5 }, (_, i) => {
        const x = 190 + i * 175, y = 560; const o = lin(f, at + i * 4, at + i * 4 + 6); const m = ease(f, miss + i * 3, miss + i * 3 + 6);
        return (
          <g key={i} opacity={o}>
            <path d={`M${x - 26},${y + 90} L${x - 26},${y - 20} Q${x},${y - 100} ${x + 26},${y - 20} L${x + 26},${y + 90} Z`} fill="#c9a24a" stroke={INK} strokeWidth={5} />
            <rect x={x - 30} y={y + 90} width={60} height={22} fill="#a07a30" stroke={INK} strokeWidth={5} />
            {m > 0 && <g stroke={C.red} strokeWidth={16} strokeLinecap="round"><line x1={x - 55 * m} y1={y - 60 * m} x2={x + 55 * m} y2={y + 60 * m} /><line x1={x + 55 * m} y1={y - 60 * m} x2={x - 55 * m} y2={y + 60 * m} /></g>}
          </g>
        );
      })}
    </svg>
  );
};

/* 1 · Hook */
const S01: React.FC = () => (
  <AbsoluteFill>
    <Clip id="i22_horns_run" to={end(1)} fadeIn={0} />
    <Dim top={0.3} bottom={0.55} />
    <Note text="1 JUNE 1879 · ZULULAND" at={-20} x={60} y={170} size={34} dark />
    <Strip at={-10} y={1270} kicker="POV · AGE 23" title="Heir to Napoleon's throne, and 40 Zulus are charging" size={68} />
    <Label />
  </AbsoluteFill>
);

/* 2 · Louis-Napoléon, the Prince Imperial, only child of Napoleon III */
const S02: React.FC = () => {
  const f = useCurrentFrame(); const tO = wf(2, 'only');
  return (
    <Paper>
      {PORTRAIT
        ? <TornPhoto src="assets/archival/prince1878.jpg" at={4} x={200} y={150} w={640} h={760} rot={-2} pos="50% 25%" caption="REAL PHOTO · THE PRINCE IMPERIAL, 1878" seed={5} />
        : <Cipher at={2} x={540} y={520} s={1.25} />}
      <div style={{ position: 'absolute', left: 0, right: 0, top: PORTRAIT ? 980 : 830, textAlign: 'center' }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 112, color: INK, opacity: lin(f, 6, 16) }}>LOUIS-NAPOLÉON</div>
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 52, color: C.red, opacity: lin(f, 14, 24) }}>the Prince Imperial · born 1856</div>
      </div>
      <Stamp text="ONLY CHILD OF NAPOLEON III" at={tO} x={540} y={PORTRAIT ? 1190 : 1120} size={56} rot={-3} />
    </Paper>
  );
};

/* 3 · Exile in England; trained as an officer */
const S03: React.FC = () => {
  const f = useCurrentFrame();
  const tL = wf(3, 'lost'), tE = wf(3, 'england'), tT = wf(3, 'trained');
  const r = ease(f, tE - 14, tE + 16);
  return (
    <Paper>
      <Note text="FRANCE · 1870" at={tL - 4} x={90} y={260} size={58} />
      <Stamp text="THRONE LOST" at={tL + 6} x={330} y={430} size={60} rot={-6} />
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <path d="M300,520 C380,700 620,700 720,860" fill="none" stroke={C.red} strokeWidth={10} strokeDasharray="26 16" pathLength={1} style={{ clipPath: `inset(0 ${100 - 100 * r}% 0 0)` }} />
        {r > 0.95 && <path d="M720,860 l-46,-8 l28,-34 z" fill={C.red} />}
      </svg>
      <Note text="EXILE · ENGLAND" at={tE} x={400} y={900} size={58} />
      <Clip id="p03_academy" from={tT - 8} to={end(3)} fadeIn={8} />
      <Sequence from={tT - 8} layout="none"><Dim /><Label /></Sequence>
      <Note text="ROYAL MILITARY ACADEMY, WOOLWICH" at={tT} x={70} y={200} size={34} dark />
    </Paper>
  );
};

/* 4 · 1879: Britain invades Zululand; his mother and Queen Victoria help him go */
const S04: React.FC = () => {
  const tM = wf(4, 'mother'), tV = wf(4, 'victoria');
  return (
    <AbsoluteFill>
      <Clip id="i06_crossing" to={end(4)} />
      <Dim />
      <Slate at={4} a="1879" b="BRITAIN INVADES ZULULAND" y={160} />
      <Note text="HELPED BY: EMPRESS EUGÉNIE, HIS MOTHER" at={tM - 2} x={60} y={430} size={34} dark />
      <Note text="AND QUEEN VICTORIA" at={tV - 2} x={60} y={500} size={34} dark />
      <Label />
    </AbsoluteFill>
  );
};

/* 5 · June 1: scouting party; noon at an empty homestead; no lookout */
const S05: React.FC = () => {
  const tN = wf(5, 'noon'), tE = wf(5, 'empty'), tL = wf(5, 'lookout');
  return (
    <AbsoluteFill>
      <Clip id="i19_patrol" to={tN - 4} fadeIn={0} />
      <Clip id="p05_homestead" from={tN - 4} to={end(5)} fadeIn={8} />
      <Dim />
      <Slate at={2} a="1 JUNE 1879" b="A SMALL SCOUTING PARTY" y={150} />
      <Note text="AN EMPTY HOMESTEAD" at={tE - 2} x={60} y={430} size={40} dark />
      <ClockStamp at={tN - 4} t="NOON" x={820} y={600} size={90} rot={5} />
      <Stamp text="NO LOOKOUT" at={tL - 2} x={540} y={1000} size={96} rot={-5} />
      <Label />
    </AbsoluteFill>
  );
};

/* 6 · About 40 Zulus open fire, and charge */
const S06: React.FC = () => (
  <AbsoluteFill>
    <Clip id="i29_chest_charge" to={end(6)} fadeIn={4} />
    <Dim />
    <Counter to={40} prefix="~" at={wf(6, '40') - 4} dur={18} x={540} y={200} size={210} label="ZULUS OPEN FIRE" light />
    <Label />
  </AbsoluteFill>
);

/* 7 · The horse bolts, the strap breaks, he falls */
const S07: React.FC = () => (
  <AbsoluteFill>
    <Clip id="p07_horse" to={end(7)} fadeIn={4} />
    <Dim top={0.5} bottom={0.5} />
    <Label />
    <Stamp text="HIS HORSE BOLTS" at={wf(7, 'bolts') - 2} x={540} y={400} size={92} rot={-5} />
    <Stamp text="THE STRAP BREAKS" at={wf(7, 'breaks') - 2} x={540} y={680} size={92} rot={4} />
    <Stamp text="HE FALLS" at={wf(7, 'fall') - 2} x={540} y={960} size={110} rot={-3} />
    <Note text="HE HAD GRABBED THE SADDLE HOLSTER" at={wf(7, 'cling') - 2} x={120} y={200} size={30} dark />
  </AbsoluteFill>
);

/* 8 · Five shots, all miss; a spear in the shoulder */
const S08: React.FC = () => { const f = useCurrentFrame(); return (
  <AbsoluteFill>
    <Clip id="i26_warriors_ground" to={end(8)} fadeIn={4} />
    <AbsoluteFill style={{ background: 'rgba(0,0,0,0.35)' }} />
    <Label />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 96, color: '#fff', textShadow: '0 4px 14px #000', opacity: lin(f, wf(8, 'five') - 4, wf(8, 'five') + 4) }}>5 SHOTS</div>
    <Shots at={wf(8, 'five') - 2} miss={wf(8, 'miss') - 4} />
    <Stamp text="ALL MISS" at={wf(8, 'miss') + 6} x={540} y={820} size={96} rot={-4} />
    <Stamp text="SPEAR · LEFT SHOULDER" at={wf(8, 'spear') - 2} x={540} y={1060} size={54} rot={3} />
  </AbsoluteFill>
); };

/* 9 · He fights on, until he goes down (the real 1882 painting) */
const S09: React.FC = () => (
  <Paper dark={0.15}>
    <TornPhoto src="assets/archival/princedeath.jpg" at={2} x={20} y={260} w={1010} h={760} rot={-1.5} pos="50% 50%" caption="THE DEATH OF THE PRINCE IMPERIAL · PAUL JAMIN, 1882 (PAINTING)" seed={9} zoom={[1.04, 1.2]} />
    <Note text="A ZULU SPEAR IN ONE HAND · REVOLVER IN THE OTHER" at={wf(9, 'spear') - 2} x={40} y={150} size={28} />
  </Paper>
);

/* 10 · "Fought like a lion": the hlomula ritual */
const S10: React.FC = () => {
  const tO = wf(10, 'one'), tH = wf(10, 'hunters'), tS = wf(10, 'stabs');
  return (
    <Paper dark={0.2}>
      <Quote at={tO - 2} text="He fought like a lion." by="LANGALIBALELE, ONE OF THE ZULUS WHO KILLED HIM" x={60} y={230} w={960} />
      <Note text="HLOMULA: EVERY HUNTER STABS A LION HE HAS KILLED" at={tH - 2} x={60} y={620} size={30} w={960} />
      <Counter to={18} at={tS - 2} dur={20} x={540} y={790} size={220} label="WOUNDS · THE SURGEON'S COUNT" color={C.red} />
    </Paper>
  );
};

/* 11 · Napoleon's heir is dead at 23; Europe is stunned */
const S11: React.FC = () => (
  <AbsoluteFill>
    <Clip id="i40_london" to={end(11)} pos="12% 50%" />
    <Dim top={0.35} />
    <Strip at={wf(11, 'dead') - 8} y={170} kicker="1 JUNE 1879" title="Napoleon's heir, dead at 23" size={84} />
    <Stamp text="EUROPE STUNNED" at={wf(11, 'stunned') - 2} x={540} y={760} size={96} rot={-5} />
    <Label />
  </AbsoluteFill>
);

/* 12 · The Zulus said they'd never have killed him had they known who he was (loops into the hook) */
const S12: React.FC = () => {
  const f = useCurrentFrame(); const tK = wf(12, 'known');
  return (
    <AbsoluteFill>
      <Clip id="p12_cross" to={end(12) - 20} fadeIn={6} />
      <Dim />
      <Label />
      <Strip at={tK - 6} y={880} kicker="THE ZULUS, LATER" title="If we had known who he was…" size={84} rot={1.5} from="right" />
      <AbsoluteFill style={{ opacity: ease(f, end(12) - 34, end(12) - 6) }}>
        <Clip id="i22_horns_run" from={end(12) - 34} to={end(12)} fadeIn={0} />
        <Dim top={0.3} bottom={0.55} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const SCENE_COMPS: React.FC[] = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12].map((C0) => () => <AbsoluteFill><Paper /><C0 /></AbsoluteFill>);
