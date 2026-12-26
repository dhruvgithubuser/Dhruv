import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Counter, Note, Quote, Stamp } from './kit';
import { INK, Slate, Strip } from './ink';
import { C, HEAD, SCENES, TYPE, ease, lin, wf } from './theme';

/*
 * "Napoleon's Heir Was Killed by Zulus" v2: every picture is a real period image (public domain, Wikimedia Commons):
 * photographs of the prince (1878), Napoleon III's family (c.1858), Empress Eugénie (1880), Lt Carey (1879 engraving),
 * Zulu soldiers at a kraal (1882 engraving / c.1879 photograph), the 1879 military map of Zululand, and the paintings
 * by Pierre Tetar van Elven (Tuileries, 1867), Wilhelm Camphausen (Napoleon III at Sedan) and Paul Jamin (the death of
 * the prince, 1882). Motion = depth-parallax clips (scripts/parallax.py) and slow zooms. No AI images of real people.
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

/* 1 · Hook: June 1, 1879. Napoleon's last heir, a revolver in his left hand, 40 Zulus running at him */
const S01: React.FC = () => {
  const tR = wf(1, 'revolver') - 6, t4 = wf(1, '40') - 6;
  return (
    <AbsoluteFill>
      <Shot id="r01_prince" to={tR} fadeIn={0} />
      <Shot id="r01_painting" from={tR} to={t4} fadeIn={3} />
      <Shot id="r01_warriors" from={t4} to={end(1)} fadeIn={3} />
      <Dim />
      <Big text="1 JUNE 1879" at={0} y={170} size={92} color={C.gold} />
      <Big text="NAPOLEON'S LAST HEIR" at={wf(1, 'napoleons') - 3} y={290} size={104} />
      <Src text="REAL PHOTO · THE PRINCE IMPERIAL, 1878" to={tR} />
      <Src text="PAINTING · PAUL JAMIN, 1882" from={tR} to={t4} />
      <Src text="ZULU SOLDIERS · 1882 ENGRAVING FROM A PHOTO" from={t4} />
      <Flashes at={[wf(1, 'revolver'), wf(1, 'revolver') + 9]} pts={[[760, 760], [720, 820]]} />
    </AbsoluteFill>
  );
};

/* 2 · The Prince Imperial, only child of Napoleon III */
const S02: React.FC = () => {
  const tO = wf(2, 'only') - 6;
  return (
    <AbsoluteFill>
      <Shot id="r02_tuileries" to={tO} fadeIn={0} />
      <Shot id="r02_family" from={tO} to={end(2)} fadeIn={4} />
      <Dim />
      <Big text="LOUIS-NAPOLÉON" at={wf(2, 'louisnapolon') - 3} y={170} size={100} />
      <Big text="THE PRINCE IMPERIAL" at={wf(2, 'prince') - 3} y={290} size={70} color={C.gold} />
      <Stamp text="ONLY CHILD" at={wf(2, 'only')} x={540} y={520} size={84} rot={-4} />
      <Src text="TUILERIES PALACE, PARIS · PAINTING, 1867" to={tO} />
      <Src text="REAL PHOTO · NAPOLEON III, EUGÉNIE & THEIR SON, c.1858" from={tO} />
    </AbsoluteFill>
  );
};

/* 3 · 1870: father loses his throne; family flees to England */
const S03: React.FC = () => (
  <AbsoluteFill>
    <Shot id="r03_sedan" to={end(3)} fadeIn={0} />
    <Dim />
    <Big text="1870" at={wf(3, '1870') - 3} y={170} size={130} color={C.gold} />
    <Stamp text="THRONE LOST" at={wf(3, 'throne')} x={540} y={420} size={96} rot={-6} />
    <Note text="THE FAMILY FLEES TO ENGLAND" at={wf(3, 'flees') - 2} x={90} y={560} size={40} dark />
    <Src text="NAPOLEON III AT SEDAN · W. CAMPHAUSEN (PAINTING)" />
  </AbsoluteFill>
);

/* 4 · "Napoleon IV"; Woolwich, top in riding and fencing */
const S04: React.FC = () => (
  <AbsoluteFill>
    <Shot id="r13_prince" to={end(4)} fadeIn={0} />
    <Dim />
    <Stamp text="NAPOLEON IV" at={wf(4, 'iv') - 2} x={540} y={260} size={120} rot={-5} />
    <Note text="ROYAL MILITARY ACADEMY, WOOLWICH" at={wf(4, 'woolwich') - 2} x={70} y={440} size={34} dark />
    <Note text="TOP IN RIDING & FENCING" at={wf(4, 'riding') - 2} x={70} y={510} size={42} dark />
    <Src text="REAL PHOTO · THE PRINCE IMPERIAL, 1878" />
  </AbsoluteFill>
);

