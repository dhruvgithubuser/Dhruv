import React from 'react';
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { C, H, HEAD, SERIF, TYPE, W, ease, hash01, lin } from './theme';
import photos from './data/photos.json';

/*
 * Netflix-style kit for 9:16 Shorts. Every image is a REAL photo (IWM / Army Film & Photographic Unit, Bundesarchiv,
 * present-day CC photos), credited on screen. The editing grammar copies what CapCut / Premiere editors do by hand:
 *  - Ken Burns drift on every still, a slow "dolly" zoom on the hold
 *  - PUNCH zoom on key words (scale spike 1 -> 1.14 in 3 frames, eases back over ~12)
 *  - WHIP pan between shots (horizontal motion blur + slide), FLASH cuts, a GLITCH (RGB split) on violent beats
 *  - camera SHAKE on impacts, film grain + gate weave, teal-shadow / warm-highlight cinematic grade
 * All motion is a pure function of the frame (no randomness), so renders are repeatable.
 */

type P = { file: string; credit: string; fx?: number; fy?: number; color?: boolean; kind?: string };
export const PH = photos as Record<string, P>;

export type Move = { z0?: number; z1?: number; x0?: number; x1?: number; y0?: number; y1?: number; to?: [number, number] };
export type Trans = 'cut' | 'whip' | 'flash' | 'glitch' | 'dip';
export type Shot = { id: string; at: number; m?: Move; t?: Trans; punch?: number[] };

const GRADE_BW = 'grayscale(1) contrast(1.22) brightness(0.92)';
const GRADE_COLOR = 'saturate(0.55) contrast(1.12) brightness(0.92)';

/** CapCut-style punch zoom: returns the extra scale at frame f for punches at the given frames. */
export const punchAt = (f: number, hits: number[] = []) => {
  let s = 0;
  for (const h of hits) {
    const t = f - h;
    if (t < 0 || t > 16) continue;
    s = Math.max(s, t < 3 ? (t / 3) * 0.14 : 0.14 * Math.pow(1 - (t - 3) / 13, 2));
  }
  return s;
};
/** Camera shake offset at frame f for hits. */
export const shakeAt = (f: number, hits: number[] = [], amp = 26) => {
  let x = 0, y = 0;
  for (const h of hits) {
    const t = f - h;
    if (t < 0 || t > 14) continue;
    const a = amp * Math.pow(1 - t / 14, 2);
    x += (hash01(f, 3) - 0.5) * 2 * a; y += (hash01(f, 7) - 0.5) * 2 * a;
  }
  return { x, y };
};

const Grain: React.FC = () => {
  const f = useCurrentFrame(); const s = Math.floor(f / 2) % 8;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: 0.14, mixBlendMode: 'overlay' }}>
        <filter id={`g${s}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={s} /></filter>
        <rect width={W} height={H} filter={`url(#g${s})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Full-bleed real still with drift, punches and the cinematic grade. */
export const Still: React.FC<{ id: string; dur: number; m?: Move; punch?: number[]; shake?: number[]; tag?: boolean }> = ({ id, dur, m = {}, punch = [], shake = [], tag = true }) => {
  const f = useCurrentFrame();
  const p = PH[id];
  if (!p) return <AbsoluteFill style={{ background: '#300', color: '#fff', fontSize: 60 }}>MISSING {id}</AbsoluteFill>;
  const k = lin(f, 0, Math.max(1, dur));
  const fx = p.fx ?? 0.5, fy = p.fy ?? 0.5;
  const z = (m.z0 ?? 1.06) + ((m.z1 ?? 1.2) - (m.z0 ?? 1.06)) * k + punchAt(f, punch);
  const ox = (m.x0 ?? fx) + ((m.x1 ?? fx) - (m.x0 ?? fx)) * k;
  const oy = (m.y0 ?? fy) + ((m.y1 ?? fy) - (m.y0 ?? fy)) * k;
  const sh = shakeAt(f, shake);
  const weave = Math.sin(f * 0.8) * 0.7;
  return (
    <AbsoluteFill style={{ background: '#050505', overflow: 'hidden' }}>
      <Img src={staticFile(`assets/archival/${p.file}`)} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover', objectPosition: `${ox * 100}% ${oy * 100}%`,
        filter: p.color ? GRADE_COLOR : GRADE_BW, transform: `translate(${sh.x + (m.to ? (m.to[0] - ox) * W : 0)}px, ${sh.y + weave + (m.to ? (m.to[1] - oy) * H : 0)}px) scale(${z})`, transformOrigin: `${ox * 100}% ${oy * 100}%` }} />
      {/* teal shadows / warm highlights, then vignette */}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(10,40,48,0.35), rgba(0,0,0,0) 40%, rgba(70,40,10,0.18) 75%, rgba(0,0,0,0.55))', mixBlendMode: 'multiply' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 85% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.7) 100%)' }} />
      <Grain />
      {tag && <Credit text={p.credit} kind={p.kind} />}
    </AbsoluteFill>
  );
};

