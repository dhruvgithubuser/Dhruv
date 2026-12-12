import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Counter, Mark, Note, Particles, Stamp } from './kit';
import { ClockStamp, INK } from './ink';
import { C, HEAD, SCENES, TYPE, ease, hash01, lin, wf } from './theme';

/*
 * "Pearl Harbor's Missing Third Wave": every photo is a real public-domain image (U.S. Navy / National Archives and
 * Imperial Japanese Navy). Fuchida, Genda and Nimitz appear only as labelled illustrated silhouettes (no AI faces of
 * real people); the Midway carriers are labelled illustrations. Motion = depth-parallax clips (scripts/parallax.py).
 * VFX: explosions, flak, smoke, fire glow, embers and camera shake, all seeded and frame-pure.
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


/* ───────────── VFX (seeded, frame-pure) ───────────── */
/** Camera shake on impact frames. */
const Shake: React.FC<{ hits: number[]; amp?: number; children: React.ReactNode }> = ({ hits, amp = 18, children }) => {
  const f = useCurrentFrame();
  let dx = 0, dy = 0;
  for (const h of hits) { const d = f - h; if (d >= 0 && d < 14) { const k = amp * (1 - d / 14); dx += k * Math.sin(d * 2.7 + h); dy += k * Math.cos(d * 3.3 + h); } }
  return <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(1.03)` }}>{children}</AbsoluteFill>;
};
/** Bomb hit: white flash, expanding fireball, then a dark smoke puff. */
const Boom: React.FC<{ at: number[]; pts: [number, number][]; size?: number }> = ({ at, pts, size = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>{at.map((a, i) => {
      const d = f - a; if (d < 0 || d > 40) return null;
      const [x, y] = pts[i % pts.length];
      const fl = d < 4 ? 1 - d / 4 : 0, fb = lin(d, 0, 10) * (1 - lin(d, 10, 26)), sm = lin(d, 6, 16) * (1 - lin(d, 26, 40));
      const r = (120 + d * 14) * size;
      return (
        <AbsoluteFill key={i} style={{ pointerEvents: 'none' }}>
          <AbsoluteFill style={{ background: `rgba(255,244,214,${0.75 * fl})`, mixBlendMode: 'screen' }} />
          <AbsoluteFill style={{ background: `radial-gradient(circle ${r}px at ${x}px ${y}px, rgba(255,240,190,${fb}) 0, rgba(255,150,40,${0.85 * fb}) 35%, rgba(200,50,10,${0.5 * fb}) 60%, rgba(0,0,0,0) 100%)`, mixBlendMode: 'screen' }} />
          <AbsoluteFill style={{ background: `radial-gradient(circle ${r * 1.3}px at ${x + d * 2}px ${y - d * 6}px, rgba(20,16,12,${0.75 * sm}) 0, rgba(20,16,12,${0.4 * sm}) 55%, rgba(0,0,0,0) 100%)` }} />
        </AbsoluteFill>
      );
    })}</>
  );
};
/** Anti-aircraft flak bursts: black puffs popping across the sky. */
const Flak: React.FC<{ n?: number; y0?: number; y1?: number; from?: number }> = ({ n = 14, y0 = 120, y1 = 900, from = 0 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {Array.from({ length: n }, (_, i) => {
        const period = 50 + Math.floor(hash01(i, 11) * 40), t0 = from + Math.floor(hash01(i, 12) * period);
        const d = ((f - t0) % period + period) % period; if (f < t0 || d > 34) return null;
        const cycle = Math.floor((f - t0) / period);
        const x = 60 + hash01(i * 7 + cycle, 13) * 960, y = y0 + hash01(i * 5 + cycle, 14) * (y1 - y0), r = 16 + d * 1.6;
        const o = d < 3 ? 1 : 1 - lin(d, 3, 34);
        return (
          <g key={i} opacity={o}>
            {d < 3 && <circle cx={x} cy={y} r={22} fill="#ffd27a" opacity={0.9} />}
            {[0, 1, 2, 3].map((j) => <circle key={j} cx={x + Math.cos(j * 1.7 + i) * r * 0.45} cy={y + Math.sin(j * 1.7 + i) * r * 0.35} r={r * (0.6 + 0.12 * j)} fill="#151210" opacity={0.55} />)}
          </g>
        );
      })}
    </svg>
  );
};
/** Rising smoke plumes + flickering fire glow along the bottom. */
const Inferno: React.FC<{ o?: number; glow?: number }> = ({ o = 1, glow = 1 }) => {
  const f = useCurrentFrame();
  const fl = 0.75 + 0.25 * Math.sin(f / 3.1) * Math.sin(f / 5.3);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: o }}>
      {Array.from({ length: 7 }, (_, i) => {
        const x = 80 + hash01(i, 21) * 920, sp = 1.4 + hash01(i, 22) * 1.4, y = 1500 - ((f * sp + hash01(i, 23) * 1400) % 1500), r = 260 + hash01(i, 24) * 220;
        return <AbsoluteFill key={i} style={{ background: `radial-gradient(circle ${r}px at ${x + 40 * Math.sin(f / 60 + i)}px ${y}px, rgba(18,14,12,0.42) 0, rgba(18,14,12,0) 100%)` }} />;
      })}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 30% at 50% 100%, rgba(255,110,30,${0.45 * fl * glow}) 0, rgba(200,60,10,${0.2 * fl * glow}) 45%, rgba(0,0,0,0) 100%)`, mixBlendMode: 'screen' }} />
    </AbsoluteFill>
  );
};

