import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { Particles } from './kit';
import { Shake } from './vfx';
import { C, H, HEAD, SANS, SCENES, SERIF, TYPE, W, ease, hash01, lin, pf, wf } from './theme';

/*
 * "Pearl Harbor's Missing Third Strike" (7 December 1941): documentary Short with motion-still graphics.
 * t* shots are dramatized reconstructions (labelled); real photos (the Japanese aerial photo, a Kate over Hickam,
 * Pearl Harbor from the air in Oct 1941, Nagumo, a Zero on Akagi) are full-frame or framed prints with a REAL PHOTO label.
 */

// length (s) of each parallax clip, as rendered by scripts/parallax.py
const CLIP_S: Record<string, number> = { t01_carrier: 8, t02_admiral: 8, t03_tanks: 8 };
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
  const arch = name.startsWith('archival_'); // a* shots are AI stills: always labelled DRAMATIZED RECONSTRUCTION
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
const Print: React.FC<{ src: string; at: number; out?: number; y?: number; w?: number; h?: number; rot?: number; label: string; pos?: string; tag?: string; fit?: 'cover' | 'contain' }> = ({ src, at, out, y = 520, w = 560, h = 660, rot = -3, label, pos = '50% 30%', tag = 'REAL PHOTO', fit = 'cover' }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < at || (out !== undefined && f >= out)) return null;
  const k = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 160 } });
  const o = Math.min(1, k * 1.5) * (out !== undefined ? 1 - lin(f, out - 6, out) : 1);
  return (
    <div style={{ position: 'absolute', left: (W - w) / 2, top: y, width: w, opacity: o, transform: `rotate(${rot + (1 - k) * 8}deg) scale(${1.15 - 0.15 * k})`, background: '#f4eedf', padding: 16, paddingBottom: 70, boxShadow: '0 30px 60px rgba(0,0,0,0.8)' }}>
      <div style={{ width: w - 32, height: h, overflow: 'hidden', background: '#111' }}>
        <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: fit, objectPosition: pos, filter: fit === 'contain' ? 'sepia(0.15)' : 'grayscale(1) sepia(0.2) contrast(1.08)', transform: `scale(${1 + 0.05 * lin(f, at, at + 150)})` }} />
      </div>
      <div style={{ position: 'absolute', left: 22, right: 18, bottom: 20, fontFamily: TYPE, fontWeight: 700, fontSize: 28, color: C.ink, textAlign: 'center' }}>{label}</div>
      <div style={{ position: 'absolute', right: -14, top: -18, background: C.red, color: '#fff', fontFamily: HEAD, fontWeight: 700, fontSize: 30, padding: '4px 16px', letterSpacing: 2, transform: 'rotate(6deg)' }}>{tag}</div>
    </div>
  );
};


// POV hook headline: [line, red box, line font size, box font size]
const HOOK: [string, string, number?, number?] = ['YOU SANK THE BATTLESHIPS', 'DO YOU GO BACK?', 74, 96];

/** The hook as a headline, fully visible on frame 0 ("POV:" format), with a punch-in. */
const HookTitle: React.FC<{ out?: number; at?: number; still?: boolean }> = ({ out = 1e9, at = -99, still }) => {
  const f = useCurrentFrame();
  if (f >= out || f < at) return null;
  const o = (at > 0 ? lin(f, at, at + 4) : 1) * (1 - lin(f, out - 6, out));
  const k = still ? 1.1 : 1.1 - 0.1 * ease(f, 0, 10); // the loop ends on 1.1, the same as frame 0
  return (
    <div style={{ position: 'absolute', left: 20, right: 20, top: 640, opacity: o, textAlign: 'center', transform: `scale(${k})` }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 84, letterSpacing: 6, color: C.gold, textShadow: '0 6px 0 #000, 0 10px 28px rgba(0,0,0,0.95)' }}>POV:</div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: HOOK[2] ?? 76, lineHeight: 1, color: '#fff', textShadow: '0 8px 0 #000, 0 12px 34px rgba(0,0,0,0.95)', whiteSpace: 'nowrap' }}>{HOOK[0]}</div>
      <div style={{ display: 'inline-block', marginTop: 18, background: 'rgba(142,27,22,0.94)', border: `6px solid ${C.gold}`, padding: '6px 30px', fontFamily: HEAD, fontWeight: 700, fontSize: HOOK[3] ?? 92, color: '#fff', whiteSpace: 'nowrap' }}>{HOOK[1]}</div>
    </div>
  );
};

