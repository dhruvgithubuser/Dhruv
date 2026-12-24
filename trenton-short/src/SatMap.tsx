import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, HEAD, SERIF, TYPE, ease, lin } from './theme';
import sat from './data/sat.json';

/*
 * Buried Chronicles signature PARCHMENT MAP, satellite edition: real Sentinel-2 imagery of the Delaware valley
 * (EOX s2cloudless 2016, CC BY 4.0) graded to aged parchment, with routes that draw themselves, markers that
 * stamp in, and a 2.5D camera. Routes follow the roads named in the sources; they are drawn as approximate.
 */
type LL = [number, number];
type Lv = '10' | '12';
const meta = sat.levels as Record<Lv, { x0: number; y0: number; w: number; h: number }>;
const Z: Record<Lv, number> = { '10': 10, '12': 12 };
export const px = (lv: Lv, [lat, lon]: LL) => {
  const s = 256 * 2 ** Z[lv];
  const x = ((lon + 180) / 360) * s;
  const r = (lat * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * s;
  return { x: x - meta[lv].x0, y: y - meta[lv].y0 };
};
export const PL: Record<string, LL> = {
  newyork: [40.7128, -74.006], newbrunswick: [40.4862, -74.4518], princeton: [40.3573, -74.6672], trenton: [40.2181, -74.7692],
  mckonkey: [40.2985, -74.8699], johnson: [40.2958, -74.8662], birmingham: [40.262, -74.812], penn: [40.2445, -74.79], river: [40.24, -74.813],
  bristol: [40.1007, -74.8518], tferry: [40.205, -74.775], philadelphia: [39.9526, -75.1652], camp: [40.315, -74.9],
};
export type Cam = { c: LL; z: number };
export type Path = { pts: LL[]; color: string; draw: [number, number]; w?: number; label?: string; arrow?: boolean; dash?: boolean };
export type Mark = { at: LL; label: string; t: number; kind?: 'dot' | 'x' | 'hq'; sub?: string; side?: 'l' | 'r' };

const polyLen = (p: { x: number; y: number }[]) => p.slice(1).reduce((a, q, i) => a + Math.hypot(q.x - p[i].x, q.y - p[i].y), 0);
const along = (p: { x: number; y: number }[], k: number) => {
  let d = polyLen(p) * k;
  for (let i = 1; i < p.length; i++) {
    const s = Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
    if (d <= s || i === p.length - 1) { const t = s ? Math.min(1, d / s) : 0; return { x: p[i - 1].x + (p[i].x - p[i - 1].x) * t, y: p[i - 1].y + (p[i].y - p[i - 1].y) * t, a: Math.atan2(p[i].y - p[i - 1].y, p[i].x - p[i - 1].x) }; }
    d -= s;
  }
  return { ...p[0], a: 0 };
};

export const SatMap: React.FC<{ lv: Lv; keys: { at: number; cam: Cam }[]; paths?: Path[]; marks?: Mark[]; title?: { at: number; out: number; top: string; sub?: string }; snow?: boolean }> = ({ lv, keys, paths = [], marks = [], title, snow = true }) => {
  const f = useCurrentFrame();
  let c = px(lv, keys[0].cam.c), z = keys[0].cam.z;
  for (let i = 1; i < keys.length; i++) {
    if (f >= keys[i - 1].at) {
      const k = ease(f, keys[i - 1].at, keys[i].at), a = px(lv, keys[i - 1].cam.c), b = px(lv, keys[i].cam.c);
      c = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; z = keys[i - 1].cam.z + (keys[i].cam.z - keys[i - 1].cam.z) * k;
    }
  }
  const m = meta[lv];
  const drift = Math.sin(f / 70) * 4;
  return (
    <AbsoluteFill style={{ background: '#2a2117', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: -220, transform: `perspective(2400px) rotateX(13deg) rotateZ(${-1.2 + drift * 0.05}deg)`, transformOrigin: '50% 62%' }}>
        <div style={{ position: 'absolute', left: 220 + 540, top: 220 + 960 }}>
          <div style={{ position: 'absolute', transform: `scale(${z}) translate(${-c.x}px, ${-c.y}px)`, transformOrigin: '0 0' }}>
            <Img src={staticFile('assets/backgrounds/paper.jpg')} style={{ position: 'absolute', left: -2500, top: -2500, width: m.w + 5000, height: m.h + 5000, objectFit: 'cover', filter: 'sepia(0.6) brightness(0.92)' }} />
            <Img src={staticFile(`assets/sat/z${lv}.jpg`)} style={{ position: 'absolute', left: 0, top: 0, width: m.w, height: m.h, filter: 'grayscale(1) sepia(0.7) contrast(1.08) brightness(1.6)', mixBlendMode: 'multiply', WebkitMaskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 70%, transparent 100%)', maskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 70%, transparent 100%)' }} />
            <svg width={m.w} height={m.h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
              <defs>
                <filter id="rough"><feTurbulence baseFrequency="0.05" numOctaves="2" seed="7" /><feDisplacementMap in="SourceGraphic" scale="4" /></filter>
              </defs>
              {/* graticule ticks like an engraved chart */}
              {Array.from({ length: 9 }, (_, i) => <line key={i} x1={0} y1={(i + 1) * m.h / 10} x2={m.w} y2={(i + 1) * m.h / 10} stroke="#3b2a18" strokeOpacity={0.12} strokeWidth={2 / z} strokeDasharray={`${6 / z} ${14 / z}`} />)}
              {paths.map((p, i) => {
                const pts = p.pts.map((q) => px(lv, q));
                const k = ease(f, p.draw[0], p.draw[1]);
                const L = polyLen(pts);
                const tip = along(pts, k);
                const sw = (p.w ?? 10) / z;
                return (
                  <g key={i} filter="url(#rough)">
                    <polyline points={pts.map((q) => `${q.x},${q.y}`).join(' ')} fill="none" stroke="#1d140b" strokeOpacity={0.35} strokeWidth={sw + 6 / z} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${L * k} ${L}`} />
                    <polyline points={pts.map((q) => `${q.x},${q.y}`).join(' ')} fill="none" stroke={p.color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={p.dash ? `${18 / z} ${12 / z}` : `${L * k} ${L}`} opacity={p.dash ? (k > 0 ? 1 : 0) : 1} />
                    {p.arrow !== false && k > 0.02 && (
                      <path d={`M ${30 / z},0 L ${-14 / z},${-17 / z} L ${-6 / z},0 L ${-14 / z},${17 / z} Z`} fill={p.color} stroke="#1d140b" strokeWidth={2 / z} transform={`translate(${tip.x},${tip.y}) rotate(${(tip.a * 180) / Math.PI})`} />
                    )}
                    {p.label && k > 0.5 && (
                      <text x={along(pts, 0.55).x + 18 / z} y={along(pts, 0.55).y} fontFamily={TYPE} fontWeight={700} fontSize={30 / z} fill={p.color} stroke="#efe2c4" strokeWidth={7 / z} paintOrder="stroke" opacity={lin(f, p.draw[0] + 6, p.draw[0] + 14)}>{p.label}</text>
                    )}
                  </g>
                );
              })}
              {marks.map((mk, i) => {
                if (f < mk.t) return null;
                const q = px(lv, mk.at), s = 1 + 1.4 * (1 - ease(f, mk.t, mk.t + 8)), o = lin(f, mk.t, mk.t + 5);
                const r = 15 / z, left = mk.side === 'l';
                return (
                  <g key={i} opacity={o} transform={`translate(${q.x},${q.y}) scale(${s})`}>
                    {mk.kind === 'x'
                      ? <g stroke={C.redHi} strokeWidth={8 / z} strokeLinecap="round"><line x1={-r} y1={-r} x2={r} y2={r} /><line x1={r} y1={-r} x2={-r} y2={r} /></g>
                      : <><circle r={r * (mk.kind === 'hq' ? 1.5 : 1)} fill={mk.kind === 'hq' ? C.redHi : '#c9962a'} stroke="#1d140b" strokeWidth={4 / z} />
                        <circle r={r * 2.6 * lin(f, mk.t, mk.t + 24)} fill="none" stroke={mk.kind === 'hq' ? C.redHi : '#c9962a'} strokeWidth={3 / z} opacity={1 - lin(f, mk.t, mk.t + 24)} /></>}
                    <text x={left ? -r * 2 : r * 2} y={-r * 0.6} textAnchor={left ? 'end' : 'start'} fontFamily={HEAD} fontWeight={700} fontSize={40 / z} letterSpacing={2 / z} fill="#1d140b" stroke="#efe2c4" strokeWidth={9 / z} paintOrder="stroke">{mk.label}</text>
                    {mk.sub && <text x={left ? -r * 2 : r * 2} y={r * 2.2} textAnchor={left ? 'end' : 'start'} fontFamily={TYPE} fontWeight={700} fontSize={26 / z} fill={mk.kind === 'x' || mk.kind === 'hq' ? C.redHi : '#4a3518'} stroke="#efe2c4" strokeWidth={7 / z} paintOrder="stroke">{mk.sub}</text>}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>
      {/* burnt edges + vignette */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 78% 62% at 50% 52%, rgba(0,0,0,0) 50%, rgba(28,16,6,0.7) 100%)' }} />
      <AbsoluteFill style={{ boxShadow: 'inset 0 0 110px 30px rgba(20,10,2,0.75)' }} />
      {snow && <Snow />}
      <div style={{ position: 'absolute', left: 36, top: 150, display: 'flex', gap: 10 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: '#fff', background: C.redHi, padding: '2px 12px' }}>MAP</div>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 20, letterSpacing: 1.2, color: 'rgba(246,236,212,0.92)', background: 'rgba(0,0,0,0.55)', padding: '3px 10px' }}>ROUTES APPROXIMATE · IMAGERY: SENTINEL-2 CLOUDLESS, EOX (CC BY 4.0)</div>
      </div>
      {title && f >= title.at && f < title.out && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', opacity: lin(f, title.at, title.at + 8) * (1 - lin(f, title.out - 8, title.out)) }}>
          <div style={{ display: 'inline-block', fontFamily: HEAD, fontWeight: 700, fontSize: 66, letterSpacing: 4, color: '#2a2117', background: 'rgba(239,226,196,0.93)', padding: '6px 26px', border: '3px solid #2a2117', transform: `translateY(${(1 - ease(f, title.at, title.at + 12)) * -30}px)` }}>{title.top}</div>
          {title.sub && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 30, letterSpacing: 5, color: '#efe6d2', marginTop: 12, textShadow: '0 3px 10px #000' }}>{title.sub}</div>}
        </div>
      )}
    </AbsoluteFill>
  );
};

/** Wind-driven snow in three depth layers (parallax): far flakes small and slow, near flakes big, blurred and fast. */
export const Snow: React.FC<{ o?: number; n?: number; wind?: number }> = ({ o = 0.85, n = 90, wind = 1 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: n }, (_, i) => {
        const layer = i % 3, sp = [1.4, 2.6, 4.6][layer], sz = [3, 6, 11][layer];
        const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = Math.abs(Math.sin(i * 78.233) * 12345.678) % 1;
        const y = ((r1 * 2100 + f * sp * 2.2) % 2100) - 90;
        const x = ((r2 * 1300 + f * sp * 1.1 * wind + Math.sin(f / 22 + i) * 18) % 1300) - 110;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: '50%', background: '#f4efe6', opacity: o * [0.45, 0.7, 0.85][layer], filter: layer === 2 ? 'blur(2.5px)' : layer === 1 ? 'blur(0.8px)' : 'none' }} />;
      })}
    </AbsoluteFill>
  );
};

/** Handwritten note reveal: aged paper, the words written stroke by stroke. Labelled ILLUSTRATION (not the original note). */
export const Note: React.FC<{ at: number; words: string[]; wordAt: number[] }> = ({ at, words, wordAt }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const o = lin(f, at, at + 8), s = 1.08 - 0.08 * ease(f, at, at + 40);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: o }}>
      <AbsoluteFill style={{ background: 'rgba(8,6,4,0.72)' }} />
      <div style={{ position: 'relative', width: 860, height: 560, transform: `scale(${s}) rotate(-2.5deg)`, boxShadow: '0 30px 80px rgba(0,0,0,0.8)' }}>
        <Img src={staticFile('assets/backgrounds/paper.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(0.8) brightness(0.95) contrast(1.1)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(70,40,10,0.55) 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          {words.map((w, i) => {
            const k = lin(f, wordAt[i], wordAt[i] + 14);
            return <div key={i} style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: i === 1 ? 70 : 128, color: '#2b1a0c', clipPath: `inset(0 ${100 - k * 100}% 0 0)`, lineHeight: 1.05, textShadow: '0 1px 0 rgba(0,0,0,0.15)' }}>{w}</div>;
          })}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 36, top: 150, display: 'flex', gap: 10 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: '#fff', background: '#555', padding: '2px 12px' }}>ILLUSTRATION</div>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 20, letterSpacing: 1.2, color: 'rgba(246,236,212,0.92)', background: 'rgba(0,0,0,0.55)', padding: '3px 10px' }}>WORDS AS RECORDED BY DR. BENJAMIN RUSH · NOT THE ORIGINAL NOTE</div>
      </div>
    </AbsoluteFill>
  );
};

/** Warm film light leak sweeping across the frame (Premiere/CapCut-style), screen-blended. */
export const LightLeak: React.FC<{ at: number; dur?: number }> = ({ at, dur = 24 }) => {
  const f = useCurrentFrame();
  if (f < at || f > at + dur) return null;
  const k = (f - at) / dur, o = Math.sin(k * Math.PI);
  return <AbsoluteFill style={{ mixBlendMode: 'screen', opacity: o * 0.85, background: `radial-gradient(ellipse 60% 80% at ${-20 + k * 140}% 40%, rgba(255,170,80,0.9), rgba(255,90,30,0.35) 45%, rgba(0,0,0,0) 70%)` }} />;
};