/* 5 · Britain invades Zululand; his mother and Queen Victoria help him go */
const S05: React.FC = () => {
  const tM = wf(5, 'mother') - 6;
  return (
    <AbsoluteFill>
      <Shot id="r05_map" to={tM} fadeIn={0} />
      <Shot id="r05_eugenie" from={tM} to={end(5)} fadeIn={4} />
      <Dim />
      <Slate at={2} a="1879" b="BRITAIN INVADES ZULULAND" y={170} />
      <Note text="HIS MOTHER, EMPRESS EUGÉNIE" at={tM + 4} x={70} y={420} size={38} dark />
      <Note text="+ QUEEN VICTORIA" at={wf(5, 'victoria') - 2} x={70} y={490} size={38} dark />
      <Src text="MILITARY MAP OF ZULULAND, 1879" to={tM} />
      <Src text="REAL PHOTO · EMPRESS EUGÉNIE, 1880" from={tM} />
    </AbsoluteFill>
  );
};

/* 6 · June 1: patrol with Lt Carey; an empty homestead; no lookout */
const S06: React.FC = () => {
  const tE = wf(6, 'empty') - 8;
  return (
    <AbsoluteFill>
      <Shot id="r06_carey" to={tE} fadeIn={0} />
      <Shot id="r06_kraal" from={tE} to={end(6)} fadeIn={4} />
      <Dim />
      <Big text="1 JUNE 1879" at={0} y={170} size={96} color={C.gold} />
      <Note text="LT JAHLEEL CAREY" at={wf(6, 'carey') - 2} out={tE} x={70} y={300} size={40} dark />
      <Note text="AN EMPTY ZULU HOMESTEAD" at={tE + 6} x={70} y={300} size={40} dark />
      <Stamp text="NO LOOKOUT" at={wf(6, 'lookout') - 2} x={540} y={520} size={110} rot={-5} />
      <Src text="LT CAREY · ENGRAVING, 1879" to={tE} />
      <Src text="ZULU HOMESTEAD (KRAAL) · 1882 ENGRAVING" from={tE} />
    </AbsoluteFill>
  );
};

/* 7 · About 40 Zulus open fire; the horse bolts; the strap tears */
const S07: React.FC = () => {
  const tF = wf(7, 'fire'), tH = wf(7, 'horse') - 6;
  return (
    <AbsoluteFill>
      <Wide src="assets/archival/zulu_warriors.jpg" to={tH} fadeIn={0} z={[1.2, 1.4]} px={[60, -60]} y={470} h={720} />
      <Shot id="r07_horse" from={tH} to={end(7)} fadeIn={3} />
      <Flashes at={[tF - 4, tF + 1, tF + 6, tF + 12]} pts={[[260, 900], [700, 960], [480, 860], [880, 930]]} />
      <Dim top={0.5} />
      <Sequence durationInFrames={tH} layout="none"><Counter to={40} prefix="~" at={wf(7, '40') - 4} dur={16} x={540} y={170} size={190} label="ZULUS OPEN FIRE" light /></Sequence>
      <Stamp text="HIS HORSE BOLTS" at={wf(7, 'bolts') - 2} x={540} y={300} size={92} rot={-5} />
      <Stamp text="THE STRAP TEARS" at={wf(7, 'tears') - 2} x={540} y={520} size={92} rot={4} />
      <Src text="REAL PHOTO · ZULU WARRIORS, c.1879" to={tH} />
      <Src text="HIS HORSE (DETAIL) · PAUL JAMIN, 1882" from={tH} />
    </AbsoluteFill>
  );
};

/* 8 · Right arm trampled; fires left-handed; five shots, all miss */
const S08: React.FC = () => {
  const f = useCurrentFrame(); const t5 = wf(8, 'five');
  return (
    <AbsoluteFill>
      <Shot id="r08_close" to={end(8)} fadeIn={0} />
      <Dim top={0.65} />
      <Note text="RIGHT ARM TRAMPLED" at={wf(8, 'tramples') - 2} out={t5 - 6} x={70} y={170} size={44} dark />
      <Note text="REVOLVER IN HIS LEFT HAND" at={wf(8, 'lefthanded') - 4} out={t5 - 6} x={70} y={250} size={44} dark />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 160, textAlign: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 110, color: '#fff', textShadow: '0 4px 16px #000', opacity: lin(f, t5 - 4, t5 + 2) }}>5 SHOTS</div>
      <Shots5 at={t5 - 2} miss={wf(8, 'miss') - 4} y={420} />
      <Stamp text="ALL MISS" at={wf(8, 'miss') + 4} x={540} y={660} size={110} rot={-4} />
      <Flashes at={[t5 - 2, t5 + 6, wf(8, 'shots'), wf(8, 'shots') + 7, wf(8, 'all')]} pts={[[700, 820], [700, 820], [690, 830], [700, 820], [690, 830]]} />
      <Src text="PAINTING (DETAIL) · PAUL JAMIN, 1882" />
    </AbsoluteFill>
  );
};

