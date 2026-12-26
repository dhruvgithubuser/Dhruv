import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { Particles } from './kit';
import maps from './data/maps.json';
import { Shake } from './vfx';
import { C, H, HEAD, SANS, SCENES, SERIF, TYPE, W, ease, hash01, lin, pf, wf } from './theme';

/*
 * "America Bought an Empire for $20 Million" (1898) - cinematic documentary Short.
 * e* shots are dramatized reconstructions (labelled on screen) turned into moving shots; archival photos and
 * lithographs are kept in motion and labelled; maps and figures are motion graphics.
 */

// length (s) of each parallax clip, as rendered by scripts/parallax.py
const CLIP_S: Record<string, number> = {
  e02_fleet: 8, e03_paris: 9, e05_rebels: 8, e06_chair: 8, e07_manila: 8, e08_battle: 8, e09_dawn: 9,
};
const GRADE = 'saturate(0.55) sepia(0.28) contrast(1.1) brightness(0.95)';

/** One moving shot, from scene-local frame `from` to `to`; stretched to fit, with a short dissolve in. */
const Shot: React.FC<{ name: string; from: number; to: number; fadeIn?: number }> = ({ name, from, to, fadeIn = 8 }) => {
  const dur = Math.max(1, to - from);
  const rate = Math.min(1.6, Math.max(0.45, ((CLIP_S[name] ?? 5) * 30) / dur));
  return (
    <Sequence from={from} durationInFrames={dur} layout="none">
      <ShotInner name={name} rate={rate} fadeIn={fadeIn} />
    </Sequence>
  );
};
const ShotInner: React.FC<{ name: string; rate: number; fadeIn: number }> = ({ name, rate, fadeIn }) => {
  const f = useCurrentFrame();
  const arch = name.startsWith('a');
  return (
    <AbsoluteFill style={{ opacity: fadeIn ? lin(f, 0, fadeIn) : 1 }}>
      <OffthreadVideo src={staticFile(`assets/clips/${name}.mp4`)} playbackRate={rate} muted style={{ width: W, height: H, objectFit: 'cover', filter: arch ? 'contrast(1.08)' : GRADE }} />
      <Label text={arch ? 'PERIOD IMAGE' : 'DRAMATIZED RECONSTRUCTION'} />
    </AbsoluteFill>
  );
};
const Label: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: 'absolute', left: 40, bottom: 330, fontFamily: TYPE, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: 'rgba(246,236,212,0.55)' }}>{text}</div>
);

/** Location / date slate, typed on, top-left. */
const Slate: React.FC<{ at: number; place: string; date: string; out?: number }> = ({ at, place, date, out }) => {
  const f = useCurrentFrame();
  const o = lin(f, at, at + 6) * (out ? 1 - lin(f, out - 8, out) : 1);
  if (o <= 0) return null;
  const n = Math.floor(lin(f, at, at + 18) * place.length);
  return (
    <div style={{ position: 'absolute', left: 56, top: 190, opacity: o }}>
      <div style={{ width: 70, height: 6, background: C.redHi, marginBottom: 14, transform: `scaleX(${lin(f, at, at + 10)})`, transformOrigin: 'left' }} />
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 64, letterSpacing: 2, color: '#f6ecd4', textShadow: '0 4px 16px rgba(0,0,0,0.9)' }}>{place.slice(0, n)}</div>
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 34, letterSpacing: 4, color: C.gold, textShadow: '0 3px 10px #000', opacity: lin(f, at + 14, at + 22) }}>{date}</div>
    </div>
  );
};

/** Bright muzzle flashes / distant gunfire twinkles at fixed points. */
const Flashes: React.FC<{ pts: [number, number][]; seed?: number; every?: number }> = ({ pts, seed = 3, every = 23 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
      {pts.map(([x, y], i) => {
        const ph = (f + Math.floor(hash01(i, seed) * every)) % every;
        const o = ph < 3 ? 1 - ph / 3 : 0;
        return <circle key={i} cx={x} cy={y} r={26 + 20 * hash01(i, seed + 1)} fill="url(#muzzle)" opacity={o} />;
      })}
      <defs><radialGradient id="muzzle"><stop offset="0" stopColor="#fff7d6" /><stop offset="0.4" stopColor="#ffc35a" /><stop offset="1" stopColor="#ff7a1a" stopOpacity="0" /></radialGradient></defs>
    </svg>
  );
};

