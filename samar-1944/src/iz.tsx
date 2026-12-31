import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { Explosion, Shake, VfxDefs } from './vfx';
import { C, H, HEAD, SANS, SCENES, SERIF, TYPE, W, ease, hash01, lin, wf } from './theme';
void SANS; void Explosion; void Shake; void VfxDefs;

/*
 * Film building blocks for "How 22,000 Americans Held Bastogne at Christmas (1944)".
 * Every Shot is a REAL archival photograph (U.S. Army / NARA, public domain) turned into a slow camera move with
 * monocular depth parallax (scripts/parallax.py). Each one carries a REAL PHOTO tag and its credit. Nothing is AI-generated.
 */

export const GRADE = 'grayscale(1) sepia(0.14) contrast(1.12) brightness(0.97)';
export const CLIP_S = 14; // every parallax clip is 14 s; shots shorter than that play at real speed (no stretching)
export const CREDIT: Record<string, string> = {
  p_airdrop_sky: 'C-47s DROP SUPPLIES OVER BASTOGNE, DEC 1944 · U.S. ARMY', p_airdrop_men: 'WATCHING THE SUPPLY DROP, BASTOGNE, DEC 1944 · U.S. ARMY',
  p_germans: 'GERMAN TROOPS PASS ABANDONED U.S. EQUIPMENT, DEC 1944 · CAPTURED GERMAN PHOTO, NARA',
  p_tds: 'U.S. TANK DESTROYERS IN THE FOG, ARDENNES · U.S. ARMY', p_wiltz: 'U.S. ENGINEERS NEAR WILTZ, LUXEMBOURG, WINTER 1944–45 · U.S. ARMY',
  p_krinkelt: 'U.S. INFANTRY IN THE SNOW, ARDENNES · U.S. ARMY', p_stvith: 'U.S. INFANTRY, ARDENNES, JANUARY 1945 · U.S. ARMY',
  p_cobraking: 'COBRA KING, 4TH ARMORED DIVISION · U.S. ARMY', p_xmas: 'McAULIFFE AND STAFF, CHRISTMAS DINNER, BASTOGNE, 25 DEC 1944 · U.S. ARMY',
  p_supply: 'HAULING AIR-DROPPED SUPPLIES · U.S. ARMY', p_houff: 'FIRST AND THIRD ARMIES MEET, HOUFFALIZE, JAN 1945 · U.S. ARMY',
  p_panther: 'A WRECKED PANTHER AND ITS CREWMAN, ELSENBORN RIDGE · U.S. ARMY', p_infantry: 'U.S. INFANTRY NEAR BASTOGNE · U.S. ARMY', p_inftanks: 'INFANTRY AND TANKS NEAR BASTOGNE · U.S. ARMY',
};

/* ───────────── building blocks ───────────── */

export const ShotInner: React.FC<{ id: string; dur: number; fadeIn: number }> = ({ id, dur, fadeIn }) => {
  const f = useCurrentFrame();
  const rate = Math.min(1, (CLIP_S * 30 - 4) / Math.max(1, dur));
  return (
    <AbsoluteFill style={{ opacity: fadeIn ? lin(f, 0, fadeIn) : 1 }}>
      <OffthreadVideo src={staticFile(`assets/clips/${id}.mp4`)} playbackRate={rate} muted style={{ width: W, height: H, objectFit: 'cover', filter: GRADE }} />
      <div style={{ position: 'absolute', left: 36, top: 30, display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: '#fff', background: C.red, padding: '3px 12px' }}>REAL PHOTO</div>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 18, letterSpacing: 2, color: 'rgba(246,236,212,0.92)', background: 'rgba(14,10,6,0.55)', padding: '4px 10px' }}>{CREDIT[id] ?? 'U.S. ARMY'}</div>
      </div>
    </AbsoluteFill>
  );
};
export const Shot: React.FC<{ id: string; from: number; to: number; fadeIn?: number }> = ({ id, from, to, fadeIn = 10 }) => (
  <Sequence from={from} durationInFrames={Math.max(1, to - from)} layout="none"><ShotInner id={id} dur={to - from} fadeIn={fadeIn} /></Sequence>
);