export const Credit: React.FC<{ text: string; kind?: string }> = ({ text, kind = 'REAL PHOTO' }) => (
  <div style={{ position: 'absolute', left: 36, top: 150, right: 36, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
    <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: '#fff', background: C.redHi, padding: '2px 12px' }}>{kind}</div>
    <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 21, letterSpacing: 1.5, color: 'rgba(246,236,212,0.92)', background: 'rgba(0,0,0,0.55)', padding: '3px 10px' }}>{text}</div>
  </div>
);

/** Transition overlay at the start of a shot (frame 0 of the shot). */
const TransIn: React.FC<{ t: Trans }> = ({ t }) => {
  const f = useCurrentFrame();
  if (t === 'flash' && f < 6) return <AbsoluteFill style={{ background: `rgba(255,248,230,${0.9 * (1 - f / 6)})` }} />;
  if (t === 'dip' && f < 8) return <AbsoluteFill style={{ background: `rgba(0,0,0,${1 - f / 8})` }} />;
  return null;
};
const WhipWrap: React.FC<{ t: Trans; children: React.ReactNode }> = ({ t, children }) => {
  const f = useCurrentFrame();
  if (t === 'whip' && f < 7) {
    const k = 1 - ease(f, 0, 7);
    return <AbsoluteFill style={{ transform: `translateX(${k * 420}px)`, filter: `blur(${k * 26}px)` }}>{children}</AbsoluteFill>;
  }
  if (t === 'glitch' && f < 10) {
    const on = f % 3 !== 2; const dx = on ? (hash01(f, 11) - 0.5) * 40 : 0;
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ transform: `translateX(${dx}px)` }}>{children}</AbsoluteFill>
        <AbsoluteFill style={{ transform: `translateX(${-dx * 0.8 + 12}px)`, mixBlendMode: 'screen', opacity: 0.45, filter: 'sepia(1) hue-rotate(-50deg) saturate(6)' }}>{children}</AbsoluteFill>
        <AbsoluteFill style={{ top: 300 + hash01(f, 5) * 1200, height: 60, background: 'rgba(255,255,255,0.12)' }} />
      </AbsoluteFill>
    );
  }
  return <>{children}</>;
};

/** A run of stills inside one scene, cut at local frames, each with its own transition and punches. */
export const Reel: React.FC<{ shots: Shot[]; F: number; shake?: number[] }> = ({ shots, F, shake = [] }) => (
  <>
    {shots.map((s, i) => {
      const a = s.at, b = i + 1 < shots.length ? shots[i + 1].at : F;
      const dur = Math.max(1, b - a);
      return (
        <Sequence key={i} from={a} durationInFrames={dur} layout="none">
          <WhipWrap t={s.t ?? 'cut'}><Still id={s.id} dur={dur} m={s.m} punch={(s.punch ?? []).map((p) => p - a)} shake={shake.map((p) => p - a)} /></WhipWrap>
          <TransIn t={s.t ?? 'cut'} />
        </Sequence>
      );
    })}
  </>
);

/** Cinema letterbox bars that open (or close) - the "film" look for the cold open. */
export const Letterbox: React.FC<{ open: number; close?: number; h?: number }> = ({ open, close, h = 300 }) => {
  const f = useCurrentFrame();
  const k = close !== undefined && f >= close ? ease(f, close, close + 12) : 1 - ease(f, open, open + 14);
  const bar = h * k;
  if (bar <= 0.5) return null;
  return (<><div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: bar, background: '#000' }} /><div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: bar, background: '#000' }} /></>);
};

/** Serif title card with a tracking-in animation. */
export const TitleCard: React.FC<{ at: number; out: number; kicker?: string; title: string; y?: number; size?: number }> = ({ at, out, kicker, title, y = 760, size = 110 }) => {
  const f = useCurrentFrame();
  if (f < at || f >= out) return null;
  const o = lin(f, at, at + 10) * (1 - lin(f, out - 8, out));
  const sp = 22 - 14 * ease(f, at, out);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y - 40, padding: '40px 0 46px', textAlign: 'center', opacity: o, background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,0.72) 22%, rgba(0,0,0,0.72) 78%, rgba(0,0,0,0))' }}>
      {kicker && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 30, letterSpacing: 10, color: C.gold, marginBottom: 14 }}>{kicker}</div>}
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: size, letterSpacing: sp, color: '#f4ecda', textShadow: '0 6px 30px #000', lineHeight: 1.05 }}>{title}</div>
    </div>
  );
};