/* 9 · A spear hits his shoulder; he fights on until he goes down (the whole Jamin painting) */
const S09: React.FC = () => (
  <AbsoluteFill>
    <Wide src="assets/archival/princedeath.jpg" to={end(9)} fadeIn={0} z={[1.0, 1.1]} px={[0, -30]} y={440} h={790} />
    <Dim top={0.5} bottom={0.4} />
    <Stamp text="SPEAR · LEFT SHOULDER" at={wf(9, 'spear') - 2} x={540} y={250} size={70} rot={-3} />
    <Note text="HE FIGHTS ON WITH A ZULU SPEAR" at={wf(9, 'grabs') - 2} x={70} y={360} size={34} dark />
    <Src text="THE DEATH OF THE PRINCE IMPERIAL · PAUL JAMIN, 1882" />
  </AbsoluteFill>
);

/* 10 · 18 wounds; "fought like a lion"; hlomula */
const S10: React.FC = () => {
  const tO = wf(10, 'one'), tS = wf(10, 'so');
  return (
    <AbsoluteFill>
      <Wide src="assets/archival/princedeath.jpg" to={end(10)} fadeIn={0} z={[1.1, 1.25]} px={[-30, -60]} y={440} h={790} dark={0.55} />
      <Counter to={18} at={wf(10, '18') - 6} dur={20} x={540} y={70} size={210} label="WOUNDS · THE SURGEON'S COUNT" color={C.redHi} light />
      <Quote at={tO - 2} text="He fought like a lion." by="LANGALIBALELE, HIS CHIEF ATTACKER" x={60} y={560} w={960} />
      <Note text="HLOMULA: EVERY HUNTER STABS A LION" at={tS - 2} x={60} y={900} size={36} w={960} dark />
    </AbsoluteFill>
  );
};

/* 11 · Carey and the survivors ride away; court-martialled */
const S11: React.FC = () => (
  <AbsoluteFill>
    <KB src="assets/archival/carey.jpg" to={end(11)} fadeIn={0} z={[1.25, 1.1]} pos="45% 40%" />
    <Dim />
    <Note text="HE RODE AWAY" at={wf(11, 'ride') - 2} x={70} y={200} size={48} dark />
    <Stamp text="COURT-MARTIALLED" at={wf(11, 'courtmartialled') - 2} x={540} y={430} size={92} rot={-5} />
    <Src text="LT CAREY · ENGRAVING, 1879" />
  </AbsoluteFill>
);

/* 12 · A locket with a picture of his mother */
const S12: React.FC = () => {
  const f = useCurrentFrame(); const tL = wf(12, 'locket'), k = ease(f, tL - 4, tL + 10);
  return (
    <AbsoluteFill style={{ background: '#0d0b09' }}>
      <KB src="assets/archival/eugenie1880.jpg" to={end(12)} fadeIn={0} z={[1.0, 1.08]} pos="50% 40%" />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 380px 500px at 540px 700px, rgba(0,0,0,0) 85%, rgba(8,6,4,${0.92 * k}) 100%)` }} />
      <div style={{ position: 'absolute', left: 540 - 390, top: 700 - 510, width: 780, height: 1020, borderRadius: '50%', border: `18px solid rgba(201,162,74,${k})`, boxShadow: `0 0 0 6px rgba(60,40,10,${k}) inset, 0 0 50px rgba(0,0,0,${0.8 * k})` }} />
      <Note text="THE LOCKET AROUND HIS NECK" at={tL - 2} x={70} y={170} size={42} dark />
      <Src text="REAL PHOTO · EMPRESS EUGÉNIE, 1880" />
    </AbsoluteFill>
  );
};

/* 13 · He's 23. The Zulus later said they'd never have killed him had they known (loops to the hook) */
const S13: React.FC = () => {
  const tK = wf(13, 'known');
  return (
    <AbsoluteFill>
      <KB src="assets/archival/prince1878.jpg" to={end(13)} fadeIn={0} z={[1.3, 1.09]} pos="50% 42%" origin="50% 30%" />
      <Dim />
      <Big text="AGE 23" at={wf(13, '23') - 3} y={170} size={150} color={C.gold} />
      <Strip at={tK - 8} y={930} kicker="THE ZULUS, LATER" title="If we had known who he was…" size={70} rot={1.5} from="right" />
      <Src text="REAL PHOTO · THE PRINCE IMPERIAL, 1878" to={tK - 8} />
    </AbsoluteFill>
  );
};

export const SCENE_COMPS: React.FC[] = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13];