/* ───────────── characters ───────────── */
/** Name card under a character. */
const NameCard: React.FC<{ at: number; x: number; y: number; name: string; role: string; w?: number; align?: 'left' | 'center' }> = ({ at, x, y, name, role, w = 460, align = 'left' }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + 10);
  if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, opacity: k, transform: `translateY(${(1 - k) * 30}px)`, background: 'rgba(12,10,8,0.82)', borderLeft: `8px solid ${C.gold}`, padding: '12px 18px', textAlign: 'left' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 40, lineHeight: 1.05, color: '#fff', textTransform: 'uppercase' }}>{name}</div>
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 24, letterSpacing: 1.5, color: C.gold, marginTop: 4 }}>{role}</div>
    </div>
  );
};
/** Illustrated naval-officer silhouette (deliberately not a likeness): peaked cap, rim light, labelled. */
const Officer: React.FC<{ at: number; x: number; y: number; s?: number; flip?: boolean; tint?: string }> = ({ at, x, y, s = 1, flip, tint = C.gold }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + 12);
  if (k <= 0) return null;
  return (
    <svg width={420 * s} height={470 * s} viewBox="0 0 420 470" style={{ position: 'absolute', left: x, top: y, opacity: k, transform: `translateY(${(1 - k) * 40}px) scaleX(${flip ? -1 : 1})`, filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.7))' }}>
      <defs><radialGradient id={`bg${x}`} cx="50%" cy="40%" r="60%"><stop offset="0" stopColor="rgba(240,201,106,0.35)" /><stop offset="1" stopColor="rgba(0,0,0,0)" /></radialGradient></defs>
      <circle cx="210" cy="200" r="200" fill={`url(#bg${x})`} />
      <path d="M40 470 C50 370 110 330 170 318 L250 318 C310 330 370 370 380 470 Z" fill="#0d0b09" stroke={tint} strokeWidth="4" />
      <path d="M95 352 L150 338 M325 352 L270 338" stroke={tint} strokeWidth="10" strokeLinecap="round" />
      <path d="M178 290 L178 322 L242 322 L242 290 Z" fill="#0d0b09" />
      <ellipse cx="210" cy="225" rx="68" ry="82" fill="#0d0b09" stroke={tint} strokeWidth="4" />
      <path d="M128 168 C130 110 290 110 292 168 Z" fill="#0d0b09" stroke={tint} strokeWidth="4" />
      <rect x="138" y="160" width="144" height="26" rx="6" fill="#0d0b09" stroke={tint} strokeWidth="4" />
      <path d="M150 186 C175 208 245 208 270 186" fill="none" stroke={tint} strokeWidth="6" />
      <circle cx="210" cy="148" r="11" fill={tint} />
    </svg>
  );
};
const Illus: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, fontFamily: TYPE, fontWeight: 700, fontSize: 20, letterSpacing: 2, color: 'rgba(246,236,212,0.75)', opacity: lin(f, at, at + 8) }}>ILLUSTRATION · NOT A PHOTO</div>;
};
/** Framed real portrait popping in. */
const Portrait: React.FC<{ src: string; at: number; x: number; y: number; w: number; h: number; rot?: number; pos?: string }> = ({ src, at, x, y, w, h, rot = -3, pos = '50% 25%' }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + 10);
  if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, padding: 12, background: '#efe6d2', transform: `rotate(${rot}deg) scale(${1.2 - 0.2 * k})`, opacity: k, boxShadow: '0 20px 40px rgba(0,0,0,0.7)' }}>
      <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: 'grayscale(1) contrast(1.1)' }} />
    </div>
  );
};

