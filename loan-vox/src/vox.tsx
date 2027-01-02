import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { ease, lin } from './theme';
import photos from './data/photos.json';
import fm from './data/flatmap.json';

/*
 * Vox-style explainer kit (original design, no third-party branding): off-white paper, black-and-white cut-out photos
 * with white borders and drop shadows, a yellow highlighter that sweeps across key words, hand-drawn marker strokes,
 * a flat vector map, bold black/yellow number blocks and typed document cards.
 */
export const Y = '#ffd21f', INK = '#151515', PAPER = '#f2eee6', RED = '#e0362c', GREY = '#d9d4c9';
export const SANS = 'Inter, system-ui, sans-serif', TYPEW = '"Courier Prime", Courier, monospace';
type Ph = { file: string; credit: string; kind?: string };
const PH = photos as Record<string, Ph>;

/** Paper background with grain, faint grid and a slow drift. */
export const Paper: React.FC<{ tint?: string }> = ({ tint = PAPER }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: tint }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: 0.5 }}>
        <defs><pattern id="g" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="#cfc8b8" strokeWidth="1" /></pattern></defs>
        <rect width="1080" height="1920" fill="url(#g)" transform={`translate(0 ${(f * 0.2) % 60})`} />
      </svg>
      <Img src={staticFile(`assets/textures/grain_${Math.floor(f / 2) % 8}.png`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', mixBlendMode: 'multiply', opacity: 0.18 }} />
    </AbsoluteFill>
  );
};

/** Cut-out photo: white border, shadow, slight rotation, pops in, slow push. */
export const Cutout: React.FC<{ id: string; at: number; x: number; y: number; w: number; h: number; rot?: number; pos?: string; out?: number; z?: number; tag?: boolean }> = ({ id, at, x, y, w, h, rot = -2, pos = '50% 40%', out, z = 0.08, tag = true }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out + 8)) return null;
  const k = ease(f, at, at + 12), o = out !== undefined ? 1 - lin(f, out, out + 8) : 1;
  const p = PH[id];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, transform: `translateY(${(1 - k) * 60}px) rotate(${rot + (1 - k) * 4}deg) scale(${0.92 + 0.08 * k})`, transformOrigin: '50% 60%' }}>
      <div style={{ position: 'absolute', inset: 0, background: '#fff', padding: 14, boxShadow: '0 22px 40px rgba(0,0,0,0.28), 0 3px 8px rgba(0,0,0,0.2)' }}>
        <div style={{ width: '100%', height: '100%', overflow: 'hidden', background: '#222' }}>
          <Img src={staticFile(`assets/archival/${p.file}`)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: 'grayscale(1) contrast(1.12)', transform: `scale(${1 + z * lin(f, at, at + 300)})` }} />
        </div>
      </div>
      {tag && <div style={{ position: 'absolute', left: 14, bottom: -38, maxWidth: w - 28, fontFamily: TYPEW, fontWeight: 700, fontSize: 17, letterSpacing: 0.5, color: '#5b564c', lineHeight: 1.15 }}>{p.credit}</div>}
    </div>
  );
};

/** Text where chosen words get a yellow highlighter sweep. Wrap highlighted words in [brackets]. */
export const Hi: React.FC<{ text: string; at: number; x: number; y: number; w: number; size?: number; color?: string; step?: number; weight?: number; out?: number }> = ({ text, at, x, y, w, size = 76, color = INK, step = 6, weight = 900, out }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out + 8)) return null;
  const parts = text.split(/(\[[^\]]+\])/).filter(Boolean);
  let hi = 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontFamily: SANS, fontWeight: weight, fontSize: size, lineHeight: 1.12, color, letterSpacing: -1, opacity: lin(f, at, at + 6) * (out !== undefined ? 1 - lin(f, out, out + 8) : 1), transform: `translateY(${(1 - ease(f, at, at + 10)) * 20}px)` }}>
      {parts.map((s, i) => {
        if (!s.startsWith('[')) return <span key={i}>{s}</span>;
        const t0 = at + 8 + hi++ * step, k = ease(f, t0, t0 + 12);
        return <span key={i} style={{ backgroundImage: `linear-gradient(${Y}, ${Y})`, backgroundRepeat: 'no-repeat', backgroundSize: `${k * 100}% 78%`, backgroundPosition: '0 70%', padding: '0 6px', margin: '0 -6px', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{s.slice(1, -1)}</span>;
      })}
    </div>
  );
};

