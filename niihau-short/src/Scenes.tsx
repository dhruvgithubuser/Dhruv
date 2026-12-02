import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { Particles } from './kit';
import { Shake } from './vfx';
import { C, H, HEAD, SANS, SCENES, SERIF, TYPE, W, ease, hash01, lin, pf, wf } from './theme';
import maps from './data/maps.json';

const MAP = (maps as unknown as Record<string, { lon0: number; lon1: number; lat0: number; lat1: number; d: string }>).hawaii;

/*
 * "The Niihau Incident" (Hawaii, 7-13 December 1941) - cinematic documentary Short.
 * n* shots are dramatized reconstructions (labelled on screen); real photos (the remains of Nishikaichi's burned Zero,
 * Niihau from the air, a Zero in his markings at the Pacific Aviation Museum, the Purple Heart) are framed prints.
 */

// length (s) of each parallax clip, as rendered by scripts/parallax.py
const CLIP_S: Record<string, number> = { n01_crash: 9, n02_village: 8, n03_papers: 7, n04_party: 7, n05_radio: 7, n06_fire: 8, n07_couple: 7, n08_wall: 8, n09_dusk: 8 };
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

/** The hook as a headline, fully visible on frame 0 (matches the YouTube title). */
const HookTitle: React.FC<{ out: number }> = ({ out }) => {
  const f = useCurrentFrame();
  if (f >= out) return null;
  const o = 1 - lin(f, out - 8, out);
  return (
    <div style={{ position: 'absolute', left: 30, right: 30, top: 760, opacity: o, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 70, lineHeight: 1.04, color: '#fff', textShadow: '0 6px 0 #000, 0 10px 30px rgba(0,0,0,0.9)', whiteSpace: 'nowrap' }}>A PEARL HARBOR PILOT CRASHED</div>
      <div style={{ display: 'inline-block', marginTop: 14, background: 'rgba(142,27,22,0.92)', border: `5px solid ${C.gold}`, padding: '4px 26px', fontFamily: HEAD, fontWeight: 700, fontSize: 76, color: '#fff', whiteSpace: 'nowrap' }}>WHERE NOBODY KNEW</div>
      <div style={{ marginTop: 16, fontFamily: TYPE, fontWeight: 700, fontSize: 32, letterSpacing: 4, color: C.gold, textShadow: '0 3px 10px #000' }}>NIIHAU, HAWAII · DECEMBER 1941</div>
    </div>
  );
};