/* ───────────── ships ───────────── */
const Ship: React.FC<{ x: number; y: number; w: number; carrier?: boolean; sunk?: number; burn?: number; name?: string }> = ({ x, y, w, carrier, sunk = 0, burn = 0, name }) => {
  const f = useCurrentFrame(); const h = w * 0.22;
  return (
    <g transform={`translate(${x},${y + sunk * h * 0.6}) rotate(${sunk * 6})`}>
      {carrier ? (
        <>
          <path d={`M0,${h * 0.45} L${w},${h * 0.45} L${w * 0.92},${h} L${w * 0.06},${h} Z`} fill="#1b1d20" stroke="#c8ccd2" strokeWidth="4" />
          <rect x={-w * 0.03} y={h * 0.3} width={w * 1.06} height={h * 0.16} fill="#2a2d31" stroke="#c8ccd2" strokeWidth="4" />
          <rect x={w * 0.62} y={0} width={w * 0.09} height={h * 0.32} fill="#2a2d31" stroke="#c8ccd2" strokeWidth="4" />
        </>
      ) : (
        <>
          <path d={`M0,${h * 0.5} L${w},${h * 0.5} L${w * 0.9},${h} L${w * 0.08},${h} Z`} fill="#1b1d20" stroke="#c8ccd2" strokeWidth="4" />
          <rect x={w * 0.3} y={h * 0.15} width={w * 0.35} height={h * 0.36} fill="#2a2d31" stroke="#c8ccd2" strokeWidth="4" />
          <rect x={w * 0.42} y={-h * 0.2} width={w * 0.07} height={h * 0.36} fill="#2a2d31" stroke="#c8ccd2" strokeWidth="4" />
        </>
      )}
      {burn > 0 && Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={w * (0.2 + 0.15 * i)} cy={h * 0.3 - 10 * Math.sin(f / 4 + i)} rx={w * 0.06} ry={h * (0.35 + 0.15 * Math.sin(f / 3 + i * 2))} fill={i % 2 ? '#ff7a1a' : '#ffc04a'} opacity={0.85 * burn} />)}
      {name && <text x={w / 2} y={h + 46} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={38} fill="#fff" stroke="#000" strokeWidth={6} paintOrder="stroke">{name}</text>}
    </g>
  );
};

/* 1 · Hook: 353 planes, the US fleet burning; why would you ever turn around? */
const S01: React.FC = () => {
  const hits = [wf(1, 'planes') - 2, wf(1, 'burning') - 2, wf(1, 'burning') + 8];
  return (
    <AbsoluteFill>
      <Shake hits={hits} amp={22}><Shot id="t01_jpview" to={end(1)} fadeIn={0} /></Shake>
      <Inferno o={0.8} />
      <Flak n={12} y0={150} y1={700} />
      <Boom at={hits} pts={[[620, 980], [380, 1040], [760, 900]]} />
      <Dim top={0.55} bottom={0.4} />
      <Counter to={353} at={wf(1, '353') - 6} dur={16} x={540} y={170} size={190} label="JAPANESE PLANES" light color={C.gold} />
      <Big text="WHY TURN AROUND?" at={wf(1, 'why') - 3} y={560} size={104} />
      <Src text="REAL PHOTO · TAKEN FROM A JAPANESE PLANE · 7 DEC 1941" />
    </AbsoluteFill>
  );
};

