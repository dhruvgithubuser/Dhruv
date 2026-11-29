import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { Particles } from './kit';
import { Shake } from './vfx';
import { C, H, HEAD, SANS, SCENES, SERIF, TYPE, W, ease, hash01, lin, pf, wf } from './theme';

/*
 * "One Pilot, 30 Seconds of Ammo, a Carrier to Save" (Butch O'Hare, 20 February 1942) - cinematic documentary Short.
 * o* shots are dramatized reconstructions with full characters (labelled on screen); real photos (O'Hare in his
 * Wildcat, beside it in colour, the Wildcat in his colours at O'Hare Airport) are shown as framed prints.
 */

// length (s) of each parallax clip, as rendered by scripts/parallax.py
const CLIP_S: Record<string, number> = {
  o01_hero: 9, o02_deck: 8, o03_bombers: 8, o04_cockpit: 8, o05_dogfight: 8, o06_sailors: 8, o07_dress: 8, o08_chicago: 8, o09_night: 9,
};
const MEDAL_PHOTO = 'assets/archival/bywildcat.jpg';
const MEDAL_LABEL = "BUTCH O'HARE · 1942";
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

/** The hook as a headline, fully visible on frame 0 (matches the YouTube title). */
const HookTitle: React.FC<{ out: number }> = ({ out }) => {
  const f = useCurrentFrame();
  if (f >= out) return null;
  const o = 1 - lin(f, out - 8, out);
  return (
    <div style={{ position: 'absolute', left: 30, right: 30, top: 780, opacity: o, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 64, lineHeight: 1.04, color: '#fff', textShadow: '0 6px 0 #000, 0 10px 30px rgba(0,0,0,0.9)', whiteSpace: 'nowrap' }}>ONE PILOT. 30 SECONDS OF AMMO.</div>
      <div style={{ display: 'inline-block', marginTop: 14, background: 'rgba(20,40,80,0.9)', border: `5px solid ${C.gold}`, padding: '4px 26px', fontFamily: HEAD, fontWeight: 700, fontSize: 84, color: '#fff', whiteSpace: 'nowrap' }}>A CARRIER TO SAVE</div>
      <div style={{ marginTop: 16, fontFamily: TYPE, fontWeight: 700, fontSize: 32, letterSpacing: 4, color: C.gold, textShadow: '0 3px 10px #000' }}>PACIFIC · 20 FEBRUARY 1942</div>
    </div>
  );
};

/** Ammunition bar: 10 three-second bursts, emptied one by one between `from` and `to`. */
const Ammo: React.FC<{ from: number; to: number; y?: number }> = ({ from, to, y = 300 }) => {
  const f = useCurrentFrame();
  if (f < from - 6) return null;
  const left = Math.max(0, 10 - Math.floor(10 * lin(f, from, to)));
  return (
    <div style={{ position: 'absolute', left: 56, top: y, opacity: lin(f, from - 6, from) }}>
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 26, letterSpacing: 3, color: C.gold, textShadow: '0 2px 8px #000' }}>AMMO · 10 BURSTS × 3 SEC</div>
      <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
        {Array.from({ length: 10 }, (_, i) => <div key={i} style={{ width: 52, height: 70, borderRadius: 6, border: '3px solid #f6ecd4', background: i < left ? (left <= 3 ? C.redHi : '#f0c96a') : 'rgba(0,0,0,0.35)', boxShadow: i < left ? '0 0 14px rgba(240,200,100,0.6)' : 'none' }} />)}
      </div>
    </div>
  );
};

/** Tracer streaks across the frame. */
const Tracer: React.FC<{ from: number; n?: number; seed?: number }> = ({ from, n = 10, seed = 2 }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
      {Array.from({ length: n }, (_, i) => {
        const k = ((f - from) * 1.6 + i * 9) % 26 / 26;
        const x0 = 100 + 880 * hash01(i, seed), y0 = 1500 + 200 * hash01(i, seed + 1);
        const x1 = x0 + (hash01(i, seed + 2) - 0.5) * 500, y1 = 300 + 300 * hash01(i, seed + 3);
        const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
        return <line key={i} x1={x} y1={y} x2={x - (x1 - x0) * 0.08} y2={y - (y1 - y0) * 0.08} stroke="#ffd36a" strokeWidth={6} strokeLinecap="round" opacity={1 - k} />;
      })}
    </svg>
  );
};