/** Hand-drawn marker stroke (circle, underline, arrow) drawn on. */
export const Marker: React.FC<{ d: string; at: number; dur?: number; color?: string; width?: number; head?: boolean }> = ({ d, at, dur = 16, color = RED, width = 9, head }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = ease(f, at, at + dur);
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}>
      <defs><marker id={`h${at}`} markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="none" stroke={color} strokeWidth="2" /></marker></defs>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${k} 1`} markerEnd={head && k > 0.95 ? `url(#h${at})` : undefined} />
    </svg>
  );
};
/** A loose hand-drawn ellipse around (cx,cy). */
export const ring = (cx: number, cy: number, rx: number, ry: number) =>
  `M ${cx - rx * 0.9},${cy - ry * 0.3} C ${cx - rx * 1.05},${cy - ry * 1.15} ${cx + rx * 1.1},${cy - ry * 1.1} ${cx + rx},${cy + ry * 0.1} C ${cx + rx * 0.95},${cy + ry * 1.2} ${cx - rx * 1.1},${cy + ry * 1.15} ${cx - rx * 1.02},${cy - ry * 0.05} L ${cx - rx * 0.7},${cy - ry * 0.75}`;

/** Big number block: black slab, yellow digits, counts up. */
export const NumBlock: React.FC<{ at: number; to: number; x: number; y: number; prefix?: string; suffix?: string; label: string; out?: number; dec?: number; size?: number }> = ({ at, to, x, y, prefix = '', suffix = '', label, out, dec = 0, size = 170 }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out + 8)) return null;
  const v = to < 10 ? to : to * ease(f, at, at + 22), k = ease(f, at, at + 10); // small numbers pop in at their value (no "$0B")
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: lin(f, at, at + 5) * (out !== undefined ? 1 - lin(f, out, out + 8) : 1), transform: `rotate(-2deg) scale(${0.85 + 0.15 * k})`, transformOrigin: '0 50%' }}>
      <div style={{ display: 'inline-block', background: INK, color: Y, fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1, padding: '14px 30px 18px', letterSpacing: -3 }}>{prefix}{v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })}{suffix}</div>
      <div style={{ marginTop: 10, display: 'inline-block', background: Y, color: INK, fontFamily: SANS, fontWeight: 800, fontSize: 34, padding: '6px 16px', marginLeft: 10 }}>{label}</div>
    </div>
  );
};

/** Typed document card with a highlighted line (real wording only). */
export const DocCard: React.FC<{ at: number; x: number; y: number; w: number; head: string; lines: string[]; hl: number; src: string; rot?: number; out?: number }> = ({ at, x, y, w, head, lines, hl, src, rot = 1.5, out }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out + 8)) return null;
  const k = ease(f, at, at + 12), hk = ease(f, at + 18, at + 34);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: lin(f, at, at + 6) * (out !== undefined ? 1 - lin(f, out, out + 8) : 1), transform: `rotate(${rot}deg) translateY(${(1 - k) * 50}px)`, background: '#fbf9f3', padding: '34px 40px 30px', boxShadow: '0 22px 40px rgba(0,0,0,0.25)' }}>
      <div style={{ fontFamily: TYPEW, fontWeight: 700, fontSize: 30, letterSpacing: 2, color: '#6b6457', borderBottom: '2px solid #d8d1c2', paddingBottom: 12, marginBottom: 18 }}>{head}</div>
      {lines.map((l, i) => (
        <div key={i} style={{ fontFamily: TYPEW, fontSize: 56, lineHeight: 1.3, color: INK }}>
          {i === hl ? <span style={{ backgroundImage: `linear-gradient(${Y}, ${Y})`, backgroundRepeat: 'no-repeat', backgroundSize: `${hk * 100}% 80%`, backgroundPosition: '0 70%', fontWeight: 700 }}>{l}</span> : l}
        </div>
      ))}
      <div style={{ marginTop: 16, fontFamily: SANS, fontWeight: 700, fontSize: 20, color: '#8a8273', letterSpacing: 1 }}>{src}</div>
    </div>
  );
};

/** Label chip (black with yellow text) for dates and places. */
export const Chip: React.FC<{ at: number; x: number; y: number; text: string; out?: number; size?: number; dark?: boolean }> = ({ at, x, y, text, out, size = 36, dark = true }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out + 8)) return null;
  const k = ease(f, at, at + 8);
  return <div style={{ position: 'absolute', left: x, top: y, background: dark ? INK : Y, color: dark ? Y : INK, fontFamily: SANS, fontWeight: 900, fontSize: size, padding: '8px 18px', letterSpacing: 0.5, transform: `scaleX(${k})`, transformOrigin: '0 50%', opacity: out !== undefined ? 1 - lin(f, out, out + 8) : 1 }}>{text}</div>;
};