export const Dim: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.5, bottom = 0.55 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,${top}) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 62%, rgba(0,0,0,${bottom}) 100%)` }} />
);

export const Slate: React.FC<{ at: number; place: string; date?: string; out?: number }> = ({ at, place, date, out }) => {
  const f = useCurrentFrame();
  const o = lin(f, at, at + 6) * (out ? 1 - lin(f, out - 8, out) : 1);
  if (o <= 0) return null;
  const n = Math.floor(lin(f, at, at + 18) * place.length);
  return (
    <div style={{ position: 'absolute', left: 70, top: 64, opacity: o }}>
      <div style={{ width: 70, height: 5, background: C.redHi, marginBottom: 12, transform: `scaleX(${lin(f, at, at + 10)})`, transformOrigin: 'left' }} />
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 56, letterSpacing: 2, color: '#f6ecd4', textShadow: '0 4px 16px rgba(0,0,0,0.9)' }}>{place.slice(0, n)}</div>
      {date && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 28, letterSpacing: 4, color: C.gold, textShadow: '0 3px 10px #000', opacity: lin(f, at + 14, at + 22) }}>{date}</div>}
    </div>
  );
};

export const Chapter: React.FC<{ n: string; title: string; at?: number }> = ({ n, title, at = 4 }) => {
  const f = useCurrentFrame();
  const o = lin(f, at, at + 12) * (1 - lin(f, at + 130, at + 150));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', right: 70, top: 64, textAlign: 'right', opacity: o, transform: `translateX(${30 * (1 - ease(f, at, at + 16))}px)` }}>
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 24, letterSpacing: 8, color: C.gold, textShadow: '0 2px 12px #000' }}>PART {n}</div>
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 58, color: '#f4ecda', textShadow: '0 4px 20px #000' }}>{title}</div>
    </div>
  );
};

export const Verdict: React.FC<{ at: number; text: string; color?: string; x?: number; y?: number; rot?: number; size?: number; out?: number }> = ({ at, text, color = C.redHi, x = 960, y = 300, rot = -6, size = 80, out }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out)) return null;
  const k = ease(f, at, at + 7);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${1.6 - 0.6 * k})`, opacity: Math.min(1, k * 1.6), border: `8px solid ${color}`, padding: '4px 30px', fontFamily: HEAD, fontWeight: 700, fontSize: size, letterSpacing: 5, color, background: 'rgba(14,10,6,0.55)', boxShadow: '0 10px 30px rgba(0,0,0,0.6)', whiteSpace: 'nowrap' }}>{text}</div>
  );
};

export const Chips: React.FC<{ items: { at: number; t: string }[]; top?: number; left?: boolean; out?: number }> = ({ items, top = 200, left, out }) => {
  const f = useCurrentFrame();
  if (out !== undefined && f >= out) return null;
  return (
    <div style={{ position: 'absolute', [left ? 'left' : 'right']: 70, top, display: 'flex', flexDirection: 'column', alignItems: left ? 'flex-start' : 'flex-end', gap: 12, opacity: out !== undefined ? 1 - lin(f, out - 6, out) : 1 }}>
      {items.map((x, i) => f < x.at ? null : (
        <div key={i} style={{ background: 'rgba(14,10,6,0.82)', border: `3px solid ${C.gold}`, padding: '6px 18px', fontFamily: HEAD, fontWeight: 700, fontSize: 38, color: '#f6ecd4', letterSpacing: 2, transform: `translateX(${(left ? -40 : 40) * (1 - lin(f, x.at, x.at + 6))}px)`, opacity: lin(f, x.at, x.at + 6) }}>{x.t}</div>
      ))}
    </div>
  );
};

export const Count: React.FC<{ at: number; to: number; label: string; dur?: number; prefix?: string; suffix?: string; top?: number }> = ({ at, to, label, dur = 30, prefix = '', suffix = '', top = 180 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const v = Math.round(to * ease(f, at, at + dur));
  return (
    <div style={{ position: 'absolute', right: 80, top, textAlign: 'right', opacity: lin(f, at, at + 6) }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 150, lineHeight: 1, color: '#fff', textShadow: '0 8px 24px #000' }}>{prefix}{v.toLocaleString('en-US')}{suffix}</div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 40, color: C.gold, letterSpacing: 4, textShadow: '0 4px 12px #000' }}>{label}</div>
    </div>
  );
};

export const QuoteCard: React.FC<{ at: number; text: string; by: string; y?: number; out?: number }> = ({ at, text, by, y = 220, out }) => {
  const f = useCurrentFrame();
  const o = lin(f, at, at + 10) * (out !== undefined ? 1 - lin(f, out - 8, out) : 1);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 300, right: 300, top: y, opacity: o, background: '#f6f0e2', padding: '30px 44px', boxShadow: '0 16px 40px rgba(0,0,0,0.6)', borderTop: `8px solid ${C.red}`, transform: `rotate(-1deg) translateY(${20 * (1 - ease(f, at, at + 12))}px)` }}>
      <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 46, lineHeight: 1.25, color: C.charcoal }}>“{text}”</div>
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 24, color: C.red, marginTop: 16 }}>— {by}</div>
    </div>
  );
};

