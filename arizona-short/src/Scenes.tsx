import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { Particles } from './kit';
import { Shake } from './vfx';
import { C, H, HEAD, SANS, SCENES, SERIF, TYPE, W, ease, hash01, lin, pf, wf } from './theme';

/*
 * "Pearl Harbor Survivors Buried Inside the USS Arizona" - documentary Short with motion-still graphics.
 * a* shots are dramatized reconstructions (labelled on screen, no real person depicted); real photos (the Arizona
 * burning, the Japanese aerial photo, the memorial over the wreck, the plaque of survivors interred, the wall of
 * names) are full-frame with a REAL PHOTO label. Facts and sources: output/research_brief.md.
 */

// length (s) of each parallax clip, as rendered by scripts/parallax.py
const CLIP_S: Record<string, number> = { a01_rope: 9, a02_diver: 8, a03_veteran: 8, a04_harbor: 8, a05_deckpov: 8, a06_ropepov: 8, a08_oil: 8 };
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

/** The hook as a headline, fully visible on frame 0 ("POV:" format), with a punch-in. */
const HookTitle: React.FC<{ out?: number; at?: number; still?: boolean }> = ({ out = 1e9, at = -99, still }) => {
  const f = useCurrentFrame();
  if (f >= out || f < at) return null;
  const o = (at > 0 ? lin(f, at, at + 4) : 1) * (1 - lin(f, out - 6, out));
  const k = still ? 1.1 : 1.1 - 0.1 * ease(f, 0, 10); // the loop ends on 1.1, the same as frame 0
  return (
    <div style={{ position: 'absolute', left: 20, right: 20, top: 640, opacity: o, textAlign: 'center', transform: `scale(${k})` }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 84, letterSpacing: 6, color: C.gold, textShadow: '0 6px 0 #000, 0 10px 28px rgba(0,0,0,0.95)' }}>POV:</div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 76, lineHeight: 1, color: '#fff', textShadow: '0 8px 0 #000, 0 12px 34px rgba(0,0,0,0.95)', whiteSpace: 'nowrap' }}>YOU SURVIVED THE ARIZONA</div>
      <div style={{ display: 'inline-block', marginTop: 18, background: 'rgba(142,27,22,0.94)', border: `6px solid ${C.gold}`, padding: '6px 30px', fontFamily: HEAD, fontWeight: 700, fontSize: 92, color: '#fff', whiteSpace: 'nowrap' }}>THEN WENT BACK</div>
    </div>
  );
};

/** A real photograph, full frame, with a slow push and a REAL PHOTO label. */
const FullPhoto: React.FC<{ src: string; label: string; pos?: string; from?: number; zoom?: number; grade?: string; z?: [number, number, number] }> = ({ src, label, pos = '50% 50%', from = 0, zoom = 0.07, grade = 'grayscale(1) sepia(0.25) contrast(1.15)', z }) => {
  const f = useCurrentFrame();
  const sc = z ? z[0] + (z[1] - z[0]) * ease(f, 0, z[2]) : 1.06 + zoom * lin(f, from, from + 240);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Img src={staticFile(src)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: grade, transform: `scale(${sc})` }} />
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

// S01 hook: the Arizona burning (real photo), hard zoom-in from frame 0, POV headline.
const S01: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}><Arizona /><Dim top={0.5} bottom={0.6} /><HookTitle /></AbsoluteFill>
);

// S02 you're a sailor on the Arizona (POV, dramatized).
const S02: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Shot name="a05_deckpov" from={0} to={end(2)} />
    <Haze color="60,55,50" o={0.3} y={700} />
    <Dim />
    <DateCard at={2} out={wf(2, 'sailor') - 2} text="7 DECEMBER 1941" sub="PEARL HARBOR" />
    <Chips top={190} items={[{ at: wf(2, 'arizona') - 2, t: 'YOU: SAILOR, USS ARIZONA' }, { at: wf(2, 'battleship') - 2, t: 'BATTLESHIP ROW' }]} />
  </AbsoluteFill>
);

// S03 the bomb and the magazine (real Japanese aerial photo).
const S03: React.FC = () => {
  const m = wf(3, 'magazine');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shake hits={[wf(3, 'bomb'), m, m + 8]} amp={24}><FullPhoto src="assets/archival/jpview.jpg" label="REAL PHOTO · TAKEN FROM A JAPANESE PLANE · 7 DEC 1941" pos="55% 50%" /></Shake>
      <Flash at={wf(3, 'bomb')} /><Flash at={m} color="255,170,90" /><Flash at={m + 8} />
      <Dim />
      <Chips top={190} items={[{ at: wf(3, '8') - 2, t: 'JUST AFTER 8:00 AM' }, { at: wf(3, 'turrets') - 2, t: 'BOMB: BETWEEN THE FORWARD TURRETS' }]} />
      <Verdict at={m - 2} text="MAGAZINE EXPLODES" y={1060} rot={-6} />
    </AbsoluteFill>
  );
};

// S04 1,177 shipmates; nearly half of all Americans killed that day (real photo).
const S04: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <FullPhoto src="assets/archival/arizona.jpg" label="REAL PHOTO · USS ARIZONA · 7 DEC 1941" pos="42% 50%" zoom={0.12} />
    <Dim />
    <Count at={wf(4, '1177') - 2} to={1177} label="YOUR SHIPMATES · DEAD" dur={26} />
    <Chips top={470} items={[{ at: wf(4, 'half') - 2, t: 'NEARLY HALF OF ALL U.S. DEAD THAT DAY' }]} />
  </AbsoluteFill>
);