/** Drifting smoke / dust haze. */
const Haze: React.FC<{ color?: string; o?: number; y?: number }> = ({ color = '200,190,170', o = 0.35, y = 1100 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: o }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: -400 + ((f * (0.8 + i * 0.4) + i * 500) % 1900), top: y - 300 + i * 220, width: 1100, height: 520, borderRadius: '50%', background: `radial-gradient(ellipse, rgba(${color},0.55), rgba(${color},0) 70%)`, filter: 'blur(20px)' }} />
      ))}
    </AbsoluteFill>
  );
};

/** Full-frame flash (shell burst). */
const Flash: React.FC<{ at: number; color?: string }> = ({ at, color = '255,214,150' }) => {
  const f = useCurrentFrame(); const t = f - at;
  if (t < 0 || t > 16) return null;
  return <AbsoluteFill style={{ background: `rgba(${color},${0.75 * (1 - t / 16)})`, mixBlendMode: 'screen' }} />;
};

const Dim: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.55, bottom = 0.65 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,${top}) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 55%, rgba(0,0,0,${bottom}) 100%)` }} />
);

const end = (n: number) => SCENES[n - 1].frames + 12;

/** Rubber stamp verdict (LEGEND / DISPUTED / TRUE). */
const Verdict: React.FC<{ at: number; text: string; color?: string; x?: number; y?: number; rot?: number; out?: number }> = ({ at, text, color = C.redHi, x = 540, y = 330, rot = -8, out }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out)) return null;
  const k = ease(f, at, at + 7);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${1.6 - 0.6 * k})`, opacity: Math.min(1, k * 1.6), border: `9px solid ${color}`, padding: '6px 34px', fontFamily: HEAD, fontWeight: 700, fontSize: 92, letterSpacing: 6, color, background: 'rgba(14,10,6,0.55)', boxShadow: '0 10px 30px rgba(0,0,0,0.6)', whiteSpace: 'nowrap' }}>{text}</div>
  );
};

/** Kit list chips that slide in on spoken words, right side. */
const Chips: React.FC<{ items: { at: number; t: string }[]; top?: number; out?: number }> = ({ items, top = 190, out }) => {
  const f = useCurrentFrame();
  if (out !== undefined && f >= out) return null;
  return (
    <div style={{ position: 'absolute', right: 50, top, opacity: out !== undefined ? 1 - lin(f, out - 6, out) : 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 14 }}>
      {items.map((x, i) => f < x.at ? null : (
        <div key={i} style={{ background: 'rgba(14,10,6,0.82)', border: `3px solid ${C.gold}`, padding: '6px 18px', fontFamily: HEAD, fontWeight: 700, fontSize: 44, color: '#f6ecd4', letterSpacing: 2, transform: `translateX(${40 * (1 - lin(f, x.at, x.at + 6))}px)`, opacity: lin(f, x.at, x.at + 6) }}>{x.t}</div>
      ))}
    </div>
  );
};

/** Big number that counts up. */
const Count: React.FC<{ at: number; to: number; label: string; dur?: number; suffix?: string }> = ({ at, to, label, dur = 40, suffix = '' }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const v = Math.round(to * ease(f, at, at + dur));
  return (
    <div style={{ position: 'absolute', right: 50, top: 190, textAlign: 'right', opacity: lin(f, at, at + 6) }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 170, lineHeight: 1, color: '#fff', textShadow: '0 8px 24px #000' }}>{v.toLocaleString('en-US')}{suffix}</div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 50, color: C.gold, letterSpacing: 4, textShadow: '0 4px 12px #000' }}>{label}</div>
    </div>
  );
};

