import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, HEAD, SERIF, TYPE, ease, lin } from './theme';
import map from './data/alsib-map.json';

/*
 * Buried Chronicles signature: the PARCHMENT MAP. Real coastlines (Natural Earth, world-atlas 50m) and the real ALSIB /
 * Northwest Staging Route airfields, projected in scripts/build-map.py. The route draws itself (gold = US ferry leg,
 * red = Soviet regiments), an aircraft marker flies along it, and a 2.5D camera pushes between keyframes.
 */
type R = { name: string; x: number; y: number; who: string };
const M = map as { W: number; H: number; land: string; countries: Record<string, string>; route: R[]; labels: { t: string; x: number; y: number }[] };
export const ROUTE = M.route;
export type Cam = { x: number; y: number; z: number };
export const cityCam = (name: string, z: number): Cam => { const r = M.route.find((q) => q.name === name)!; return { x: r.x, y: r.y, z }; };

// cumulative length along the route polyline
const segs = M.route.slice(1).map((p, i) => Math.hypot(p.x - M.route[i].x, p.y - M.route[i].y));
const total = segs.reduce((a, b) => a + b, 0);
const usLen = segs.slice(0, 4).reduce((a, b) => a + b, 0); // Great Falls -> Fairbanks
const pointAt = (s: number) => { // s in 0..1 of the whole route
  let d = s * total;
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i] || i === segs.length - 1) { const k = Math.min(1, d / segs[i]); const a = M.route[i], b = M.route[i + 1]; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, ang: Math.atan2(b.y - a.y, b.x - a.x) }; }
    d -= segs[i];
  }
  return { x: M.route[0].x, y: M.route[0].y, ang: 0 };
};
export const US_FRAC = usLen / total;
const poly = (pts: R[]) => 'M' + pts.map((p) => `${p.x},${p.y}`).join('L');