/* 2 · Dec 7, 1941: two waves, four battleships sunk (of eight present) */
const S02: React.FC = () => {
  const f = useCurrentFrame(); const tS = wf(2, 'sunk') - 4, tW = wf(2, 'two') - 3;
  return (
    <AbsoluteFill>
      <Shake hits={[tW, tW + 18, tS]}><Shot id="t02_wv" to={end(2)} fadeIn={0} /></Shake>
      <Inferno />
      <Particles kind="embers" n={60} o={0.9} />
      <Boom at={[tW, tW + 18]} pts={[[300, 900], [800, 860]]} size={0.8} />
      <Dim top={0.6} bottom={0.45} />
      <Big text="7 DECEMBER 1941" at={0} y={150} size={92} color={C.gold} />
      <Note text="WAVE 1 · WAVE 2" at={tW} x={330} y={290} size={44} dark />
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: lin(f, wf(2, 'four') - 8, wf(2, 'four')) }}>
        {Array.from({ length: 8 }, (_, i) => {
          const sunk = i < 4 ? ease(f, tS + i * 3, tS + i * 3 + 14) : 0;
          return <Ship key={i} x={70 + (i % 4) * 240} y={420 + Math.floor(i / 4) * 150} w={210} sunk={sunk} burn={sunk} />;
        })}
      </svg>
      {[0, 1, 2, 3].map((i) => <Mark key={i} at={tS + i * 3} x={175 + i * 240} y={445} s={110} />)}
      <Note text="8 BATTLESHIPS · 4 SUNK" at={tS + 6} x={250} y={720} size={46} dark />
      <Src text="REAL PHOTO · USS WEST VIRGINIA BURNING · 7 DEC 1941" />
    </AbsoluteFill>
  );
};

/* 3 · But the oil tanks, repair yards and submarine base are untouched; the US carriers are at sea */
const S03: React.FC = () => {
  const items: [string, string][] = [['OIL TANKS', 'oil'], ['REPAIR YARDS', 'repair'], ['SUBMARINE BASE', 'submarine']];
  return (
    <AbsoluteFill>
      <Wide src="assets/archival/harbor41.jpg" to={end(3)} fadeIn={0} z={[1.05, 1.3]} px={[0, -30]} y={560} h={560} />
      <Big text="NOT HIT" at={wf(3, 'untouched') - 3} y={150} size={110} color={C.gold} />
      {items.map(([l, w], i) => (
        <React.Fragment key={l}>
          <Note text={l} at={wf(3, w) - 3} x={150} y={290 + i * 80} size={46} dark />
          <Mark at={wf(3, 'untouched') + i * 3} x={100} y={318 + i * 80} s={70} ok />
        </React.Fragment>
      ))}
      <Stamp text="US CARRIERS: AT SEA" at={wf(3, 'carriers') - 2} x={540} y={1040} size={68} rot={-4} />
      <Src text="REAL PHOTO · PEARL HARBOR FROM THE AIR · OCT 1941" />
    </AbsoluteFill>
  );
};

/* 4 · The man who has to decide: Admiral Chuichi Nagumo (real photo) */
const S04: React.FC = () => (
  <AbsoluteFill>
    <Shot id="t04_nagumo" to={end(4)} fadeIn={0} />
    <Dim top={0.5} bottom={0.6} />
    <Stamp text="HIS DECISION" at={wf(4, 'decide') - 2} x={540} y={200} size={84} rot={-4} />
    <NameCard at={wf(4, 'admiral') - 2} x={60} y={930} name="Vice Adm. Chuichi Nagumo" role="COMMANDS THE CARRIER STRIKE FORCE" w={720} />
    <Src text="REAL PHOTO · VICE ADM. CHUICHI NAGUMO" />
  </AbsoluteFill>
);

/* 5 · Fuchida later claimed he urged a third strike; historians doubt it; Genda denied asking */
const S05: React.FC = () => {
  const tF = wf(5, 'fuchida') - 4, tG = wf(5, 'genda') - 4;
  return (
    <AbsoluteFill>
      <Shot id="t05_deck" to={end(5)} fadeIn={0} />
      <AbsoluteFill style={{ background: 'rgba(8,6,4,0.55)' }} />
      <Officer at={tF} x={20} y={190} s={1.15} />
      <Illus x={60} y={150} at={tF} />
      <NameCard at={tF + 4} x={30} y={720} name="Cmdr. Mitsuo Fuchida" role="LED THE AIR ATTACK" w={480} />
      <Note text="CLAIMED HE URGED A 3RD STRIKE" at={wf(5, 'claimed') - 2} x={30} y={860} size={30} dark />
      <Stamp text="HISTORIANS DOUBT IT" at={wf(5, 'doubt') - 2} x={300} y={560} size={52} rot={-6} />
      <Officer at={tG} x={560} y={190} s={1.15} flip tint="#c9cfd6" />
      <NameCard at={tG + 4} x={570} y={720} name="Cmdr. Minoru Genda" role="PLANNED THE ATTACK" w={480} />
      <Stamp text="DENIED ASKING" at={wf(5, 'denied') - 2} x={810} y={560} size={52} rot={5} />
      <Src text="REAL PHOTO · ABOARD A JAPANESE CARRIER · 7 DEC 1941" />
    </AbsoluteFill>
  );
};