/** A small typed document card (newspaper / warrant). */
const Doc: React.FC<{ at: number; title: string; lines: string[]; stamp?: { at: number; t: string }; y?: number }> = ({ at, title, lines, stamp, y = 230 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = ease(f, at, at + 10);
  return (
    <div style={{ position: 'absolute', left: 90, right: 90, top: y, transform: `translateY(${40 * (1 - k)}px) rotate(-2deg)`, opacity: k, background: '#efe4c8', padding: '26px 34px', boxShadow: '0 18px 40px rgba(0,0,0,0.7)' }}>
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 46, color: '#2a2117', borderBottom: '3px double #2a2117', paddingBottom: 8 }}>{title}</div>
      {lines.map((l, i) => <div key={i} style={{ fontFamily: TYPE, fontSize: 28, color: '#3a2c1c', marginTop: 10, lineHeight: 1.35, opacity: lin(f, at + 8 + i * 6, at + 14 + i * 6) }}>{l}</div>)}
      {stamp && f >= stamp.at && <div style={{ position: 'absolute', right: 26, bottom: 18, transform: `rotate(-10deg) scale(${1.5 - 0.5 * ease(f, stamp.at, stamp.at + 7)})`, border: `7px solid ${C.redHi}`, color: C.redHi, fontFamily: HEAD, fontWeight: 700, fontSize: 56, padding: '0 18px', letterSpacing: 4 }}>{stamp.t}</div>}
    </div>
  );
};

/* ───────────── scenes ───────────── */

/** A real archival photograph as a framed print. */
const Print: React.FC<{ src: string; at: number; out?: number; y?: number; w?: number; h?: number; rot?: number; label: string; pos?: string }> = ({ src, at, out, y = 520, w = 560, h = 660, rot = -3, label, pos = '50% 30%' }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < at || (out !== undefined && f >= out)) return null;
  const k = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 160 } });
  const o = Math.min(1, k * 1.5) * (out !== undefined ? 1 - lin(f, out - 6, out) : 1);
  return (
    <div style={{ position: 'absolute', left: (W - w) / 2, top: y, width: w, opacity: o, transform: `rotate(${rot + (1 - k) * 8}deg) scale(${1.15 - 0.15 * k})`, background: '#f4eedf', padding: 16, paddingBottom: 70, boxShadow: '0 30px 60px rgba(0,0,0,0.8)' }}>
      <div style={{ width: w - 32, height: h, overflow: 'hidden', background: '#111' }}>
        <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: 'grayscale(1) sepia(0.2) contrast(1.08)', transform: `scale(${1 + 0.05 * lin(f, at, at + 150)})` }} />
      </div>
      <div style={{ position: 'absolute', left: 22, right: 18, bottom: 20, fontFamily: TYPE, fontWeight: 700, fontSize: 28, color: C.ink, textAlign: 'center' }}>{label}</div>
      <div style={{ position: 'absolute', right: -14, top: -18, background: C.red, color: '#fff', fontFamily: HEAD, fontWeight: 700, fontSize: 30, padding: '4px 16px', letterSpacing: 2, transform: 'rotate(6deg)' }}>REAL PHOTO</div>
    </div>
  );
};

/* ───────────── motion graphics for 1898 ───────────── */
type Pt = [number, number];
const MAPS = maps as unknown as { ph: { lon0: number; lon1: number; lat0: number; lat1: number; W: number; H: number; d: string }; world: { lon0: number; lon1: number; lat0: number; lat1: number; W: number; H: number; d: string } };
const geo = (m: { lon0: number; lon1: number; lat0: number; lat1: number; W: number; H: number }) => (lon: number, lat: number): Pt => [((lon - m.lon0) / (m.lon1 - m.lon0)) * m.W, ((m.lat1 - lat) / (m.lat1 - m.lat0)) * m.H];
const BRONZE = '#b08a4e', NAVY = '#0c1420';