// S01 hook: the pilot beside his Wildcat, headline from frame 0; then into the fight.
const S01: React.FC = () => {
  const wh = wf(1, 'why');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shake hits={[wh, wh + 12]} amp={18}>
        <Shot name="o01_hero" from={0} to={wh + 6} fadeIn={0} />
        <Shot name="o05_dogfight" from={wh} to={end(1)} fadeIn={4} />
        <Tracer from={wh} n={12} />
      </Shake>
      <Flash at={wh} />
      <Dim />
      <HookTitle out={wh} />
      <Verdict at={wh + 4} text="WHY DIDN'T THEY DIE?" y={1080} rot={-6} />
    </AbsoluteFill>
  );
};

// S02 20 February 1942: USS Lexington; the real photo of Butch.
const S02: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Shot name="o02_deck" from={0} to={end(2)} />
    <Dim />
    <Slate at={4} place="USS LEXINGTON" date="20 FEBRUARY 1942" out={wf(2, 'lieutenant')} />
    <Print src="assets/archival/butch.jpg" at={wf(2, 'lieutenant')} y={480} w={640} h={520} rot={-3} label="LT. EDWARD &quot;BUTCH&quot; O'HARE" pos="40% 40%" />
    <Chips top={190} items={[{ at: wf(2, 'wildcat'), t: 'F4F WILDCAT' }, { at: wf(2, 'lexington'), t: '~450 MILES FROM RABAUL' }]} />
  </AbsoluteFill>
);

// S03 the bombers; the wingman's guns jam; alone.
const S03: React.FC = () => {
  const wi = wf(3, 'wingmans');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shot name="o03_bombers" from={0} to={wi + 6} />
      <Shot name="o04_cockpit" from={wi} to={end(3)} />
      <Dim />
      <Chips top={190} items={[{ at: wf(3, 'bombers'), t: 'G4M "BETTY" BOMBERS' }, { at: wf(3, 'jam'), t: "WINGMAN'S GUNS: JAMMED" }]} />
      <Verdict at={wf(3, 'only')} text="ALONE" y={1080} rot={-6} />
    </AbsoluteFill>
  );
};

// S04 ten three-second bursts: diving in again and again until the guns run dry.
const S04: React.FC = () => {
  const dv = wf(4, 'dives'), a1 = wf(4, 'again'), a2 = wf(4, 'again', 1), dr = wf(4, 'dry');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shake hits={[dv, a1, a2]} amp={20}>
        <Shot name="o05_dogfight" from={0} to={end(4)} />
        <Flashes pts={[[300, 820], [700, 700], [520, 1000], [860, 900]]} every={14} />
        <Tracer from={dv} n={14} seed={5} />
        <Haze color="60,55,50" o={0.35} y={900} />
      </Shake>
      <Flash at={dv} /><Flash at={a2} />
      <Dim />
      <Ammo from={dv} to={dr} y={190} />
      <Chips top={330} items={[{ at: wf(4, 'wildcat'), t: '4 × .50 CAL · 450 ROUNDS EACH' }]} />
      <Verdict at={dr} text="GUNS EMPTY" y={1080} rot={-6} />
    </AbsoluteFill>
  );
};

// S05 five credited, three destroyed, three damaged; the Lexington survives.
const S05: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Shot name="o06_sailors" from={0} to={end(5)} />
    <Dim />
    <Count at={wf(5, 'five')} to={5} label="BOMBERS CREDITED" dur={16} />
    <Chips top={470} items={[{ at: wf(5, 'destroyed'), t: 'LATER COUNT: 3 DESTROYED' }, { at: wf(5, 'damaged'), t: '3 DAMAGED' }]} />
    <Verdict at={wf(5, 'survives')} text="LEXINGTON SAFE" color={C.gold} y={1080} rot={-6} />
  </AbsoluteFill>
);