/** A typed telegram/dispatch card (code-drawn, so the text is exact). */
const Telegram: React.FC<{ at: number; lines: string[]; head?: string; out?: number; y?: number; rot?: number; x?: number; w?: number; size?: number }> = ({ at, lines, head = 'NAVAL MESSAGE · 7 DEC 1941', out, y = 360, rot = -2, x = 70, w = 940, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out)) return null;
  const k = ease(f, at, at + 8); const total = lines.join('').length;
  let left = Math.ceil(total * lin(f, at + 4, at + 4 + total * 1.1));
  return (
    <div style={{ position: 'absolute', left: x, width: w, top: y, opacity: k * (out !== undefined ? 1 - lin(f, out - 6, out) : 1), transform: `translateY(${30 * (1 - k)}px) rotate(${rot}deg)`, background: 'linear-gradient(170deg,#f3ead4,#e2d3ae)', padding: '26px 36px 34px', boxShadow: '0 20px 50px rgba(0,0,0,0.75)' }}>
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: C.red, borderBottom: '3px solid #2a2117', paddingBottom: 8 }}>{head}</div>
      {lines.map((l, i) => { const n = Math.max(0, Math.min(l.length, left)); left -= l.length; return <div key={i} style={{ fontFamily: TYPE, fontWeight: 700, fontSize: size, lineHeight: 1.15, color: '#2a2117', marginTop: 14, minHeight: size * 1.15 }}>{l.slice(0, n)}</div>; })}
    </div>
  );
};

/** A real photograph, full frame, with a slow push and a REAL PHOTO label. */
const FullPhoto: React.FC<{ src: string; label: string; pos?: string; from?: number; zoom?: number; grade?: string; z?: [number, number, number]; origin?: string }> = ({ src, label, pos = '50% 50%', from = 0, zoom = 0.07, grade = 'grayscale(1) sepia(0.25) contrast(1.15)', z, origin = '50% 50%' }) => {
  const f = useCurrentFrame();
  const sc = z ? z[0] + (z[1] - z[0]) * ease(f, 0, z[2]) : 1.06 + zoom * lin(f, from, from + 240);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Img src={staticFile(src)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: grade, transform: `scale(${sc})`, transformOrigin: origin }} />
      <div style={{ position: 'absolute', left: 40, bottom: 330, fontFamily: TYPE, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: 'rgba(246,236,212,0.85)', textShadow: '0 2px 8px #000' }}>{label}</div>
    </AbsoluteFill>
  );
};

/** The real photo of the USS Arizona burning: first and last frame. */
// The hook opens wide (1.0) and zooms in hard; the loop ending zooms back out to exactly 1.0, so the last frame matches frame 0.
const Arizona: React.FC<{ z?: [number, number, number] }> = ({ z = [1.0, 1.32, 60] }) => <FullPhoto src="assets/archival/arizona.jpg" label="REAL PHOTO · USS ARIZONA · 7 DEC 1941" pos="42% 50%" z={z} />;

/** Big date card, typed on. */
const DateCard: React.FC<{ at: number; text: string; sub?: string; out?: number; y?: number }> = ({ at, text, sub, out, y = 200 }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out)) return null;
  const n = Math.ceil(text.length * lin(f, at, at + 12));
  const o = out !== undefined ? 1 - lin(f, out - 6, out) : 1;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', opacity: o }}>
      <div style={{ display: 'inline-block', background: 'rgba(239,230,210,0.95)', padding: '10px 36px', transform: 'rotate(-2deg)', boxShadow: '0 16px 40px rgba(0,0,0,0.7)' }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 96, letterSpacing: 4, color: C.ink, whiteSpace: 'nowrap' }}>{text.slice(0, n)}</div>
        {sub && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: C.red, opacity: lin(f, at + 10, at + 16) }}>{sub}</div>}
      </div>
    </div>
  );
};