/** The hook as a headline, fully visible on frame 0 (matches the YouTube title). */
const HookTitle: React.FC<{ out: number }> = ({ out }) => {
  const f = useCurrentFrame();
  if (f >= out) return null;
  const o = 1 - lin(f, out - 8, out);
  return (
    <div style={{ position: 'absolute', left: 30, right: 30, top: 150, opacity: o, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 82, lineHeight: 1.02, color: '#fff', textShadow: '0 6px 0 #000, 0 10px 30px rgba(0,0,0,0.9)', whiteSpace: 'nowrap' }}>AMERICA BOUGHT AN EMPIRE</div>
      <div style={{ display: 'inline-block', marginTop: 14, background: 'rgba(120,16,12,0.92)', border: `5px solid ${C.gold}`, padding: '4px 28px', fontFamily: HEAD, fontWeight: 700, fontSize: 96, color: '#fff', whiteSpace: 'nowrap' }}>FOR $20 MILLION</div>
      <div style={{ marginTop: 16, fontFamily: TYPE, fontWeight: 700, fontSize: 32, letterSpacing: 4, color: C.gold, textShadow: '0 3px 10px #000' }}>THE PHILIPPINES · 1898</div>
    </div>
  );
};

/** Key-phrase banner that fits its text to the frame width. */
const Banner: React.FC<{ at: number; text: string; out?: number; y?: number; color?: string; rot?: number }> = ({ at, text, out, y = 1080, color = C.redHi, rot = -4 }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out)) return null;
  const k = ease(f, at, at + 7);
  const size = Math.min(96, Math.floor(940 / (text.length * 0.5)));
  return (
    <div style={{ position: 'absolute', left: 540, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${1.4 - 0.4 * k})`, opacity: Math.min(1, k * 1.6) * (out !== undefined ? 1 - lin(f, out - 6, out) : 1), border: `8px solid ${color}`, padding: '6px 28px', fontFamily: HEAD, fontWeight: 700, fontSize: size, letterSpacing: 4, color, background: 'rgba(14,10,6,0.72)', boxShadow: '0 10px 30px rgba(0,0,0,0.6)', whiteSpace: 'nowrap' }}>{text}</div>
  );
};

/** $20,000,000 counting up. */
const Money: React.FC<{ at: number; y?: number; label?: string; out?: number; dur?: number }> = ({ at, y = 760, label, out, dur = 24 }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out)) return null;
  const v = Math.round(20000000 * ease(f, at, at + dur));
  const o = lin(f, at, at + 5) * (out !== undefined ? 1 - lin(f, out - 10, out) : 1);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', opacity: o, transform: `scale(${1.15 - 0.15 * ease(f, at, at + 10)})` }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 170, lineHeight: 1, color: '#d63a2a', WebkitTextStroke: '4px #120604', textShadow: '0 0 40px rgba(214,58,42,0.55), 0 10px 0 #000' }}>${v.toLocaleString('en-US')}</div>
      {label && <div style={{ marginTop: 10, fontFamily: TYPE, fontWeight: 700, fontSize: 34, letterSpacing: 5, color: C.gold, textShadow: '0 3px 10px #000' }}>{label}</div>}
    </div>
  );
};

/** Dark historical map of the Philippine Islands, Manila pin, slow push. */
export const PHMap: React.FC<{ glow?: number; tint?: string; push?: number }> = ({ glow = 0, tint = BRONZE, push = 0.08 }) => {
  const f = useCurrentFrame();
  const P = geo(MAPS.ph); const [mx, my] = P(120.98, 14.6);
  const s = 1 + push * lin(f, 0, 300);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 55% 45%, #16222f 0%, ${NAVY} 70%)` }}>
      <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `${mx}px ${my}px` }}>
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          {Array.from({ length: 14 }, (_, i) => <line key={`a${i}`} x1={0} y1={i * 140} x2={1080} y2={i * 140} stroke="rgba(176,138,78,0.12)" strokeWidth={2} />)}
          {Array.from({ length: 9 }, (_, i) => <line key={`b${i}`} x1={i * 135} y1={0} x2={i * 135} y2={1920} stroke="rgba(176,138,78,0.12)" strokeWidth={2} />)}
          <path d={MAPS.ph.d} fill={tint} fillOpacity={0.55 + 0.35 * glow} stroke="#e9d3a0" strokeWidth={2.5} fillRule="evenodd" style={{ filter: glow ? `drop-shadow(0 0 ${18 * glow}px rgba(233,211,160,0.7))` : undefined }} />
          <circle cx={mx} cy={my} r={14 + 6 * Math.sin(f / 6)} fill="none" stroke="#f0c96a" strokeWidth={4} />
          <circle cx={mx} cy={my} r={8} fill="#f0c96a" />
          <text x={mx - 26} y={my + 10} textAnchor="end" fontFamily={HEAD} fontWeight={700} fontSize={40} fill="#f6ecd4" stroke="#0c1420" strokeWidth={8} paintOrder="stroke">MANILA</text>
          <text x={P(121.3, 17.6)[0] + 40} y={P(121.3, 17.6)[1]} fontFamily={TYPE} fontWeight={700} fontSize={30} letterSpacing={6} fill="rgba(246,236,212,0.75)">LUZON</text>
          <text x={P(124.3, 6.4)[0]} y={P(124.3, 6.4)[1]} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={30} letterSpacing={6} fill="rgba(246,236,212,0.75)">MINDANAO</text>
        </svg>
      </AbsoluteFill>
      <Img src={staticFile('assets/backgrounds/paper.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.12, mixBlendMode: 'overlay' }} />
    </AbsoluteFill>
  );
};