// S06 the Navy's first fighter ace of the war; the Medal of Honor.
const S06: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Shot name="o07_dress" from={0} to={end(6)} />
    <Dim />
    <Chips top={190} items={[{ at: wf(6, 'ace'), t: "NAVY'S FIRST FIGHTER ACE OF WWII" }]} />
    <Print src={MEDAL_PHOTO} at={wf(6, 'medal')} y={440} w={640} h={660} rot={2} label={MEDAL_LABEL} pos="50% 30%" />
  </AbsoluteFill>
);

// S07 the twist: his father, Al Capone, Chicago 1939.
const S07: React.FC = () => {
  const gu = wf(7, 'gunned');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shake hits={[gu, gu + 6]} amp={16}>
        <Shot name="o08_chicago" from={0} to={end(7)} />
      </Shake>
      <AbsoluteFill style={{ background: 'rgba(30,50,90,0.18)', mixBlendMode: 'multiply' }} />
      <Flash at={gu} /><Flash at={gu + 6} />
      <Dim />
      <Slate at={wf(7, 'father') - 4} place="CHICAGO" date="HIS FATHER, EDWARD J. O'HARE" out={wf(7, 'gunned') - 2} />
      <Chips top={430} items={[{ at: wf(7, 'capone'), t: "WORKED WITH AL CAPONE" }, { at: wf(7, 'convict'), t: 'HELPED CONVICT HIM · 1931' }]} />
      <Verdict at={gu} text="MURDERED · 1939" y={1080} rot={-6} />
    </AbsoluteFill>
  );
};

// S08 lost on a night mission, 1943; O'Hare Airport, 1949; the question.
const S08: React.FC = () => {
  const f = useCurrentFrame();
  const y49 = wf(8, '1949'); const q = wf(8, 'would'); const b = wf(8, 'below');
  const card = (at: number, l: string, t: string, x: number, col: string) => f < at ? null : (
    <div style={{ position: 'absolute', left: x, top: 1000, width: 440, transform: `scale(${0.8 + 0.2 * ease(f, at, at + 8)})`, opacity: lin(f, at, at + 6), background: 'rgba(14,10,6,0.88)', border: `4px solid ${col}`, padding: '18px 22px', textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 40, color: col }}>{l}</div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 52, color: '#fff' }}>{t}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Shot name="o09_night" from={0} to={end(8) + 40} />
      <Dim top={0.6} bottom={0.75} />
      <Verdict at={wf(8, 'night')} out={y49} text="MISSING · 1943" color={C.gold} y={420} rot={-6} />
      <Print src="assets/archival/airport.jpg" at={y49} out={q} y={460} w={900} h={600} rot={-2} label="A WILDCAT IN HIS COLOURS · O'HARE AIRPORT" pos="50% 50%" />
      <Chips top={190} items={[{ at: y49, t: '1949: ORCHARD FIELD → O’HARE' }]} out={q} />
      {f >= q && <div style={{ position: 'absolute', left: 40, right: 40, top: 300, textAlign: 'center', opacity: lin(f, q, q + 8), fontFamily: HEAD, fontWeight: 700, fontSize: 70, color: '#fff', textShadow: '0 8px 24px #000' }}>WOULD YOU HAVE DIVED IN ALONE?</div>}
      {card(q, 'A', 'DIVE IN', 70, C.redHi)}
      {card(q + 10, 'B', 'WAIT FOR HELP', 570, '#6fbf73')}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1600, textAlign: 'center', opacity: lin(f, b + 10, b + 20) }}>
        <span style={{ background: C.red, color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 40, padding: '12px 30px', letterSpacing: 2 }}>FOLLOW · BURIED CHRONICLES</span>
      </div>
    </AbsoluteFill>
  );
};

export const SCENE_COMPS = [S01, S02, S03, S04, S05, S06, S07, S08];