/** Side-view diagram of a battleship with four triple turrets; Turret No. 4 (aft) highlighted. Schematic. */
const ShipDiagram: React.FC<{ at: number; y?: number }> = ({ at, y = 330 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = ease(f, at, at + 14), h = lin(f, at + 12, at + 20), pulse = 0.6 + 0.4 * Math.sin(f / 5);
  const T = [[300, 'No. 1'], [390, 'No. 2'], [690, 'No. 3'], [780, 'No. 4']] as const;
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: y, opacity: k, background: 'rgba(14,10,6,0.82)', border: `3px solid ${C.gold}`, padding: '18px 10px 12px' }}>
      <svg width={1000} height={300} viewBox="0 0 1000 300">
        <path d="M40,170 L960,170 L930,215 L90,215 Z" fill="#5a5a5a" stroke="#d8c9a6" strokeWidth={3} />
        <rect x={470} y={95} width={120} height={75} fill="#5a5a5a" stroke="#d8c9a6" strokeWidth={3} />
        <rect x={500} y={40} width={14} height={60} fill="#d8c9a6" /><rect x={555} y={55} width={10} height={45} fill="#d8c9a6" />
        {T.map(([x, l], i) => <g key={l}><rect x={x - 32} y={140} width={64} height={30} rx={6} fill={i === 3 ? C.gold : '#7a7a7a'} stroke="#d8c9a6" strokeWidth={2} opacity={i === 3 ? 0.6 + 0.4 * pulse * h + (1 - h) * 0.4 : 1} />
          {[0, 1, 2].map((j) => <line key={j} x1={i < 2 ? x + 30 : x - 30} y1={148 + j * 7} x2={i < 2 ? x + 95 : x - 95} y2={148 + j * 7} stroke="#d8c9a6" strokeWidth={3} />)}
          <text x={x} y={250} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={28} fill={i === 3 ? C.gold : '#d8c9a6'}>{l}</text></g>)}
        <path d="M780,130 L780,70" stroke={C.gold} strokeWidth={4} opacity={h} /><circle cx={780} cy={60} r={10} fill={C.gold} opacity={h} />
        <text x={500} y={290} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={24} fill="#f6ecd4" opacity={h}>ASHES PLACED IN THE BARBETTE OF TURRET NO. 4</text>
      </svg>
      <div style={{ position: 'absolute', right: 14, top: 8, fontFamily: TYPE, fontWeight: 700, fontSize: 18, letterSpacing: 2, color: 'rgba(246,236,212,0.6)' }}>SCHEMATIC</div>
    </div>
  );
};


/* ───────────── scenes ───────────── */
const HOOK_IMG = 'assets/archival/jpview.jpg', HOOK_LABEL = 'REAL PHOTO · TAKEN FROM A JAPANESE PLANE · 7 DEC 1941';
const HookPhoto: React.FC<{ z?: [number, number, number] }> = ({ z = [1.0, 1.32, 60] }) => <FullPhoto src={HOOK_IMG} label={HOOK_LABEL} pos="55% 50%" z={z} />;

// S01 hook: the attack from a Japanese plane (real photo), hard zoom-in, POV headline.
const S01: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}><HookPhoto /><Dim top={0.5} bottom={0.6} /><HookTitle /></AbsoluteFill>
);

// S02 two waves have hit Pearl Harbor.
const S02: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <FullPhoto src="assets/archival/kate.jpg" label="REAL PHOTO · JAPANESE BOMBER OVER HICKAM FIELD, 7 DEC 1941" pos="50% 50%" />
    <Dim />
    <DateCard at={0} out={wf(2, 'two') - 2} text="7 DECEMBER 1941" sub="PEARL HARBOR" />
    <Count at={wf(2, 'two') - 2} to={2} label="WAVES · 353 PLANES" dur={10} />
  </AbsoluteFill>
);

// S03 what was hit, what was not (real aerial photo, Oct 1941).
const S03: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <FullPhoto src="assets/archival/harbor41.jpg" label="REAL PHOTO · PEARL HARBOR FROM THE AIR, OCT 1941" pos="50% 50%" zoom={0.12} />
    <Dim />
    <Chips top={190} items={[{ at: wf(3, 'burning') - 2, t: '✓ BATTLESHIPS HIT' }, { at: wf(3, 'oil') - 2, t: '✕ OIL TANK FARMS' }, { at: wf(3, 'repair') - 2, t: '✕ REPAIR YARDS' }, { at: wf(3, 'submarine') - 2, t: '✕ SUBMARINE BASE' }]} />
    <Verdict at={wf(3, 'untouched') - 2} text="UNTOUCHED" color={C.gold} y={1060} rot={-6} />
  </AbsoluteFill>
);