/** Flat vector map of the North Atlantic (Natural Earth coastlines), with camera, places and dashed arrows. */
export const FlatMap: React.FC<{ cam: [number, number, number][]; arrows?: { from: string; to: string; at: number; color?: string; bend?: number; label?: string }[]; pins?: { p: string; at: number; label: string; sub?: string; side?: 'l' | 'r' }[] }> = ({ cam, arrows = [], pins = [] }) => {
  const f = useCurrentFrame();
  // cam keyframes: [frame, centreX, scale]
  let cx = cam[0][1], sc = cam[0][2];
  for (let i = 1; i < cam.length; i++) if (f >= cam[i - 1][0]) { const k = ease(f, cam[i - 1][0], cam[i][0]); cx = cam[i - 1][1] + (cam[i][1] - cam[i - 1][1]) * k; sc = cam[i - 1][2] + (cam[i][2] - cam[i - 1][2]) * k; }
  const M = fm as unknown as { W: number; H: number; land: string; places: Record<string, [number, number]> };
  const cy = 820;
  const tr = `translate(540 960) scale(${sc}) translate(${-cx} ${-cy})`;
  return (
    <AbsoluteFill style={{ background: '#e8e3d8' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <g transform={tr}>
          <path d={M.land} fill="#fbf9f4" stroke="#b9b1a2" strokeWidth={2 / sc} />
          {arrows.map((a, i) => {
            const A = M.places[a.from], B = M.places[a.to]; const k = ease(f, a.at, a.at + 26);
            const mx = (A[0] + B[0]) / 2, my = Math.min(A[1], B[1]) - (a.bend ?? 260);
            const d = `M ${A[0]},${A[1]} Q ${mx},${my} ${B[0]},${B[1]}`;
            return <g key={i}><path d={d} fill="none" stroke={a.color ?? INK} strokeWidth={10 / sc} strokeDasharray={`${22 / sc} ${14 / sc}`} opacity={k > 0 ? 1 : 0} pathLength={1} style={{ strokeDasharray: undefined }} />
              <path d={d} fill="none" stroke={a.color ?? INK} strokeWidth={10 / sc} strokeLinecap="round" pathLength={1} strokeDasharray={`${k} 1`} /></g>;
          })}
          {pins.map((p, i) => {
            if (f < p.at) return null; const q = M.places[p.p]; const k = ease(f, p.at, p.at + 8); const left = p.side === 'l';
            return <g key={i} transform={`translate(${q[0]} ${q[1]})`} opacity={k}>
              <circle r={(16 + 10 * (1 - k)) / sc} fill={RED} stroke="#fff" strokeWidth={5 / sc} />
              <g transform={`translate(${(left ? -1 : 1) * 30 / sc} ${-14 / sc}) scale(${1 / sc})`}>
                <rect x={left ? -16 - p.label.length * 27 : -4} y={-34} width={p.label.length * 27 + 20} height={52} fill={INK} />
                <text x={left ? -8 : 6} y={4} textAnchor={left ? 'end' : 'start'} fontFamily={SANS} fontWeight={900} fontSize={40} fill={Y}>{p.label}</text>
                {p.sub && <text x={left ? -8 : 6} y={62} textAnchor={left ? 'end' : 'start'} fontFamily={SANS} fontWeight={800} fontSize={36} fill={INK} stroke="#fbf9f4" strokeWidth={8} paintOrder="stroke">{p.sub}</text>}
              </g>
            </g>;
          })}
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 40, top: 150, fontFamily: TYPEW, fontWeight: 700, fontSize: 18, color: '#7a7264' }}>MAP · NATURAL EARTH COASTLINES · ROUTES ILLUSTRATIVE</div>
    </AbsoluteFill>
  );
};

/** Timeline 1945 → 2006 with the six deferred years marked. */
export const Timeline: React.FC<{ at: number; marks: number[]; markAt: number; endAt?: number }> = ({ at, marks, markAt, endAt }) => {
  const f = useCurrentFrame();
  const x0 = 90, x1 = 990, y = 1020, Y0 = 1945, Y1 = 2006;
  const X = (yr: number) => x0 + ((yr - Y0) / (Y1 - Y0)) * (x1 - x0);
  const k = ease(f, at, at + 30);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <line x1={x0} y1={y} x2={x0 + (x1 - x0) * k} y2={y} stroke={INK} strokeWidth={10} strokeLinecap="round" />
        {[1945, 1960, 1975, 1990, 2006].map((yr) => f >= at + ((yr - Y0) / (Y1 - Y0)) * 30 && (
          <g key={yr}><line x1={X(yr)} y1={y - 22} x2={X(yr)} y2={y + 22} stroke={INK} strokeWidth={5} />
            <text x={X(yr)} y={y + 70} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={yr === 2006 || yr === 1945 ? 40 : 30} fill={INK}>{yr}</text></g>
        ))}
        {marks.map((yr, i) => { const t = markAt + i * 5; if (f < t) return null; const s = 1 + 0.6 * (1 - ease(f, t, t + 8));
          return <g key={yr} transform={`translate(${X(yr)} ${y - 70}) scale(${s})`}>
            <line x1={-16} y1={-16} x2={16} y2={16} stroke={RED} strokeWidth={9} strokeLinecap="round" /><line x1={16} y1={-16} x2={-16} y2={16} stroke={RED} strokeWidth={9} strokeLinecap="round" />
            </g>; })}
        {endAt !== undefined && f >= endAt && <circle cx={X(2006)} cy={y} r={30 * ease(f, endAt, endAt + 10)} fill={Y} stroke={INK} strokeWidth={6} />}
      </svg>
    </div>
  );
};