/** Lower-third name card. */
export const NameCard: React.FC<{ at: number; out: number; name: string; role: string }> = ({ at, out, name, role }) => {
  const f = useCurrentFrame();
  if (f < at || f >= out) return null;
  const k = ease(f, at, at + 12); const o = 1 - lin(f, out - 8, out);
  return (
    <div style={{ position: 'absolute', left: 60, top: 900, opacity: o }}>
      <div style={{ width: 8 + 492 * k, height: 6, background: C.redHi }} />
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 70, color: '#fff', letterSpacing: 2, textShadow: '0 4px 18px #000', clipPath: `inset(0 ${100 - k * 100}% 0 0)` }}>{name}</div>
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: C.gold, textShadow: '0 3px 10px #000', opacity: lin(f, at + 8, at + 16) }}>{role}</div>
    </div>
  );
};

/** Typewriter date / time stamp. */
export const TypeStamp: React.FC<{ at: number; out: number; text: string; sub?: string; y?: number }> = ({ at, out, text, sub, y = 330 }) => {
  const f = useCurrentFrame();
  if (f < at || f >= out) return null;
  const n = Math.floor(lin(f, at, at + text.length * 1.6) * text.length);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', opacity: 1 - lin(f, out - 8, out) }}>
      <div style={{ display: 'inline-block', fontFamily: TYPE, fontWeight: 700, fontSize: 46, letterSpacing: 6, color: '#fff', background: 'rgba(0,0,0,0.55)', padding: '8px 22px' }}>{text.slice(0, n)}<span style={{ opacity: f % 16 < 8 ? 1 : 0 }}>▌</span></div>
      {sub && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 28, letterSpacing: 5, color: C.gold, marginTop: 10, opacity: lin(f, at + 20, at + 28) }}>{sub}</div>}
    </div>
  );
};

/** Big number that counts up with a punch. */
export const BigNum: React.FC<{ at: number; out: number; to: number; label: string; y?: number; color?: string; prefix?: string; suffix?: string }> = ({ at, out, to, label, y = 520, color = '#fff', prefix = '', suffix = '' }) => {
  const f = useCurrentFrame();
  if (f < at || f >= out) return null;
  const v = Math.round(to * ease(f, at, at + 18));
  const s = 1 + punchAt(f, [at + 18]) * 1.5;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', opacity: 1 - lin(f, out - 8, out), transform: `scale(${s})` }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 230, lineHeight: 0.95, color, WebkitTextStroke: '6px #000', paintOrder: 'stroke fill', textShadow: '0 10px 40px rgba(0,0,0,0.9)' }}>{prefix}{v.toLocaleString('en-US')}{suffix}</div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 52, letterSpacing: 6, color: C.gold, textShadow: '0 4px 14px #000' }}>{label}</div>
    </div>
  );
};

/** Day counter that flips. */
export const DayFlip: React.FC<{ at: number; out: number; day: number; strike?: string; month?: string; title?: string }> = ({ at, out, day, strike, month = 'SEPTEMBER 1944', title }) => {
  const f = useCurrentFrame();
  if (f < at || f >= out) return null;
  const k = ease(f, at, at + 8);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', opacity: 1 - lin(f, out - 6, out) }}>
      <div style={{ display: 'inline-block', transform: `perspective(900px) rotateX(${(1 - k) * 90}deg)`, background: '#f2ead8', padding: '6px 46px 10px', boxShadow: '0 20px 50px rgba(0,0,0,0.8)' }}>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 34, letterSpacing: 8, color: C.red }}>{month}</div>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 170, lineHeight: 1, color: C.charcoal }}>{title ?? `DAY ${day}`}</div>
        {strike && <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 40, color: C.redHi, letterSpacing: 3 }}>{strike}</div>}
      </div>
    </div>
  );
};

/** Drifting smoke over the frame (for fire beats). */
export const Smoke: React.FC<{ o?: number }> = ({ o = 0.5 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: o, mixBlendMode: 'screen' }}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: 'absolute', left: -400 + ((f * (1.2 + i * 0.5) + i * 520) % 1900), top: 1300 - i * 260 - f * 0.8, width: 1100, height: 700, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(200,190,180,0.45), rgba(0,0,0,0) 70%)', filter: 'blur(30px)' }} />
      ))}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 120% 50% at 50% 100%, rgba(255,110,30,0.35), rgba(0,0,0,0) 70%)' }} />
    </AbsoluteFill>
  );
};