// S04 officers urge Nagumo to strike again (real portrait over the real carrier-deck photo).
const S04: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <FullPhoto src="assets/archival/carrier_deck.jpg" label="REAL PHOTO · ABOARD A JAPANESE CARRIER · 7 DEC 1941" pos="34% 50%" z={[1.55, 1.65, 150]} origin="40% 92%" grade="grayscale(1) sepia(0.25) contrast(1.25) brightness(0.78)" />
    <Dim />
    <Print src="assets/archival/nagumo.jpg" at={wf(4, 'nagumo') - 8} y={300} w={560} h={640} rot={-3} label="VICE ADM. CHUICHI NAGUMO" pos="50% 25%" />
    <Chips top={190} items={[{ at: wf(4, 'strike') - 2, t: 'A THIRD STRIKE?' }]} />
  </AbsoluteFill>
);

// S05 Nagumo's reasons (dramatized admiral on the bridge).
const S05: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Shot name="t02_admiral" from={0} to={end(5)} />
    <Dim />
    <Verdict at={wf(5, 'no') - 2} out={wf(5, 'fuel') + 10} text="NO" y={420} rot={-6} />
    <Chips top={470} items={[{ at: wf(5, 'fuel') - 2, t: 'FUEL AT ITS LIMIT' }, { at: wf(5, 'losses') - 2, t: 'LOSSES ROSE IN WAVE 2' }, { at: wf(5, 'dark') - 2, t: 'PLANES WOULD LAND IN THE DARK' }]} />
  </AbsoluteFill>
);

// S06 the carriers turn for home (real photo of a Zero on Akagi during the mission).
const S06: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <FullPhoto src="assets/archival/akagi_zero.jpg" label="REAL PHOTO · A ZERO ON THE CARRIER AKAGI, PEARL HARBOR MISSION" pos="50% 50%" zoom={0.1} />
    <Dim />
    <Verdict at={wf(6, 'home') - 4} text="TURN FOR HOME" y={1060} rot={-6} />
  </AbsoluteFill>
);

// S07 the oil and the shipyards kept the fleet running, to Midway (dramatized tanks).
const S07: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Shot name="t03_tanks" from={0} to={end(7)} />
    <Dim />
    <Chips top={190} items={[{ at: wf(7, 'oil') - 2, t: 'OIL & SHIPYARDS: SURVIVED' }]} />
    <DateCard at={wf(7, 'midway') - 6} text="MIDWAY" sub="JUNE 1942" y={420} />
  </AbsoluteFill>
);

// S08 Nimitz and Yamamoto (quote cards, typed).
const S08: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Shot name="t03_tanks" from={-90} to={end(8)} fadeIn={0} />
    <AbsoluteFill style={{ background: 'rgba(0,0,0,0.5)' }} />
    <Telegram at={wf(8, 'nimitz') - 2} lines={['"IT WOULD HAVE PROLONGED', 'THE WAR ANOTHER', 'TWO YEARS."']} head="ADM. CHESTER NIMITZ, LATER" y={240} size={56} />
    <Telegram at={wf(8, 'yamamoto') - 2} lines={['"A GREAT MISTAKE."']} head="ADM. ISOROKU YAMAMOTO, LATER" y={720} rot={2} size={60} />
  </AbsoluteFill>
);

// S09 "All because of one choice." -> back to frame 0 (loop).
const S09: React.FC = () => {
  const l = wf(9, 'choice');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shot name="t02_admiral" from={0} to={l + 12} />
      <Dim />
      <Sequence from={l + 8} layout="none"><HookPhoto z={[1.2, 1.0, Math.max(6, end(9) - 12 - l - 8)]} /><Dim top={0.5} bottom={0.6} /><HookTitle at={4} still /></Sequence>
    </AbsoluteFill>
  );
};

export const SCENE_COMPS = [S01, S02, S03, S04, S05, S06, S07, S08, S09];
