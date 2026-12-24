import React from 'react';
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { C, H, HEAD, SCENES, TYPE, W, ease, hash01, lin, wf } from './theme';
import { GRADE, Shot, CREDIT } from './iz';
import docs from './data/docphotos.json';

/*
 * Documentary shots: every image is a REAL photograph, drawing or document (Bundesarchiv, RIA Novosti, Soviet archive, IWM; credited), moved with a slow
 * camera (Ken Burns), graded to black-and-white film, with grain, gate weave and a REAL PHOTO tag plus its credit.
 * Parallax clips (p_*) come from scripts/parallax.py; everything else is a still from public/assets/doc.
 */

type DocInfo = { file: string; credit: string; fx?: number; fy?: number; color?: boolean };
export const DOC = docs as Record<string, DocInfo>;
/** If a photo could not be downloaded, use the closest available real image instead. */
const FB: Record<string, string> = { s_wolfslair: 's_donhq', s_ju52: 's_canisters', s_ju52b: 's_canisters', s_kwg: 's_madonna', s_adenauer: 's_pow_march', s_kessel2: 's_kessel', s_urban: 's_ppsh', s_reuber: 's_madonna' };

/** One camera move on a still. z0→z1 zoom, (x0,y0)→(x1,y1) focus point as fractions of the image. */
export type Move = { z0?: number; z1?: number; x0?: number; y0?: number; x1?: number; y1?: number; px?: number; py?: number; py1?: number };

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const s = Math.floor(f / 2);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: 0.16, mixBlendMode: 'overlay' }}>
        <filter id={`gr${s % 8}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={s % 8} /></filter>
        <rect width={W} height={H} filter={`url(#gr${s % 8})`} />
      </svg>
      {hash01(s, 7) > 0.82 && <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${hash01(s, 3) * 100}%`, width: 2, background: 'rgba(255,255,255,0.25)' }} />}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)' }} />
    </AbsoluteFill>
  );
};

export const Tag: React.FC<{ credit: string; kind?: string }> = ({ credit, kind = 'REAL PHOTO' }) => (
  <div style={{ position: 'absolute', left: 36, top: 30, display: 'flex', alignItems: 'center', gap: 12 }}>
    <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: '#fff', background: C.red, padding: '3px 12px' }}>{kind}</div>
    <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 18, letterSpacing: 2, color: 'rgba(246,236,212,0.92)', background: 'rgba(14,10,6,0.55)', padding: '4px 10px' }}>{credit}</div>
  </div>
);

/** A still with a slow camera move over `dur` frames. */
export const Still: React.FC<{ id: string; dur: number; m?: Move; fadeIn?: number; kind?: string }> = ({ id, dur, m = {}, fadeIn = 10, kind }) => {
  const f = useCurrentFrame();
  const d = DOC[id] ?? DOC[FB[id]];
  if (!d) return <AbsoluteFill style={{ background: '#200', color: '#fff', fontSize: 60 }}>MISSING {id}</AbsoluteFill>;
  const r = hash01(id.length * 13 + id.charCodeAt(1), 5);
  const z0 = m.z0 ?? 1.04, z1 = m.z1 ?? 1.16;
  const fx = m.px ?? d.fx ?? 0.5, fy = m.py ?? d.fy ?? 0.45;
  const doc = m.py !== undefined;
  const x0 = m.x0 ?? (doc ? 0.5 : fx + (r - 0.5) * 0.08), x1 = m.x1 ?? (doc ? 0.5 : fx - (r - 0.5) * 0.08);
  const y0 = m.y0 ?? (doc ? 0.5 : fy), y1 = m.y1 ?? (doc ? 0.5 : fy);
  const k = ease(f, 0, Math.max(1, dur), 0, 1) * 0.35 + lin(f, 0, Math.max(1, dur)) * 0.65;
  const z = z0 + (z1 - z0) * k, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
  const oy = m.py1 !== undefined ? fy + (m.py1 - fy) * k : fy;
  const weave = Math.sin(f * 0.7) * 0.6;
  return (
    <AbsoluteFill style={{ background: '#0b0907', opacity: fadeIn ? lin(f, 0, fadeIn) : 1, overflow: 'hidden' }}>
      <Img src={staticFile(`assets/doc/${d.file}`)} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover', objectPosition: `${fx * 100}% ${oy * 100}%`,
        filter: d.color ? 'sepia(0.2) contrast(1.05)' : GRADE, transformOrigin: `${x * 100}% ${y * 100}%`, transform: `scale(${z}) translateY(${weave}px)` }} />
      <Grain />
      <Tag credit={d.credit} kind={kind} />
    </AbsoluteFill>
  );
};

export type Cut = { id: string; at?: string | number; nth?: number; m?: Move; kind?: string };
/** A run of real images inside scene n, cut on spoken words (or frame numbers), with short dissolves. */
export const Reel: React.FC<{ n: number; cuts: Cut[]; F: number }> = ({ n, cuts, F }) => {
  const starts = cuts.map((c, i) => (i === 0 ? 0 : typeof c.at === 'number' ? c.at : c.at ? Math.max(0, wf(n, c.at, c.nth ?? 0) - 4) : Math.round((F * i) / cuts.length)));
  return (
    <>
      {cuts.map((c, i) => {
        const a = starts[i], b = i + 1 < cuts.length ? starts[i + 1] + 8 : F;
        const dur = Math.max(1, b - a);
        return (
          <Sequence key={i} from={a} durationInFrames={dur} layout="none">
            {c.id.startsWith('p_') ? <Shot id={c.id} from={0} to={dur} fadeIn={i === 0 ? 0 : 8} /> : <Still id={c.id} dur={dur} m={c.m} fadeIn={i === 0 ? 0 : 8} kind={c.kind} />}
            {c.id.startsWith('p_') && !CREDIT[c.id] && null}
          </Sequence>
        );
      })}
    </>
  );
};

/** Typed date/place stamp, lower left, like a newsreel caption. */
export const Stamp: React.FC<{ at: number; top: string; sub?: string; out?: number }> = ({ at, top, sub, out }) => {
  const f = useCurrentFrame();
  const o = lin(f, at, at + 6) * (out !== undefined ? 1 - lin(f, out - 8, out) : 1);
  if (o <= 0) return null;
  const n = Math.floor(lin(f, at, at + 16) * top.length);
  return (
    <div style={{ position: 'absolute', left: 80, bottom: 190, opacity: o }}>
      <div style={{ width: 80, height: 5, background: C.redHi, marginBottom: 12, transform: `scaleX(${lin(f, at, at + 10)})`, transformOrigin: 'left' }} />
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 64, letterSpacing: 3, color: '#f6ecd4', textShadow: '0 4px 18px rgba(0,0,0,0.95)' }}>{top.slice(0, n)}</div>
      {sub && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 30, letterSpacing: 5, color: C.gold, textShadow: '0 3px 10px #000', opacity: lin(f, at + 12, at + 20) }}>{sub}</div>}
    </div>
  );
};

/** Big statistic over a photo, right side. */
export const Stat: React.FC<{ at: number; to: number; label: string; prefix?: string; suffix?: string; top?: number; left?: boolean; out?: number; color?: string }> = ({ at, to, label, prefix = '', suffix = '', top = 200, left, out, color = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out)) return null;
  const v = Math.round(to * ease(f, at, at + 30));
  return (
    <div style={{ position: 'absolute', [left ? 'left' : 'right']: 90, top, textAlign: left ? 'left' : 'right', opacity: lin(f, at, at + 6) * (out !== undefined ? 1 - lin(f, out - 6, out) : 1) }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 160, lineHeight: 1, color, textShadow: '0 8px 30px #000' }}>{prefix}{v.toLocaleString('en-US')}{suffix}</div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 40, color: C.gold, letterSpacing: 4, textShadow: '0 4px 12px #000' }}>{label}</div>
    </div>
  );
};

/** Documentary scene: a reel of real images with overlays. */
export const doc = (n: number, cuts: Cut[], extra?: (F: number) => React.ReactNode) => {
  const D: React.FC = () => {
    const F = SCENES[n - 1].frames + 12;
    return (
      <AbsoluteFill style={{ background: '#000' }}>
        <Reel n={n} cuts={cuts} F={F} />
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.55) 100%)' }} />
        {extra?.(F)}
      </AbsoluteFill>
    );
  };
  return D;
};