/** World strip: arcs from Spain to the three cessions, drawn in turn. */
const PLACE: Record<string, [number, number, string]> = { spain: [-3.7, 40.4, 'SPAIN'], pr: [-66.5, 18.2, 'PUERTO RICO'], guam: [144.8, 13.4, 'GUAM'], ph: [121.0, 14.6, 'THE PHILIPPINES'] };
const WorldStrip: React.FC<{ at: number[]; y?: number }> = ({ at, y = 640 }) => {
  const f = useCurrentFrame();
  const P = geo(MAPS.world);
  const [sx, sy] = P(PLACE.spain[0], PLACE.spain[1]);
  const keys = ['ph', 'pr', 'guam'];
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1080, height: 360, opacity: lin(f, at[0] - 10, at[0]) }}>
      <svg width={1080} height={360} style={{ overflow: 'visible' }}>
        <rect x={0} y={0} width={1080} height={360} fill="rgba(12,20,32,0.85)" stroke={BRONZE} strokeWidth={3} />
        <path d={MAPS.world.d} fill="rgba(176,138,78,0.55)" stroke="#e9d3a0" strokeWidth={1.2} fillRule="evenodd" />
        <circle cx={sx} cy={sy} r={10} fill="#c0392b" stroke="#fff" strokeWidth={3} />
        <text x={sx} y={sy - 18} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={26} fill="#f6ecd4" stroke="#0c1420" strokeWidth={6} paintOrder="stroke">SPAIN</text>
        {keys.map((k, i) => {
          const [lo, la, name] = PLACE[k]; const [x, yy] = P(lo, la);
          const t = ease(f, at[i], at[i] + 16);
          const mx = (sx + x) / 2, my = Math.min(sy, yy) - 120;
          const len = 1400;
          return (
            <g key={k} opacity={t > 0 ? 1 : 0}>
              <path d={`M${sx},${sy} Q${mx},${my} ${x},${yy}`} fill="none" stroke="#f0c96a" strokeWidth={5} strokeDasharray={`${len * t} ${len}`} />
              <circle cx={x} cy={yy} r={9 + 5 * t} fill="#4a74a8" stroke="#fff" strokeWidth={3} opacity={t} />
              <text x={x} y={yy + 40} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={k === 'ph' ? 30 : 26} fill="#fff" stroke="#0c1420" strokeWidth={6} paintOrder="stroke" opacity={t}>{name}</text>
            </g>
          );
        })}
        <text x={14} y={350} fontFamily={TYPE} fontWeight={700} fontSize={18} fill="rgba(246,236,212,0.6)">CEDED BY SPAIN TO THE UNITED STATES · TREATY OF PARIS, 1898</text>
      </svg>
    </div>
  );
};