/* 6 · Nagumo's reasons: fuel at its limit; two-thirds of losses in wave 2; a third wave lands in the dark */
const S06: React.FC = () => {
  const f = useCurrentFrame(); const tF = wf(6, 'fuel') - 3, tL = wf(6, 'twothirds') - 3, tD = wf(6, 'dark') - 6;
  const fuel = 1 - 0.88 * ease(f, tF, tF + 30), loss = 0.67 * ease(f, tL, tL + 18);
  const row = (at: number, y: number, label: string, p: number, val: string, col: string) => {
    const o = lin(f, at, at + 8); if (o <= 0) return null;
    return (
      <div style={{ position: 'absolute', left: 70, top: y, width: 940, opacity: o }}>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 32, color: '#fff', textShadow: '0 2px 8px #000', marginBottom: 8 }}>{label}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <div style={{ width: 700, height: 50, background: 'rgba(0,0,0,0.55)', border: '4px solid #e9e1cc' }}><div style={{ width: `${100 * p}%`, height: '100%', background: col }} /></div>
          <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 56, color: col, textShadow: '0 3px 10px #000' }}>{val}</div>
        </div>
      </div>
    );
  };
  const mo = lin(f, tD, tD + 10);
  return (
    <AbsoluteFill>
      <Shot id="t06_akagi" to={end(6)} fadeIn={0} />
      <Dim top={0.7} bottom={0.5} />
      <Big text="NAGUMO'S REASONS" at={0} y={140} size={80} color={C.gold} />
      {row(tF, 280, 'FUEL', fuel, fuel < 0.2 ? 'LIMIT' : '', fuel < 0.25 ? C.redHi : C.gold)}
      {row(tL, 440, 'LOSSES IN THE 2ND WAVE', loss, '2/3', C.redHi)}
      {mo > 0 && (
        <div style={{ position: 'absolute', left: 70, top: 600, opacity: mo, display: 'flex', alignItems: 'center', gap: 24 }}>
          <svg width={110} height={110} viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#e9e1cc" /><circle cx="68" cy="40" r="36" fill="#14110d" /></svg>
          <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 58, color: '#fff', textShadow: '0 3px 10px #000' }}>3RD WAVE: LANDS IN THE DARK</div>
        </div>
      )}
      <Src text="REAL PHOTO · A ZERO ON THE CARRIER AKAGI, PEARL HARBOR MISSION" />
    </AbsoluteFill>
  );
};

/* 7 · He turns for home; next morning Yamamoto backs him (real photos) */
const S07: React.FC = () => {
  const f = useCurrentFrame(); const tH = wf(7, 'home') - 6, tY = wf(7, 'yamamoto') - 6;
  const k = ease(f, tH, tH + 20);
  return (
    <AbsoluteFill>
      <Wide src="assets/archival/hitokappu.jpg" to={end(7)} fadeIn={0} z={[1.0, 1.15]} px={[30, -60]} y={600} h={520} dark={0.1} />
      <Big text="TURNS FOR HOME" at={tH} y={150} size={104} />
      <svg width={1080} height={200} style={{ position: 'absolute', left: 0, top: 290, opacity: k }}>
        <path d={`M${880 - 640 * k},100 L880,100`} stroke={C.gold} strokeWidth={16} strokeLinecap="round" />
        <path d={`M${240 + 640 * (1 - k)},100 l40,-36 M${240 + 640 * (1 - k)},100 l40,36`} stroke={C.gold} strokeWidth={16} strokeLinecap="round" />
      </svg>
      <Portrait src="assets/archival/yamamoto.jpg" at={tY} x={640} y={420} w={340} h={420} rot={4} />
      <NameCard at={tY + 4} x={470} y={850} name="Adm. Isoroku Yamamoto" role="BACKS NAGUMO" w={560} />
      <Src text="REAL PHOTO · THE STRIKE FORCE AT HITOKAPPU BAY, NOV 1941" />
    </AbsoluteFill>
  );
};