export const ParchmentMap: React.FC<{
  keys: { at: number; cam: Cam }[]; // camera keyframes (local frames)
  draw?: [number, number, number, number]; // [startFrame, endFrame, fromFrac, toFrac] of route drawing
  plane?: boolean; show?: string[]; labels?: boolean; dark?: number; title?: { at: number; out: number; top: string; sub?: string };
}> = ({ keys, draw = [0, 1, 0, 0], plane = true, show = [], labels = true, dark = 0, title }) => {
  const f = useCurrentFrame();
  // camera: ease between keyframes
  let cam = keys[0].cam;
  for (let i = 1; i < keys.length; i++) {
    if (f >= keys[i - 1].at) { const k = ease(f, keys[i - 1].at, keys[i].at); const a = keys[i - 1].cam, b = keys[i].cam; cam = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k }; }
  }
  const prog = draw[2] + (draw[3] - draw[2]) * ease(f, draw[0], draw[1]);
  const us = Math.min(prog, US_FRAC) / US_FRAC, su = Math.max(0, prog - US_FRAC) / (1 - US_FRAC);
  const usPts = M.route.slice(0, 5), suPts = M.route.slice(4);
  const pp = pointAt(prog);
  const tilt = 14; // 2.5D: slight perspective tilt
  return (
    <AbsoluteFill style={{ background: '#2a2117', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: -200, transform: `perspective(2200px) rotateX(${tilt}deg)`, transformOrigin: '50% 60%' }}>
        <div style={{ position: 'absolute', left: 200 + 540, top: 200 + 960, width: 0, height: 0 }}>
          <div style={{ position: 'absolute', left: 0, top: 0, transform: `scale(${cam.z}) translate(${-cam.x}px, ${-cam.y}px)`, transformOrigin: '0 0' }}>
            <Img src={staticFile('assets/backgrounds/paper.jpg')} style={{ position: 'absolute', left: -1400, top: -1400, width: M.W + 2800, height: M.H + 2800, objectFit: 'cover', filter: 'sepia(0.55) contrast(1.05) brightness(0.98)' }} />
            <svg width={M.W} height={M.H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
              <defs>
                <filter id="ink"><feTurbulence baseFrequency="0.04" numOctaves="2" seed="3" /><feDisplacementMap in="SourceGraphic" scale="3" /></filter>
              </defs>
              {/* sea hatching */}
              {Array.from({ length: 70 }, (_, i) => <line key={i} x1={-600} y1={-600 + i * 50} x2={M.W + 600} y2={-600 + i * 50} stroke="#7a6b55" strokeOpacity={0.08} strokeWidth={2} />)}
              <path d={M.land} fill="#e6d6b0" stroke="#5a4630" strokeWidth={3} filter="url(#ink)" />
              {Object.entries(M.countries).map(([k, d]) => <path key={k} d={d} fill={k === 'Russia' ? 'rgba(142,27,22,0.07)' : 'rgba(47,79,122,0.06)'} stroke="#5a4630" strokeWidth={2} strokeDasharray="10 7" strokeOpacity={0.7} />)}
              {/* graticule */}
              {[ -400, 0, 400, 800, 1200, 1600, 2000, 2400 ].map((y) => <line key={y} x1={-600} y1={y} x2={M.W + 600} y2={y + 60} stroke="#5a4630" strokeOpacity={0.12} strokeWidth={2} strokeDasharray="4 12" />)}
              {labels && M.labels.map((l) => <text key={l.t} x={l.x} y={l.y} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={l.t.includes('OCEAN') || l.t.includes('STRAIT') ? 40 : 58} letterSpacing={8} fill="#4a3a28" fillOpacity={0.75}>{l.t}</text>)}
              {/* route: faint full path, then the drawn part */}
              <path d={poly(M.route)} fill="none" stroke="#5a4630" strokeOpacity={0.18} strokeWidth={6} strokeDasharray="14 12" />
              <path d={poly(usPts)} fill="none" stroke="#c9962a" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${us} 1`} />
              <path d={poly(suPts)} fill="none" stroke={C.redHi} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${su} 1`} />
              {M.route.map((r, i) => {
                const reached = i <= 4 ? us * 4 >= i - 0.01 : su * (M.route.length - 5) >= i - 4 - 0.01;
                const big = r.who === 'hub' || r.who === 'end' || i === 0 || show.includes(r.name);
                return <g key={r.name} opacity={reached ? 1 : 0.35}>
                  <circle cx={r.x} cy={r.y} r={big ? 20 : 11} fill={i <= 4 ? '#c9962a' : C.redHi} stroke="#2a2117" strokeWidth={4} />
                  {(big || show.length === 0) && <text x={r.x + 26} y={r.y - 18} fontFamily={TYPE} fontWeight={700} fontSize={big ? 46 : 32} fill="#2a2117" stroke="#efe6d2" strokeWidth={8} paintOrder="stroke">{r.name.toUpperCase()}</text>}
                </g>;
              })}
              {plane && prog > 0.001 && prog < 0.999 && (
                <g transform={`translate(${pp.x},${pp.y}) rotate(${(pp.ang * 180) / Math.PI})`}>
                  <path d="M38,0 L-22,-6 L-30,-30 L-38,-30 L-30,-6 L-40,-4 L-46,-14 L-52,-14 L-48,0 L-52,14 L-46,14 L-40,4 L-30,6 L-38,30 L-30,30 L-22,6 Z" fill="#1d1b19" stroke="#efe6d2" strokeWidth={3} transform="scale(1.5)" />
                </g>
              )}
            </svg>
          </div>
        </div>
      </div>
      {/* vignette, burn edges, dark wash */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 65% at 50% 50%, rgba(0,0,0,0) 55%, rgba(30,18,6,0.75) 100%)' }} />
      {dark > 0 && <AbsoluteFill style={{ background: `rgba(10,8,6,${dark})` }} />}
      <div style={{ position: 'absolute', left: 36, top: 150, display: 'flex', gap: 10 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: '#fff', background: C.redHi, padding: '2px 12px' }}>MAP</div>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 21, letterSpacing: 1.5, color: 'rgba(246,236,212,0.92)', background: 'rgba(0,0,0,0.55)', padding: '3px 10px' }}>ALSIB & NORTHWEST STAGING ROUTE · AIRFIELDS FROM U.S. RECORDS</div>
      </div>
      {title && f >= title.at && f < title.out && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', opacity: lin(f, title.at, title.at + 8) * (1 - lin(f, title.out - 8, title.out)) }}>
          <div style={{ display: 'inline-block', fontFamily: HEAD, fontWeight: 700, fontSize: 70, letterSpacing: 4, color: '#2a2117', background: 'rgba(239,230,210,0.9)', padding: '6px 26px', border: '3px solid #2a2117' }}>{title.top}</div>
          {title.sub && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 32, letterSpacing: 6, color: '#efe6d2', marginTop: 10, textShadow: '0 3px 10px #000' }}>{title.sub}</div>}
        </div>
      )}
    </AbsoluteFill>
  );
};

/** Branded ending card: BURIED CHRONICLES / History Never Truly Disappears. */
export const BrandEnd: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const o = lin(f, at, at + 10);
  return (
    <AbsoluteFill style={{ background: `rgba(10,8,6,${0.92 * o})`, alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
      <div style={{ width: 120 * ease(f, at, at + 16), height: 4, background: '#c9962a', marginBottom: 26 }} />
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 92, letterSpacing: 10 + 8 * (1 - ease(f, at, at + 30)), color: '#efe6d2', opacity: o }}>BURIED</div>
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 92, letterSpacing: 10 + 8 * (1 - ease(f, at, at + 30)), color: '#efe6d2', opacity: o }}>CHRONICLES</div>
      <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 40, color: '#c9962a', marginTop: 22, opacity: lin(f, at + 12, at + 24) }}>History Never Truly Disappears.</div>
    </AbsoluteFill>
  );
};