/** An archival photo kept in motion: blurred fill, slow push/pan, flicker, drifting smoke; labelled. */
const Archive: React.FC<{ src: string; label: string; from: number; to: number; pan?: number; pos?: string }> = ({ src, label, from, to, pan = 1, pos = '50% 50%' }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const t = lin(f, from, to); const o = lin(f, from, from + 8);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Img src={staticFile(src)} style={{ position: 'absolute', inset: -80, width: W + 160, height: H + 160, objectFit: 'cover', filter: 'blur(28px) brightness(0.4) grayscale(1) sepia(0.4)' }} />
      <div style={{ position: 'absolute', left: 40, right: 40, top: 430, height: 820, overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,0.8)', border: '10px solid #efe6d2' }}>
        <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: `grayscale(1) sepia(0.35) contrast(1.12) brightness(${0.96 + 0.04 * hash01(f, 3)})`, transform: `scale(${1.08 + 0.12 * t}) translateX(${pan * (-20 + 40 * t)}px)` }} />
        <div style={{ position: 'absolute', left: 16, bottom: 12, fontFamily: TYPE, fontWeight: 700, fontSize: 22, letterSpacing: 2, color: '#f6ecd4', background: 'rgba(0,0,0,0.55)', padding: '4px 10px' }}>{label}</div>
      </div>
    </AbsoluteFill>
  );
};

/** The Philippine flag (sun and three stars), waving; rises to fill the frame. */
const PHFlag: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = ease(f, at, at + 26);
  const wave = (x: number) => 26 * Math.sin(x / 120 - f / 7);
  const top = (y0: number) => Array.from({ length: 28 }, (_, i) => { const x = i * 40; return `${i ? 'L' : 'M'}${x},${y0 + wave(x)}`; }).join('');
  const band = (y0: number, y1: number, fill: string) => <path d={`${top(y0)} ${Array.from({ length: 28 }, (_, j) => { const x = (27 - j) * 40; return `L${x},${y1 + wave(x)}`; }).join('')} Z`} fill={fill} />;
  const sx = 300, sy = 960;
  return (
    <AbsoluteFill style={{ opacity: k, transform: `translateY(${(1 - k) * 300}px)` }}>
      <svg width={1080} height={1920}>
        {band(-40, 960, '#0038a8')}
        {band(960, 1960, '#ce1126')}
        <path d={`M0,${-40 + wave(0)} L${620},${960 + wave(620)} L0,${1960 + wave(0)} Z`} fill="#fcfcfc" />
        <g transform={`translate(${sx},${sy + wave(sx)})`}>
          {Array.from({ length: 8 }, (_, i) => <path key={i} d="M-14,-70 L0,-150 L14,-70 Z" fill="#fcd116" transform={`rotate(${i * 45})`} />)}
          <circle r={62} fill="#fcd116" />
        </g>
        {[[70, 110], [70, 1810], [500, 960]].map(([x, y], i) => <path key={i} transform={`translate(${x},${y + wave(x)}) scale(1.7)`} d="M0,-20 L5.9,-8.1 L19,-6.2 L9.5,3.1 L11.8,16.2 L0,10 L-11.8,16.2 L-9.5,3.1 L-19,-6.2 L-5.9,-8.1 Z" fill="#fcd116" />)}
      </svg>
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.25), rgba(255,255,255,0.08) 40%, rgba(0,0,0,0.25))', mixBlendMode: 'multiply' }} />
    </AbsoluteFill>
  );
};

/** Channel end card. */
const EndCard: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = ease(f, at, at + 14);
  return (
    <AbsoluteFill style={{ background: `rgba(8,6,4,${0.86 * k})`, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ opacity: k, transform: `scale(${0.94 + 0.06 * k})`, textAlign: 'center' }}>
        <div style={{ width: 140, height: 8, background: C.redHi, margin: '0 auto 26px' }} />
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 112, letterSpacing: 10, color: '#f6ecd4', lineHeight: 1 }}>BURIED</div>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 112, letterSpacing: 10, color: C.gold, lineHeight: 1 }}>CHRONICLES</div>
        <div style={{ marginTop: 26, fontFamily: TYPE, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: 'rgba(246,236,212,0.75)' }}>THE HISTORY THEY DIDN'T TEACH</div>
      </div>
    </AbsoluteFill>
  );
};