/* 8 · May 1942: the shipyard Japan ignored repairs Yorktown in 72 hours */
const S08: React.FC = () => (
  <AbsoluteFill>
    <KB src="assets/archival/harbor41.jpg" to={end(8)} fadeIn={0} z={[1.25, 1.55]} pos="40% 50%" origin="45% 50%" />
    <Dim top={0.65} bottom={0.55} />
    <Big text="MAY 1942" at={0} y={150} size={110} color={C.gold} />
    <Note text="THE YARD JAPAN IGNORED" at={wf(8, 'shipyard') - 3} x={120} y={300} size={48} dark />
    <ClockStamp at={wf(8, '72') - 6} t="72 HOURS" label="USS YORKTOWN REPAIRED" x={540} y={520} size={140} />
    <Src text="REAL PHOTO · PEARL HARBOR NAVY YARD AREA · OCT 1941" />
  </AbsoluteFill>
);

/* 9 · Days later at Midway, Nagumo loses four carriers, all four from Pearl Harbor (labelled illustration) */
const S09: React.FC = () => {
  const f = useCurrentFrame(); const tF = wf(9, 'four') - 4;
  const names = ['AKAGI', 'KAGA', 'SORYU', 'HIRYU'];
  const hits = names.map((_, i) => tF + i * 6);
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, #0f1418 0%, #1a2228 50%, #0a0d10 100%)' }}>
      <Shake hits={hits} amp={14}>
        <AbsoluteFill style={{ background: 'repeating-linear-gradient(180deg, rgba(255,255,255,0.03) 0 3px, rgba(0,0,0,0) 3px 22px)', transform: `translateY(${(f * 0.6) % 22}px)` }} />
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          {names.map((n, i) => {
            const b = lin(f, hits[i], hits[i] + 8);
            return <Ship key={n} x={i % 2 ? 560 : 70} y={420 + Math.floor(i / 2) * 260} w={450} carrier burn={b} sunk={0.4 * ease(f, hits[i] + 20, hits[i] + 60)} name={n} />;
          })}
        </svg>
        <Boom at={hits} pts={[[295, 470], [785, 470], [295, 730], [785, 730]]} size={0.7} />
      </Shake>
      <Inferno o={lin(f, tF, tF + 20)} />
      <Big text="MIDWAY · JUNE 1942" at={wf(9, 'midway') - 3} y={150} size={92} color={C.gold} />
      <Stamp text="ALL 4 HIT PEARL HARBOR" at={wf(9, 'attacked') - 2} x={540} y={1040} size={64} rot={-4} />
      <Illus x={40} y={1150} at={0} />
    </AbsoluteFill>
  );
};

/* 10 · Yamamoto later called it a great mistake; Nimitz: it would have prolonged the war two years */
const S10: React.FC = () => {
  const tN = wf(10, 'nimitz') - 6;
  return (
    <AbsoluteFill>
      <Shot id="t10_yamamoto" to={end(10)} fadeIn={0} />
      <Dim top={0.6} bottom={0.6} />
      <Stamp text="“A GREAT MISTAKE”" at={wf(10, 'mistake') - 4} x={540} y={200} size={84} rot={-4} />
      <Note text="YAMAMOTO, ON NO THIRD STRIKE" at={wf(10, 'mistake') + 4} x={200} y={300} size={32} dark />
      <Officer at={tN} x={560} y={430} s={1.05} tint="#c9cfd6" />
      <Illus x={600} y={400} at={tN} />
      <NameCard at={tN + 4} x={500} y={890} name="Adm. Chester Nimitz" role="US PACIFIC FLEET" w={520} />
      <Counter to={2} prefix="+" at={wf(10, 'prolonged') - 4} dur={8} x={270} y={480} size={220} label="YEARS OF WAR" light color={C.gold} />
      <Note text="IF THE FUEL & YARDS HAD BEEN LOST" at={wf(10, 'years') - 2} x={40} y={790} size={28} dark />
      <Src text="REAL PHOTO · ADM. ISOROKU YAMAMOTO" to={tN} />
    </AbsoluteFill>
  );
};

/* 11 · Would you have turned around? (loops back to the hook photo) */
const S11: React.FC = () => (
  <AbsoluteFill>
    <Shot id="t11_jpview" to={end(11)} fadeIn={0} />
    <Inferno o={0.7} />
    <Flak n={10} y0={150} y1={700} />
    <Dim top={0.55} bottom={0.4} />
    <Big text="WOULD YOU HAVE TURNED AROUND?" at={wf(11, 'would') - 3} y={260} size={96} />
    <Src text="REAL PHOTO · TAKEN FROM A JAPANESE PLANE · 7 DEC 1941" />
  </AbsoluteFill>
);

export const SCENE_COMPS: React.FC[] = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11];