// S05 a line from the Vestal (POV hands on the rope, dramatized).
const S05: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Shot name="a06_ropepov" from={0} to={end(5)} />
    <Haze color="60,55,50" o={0.3} y={800} />
    <Dim />
    <Chips top={190} items={[{ at: wf(5, 'line') - 2, t: 'A LINE FROM THE USS VESTAL' }, { at: wf(5, 'hand') - 2, t: 'HAND OVER HAND' }]} />
  </AbsoluteFill>
);

// S06 Lauren Bruner: burned over 70%, second-to-last man off.
const S06: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Shot name="a01_rope" from={0} to={end(6)} />
    <Haze color="60,55,50" o={0.3} y={700} />
    <Dim />
    <Slate at={2} place="LAUREN BRUNER" date="FIRE CONTROLMAN · USS ARIZONA" />
    <Chips top={470} items={[{ at: wf(6, '70') - 2, t: 'BURNS OVER 70% OF HIS BODY' }]} />
    <Verdict at={wf(6, 'secondtolast') - 2} text="2ND-TO-LAST MAN OFF" y={1060} rot={-6} />
  </AbsoluteFill>
);

// S07 never raised; still inside; still leaks oil (dramatized oil on the water).
const S07: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Shot name="a08_oil" from={0} to={end(7)} />
    <Dim />
    <Chips top={190} items={[{ at: wf(7, 'raised') - 2, t: 'NEVER RAISED' }, { at: wf(7, 'inside') - 2, t: 'MOST OF THE CREW: STILL INSIDE' }, { at: wf(7, 'oil') - 2, t: 'STILL LEAKS OIL' }]} />
  </AbsoluteFill>
);

// S08 the 1962 memorial (real photo).
const S08: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <FullPhoto src="assets/archival/aerial.jpg" label="REAL PHOTO · THE MEMORIAL, BUILT OVER THE WRECK" pos="42% 50%" grade="saturate(0.8) contrast(1.08)" />
    <Dim />
    <DateCard at={wf(8, '1962') - 4} text="1962" sub="A MEMORIAL OVER THE WRECK" />
  </AbsoluteFill>
);

// S09 from 1982: your choice; divers place the ashes inside (dramatized) + Turret No. 4 schematic.
const S09: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Shot name="a02_diver" from={0} to={end(9)} />
    <Dim />
    <DateCard at={wf(9, '1982') - 2} out={wf(9, 'when')} text="SINCE 1982" sub="YOUR CHOICE" />
    <ShipDiagram at={wf(9, 'divers') - 4} y={250} />
  </AbsoluteFill>
);

// S10 44 chose it (real photo of the plaque).
const S10: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <FullPhoto src="assets/archival/urnlist.jpg" label="REAL PHOTO · PLAQUE OF SURVIVORS INTERRED IN THE SHIP" pos="30% 60%" zoom={0.12} grade="sepia(0.2) contrast(1.1)" />
    <Dim />
    <Count at={wf(10, '44') - 2} to={44} label="SURVIVORS CHOSE IT" dur={14} />
  </AbsoluteFill>
);

// S11 the last: Lauren Bruner, 7 December 2019, 78 years to the day.
const S11: React.FC = () => {
  const d = wf(11, 'december');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shot name="a03_veteran" from={0} to={d + 6} />
      <Shot name="a04_harbor" from={d} to={end(11)} />
      <Dim />
      <Chips top={190} items={[{ at: wf(11, 'last') - 2, t: 'THE 44TH AND LAST: LAUREN BRUNER' }]} out={d} />
      <DateCard at={d - 2} text="7 DECEMBER 2019" sub="78 YEARS TO THE DAY" y={260} />
    </AbsoluteFill>
  );
};

// S12 Lou Conter, the last Arizona survivor, died 2024 aged 102 (real photo of the memorial; no AI image of a real person).
const S12: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <FullPhoto src="assets/archival/aerial.jpg" label="REAL PHOTO · THE USS ARIZONA MEMORIAL" pos="60% 50%" zoom={0.1} grade="saturate(0.6) contrast(1.08) brightness(0.8)" />
    <Dim />
    <Slate at={2} place="LOU CONTER" date="LAST USS ARIZONA SURVIVOR" />
    <DateCard at={wf(12, '2024') - 4} text="2024 · AGE 102" sub="THE LAST ONE" y={480} />
  </AbsoluteFill>
);

// S13 1,177 never left: the wall of names (real photo), then back to the first frame (replay loop).
const S13: React.FC = () => {
  const l = wf(13, 'left');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <FullPhoto src="assets/archival/wall.jpg" label="REAL PHOTO · THE ARIZONA MEMORIAL WALL OF NAMES" pos="50% 40%" zoom={0.1} grade="sepia(0.15) contrast(1.05)" />
      <Dim />
      <Count at={wf(13, '1177') - 2} to={1177} label="NEVER LEFT" dur={20} />
      <Sequence from={l + 8} layout="none"><Arizona z={[1.2, 1.0, Math.max(6, end(13) - 12 - l - 8)]} /><Dim top={0.5} bottom={0.6} /><HookTitle at={4} still /></Sequence>
    </AbsoluteFill>
  );
};

export const SCENE_COMPS = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13];