// S01 hook: the islands, Spain, America, $20 million.
const S01: React.FC = () => {
  const f = useCurrentFrame();
  const ind = wf(1, 'independence'), sp = wf(1, 'spain'), am = wf(1, 'america'), mo = wf(1, '20'), wh = wf(1, 'why');
  const tint = f < sp ? '#c9a24f' : f < am ? '#a0281f' : '#2f5a8f';
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shake hits={[0, mo]} amp={12}>
        <PHMap glow={lin(f, ind, ind + 10) * (1 - lin(f, sp, sp + 10)) + lin(f, am, am + 10)} tint={tint} />
      </Shake>
      <HookTitle out={wh} />
      <Chips top={1520} items={[{ at: ind, t: 'INDEPENDENCE · 12 JUNE 1898' }]} out={sp} />
      <Money at={mo} y={560} out={end(1) + 4} />
      <Banner at={wh} text="WHY?" y={920} />
      <Haze color="60,50,40" o={0.3} y={1500} />
    </AbsoluteFill>
  );
};

// S02 the war: Manila Bay, 1 May 1898.
const S02: React.FC = () => {
  const dw = wf(2, 'dewey'), de = wf(2, 'destroyed');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shake hits={[de]} amp={10}>
        <Shot name="e02_fleet" from={0} to={dw + 6} />
        <Archive src="assets/archival/manilabay2.jpg" label="BATTLE OF MANILA BAY · LITHOGRAPH, 1899" from={dw} to={end(2)} />
        <Flashes pts={[[260, 1000], [620, 960], [860, 1040]]} every={18} />
        <Haze color="200,195,185" o={0.3} y={1100} />
      </Shake>
      <Dim />
      <Slate at={4} place="1898" date="THE SPANISH-AMERICAN WAR" out={dw} />
      <Chips top={190} items={[{ at: wf(2, 'may'), t: '1 MAY 1898' }, { at: dw, t: 'COMMODORE GEORGE DEWEY' }]} />
    </AbsoluteFill>
  );
};

/** The treaty as a motion graphic (real title and date only; ruled lines, no invented text); the seal stamps at `seal`. */
const TreatyDoc: React.FC<{ at: number; seal: number }> = ({ at, seal }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = ease(f, at, at + 14); const sk = ease(f, seal, seal + 6);
  return (
    <div style={{ position: 'absolute', left: 120, top: 1000, width: 840, height: 600, background: 'linear-gradient(160deg, #efe3c4, #d6c396)', transform: `translateY(${(1 - k) * 500}px) rotate(${-5 + 2 * k}deg) scale(${1 + 0.04 * lin(f, at, at + 240)})`, opacity: k, boxShadow: '0 40px 80px rgba(0,0,0,0.85)', padding: '48px 56px' }}>
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 58, color: '#2a2117', textAlign: 'center', borderBottom: '3px double #2a2117', paddingBottom: 12 }}>TREATY OF PARIS</div>
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 30, color: '#4a3a28', textAlign: 'center', marginTop: 14, letterSpacing: 4 }}>10 DECEMBER 1898</div>
      {Array.from({ length: 7 }, (_, i) => <div key={i} style={{ height: 10, background: 'rgba(60,45,30,0.22)', marginTop: i ? 22 : 36, width: `${lin(f, at + 6 + i * 3, at + 14 + i * 3) * (88 - (i % 3) * 9)}%` }} />)}
      {f >= seal && <div style={{ position: 'absolute', right: 70, bottom: 50, width: 140, height: 140, borderRadius: '50%', background: 'radial-gradient(circle at 40% 35%, #d2382a, #7a120c)', boxShadow: '0 6px 14px rgba(0,0,0,0.5)', transform: `scale(${1.8 - 0.8 * sk})`, opacity: Math.min(1, sk * 2) }} />}
    </div>
  );
};