/** Ink-and-paper map of Niihau, Kauai and Oahu (Natural Earth 10m), with the flight path drawn on. */
const HawaiiMap: React.FC<{ route: number; pins: number }> = ({ route, pins }) => {
  const f = useCurrentFrame();
  const P = (lon: number, lat: number): [number, number] => [((lon - MAP.lon0) / (MAP.lon1 - MAP.lon0)) * W, ((MAP.lat1 - lat) / (MAP.lat1 - MAP.lat0)) * H];
  const oahu = P(-157.97, 21.36), nii = P(-160.15, 21.9), kau = P(-159.5, 22.07);
  const p = ease(f, route, route + 50);
  const mx = (oahu[0] + nii[0]) / 2, my = Math.min(oahu[1], nii[1]) - 380;
  const bx = (1 - p) * (1 - p) * oahu[0] + 2 * (1 - p) * p * mx + p * p * nii[0], by = (1 - p) * (1 - p) * oahu[1] + 2 * (1 - p) * p * my + p * p * nii[1];
  const lab = (x: number, y: number, t: string, at: number, sz = 52, col: string = C.ink) => <text x={x} y={y} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={sz} fill={col} stroke="#efe6d2" strokeWidth={8} paintOrder="stroke" opacity={lin(f, at, at + 8)}>{t}</text>;
  return (
    <AbsoluteFill style={{ background: '#d9ccab' }}>
      <Img src={staticFile('assets/backgrounds/paper.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.9 }} />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, transform: `scale(${1.02 + 0.06 * lin(f, 0, 200)})`, transformOrigin: '40% 55%' }}>
        <defs><pattern id="hh" width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1={0} y1={0} x2={0} y2={12} stroke="rgba(42,33,23,0.35)" strokeWidth={2.4} /></pattern></defs>
        {Array.from({ length: 8 }, (_, i) => <line key={i} x1={0} y1={240 + i * 240} x2={W} y2={240 + i * 240} stroke="rgba(42,33,23,0.12)" strokeWidth={2} strokeDasharray="8 12" />)}
        <path d={MAP.d} fill="rgba(196,176,128,0.85)" stroke={C.ink} strokeWidth={3} />
        <path d={MAP.d} fill="url(#hh)" />
        {p > 0 && <path d={`M${oahu[0]},${oahu[1]} Q${mx},${my} ${bx},${by}`} fill="none" stroke={C.red} strokeWidth={8} strokeDasharray="22 14" strokeLinecap="round" />}
        {p > 0 && p < 1 && <g transform={`translate(${bx},${by}) rotate(${-150})`}><path d="M-30,0 L22,-3 L32,0 L22,3 Z M-4,-2 L-12,-22 L-4,-22 L8,-2 Z M-4,2 L-12,22 L-4,22 L8,2 Z" fill={C.ink} /></g>}
        {[[oahu, 0], [nii, 1]].map(([pt, i]) => { const [x, y] = pt as [number, number]; const k = ease(f, pins + (i as number) * 30, pins + (i as number) * 30 + 10); return k > 0 ? <g key={i as number} opacity={k}><circle cx={x} cy={y} r={22 + 6 * Math.sin(f / 6)} fill="none" stroke={C.red} strokeWidth={4} /><circle cx={x} cy={y} r={12} fill={C.red} stroke="#f2e8d2" strokeWidth={4} /></g> : null; })}
        {lab(oahu[0] - 60, oahu[1] + 110, 'Pearl Harbor', pins)}
        {lab(oahu[0], oahu[1] - 130, 'OAHU', pins, 44)}
        {lab(nii[0] + 120, nii[1] + 120, 'Niihau', pins + 30, 60, C.red)}
        {lab(kau[0] + 40, kau[1] - 150, 'Kauai', pins + 30, 40)}
      </svg>
    </AbsoluteFill>
  );
};

/** Two-option question cards for the comments. */
const Ask: React.FC<{ at: number; q: string; a: string; b: string }> = ({ at, q, a, b }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const card = (t: number, l: string, txt: string, x: number, col: string) => f < t ? null : (
    <div style={{ position: 'absolute', left: x, top: 1000, width: 440, transform: `scale(${0.8 + 0.2 * ease(f, t, t + 8)})`, opacity: lin(f, t, t + 6), background: 'rgba(14,10,6,0.88)', border: `4px solid ${col}`, padding: '18px 22px', textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 40, color: col }}>{l}</div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 52, color: '#fff' }}>{txt}</div>
    </div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 40, right: 40, top: 760, textAlign: 'center', opacity: lin(f, at, at + 8), fontFamily: HEAD, fontWeight: 700, fontSize: 72, lineHeight: 1.05, color: '#fff', textShadow: '0 8px 24px #000' }}>{q}</div>
      {card(at + 4, 'A', a, 70, '#6fbf73')}
      {card(at + 12, 'B', b, 570, C.redHi)}
    </>
  );
};

/* ───────────── scenes ───────────── */

// S01 hook: the crashed Zero in a Niihau field, headline from frame 0; "2 DEAD"; "WHY?"
const S01: React.FC = () => {
  const sx = wf(1, '6'), dd = wf(1, 'dead'), wh = wf(1, 'why');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shake hits={[dd]} amp={14}>
        <Shot name="n01_crash" from={0} to={end(1)} fadeIn={0} />
        <Haze color="200,190,170" o={0.25} y={900} />
      </Shake>
      <Dim />
      <HookTitle out={sx} />
      <Chips top={190} items={[{ at: sx, t: '6 DAYS LATER…' }]} />
      <Verdict at={dd} out={wh} text="2 DEAD" y={1060} rot={-6} />
      <Verdict at={wh} text="WHY?" y={1060} rot={-6} />
    </AbsoluteFill>
  );
};

// S02 7 December 1941: from Pearl Harbor to Niihau; a Zero in his markings.
const S02: React.FC = () => {
  const z = wf(2, 'zero');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <HawaiiMap route={wf(2, 'damaged') - 6} pins={4} />
      <Slate at={2} place="7 DECEMBER 1941" date="2ND WAVE · PEARL HARBOR" />
      <Print src="assets/archival/zero.jpg" at={z} out={wf(2, 'niihau') - 2} y={420} w={760} h={480} rot={-3} label="A ZERO IN HIS PLANE'S MARKINGS" pos="50% 50%" tag="MUSEUM" />
      <Chips top={380} items={[{ at: wf(2, 'niihau'), t: '≈145 MI FROM PEARL HARBOR' }]} />
    </AbsoluteFill>
  );
};

// S03 "uninhabited": 136 people, no phones, no electricity.
const S03: React.FC = () => {
  const n = wf(3, '136');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shot name="n02_village" from={0} to={end(3)} />
      <Dim />
      <Verdict at={wf(3, 'empty') - 2} out={n} text={'"EMPTY ISLAND"'} color={C.gold} y={420} rot={-6} />
      <Count at={n} to={136} label="PEOPLE LIVED HERE" dur={24} />
      <Chips top={520} items={[{ at: wf(3, 'phones'), t: '✕ NO PHONES' }, { at: wf(3, 'electricity'), t: '✕ NO ELECTRICITY' }]} />
    </AbsoluteFill>
  );
};