export const Title: React.FC<{ at: number; text: string; sub?: string }> = ({ at, text, sub }) => {
  const f = useCurrentFrame();
  const o = lin(f, at, at + 14);
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.45 * o})`, alignItems: 'center', justifyContent: 'center', flexDirection: 'column', opacity: o }}>
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 26, letterSpacing: 12, color: C.gold }}>BURIED CHRONICLES</div>
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 150, color: '#f4ecda', marginTop: 10, transform: `scale(${1.05 - 0.05 * ease(f, at, at + 40)})`, textShadow: '0 8px 40px #000', letterSpacing: 6 }}>{text}</div>
      {sub && <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 44, color: '#e2d6bb', marginTop: 10 }}>{sub}</div>}
    </AbsoluteFill>
  );
};

/** Real archival photograph as a framed print. */
export const Print: React.FC<{ src: string; at: number; out?: number; x?: number; y?: number; w?: number; h?: number; rot?: number; label: string; pos?: string }> = ({ src, at, out, x, y = 150, w = 700, h = 560, rot = -2, label, pos = '50% 40%' }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < at || (out !== undefined && f >= out)) return null;
  const k = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 160 } });
  const o = Math.min(1, k * 1.5) * (out !== undefined ? 1 - lin(f, out - 6, out) : 1);
  return (
    <div style={{ position: 'absolute', left: x ?? (W - w) / 2, top: y, width: w, opacity: o, transform: `rotate(${rot + (1 - k) * 6}deg) scale(${1.12 - 0.12 * k})`, background: '#f4eedf', padding: 16, paddingBottom: 66, boxShadow: '0 30px 60px rgba(0,0,0,0.8)' }}>
      <div style={{ width: w - 32, height: h, overflow: 'hidden', background: '#111' }}>
        <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: 'sepia(0.25) contrast(1.06)', transform: `scale(${1 + 0.05 * lin(f, at, at + 200)})` }} />
      </div>
      <div style={{ position: 'absolute', left: 22, right: 18, bottom: 20, fontFamily: TYPE, fontWeight: 700, fontSize: 24, color: C.ink, textAlign: 'center' }}>{label}</div>
      <div style={{ position: 'absolute', right: -14, top: -18, background: C.red, color: '#fff', fontFamily: HEAD, fontWeight: 700, fontSize: 28, padding: '4px 16px', letterSpacing: 2, transform: 'rotate(5deg)' }}>REAL PHOTO</div>
    </div>
  );
};
/** Blurred photo backdrop for a Print. */
export const PhotoBg: React.FC<{ src: string }> = ({ src }) => (
  <AbsoluteFill style={{ background: '#0b0805' }}>
    <Img src={staticFile(src)} style={{ position: 'absolute', inset: -60, width: W + 120, height: H + 120, objectFit: 'cover', filter: 'blur(28px) brightness(0.35) sepia(0.3)' }} />
  </AbsoluteFill>
);

/** Rolling rifle smoke + muzzle flashes along a line (volley fire). */
export const Volley: React.FC<{ y: number; x0: number; x1: number; seed?: number; n?: number; period?: number }> = ({ y, x0, x1, seed = 2, n = 12, period = 36 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      <defs><radialGradient id={`mz${seed}`}><stop offset="0" stopColor="#fff7d6" /><stop offset="0.5" stopColor="#ffb347" /><stop offset="1" stopColor="#ff7a1a" stopOpacity="0" /></radialGradient></defs>
      {Array.from({ length: n }, (_, i) => {
        const ph = (f + Math.floor(hash01(i, seed) * 6)) % period; const k = ph / period;
        const x = x0 + ((x1 - x0) * i) / (n - 1) + 30 * k; const r = 18 + 90 * k;
        return <g key={i}><circle cx={x} cy={y - 40 * k} r={r} fill="#ece7dc" opacity={0.45 * (1 - k)} />{ph < 3 && <circle cx={x} cy={y} r={26} fill={`url(#mz${seed})`} opacity={1 - ph / 3} />}</g>;
      })}
    </svg>
  );
};

export const Flash: React.FC<{ at: number; color?: string; dur?: number }> = ({ at, color = '255,214,150', dur = 16 }) => {
  const f = useCurrentFrame(); const t = f - at;
  if (t < 0 || t > dur) return null;
  return <AbsoluteFill style={{ background: `rgba(${color},${0.7 * (1 - t / dur)})`, mixBlendMode: 'screen' }} />;
};

export const Haze: React.FC<{ color?: string; o?: number; y?: number }> = ({ color = '220,210,190', o = 0.35, y = 600 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: o }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: -700 + ((f * (0.9 + i * 0.4) + i * 700) % 3000), top: y - 260 + i * 160, width: 1500, height: 520, borderRadius: '50%', background: `radial-gradient(ellipse, rgba(${color},0.55), rgba(${color},0) 70%)`, filter: 'blur(24px)' }} />
      ))}
    </AbsoluteFill>
  );
};

/* ───────────── scenes ───────────── */
export const fr = (n: number) => SCENES[n - 1].frames + 12;
export type SC = React.FC;
export const mk = (n: number, render: (F: number) => React.ReactNode): SC => { const C2: SC = () => <AbsoluteFill style={{ background: '#000' }}>{render(fr(n))}</AbsoluteFill>; return C2; };
export const one = (n: number, id: string, extra?: (F: number) => React.ReactNode, fadeIn = 10) => mk(n, (F) => (<><Shot id={id} from={0} to={F} fadeIn={fadeIn} /><Dim />{extra?.(F)}</>));
export const two = (n: number, a: string, b: string, cutWord: string, extra?: (F: number) => React.ReactNode, nth = 0) => mk(n, (F) => { const c = wf(n, cutWord, nth); return (<><Shot id={a} from={0} to={c + 8} /><Shot id={b} from={c} to={F} /><Dim />{extra?.(F)}</>); });