// S03 the deal: Paris, the treaty, the cessions, $20 million to Spain.
const S03: React.FC = () => {
  const f = useCurrentFrame();
  const tr = wf(3, 'treaty'), ga = wf(3, 'gave'), pa = wf(3, 'paid');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shot name="e03_paris" from={0} to={ga + 6} />
      {f >= ga - 4 && f < pa && <AbsoluteFill style={{ background: NAVY, opacity: lin(f, ga - 4, ga + 4) }}><Img src={staticFile('assets/backgrounds/paper.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.1 }} /></AbsoluteFill>}
      {f >= ga - 4 && f < pa + 6 && <WorldStrip at={[wf(3, 'philippines'), wf(3, 'puerto'), wf(3, 'guam')]} y={760} />}
      {f >= pa - 2 && <AbsoluteFill style={{ opacity: lin(f, pa - 2, pa + 6) }}><Shot name="e03_paris" from={pa - 2} to={end(3)} fadeIn={0} /><AbsoluteFill style={{ background: 'rgba(8,6,4,0.55)' }} /></AbsoluteFill>}
      <TreatyDoc at={pa - 2} seal={pa + 14} />
      <Dim />
      <Slate at={4} place="PARIS" date="10 DECEMBER 1898" out={ga} />
      <Banner at={tr} out={ga} text="TREATY OF PARIS" y={1080} color={C.gold} />
      <Banner at={wf(3, 'philippines')} out={pa} text="THE PHILIPPINES" y={560} color={C.gold} />
      <Money at={pa + 4} y={560} label="PAID BY AMERICA TO SPAIN" />
    </AbsoluteFill>
  );
};

// S04 the missing voice: the revolution, Aguinaldo, the empty chair.
const S04: React.FC = () => {
  const em = wf(4, 'emilio'), dc = wf(4, 'declared'), ye = wf(4, 'yet');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shot name="e05_rebels" from={0} to={em + 6} />
      <Archive src="assets/archival/aguinaldo.jpg" label="EMILIO AGUINALDO · ARCHIVAL PHOTO" from={em} to={dc} pos="50% 25%" pan={0} />
      <Archive src="assets/archival/declaration.jpg" label="ACT OF THE DECLARATION OF INDEPENDENCE · 1898" from={dc} to={ye + 4} pan={-1} />
      <Shot name="e06_chair" from={ye} to={end(4)} />
      <Dim />
      <Chips top={190} items={[{ at: wf(4, '1896'), t: 'REVOLUTION SINCE 1896' }]} out={em} />
      <Banner at={wf(4, 'no')} text="NO FILIPINO REPRESENTATIVES" y={1080} />
    </AbsoluteFill>
  );
};

// S05 the consequence: 4 February 1899, the war.
const S05: React.FC = () => {
  const fe = wf(5, 'february'), fi = wf(5, 'fighting'), wa = wf(5, 'war');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shake hits={[fi, fi + 9]} amp={16}>
        <Shot name="e07_manila" from={0} to={fi + 6} />
        <Shot name="e08_battle" from={fi} to={wa + 6} />
        <Archive src="assets/archival/manila1899.jpg" label="AMERICAN TROOPS NEAR MANILA · 1899" from={wa} to={end(5)} />
        <Haze color="70,62,54" o={0.38} y={1000} />
      </Shake>
      <Flash at={fi} />
      <Dim />
      <Slate at={fe - 4} place="MANILA" date="4 FEBRUARY 1899" out={wa} />
      <Chips top={190} items={[{ at: wf(5, 'hundreds'), t: 'FILIPINO CIVILIAN DEATHS: 200,000–250,000' }, { at: wf(5, 'lives'), t: 'US DEATHS: OVER 4,000' }]} />
    </AbsoluteFill>
  );
};

// S06 the ending: money, empire, freedom; the flag; the end card.
const S06: React.FC = () => {
  const sp = wf(6, 'spain'), am = wf(6, 'america'), ph = wf(6, 'philippines'), fr = wf(6, 'free');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shot name="e09_dawn" from={0} to={end(6) + 90} />
      <Dim />
      <Money at={0} dur={1} y={700} out={ph} label="TO SPAIN" />
      <Banner at={am} out={ph} text="A NEW EMPIRE" y={1080} color={C.gold} />
      <Slate at={ph} place="4 JULY 1946" date="INDEPENDENCE" out={fr + 6} />
      <PHFlag at={fr - 6} />
      <EndCard at={fr + 26} />
    </AbsoluteFill>
  );
};

export const SCENE_COMPS = [S01, S02, S03, S04, S05, S06];