// S04 Hawila Kaleohano takes the pistol and papers; then a party.
const S04: React.FC = () => {
  const th = wf(4, 'then');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shot name="n03_papers" from={0} to={th + 6} />
      <Shot name="n04_party" from={th} to={end(4)} />
      <Dim />
      <Slate at={2} place="HAWILA KALEOHANO" date="NIIHAU RESIDENT" out={th} />
      <Chips top={430} items={[{ at: wf(4, 'pistol'), t: 'PISTOL: TAKEN' }, { at: wf(4, 'papers'), t: 'PAPERS: TAKEN' }]} out={th} />
      <Verdict at={wf(4, 'party') - 2} text="A PARTY" color={C.gold} y={1060} rot={-6} />
    </AbsoluteFill>
  );
};

// S05 that night: the radio and the news.
const S05: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Shot name="n05_radio" from={0} to={end(5)} />
    <Dim top={0.6} bottom={0.7} />
    <Chips top={190} items={[{ at: wf(5, 'radio') - 2, t: 'BATTERY RADIO' }]} />
    <Verdict at={wf(5, 'pearl') - 2} text="PEARL HARBOR" y={1060} rot={-6} />
  </AbsoluteFill>
);

// S06 the Haradas help him; he burns his plane (real photo of the remains).
const S06: React.FC = () => {
  const b = wf(6, 'burns');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shot name="n06_fire" from={0} to={end(6)} />
      <Dim />
      <Chips top={190} items={[{ at: wf(6, 'two'), t: 'YOSHIO & IRENE HARADA' }, { at: wf(6, 'escapes'), t: 'THE PILOT ESCAPES' }]} />
      <Print src="assets/archival/burned.jpg" at={b} y={520} w={820} h={560} rot={2} label="WHAT WAS LEFT OF HIS ZERO" pos="50% 50%" />
    </AbsoluteFill>
  );
};

// S07 Ben and Ella Kanahele taken hostage.
const S07: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Shot name="n07_couple" from={0} to={end(7)} />
    <Dim />
    <Slate at={2} place="BEN & ELLA KANAHELE" date="13 DECEMBER 1941" />
    <Verdict at={wf(7, 'hostage') - 2} text="HOSTAGES" y={1060} rot={-6} />
  </AbsoluteFill>
);

// S08 shot three times; the stone wall; the rock.
const S08: React.FC = () => {
  const s = wf(8, 'shot'), th = wf(8, 'throws'), r = wf(8, 'rock'), d = wf(8, 'dies');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shake hits={[s, s + 8, s + 16, th]} amp={22}>
        <Shot name="n08_wall" from={0} to={end(8)} />
      </Shake>
      <Flash at={s} /><Flash at={s + 8} /><Flash at={s + 16} />
      <Dim />
      <Count at={s} to={3} label="TIMES BEN WAS SHOT" dur={16} />
      <Chips top={520} items={[{ at: th, t: 'STILL FIGHTING' }, { at: r, t: 'ELLA: A ROCK' }]} out={d} />
      <Verdict at={d - 2} text="PILOT DEAD" y={1060} rot={-6} />
    </AbsoluteFill>
  );
};

// S09 Yoshio Harada: the second death.
const S09: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Shot name="n09_dusk" from={0} to={end(9)} />
    <AbsoluteFill style={{ background: 'rgba(0,0,0,0.35)' }} />
    <Dim top={0.6} bottom={0.75} />
    <Slate at={2} place="YOSHIO HARADA" date="HAWAII-BORN · HELPED THE PILOT" />
    <Verdict at={wf(9, 'himself') + 2} text="2 DEAD" y={1060} rot={-6} />
  </AbsoluteFill>
);

// S10 Ben's medals, Ella's nothing; the question.
const S10: React.FC = () => {
  const f = useCurrentFrame();
  const q = wf(10, 'should'), b = wf(10, 'below');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shot name="n09_dusk" from={0} to={end(10) + 40} />
      <Dim top={0.6} bottom={0.75} />
      <Print src="assets/archival/purple.png" at={2} out={q} y={300} w={440} h={600} rot={-3} label="PURPLE HEART" pos="50% 40%" tag="1945" fit="contain" />
      <Chips top={190} items={[{ at: wf(10, 'ben'), t: 'BEN: MEDAL FOR MERIT + PURPLE HEART' }]} out={q} />
      <Verdict at={wf(10, 'nothing') - 2} out={q} text="ELLA: NOTHING" y={1060} rot={-6} />
      <Ask at={q} q="SHOULD ELLA HAVE GOT A MEDAL?" a="YES" b="NO" />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1600, textAlign: 'center', opacity: lin(f, b + 6, b + 16) }}>
        <span style={{ background: C.red, color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 40, padding: '12px 30px', letterSpacing: 2 }}>FOLLOW · BURIED CHRONICLES</span>
      </div>
    </AbsoluteFill>
  );
};

export const SCENE_COMPS = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10];
