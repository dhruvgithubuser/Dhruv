import React from 'react';
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { doc, Stamp, Stat, type Cut } from './doc';
import * as I from './iz';
import { Quote } from './kit';
import { Chapter } from './ink';
import { Shake } from './vfx';
import { P, POCKET, SatMap, Snow, type LL, type Path } from './SatMap';
import { BrandEnd } from './Brand';
import { C, HEAD, SANS, SCENES, SERIF, TYPE, ease, lin, wf } from './theme';

/*
 * "Why Hitler Lost Stalingrad: Christmas in the Pocket (1942)" · Buried Chronicles · 16:9 documentary.
 * Real archival photographs (Bundesarchiv, RIA Novosti, Soviet archive, IWM), each tagged with its archive; parchment maps on
 * Sentinel-2 imagery; on-screen typewriter stamps, counters, quote cards, chapter cards and kinetic text. No swastikas in frame.
 */
const F = (n: number) => SCENES[n - 1].frames + 12;
const S: Record<number, React.FC> = {};
const RED = C.redHi, GOLD = '#c9962a', BLUE = '#3d5f8f';

/* ───────── text effects ───────── */
const NameCard: React.FC<{ at: number; out?: number; name: string; role: string }> = ({ at, out, name, role }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out)) return null;
  const k = ease(f, at, at + 14), o = out !== undefined ? 1 - lin(f, out - 8, out) : 1;
  return (
    <div style={{ position: 'absolute', left: 80, bottom: 250, opacity: o }}>
      <div style={{ height: 6, width: 520 * k, background: RED }} />
      <div style={{ background: 'rgba(14,10,6,0.82)', padding: '12px 26px 14px', clipPath: `inset(0 ${100 - k * 100}% 0 0)` }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 56, letterSpacing: 3, color: '#f6ecd4' }}>{name}</div>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: C.gold }}>{role}</div>
      </div>
    </div>
  );
};
const BigTitle: React.FC<{ at: number; top: string; sub: string; kicker?: string; size?: number }> = ({ at, top, sub, kicker, size = 190 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = ease(f, at, at + 26);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', background: `rgba(8,6,4,${0.55 * lin(f, at, at + 10)})` }}>
      {kicker && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 34, letterSpacing: 12, color: C.gold, opacity: lin(f, at + 6, at + 16) }}>{kicker}</div>}
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: size, letterSpacing: (size / 9.5) + 30 * (1 - k), whiteSpace: 'nowrap', color: '#f3ead6', textShadow: '0 12px 40px #000', opacity: lin(f, at, at + 12), transform: `scale(${1.08 - 0.08 * k})` }}>{top}</div>
      <div style={{ width: 640 * ease(f, at + 10, at + 30), height: 5, background: RED, margin: '10px 0 18px' }} />
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 56, letterSpacing: 10, color: '#f3ead6', opacity: lin(f, at + 14, at + 26) }}>{sub}</div>
    </AbsoluteFill>
  );
};
const Teletype: React.FC<{ at: number; lines: string[]; label: string; out?: number }> = ({ at, lines, label, out }) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f >= out)) return null;
  const total = lines.join('\n').length, n = Math.floor(lin(f, at + 6, at + 6 + total * 1.6) * total);
  let used = 0;
  return (
    <div style={{ position: 'absolute', left: 560, top: 250, width: 800, padding: '40px 50px', background: '#efe6d2', boxShadow: '0 26px 50px rgba(0,0,0,0.7)', transform: 'rotate(-1.5deg)', opacity: lin(f, at, at + 8) }}>
      <div style={{ fontFamily: TYPE, fontSize: 22, letterSpacing: 4, color: C.red, marginBottom: 16 }}>{label}</div>
      {lines.map((l, i) => { const s = l.slice(0, Math.max(0, n - used)); used += l.length + 1; return <div key={i} style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 46, lineHeight: 1.3, color: '#1d1b19', minHeight: 60 }}>{s}</div>; })}
    </div>
  );
};
const Kinetic: React.FC<{ items: { at: number; t: string; color?: string }[]; y?: number; size?: number; column?: boolean }> = ({ items, y = 380, size = 120, column }) => {
  const f = useCurrentFrame();
  return (
    <div style={column ? { position: 'absolute', left: 150, top: y, display: 'flex', flexDirection: 'column', gap: 10 } : { position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', gap: 56 }}>
      {items.map((it, i) => f >= it.at && <div key={i} style={{ fontFamily: HEAD, fontWeight: 700, fontSize: size, letterSpacing: 6, color: it.color ?? '#f6ecd4', textShadow: '0 10px 30px #000', opacity: lin(f, it.at, it.at + 8), transform: `translateY(${(1 - ease(f, it.at, it.at + 12)) * 40}px) scale(${1 + 0.25 * (1 - ease(f, it.at, it.at + 10))})` }}>{it.t}</div>)}
    </div>
  );
};
/** Animated bar chart on parchment: what the 6th Army needed per day vs what the airlift delivered. */
const AirChart: React.FC<{ at: number; actual?: number }> = ({ at, actual }) => {
  const f = useCurrentFrame();
  const rows: [string, number, string][] = [['TO KEEP FIGHTING', 750, GOLD], ['TO HOLD ITS LINES', 500, GOLD], ['JUST TO STAY ALIVE', 300, GOLD]];
  if (actual !== undefined) rows.push(['DELIVERED (AVERAGE)', 100, RED]);
  return (
    <AbsoluteFill>
      <Img src={staticFile('assets/backgrounds/paper.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(0.5) brightness(0.95)' }} />
      <AbsoluteFill style={{ boxShadow: 'inset 0 0 160px 50px rgba(40,22,6,0.7)' }} />
      <div style={{ position: 'absolute', left: 190, top: 110, fontFamily: HEAD, fontWeight: 700, fontSize: 64, letterSpacing: 4, color: '#2a2117' }}>SUPPLIES NEEDED PER DAY · TONS</div>
      <div style={{ position: 'absolute', left: 190, top: 190, fontFamily: TYPE, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: C.red }}>SOURCE: STALINGRAD.NET AIRLIFT FIGURES · WIKIPEDIA (105 T/DAY AVERAGE)</div>
      {rows.map(([lab, v, col], i) => {
        const t0 = i < 3 ? at + i * 18 : (actual as number);
        const k = ease(f, t0, t0 + 26);
        if (f < t0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: 190, top: 300 + i * 150 }}>
            <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 30, color: '#2a2117', marginBottom: 8 }}>{lab}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <div style={{ width: 1.6 * v * k, height: 64, background: col, border: '3px solid #2a2117' }} />
              <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 64, color: col === RED ? RED : '#2a2117' }}>{Math.round(v * k)}{i === 3 ? '' : ''}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
/** The five mistakes, revealed one by one. */
const MISTAKES = ['HIS STRONGEST ARMY IN A CITY, FLANKS LEFT TO WEAKER ALLIES', 'INTELLIGENCE MISSED WHOLE SOVIET ARMIES', 'FORBADE A BREAKOUT WHILE IT STILL HAD STRENGTH', 'TRUSTED A PROMISE THE LUFTWAFFE COULD NOT KEEP', 'RESCUE 48 KM AWAY: STILL SAID NO'];
const Mistakes: React.FC<{ shown: number[]; ats: number[] }> = ({ shown, ats }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Img src={staticFile('assets/doc/s_smoke.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) brightness(0.32) contrast(1.2)', transform: `scale(${1.05 + f * 0.0004})` }} />
      <div style={{ position: 'absolute', left: 150, top: 120, fontFamily: HEAD, fontWeight: 700, fontSize: 58, letterSpacing: 6, color: C.gold }}>WHY HITLER LOST STALINGRAD</div>
      {MISTAKES.map((m, i) => {
        const vis = shown.includes(i), at = ats[shown.indexOf(i)] ?? 0;
        const done = !vis && i < Math.min(...shown);
        if (!vis && !done) return null;
        const k = vis ? ease(f, at, at + 14) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: 150, top: 230 + i * 128, display: 'flex', alignItems: 'center', gap: 34, opacity: done ? 0.45 : lin(f, at, at + 8), transform: `translateX(${(1 - k) * -80}px)` }}>
            <div style={{ width: 92, height: 92, borderRadius: 46, background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 62, color: '#fff' }}>{i + 1}</div>
            <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 50, letterSpacing: 2, color: '#f6ecd4', textShadow: '0 6px 18px #000' }}>{m}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
/** A tall artwork shown whole: blurred backdrop + the full drawing, slow push-in, credit tag. */
const Artwork: React.FC<{ id: string; z0?: number; z1?: number; kind?: string; credit?: string }> = ({ id, z0 = 1.0, z1 = 1.08, kind = 'REAL DRAWING · 1942', credit = 'THE STALINGRAD MADONNA, KURT REUBER, 1942 · KAISER WILHELM MEMORIAL CHURCH · PHOTO BISCUITSBEFOREBIAS / CC BY 4.0' }) => {
  const f = useCurrentFrame();
  const z = z0 + (z1 - z0) * lin(f, 0, 400);
  const src = staticFile(`assets/doc/${id}.jpg`);
  return (
    <AbsoluteFill style={{ background: '#0b0907', overflow: 'hidden' }}>
      <Img src={src} style={{ position: 'absolute', inset: -60, width: 'calc(100% + 120px)', height: 'calc(100% + 120px)', objectFit: 'cover', filter: 'blur(26px) brightness(0.35) sepia(0.4)' }} />
      <Img src={src} style={{ position: 'absolute', left: '50%', top: 40, height: 1000, transform: `translateX(-50%) scale(${z})`, transformOrigin: '50% 40%', boxShadow: '0 30px 80px rgba(0,0,0,0.85)', filter: 'sepia(0.15) contrast(1.05)' }} />
      <div style={{ position: 'absolute', left: 36, top: 30, display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: '#fff', background: C.red, padding: '3px 12px' }}>{kind}</div>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 18, letterSpacing: 2, color: 'rgba(246,236,212,0.92)', background: 'rgba(14,10,6,0.55)', padding: '4px 10px' }}>{credit}</div>
      </div>
    </AbsoluteFill>
  );
};
const Candle: React.FC = () => {
  const f = useCurrentFrame();
  const v = 0.12 + 0.06 * Math.sin(f / 3.1) + 0.04 * Math.sin(f / 1.7);
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse 55% 60% at 50% 70%, rgba(255,170,70,${v}), rgba(0,0,0,0) 70%)`, mixBlendMode: 'screen', pointerEvents: 'none' }} />;
};

/* ───────── map helpers ───────── */
const URANUS_N: LL[] = [P.serafimovich, [49.3, 42.9], [49.0, 43.25], [48.75, 43.5]];
const URANUS_S: LL[] = [P.sarpa, [48.25, 44.35], [48.48, 43.95], [48.63, 43.72]];
const WSTORM: LL[] = [P.kotelnikovo, [47.85, 43.38], [48.02, 43.6], P.myshkova];
const pocket8 = { pts: POCKET, label: '6TH ARMY' };
const keysWide = { c: [48.55, 43.4] as LL, z: 0.62 };

// 1 · Christmas Eve, trapped
S[1] = doc(1, [{ id: 's_kessel', m: { z0: 1.06, z1: 1.2 } }], () => <><Snow /><Stamp at={wf(1, 'christmas') + 4} top="24 DECEMBER 1942" sub="STALINGRAD · THE POCKET" /></>);
S[2] = doc(2, [{ id: 's_inf', m: { z0: 1.12, z1: 1.25 } }], () => <><Snow n={80} /><Stat at={8} to={200000} suffix="+" label="MEN TRAPPED" /></>);
S[3] = () => { const f3 = F(3); return <SatMap lv="8" keys={[{ at: 0, cam: { c: [48.1, 43.6], z: 1.15 } }, { at: f3, cam: { c: [48.3, 43.85], z: 1.35 } }]}
  paths={[{ pts: WSTORM, color: GOLD, draw: [6, 70], label: 'RESCUE', retract: [wf(3, 'turned') - 4, f3] }]} areas={[{ ...pocket8, t: 0 }]} tags={[{ at: [48.42, 43.95], text: '48 KM', t: wf(3, 'fortyeight'), color: RED, size: 64 }]}
  marks={[{ at: P.kotelnikovo, label: 'KOTELNIKOVO', t: 4, kind: 'dot', side: 'l' }]} />; };
S[4] = doc(4, [{ id: 's_wolfslair', kind: 'PHOTO · TODAY', m: { z0: 1.05, z1: 1.2 } }], () => <I.Verdict at={wf(4, 'no') - 2} text="BREAKOUT: FORBIDDEN" x={960} y={420} size={110} />);
S[5] = doc(5, [{ id: 's_pow_march' }, { id: 's_pows', at: 'marched' }], () => <><Stat at={wf(5, 'tens') - 4} to={91000} label="TAKEN PRISONER" left top={160} out={wf(5, 'five') - 2} /><Stat at={wf(5, 'five') - 2} to={5000} prefix="~" label="EVER SAW HOME AGAIN" color="#e05a4a" top={160} /></>);
S[6] = doc(6, [{ id: 's_ruins', m: { z0: 1.2, z1: 1.45 } }], () => <Snow n={60} />);
S[7] = doc(7, [{ id: 's_smoke', m: { z0: 1.1, z1: 1.25 } }], () => <><BigTitle at={wf(7, 'stalingrad') - 2} kicker="BURIED CHRONICLES PRESENTS" top="STALINGRAD" sub="CHRISTMAS IN THE POCKET · 1942" /><I.Flash at={wf(7, 'stalingrad') - 2} /></>);

// 2 · The city on the Volga
S[8] = () => { const f8 = F(8); return <><SatMap lv="5" keys={[{ at: 0, cam: { c: [50.5, 30], z: 0.78 } }, { at: f8, cam: { c: [48.5, 41], z: 1.15 } }]} note="ARROWS APPROXIMATE · PRESENT-DAY IMAGERY"
  paths={[{ pts: [P.kharkov, P.voronezh], color: GOLD, draw: [20, 70], w: 16 }, { pts: [P.kharkov, [49.3, 39.5], [48.9, 42.5], P.stalingrad], color: GOLD, draw: [50, 130], w: 16, label: 'CASE BLUE' }, { pts: [[48.2, 38.5], [46.2, 39.6], P.maikop], color: GOLD, draw: [100, 180], w: 14 }]}
  marks={[{ at: P.berlin, label: 'BERLIN', t: 6, kind: 'dot' }, { at: P.moscow, label: 'MOSCOW', t: 10, kind: 'dot' }, { at: P.stalingrad, label: 'STALINGRAD', t: wf(8, 'volga') - 6, kind: 'hq' }]}
  tags={[{ at: [43.9, 42.8], text: 'CAUCASUS OIL', t: wf(8, 'caucasus') - 4, color: RED, size: 54 }]} />
  <Chapter at={0} out={wf(8, 'prize') - 4} kicker="PART 1" title="THE CITY ON THE VOLGA" sub="Summer–autumn 1942" /></>; };
S[9] = doc(9, [{ id: 's_chuikov43', m: { z0: 1.05, z1: 1.18 } }], () => <Kinetic items={[{ at: wf(9, 'taken') - 6, t: 'HITLER: TAKE IT.' }, { at: wf(9, 'held') - 6, t: 'STALIN: HOLD IT.', color: '#ff8a6a' }]} y={300} size={96} />);
S[10] = doc(10, [{ id: 's_raid' }, { id: 's_paulus', at: 'paulus', m: { z0: 1.0, z1: 1.12, py: 0.14 } }], () => <><Stamp at={4} top="23 AUGUST 1942" sub="THE LUFTWAFFE BOMBS STALINGRAD" out={wf(10, 'paulus') - 4} /><NameCard at={wf(10, 'paulus')} name="GEN. FRIEDRICH PAULUS" role="COMMANDER · GERMAN 6TH ARMY" /></>);
S[11] = () => <Shake hits={[20, 70]}>{React.createElement(doc(11, [{ id: 's_ppsh' }, { id: 's_urban', at: 'alternate' }]))}</Shake>;
S[12] = doc(12, [{ id: 's_62trench' }, { id: 's_redoct', at: 'end' }], () => <><Stamp at={4} top="13TH GUARDS RIFLE DIVISION" sub="30% LOST IN THE FIRST 24 HOURS" out={wf(12, 'end') - 2} /><Stat at={wf(12, 'ten') - 4} to={10000} label="MEN" left top={170} /><Stat at={wf(12, 'three') - 2} to={320} label="LEFT AT THE END" color="#e05a4a" top={170} /></>);
S[13] = doc(13, [{ id: 's_zis3' }, { id: 's_rian_attack', at: 'snipers' }]);
S[14] = doc(14, [{ id: 's_chuikov', m: { z0: 1.05, z1: 1.2 } }], () => <><NameCard at={wf(14, 'chuikov') - 2} out={wf(14, 'this') - 2} name="GEN. VASILY CHUIKOV" role="62ND ARMY · STALINGRAD" /><Quote at={wf(14, 'this') - 4} text="This isn't hell. This is ten times worse than hell." by="Chuikov's soldiers, as he recalled · Source: Wikipedia, Battle of Stalingrad" x={980} y={180} w={820} /></>);
S[15] = () => { const f = F(15); return <SatMap lv="10" keys={[{ at: 0, cam: { c: P.stalingrad, z: 1.6 } }, { at: f, cam: { c: [48.75, 43.9], z: 0.62 } }]} areas={[]} marks={[{ at: P.stalingrad, label: 'STALINGRAD', sub: 'MOST OF THE CITY IN GERMAN HANDS', t: 4, kind: 'hq' }]} tags={[{ at: [48.95, 43.6], text: 'THE OPEN STEPPE', t: wf(15, 'steppe') - 8, size: 70 }]} />; };
S[16] = doc(16, [{ id: 's_stug' }], () => <Stamp at={wf(16, 'mice') - 4} top="RATS AND MICE" sub="CHEWED THROUGH GERMAN TANK WIRING" />);

// 3 · Operation Uranus
S[17] = () => <><SatMap lv="8" keys={[{ at: 0, cam: { c: [48.9, 43.6], z: 0.7 } }, { at: F(17), cam: keysWide }]} areas={[]}
  tags={[{ at: [49.48, 42.2], text: '3RD ROMANIAN ARMY', t: wf(17, 'romanian') - 6, color: '#7a5a10', size: 46, rot: -18 }, { at: [48.05, 44.2], text: '4TH ROMANIAN ARMY', t: wf(17, 'romanian') + 6, color: '#7a5a10', size: 46, rot: -10 }]}
  marks={[{ at: P.stalingrad, label: 'STALINGRAD', t: 4, kind: 'hq' }]} paths={[{ pts: [[49.65, 41.6], [49.4, 42.9], [48.95, 43.6], [48.75, 44.4]], color: '#7a5a10', draw: [10, 60], w: 10, dash: true, arrow: false }]} />
  <Chapter at={0} out={wf(17, 'flanks') + 30} kicker="PART 2" title="OPERATION URANUS" sub="The trap closes · November 1942" /></>;
S[18] = doc(18, [{ id: 's_zhukov', m: { z0: 1.0, z1: 1.12, py: 0.12 } }, { id: 's_vasilevsky', at: 'vasilevsky' }], () => <><NameCard at={6} out={wf(18, 'vasilevsky') - 4} name="GEORGY ZHUKOV" role="DEPUTY SUPREME COMMANDER" /><NameCard at={wf(18, 'vasilevsky')} name="ALEKSANDR VASILEVSKY" role="CHIEF OF THE GENERAL STAFF · (LEFT)" /></>);
S[19] = doc(19, [{ id: 'm_uranus', kind: 'MAP', m: { z0: 1.0, z1: 1.1, px: 0.5, py: 0.5 } }], () => <Quote at={wf(19, 'zhukov') - 2} text="They failed to spot preparations… 10 field, 1 tank and 4 air armies." by="Georgy Zhukov · Source: Wikipedia, Battle of Stalingrad" x={160} y={560} w={980} />);
S[20] = () => <Shake hits={[wf(20, 'fire'), wf(20, 'fire') + 14]} amp={18}>{React.createElement(doc(20, [{ id: 's_zis3', m: { z0: 1.15, z1: 1.3 } }], () => <><Stamp at={wf(20, 'uranus') - 6} top="19 NOVEMBER 1942" sub="OPERATION URANUS" /><I.Flash at={wf(20, 'fire')} /><I.Flash at={wf(20, 'fire') + 14} /></>))}</Shake>;
S[21] = () => <SatMap lv="8" keys={[{ at: 0, cam: keysWide }, { at: F(21), cam: { c: [48.7, 43.6], z: 0.85 } }]} paths={[{ pts: URANUS_N, color: RED, draw: [4, F(21) + 40] }, { pts: URANUS_S, color: RED, draw: [10, F(21) + 50] }]} marks={[{ at: P.stalingrad, label: 'STALINGRAD', t: 0, kind: 'hq' }]} />;
S[22] = () => { const t = wf(22, 'closed') - 6; return <SatMap lv="8" keys={[{ at: 0, cam: { c: [48.7, 43.6], z: 0.85 } }, { at: F(22), cam: { c: [48.7, 43.9], z: 1.05 } }]}
  paths={[{ pts: URANUS_N, color: RED, draw: [-60, 10] }, { pts: URANUS_S, color: RED, draw: [-60, 14] }]} areas={[{ ...pocket8, t, color: RED }]}
  marks={[{ at: P.kalach, label: 'KALACH', sub: '23 NOV 1942 · RING CLOSED', t: wf(22, 'kalach') - 4, kind: 'x', side: 'l' }, { at: P.stalingrad, label: 'STALINGRAD', t: 0, kind: 'hq' }]} />; };
S[23] = () => <><SatMap lv="10" keys={[{ at: 0, cam: { c: [48.74, 44.25], z: 0.62 } }, { at: F(23), cam: { c: [48.74, 44.25], z: 0.75 } }]} areas={[{ ...pocket8, t: 0, color: RED, label: 'THE POCKET' }]} marks={[{ at: P.stalingrad, label: 'STALINGRAD', t: 0, kind: 'hq' }]} />
  <Stat at={wf(23, 'two') - 4} to={210000} suffix="+" label="ESTIMATES UP TO ~300,000" top={130} /></>;
S[24] = doc(24, [{ id: 's_romanians' }], () => <Stamp at={wf(24, 'hiwis') - 4} top="HIWIS · 40,000–65,000" sub="SOVIET PRISONERS & CIVILIANS WORKING FOR THE GERMAN ARMY" />);

// 4 · Why Hitler refused
S[25] = doc(25, [{ id: 's_paulus_seyd', m: { z0: 1.05, z1: 1.2 } }], () => <Chapter at={0} out={wf(25, 'fuel') + 10} kicker="PART 3" title="NO BREAKOUT" sub="Why Hitler refused to let his army escape" />);
S[26] = doc(26, [{ id: 's_wolfslair', kind: 'PHOTO · TODAY', m: { z0: 1.15, z1: 1.3 } }], () => <Teletype at={wf(26, 'forbids') - 6} label="WOLF'S LAIR · NOVEMBER 1942 · PARAPHRASE" lines={['BREAKOUT: FORBIDDEN.', '6TH ARMY WILL HOLD.']} />);
S[27] = doc(27, [{ id: 's_smoke', m: { z0: 1.2, z1: 1.35 } }], () => <Quote at={wf(27, 'question') - 4} text="A question of life or death… all of our prestige will depend on how it will end." by="Joseph Goebbels · Source: Wikipedia, Battle of Stalingrad" x={300} y={200} w={1320} />);
S[28] = doc(28, [{ id: 's_ju52' }], () => <Stamp at={wf(28, 'promise') - 2} top="GÖRING'S PROMISE" sub="SUPPLY THE ARMY FROM THE AIR" />);
S[29] = () => <AirChart at={wf(29, 'seven') - 6} />;
S[30] = () => <><AirChart at={-200} actual={wf(30, 'hundred') - 8} /><I.Verdict at={wf(30, 'hundred') + 20} text="FAR BELOW WHAT WAS NEEDED" x={1300} y={880} size={60} /></>;
S[31] = doc(31, [{ id: 's_canisters', m: { z0: 1.0, z1: 1.12 } }], () => <Stat at={wf(31, 'five') - 4} to={500} prefix="~" label="AIRCRAFT LOST · 266 JU 52s" top={170} />);
S[32] = doc(32, [{ id: 's_ju52b' }], () => <Stat at={wf(32, 'thirtyfive') - 4} to={35000} label="WOUNDED FLOWN OUT" top={170} />);

// 5 · Winter Storm
S[33] = doc(33, [{ id: 's_manstein', m: { z0: 1.0, z1: 1.1, py: 0.2 } }], () => <><Chapter at={0} out={wf(33, 'manstein') + 6} kicker="PART 4" title="WINTER STORM" sub="The failed rescue · December 1942" /><NameCard at={wf(33, 'manstein') + 8} name="FIELD MARSHAL ERICH VON MANSTEIN" role="ARMY GROUP DON" /><Stamp at={wf(33, 'twelfth') - 4} top="12 DECEMBER 1942" sub="OPERATION WINTER STORM" /></>);
S[34] = () => { const f = F(34); return <SatMap lv="8" keys={[{ at: 0, cam: { c: [47.9, 43.4], z: 1.0 } }, { at: f, cam: { c: [48.25, 43.8], z: 1.1 } }]} paths={[{ pts: WSTORM, color: GOLD, draw: [6, wf(34, 'myshkova')], label: "HOTH'S PANZERS" }]} areas={[{ ...pocket8, t: 0 }]}
  marks={[{ at: P.kotelnikovo, label: 'KOTELNIKOVO', sub: '~160 KM', t: 2, kind: 'dot', side: 'l' }, { at: P.myshkova, label: 'MYSHKOVA RIVER', sub: '19 DEC · 48 KM FROM THE POCKET', t: wf(34, 'myshkova'), kind: 'x' }]} />; };
S[35] = doc(35, [{ id: 's_manstein_hoth' }], () => <><Stamp at={wf(35, 'eighteenth') - 4} top="18 DECEMBER 1942" sub="MANSTEIN ASKS FOR A BREAKOUT" /><I.Verdict at={wf(35, 'refuses', 0) - 2} text="REFUSED" x={1350} y={360} size={150} /></>);
S[36] = () => <SatMap lv="8" keys={[{ at: 0, cam: { c: [48.38, 43.95], z: 1.35 } }, { at: F(36), cam: { c: [48.38, 43.95], z: 1.5 } }]} paths={[{ pts: WSTORM, color: GOLD, draw: [-60, -10] }, { pts: [[48.6, 44.02], [48.42, 43.92]], color: RED, draw: [10, 60], dash: true, label: 'FUEL: ~30 KM' }]} areas={[{ ...pocket8, t: 0 }]}
  tags={[{ at: [48.3, 43.88], text: 'THE GAP', t: wf(36, 'gap') - 6, color: RED, size: 56 }]} marks={[{ at: P.myshkova, label: 'MYSHKOVA', t: 0, kind: 'x' }]} />;
S[37] = doc(37, [{ id: 's_donhq', m: { z0: 1.1, z1: 1.22 } }], () => <Teletype at={wf(37, 'thunderclap') - 10} label="ORDER TO 6TH ARMY · SOURCE: WIKIPEDIA" lines={['WAIT. IMPLEMENT', '"THUNDERCLAP" ONLY ON', 'EXPLICIT ORDERS!']} />);
S[38] = () => <SatMap lv="8" keys={[{ at: 0, cam: { c: [48.7, 42.0], z: 0.62 } }, { at: F(38), cam: { c: [48.9, 41.5], z: 0.75 } }]}
  paths={[{ pts: [[50.15, 40.9], [49.6, 41.0], [49.0, 41.2], [48.4, 41.3]], color: RED, draw: [wf(38, 'saturn') - 6, F(38)], label: 'LITTLE SATURN' }, { pts: [[50.0, 41.6], [49.4, 41.9], [48.7, 42.0]], color: RED, draw: [wf(38, 'saturn'), F(38) + 10] }]}
  tags={[{ at: [49.95, 40.2], text: 'ITALIAN 8TH ARMY', t: wf(38, 'italian') - 4, color: '#7a5a10', size: 44 }]} marks={[{ at: P.tatsinskaya, label: 'TATSINSKAYA', sub: 'AIRLIFT BASE', t: 30, kind: 'plane' }]} areas={[{ ...pocket8, t: 0 }]} />;
S[39] = doc(39, [{ id: 's_italpows', m: { z0: 1.05, z1: 1.2 } }], () => <><Stat at={wf(39, 'italy') - 2} to={114000} label="ITALIANS" left top={170} /><Stat at={wf(39, 'hungary') - 2} to={105000} label="HUNGARIANS" top={170} /><Stamp at={wf(39, 'killed') - 2} top="KILLED, WOUNDED OR CAPTURED" sub="DEC 1942 – FEB 1943" /></>);
S[40] = () => <><SatMap lv="8" keys={[{ at: 0, cam: { c: [48.25, 43.8], z: 1.05 } }, { at: F(40), cam: { c: [48.4, 43.9], z: 0.9 } }]} paths={[{ ...{ pts: WSTORM, color: GOLD }, draw: [-60, -10], retract: [10, 90] }]} areas={[{ ...pocket8, t: 0 }]} />
  <Snow n={160} o={0.9} wind={2} /><Stamp at={wf(40, 'twentythird') - 4} top="23 DECEMBER 1942" sub="WINTER STORM IS OVER" /></>;

// 6 · Christmas in the pocket
S[41] = doc(41, [{ id: 's_kessel2', m: { z0: 1.05, z1: 1.18 } }], () => <><Candle /><Snow n={90} /><Chapter at={0} out={wf(41, 'pocket') + 8} kicker="PART 5" title="CHRISTMAS IN THE POCKET" sub="24 December 1942" /></>);
S[42] = doc(42, [{ id: 's_ruins', m: { z0: 1.3, z1: 1.45 } }], () => <><Snow n={70} /><Quote at={wf(42, 'porch') - 6} text="In the porch lay the skeleton of a horse, with only a few scraps of meat still clinging to its ribs." by="A German soldier's account · Source: Wikipedia, Battle of Stalingrad" x={260} y={200} w={1400} /></>);
S[43] = () => <><Artwork id="s_reuber" kind="REAL DRAWING" credit="KURT REUBER, SELF-PORTRAIT DRAWN IN STALINGRAD · PUBLIC DOMAIN" z0={1.0} z1={1.1} /><Candle /><NameCard at={wf(43, 'reuber') - 2} name="DR. KURT REUBER" role="ARMY DOCTOR · PROTESTANT PASTOR" /></>;
S[44] = () => <><Artwork id="s_madonna" z0={1.0} z1={1.12} /><Candle /><Kinetic items={[{ at: wf(44, 'light') - 2, t: 'LIGHT' }, { at: wf(44, 'life') - 2, t: 'LIFE' }, { at: wf(44, 'love') - 2, t: 'LOVE', color: '#ffcf86' }]} y={300} size={110} column /></>;
S[45] = doc(45, [{ id: 's_kwg', kind: 'PHOTO · TODAY' }], () => <Stamp at={wf(45, 'kaiser') - 4} top="KAISER WILHELM MEMORIAL CHURCH" sub="BERLIN · WHERE THE MADONNA HANGS TODAY" />);
S[46] = doc(46, [{ id: 's_kessel', m: { z0: 1.25, z1: 1.4 } }], () => <><Candle /><Stat at={wf(46, 'eleven') - 4} to={11237} label="LETTERS FROM THE POCKET, STUDIED" top={170} /></>);
S[47] = doc(47, [{ id: 's_paulus42', m: { z0: 1.1, z1: 1.2 } }], () => <Stamp at={wf(47, 'nothing') - 6} top="THE GERMAN PUBLIC" sub="IS TOLD ALMOST NOTHING" />);

// 7 · Operation Ring and the surrender
S[48] = doc(48, [{ id: 's_rokossovsky', m: { z0: 1.05, z1: 1.18 } }], () => <><Chapter at={0} out={wf(48, 'terms') + 6} kicker="PART 6" title="THE END OF THE 6TH ARMY" sub="January – February 1943" /><NameCard at={wf(48, 'terms') + 8} name="GEN. KONSTANTIN ROKOSSOVSKY" role="DON FRONT · CO-SIGNED THE SURRENDER TERMS" /></>);
S[49] = () => <Shake hits={[wf(49, 'ring'), wf(49, 'ring') + 12, wf(49, 'seven')]} amp={20}>{React.createElement(doc(49, [{ id: 's_zis3', m: { z0: 1.3, z1: 1.45 } }, { id: 's_rian_attack', at: 'seven' }], () => <><Stamp at={wf(49, 'tenth') - 4} top="10 JANUARY 1943" sub="OPERATION RING" /><Stat at={wf(49, 'seven') - 2} to={7000} prefix="~" label="GUNS, LAUNCHERS & MORTARS" top={170} /><I.Flash at={wf(49, 'ring')} /></>))}</Shake>;
S[50] = () => <SatMap lv="10" keys={[{ at: 0, cam: { c: [48.74, 44.25], z: 0.75 } }, { at: F(50), cam: { c: [48.74, 44.38], z: 0.95 } }]} areas={[{ ...pocket8, t: 0, color: RED, shrink: [0, F(50), 0.55] }]}
  marks={[{ at: P.pitomnik, label: 'PITOMNIK', sub: 'LOST 16 JAN', t: wf(50, 'pitomnik') - 2, kind: 'x', side: 'l' }, { at: P.gumrak, label: 'GUMRAK', sub: 'LOST 21/22 JAN', t: wf(50, 'gumrak') - 2, kind: 'x' }, { at: P.stalingrad, label: 'STALINGRAD', t: 0, kind: 'hq' }]} />;
S[51] = () => <SatMap lv="10" keys={[{ at: 0, cam: { c: [48.74, 44.38], z: 0.95 } }, { at: F(51), cam: { c: [48.74, 44.45], z: 1.05 } }]}
  areas={[{ pts: POCKET.map(([a, b]) => [48.74 + (a - 48.74) * 0.55, 44.32 + (b - 44.32) * 0.55] as LL), t: 0, color: RED, cut: { t: wf(51, 'split') - 4, lines: [[[48.86, 44.25], [48.66, 44.5]], [[48.8, 44.55], [48.62, 44.3]]] } }]} tags={[{ at: [48.6, 44.12], text: '28 JAN · SPLIT IN THREE', t: wf(51, 'three') - 2, color: RED, size: 46 }]} />;
S[52] = doc(52, [{ id: 's_paulus', m: { z0: 1.05, z1: 1.25, py: 0.14 } }], () => <><Stamp at={wf(52, 'promotion') - 4} top="30 JANUARY 1943" sub="PROMOTED TO FIELD MARSHAL" /><I.Verdict at={wf(52, 'ever') - 2} text="NO GERMAN FIELD MARSHAL HAD EVER SURRENDERED" x={960} y={180} size={56} /></>);
S[53] = doc(53, [{ id: 's_surrender', m: { z0: 1.0, z1: 1.14 } }], () => <><Stamp at={wf(53, 'thirtyfirst') - 4} top="31 JANUARY 1943" sub="PAULUS SURRENDERS" /><I.Verdict at={wf(53, 'surrenders') - 2} text="SURRENDERED" x={1380} y={300} size={120} /></>);
S[54] = doc(54, [{ id: 's_pows', m: { z0: 1.05, z1: 1.2 } }], () => <Stamp at={wf(54, 'second') - 4} top="2 FEBRUARY 1943" sub="THE FIRST OF HITLER'S FIELD ARMIES TO SURRENDER" />);
S[55] = doc(55, [{ id: 's_ruins', m: { z0: 1.4, z1: 1.55 } }], () => <Stat at={wf(55, 'sixty') - 4} to={60000} prefix="~" label="DIED INSIDE THE POCKET · BY ONE COUNT" top={170} color="#e05a4a" />);
S[56] = doc(56, [{ id: 's_smoke', m: { z0: 1.35, z1: 1.5 } }], () => <Stamp at={wf(56, 'bruckners') - 6} top="GERMAN STATE RADIO" sub="BRUCKNER'S SEVENTH SYMPHONY · THEN THE DEFEAT" />);

// 8 · Prisoners, the five mistakes, the cost
S[57] = doc(57, [{ id: 's_pow_march', m: { z0: 1.1, z1: 1.25 } }], () => <><Chapter at={0} out={wf(57, 'captivity') + 8} kicker="PART 7" title="THE PRISONERS" sub="What happened to the German prisoners" /><Stat at={wf(57, 'ninetyone') - 4} to={91000} prefix="~" label="INTO SOVIET CAPTIVITY" top={170} /></>);
S[58] = doc(58, [{ id: 's_paulus_capt', m: { z0: 1.0, z1: 1.12, py: 0.2 } }], () => <Stamp at={wf(58, 'nuremberg') - 4} top="NUREMBERG, 1946" sub="PAULUS TESTIFIES FOR THE PROSECUTION" />);
S[59] = doc(59, [{ id: 's_adenauer', m: { z0: 1.0, z1: 1.12 } }], () => <><Stamp at={wf(59, '1955') - 4} top="1955" sub="ADENAUER IN MOSCOW · THE LAST PRISONERS RELEASED" /><Stat at={wf(59, 'five', 0) - 2} to={6000} prefix="5,000–" label="CAME HOME OF ~91,000" top={170} color="#e05a4a" /></>);
S[60] = doc(60, [{ id: 's_smoke', m: { z0: 1.0, z1: 1.1 } }], () => <BigTitle at={6} kicker="THE VERDICT" top="WHY HITLER LOST" sub="FIVE MISTAKES" size={130} />);
S[61] = () => <Mistakes shown={[0, 1]} ats={[wf(61, 'one') - 4, wf(61, 'two') - 4]} />;
S[62] = () => <Mistakes shown={[2, 3]} ats={[wf(62, 'three') - 4, wf(62, 'four') - 4]} />;
S[63] = () => <Mistakes shown={[4]} ats={[wf(63, 'five') - 4]} />;
S[64] = () => <><Mistakes shown={[]} ats={[]} /><AbsoluteFill style={{ background: 'rgba(0,0,0,0.55)' }} /><Kinetic items={[{ at: wf(64, 'prestige') - 2, t: 'PRESTIGE', color: '#ffcf86' }, { at: wf(64, 'over') - 2, t: '>' }, { at: wf(64, 'soldiers') - 2, t: 'HIS SOLDIERS' }]} y={430} size={130} /></>;
S[65] = doc(65, [{ id: 's_mamayev', kind: 'PHOTO · TODAY' }], () => <><Stat at={wf(65, 'million') - 4} to={1347214} label="SOVIET CASUALTIES" top={150} /><Stamp at={wf(65, 'deadliest') - 4} top="THE DEADLIEST BATTLE" sub="OF THE SECOND WORLD WAR" /></>);
S[66] = doc(66, [{ id: 's_rian_attack', m: { z0: 1.05, z1: 1.2 } }], () => <Quote at={wf(66, 'american') + 6} text="The Battles of the Marne, Verdun and the Second Marne of the last war rolled into one." by="Barnet Nover, The Washington Post, 2 Feb 1943" x={300} y={190} w={1320} />);
S[67] = () => <SatMap lv="5" keys={[{ at: 0, cam: { c: [49.5, 40], z: 1.1 } }, { at: F(67), cam: { c: [51.5, 27], z: 0.85 } }]} note="ARROW APPROXIMATE · PRESENT-DAY IMAGERY"
  paths={[{ pts: [P.stalingrad, P.kursk, P.kiev, P.warsaw, P.berlin], color: RED, draw: [20, F(67) - 10], w: 18, label: '1943–1945' }]} marks={[{ at: P.stalingrad, label: 'STALINGRAD', t: 0, kind: 'hq' }, { at: P.berlin, label: 'BERLIN', sub: 'MAY 1945', t: F(67) - 40, kind: 'x' }]} />;
S[68] = () => <><Artwork id="s_madonna" z0={1.12} z1={0.98} /><Candle /><Snow n={60} /><Kinetic items={[{ at: wf(68, 'light') - 2, t: 'LIGHT' }, { at: wf(68, 'life') - 2, t: 'LIFE' }, { at: wf(68, 'love') - 2, t: 'LOVE', color: '#ffcf86' }]} y={300} size={110} column /></>;
S[69] = () => <><AbsoluteFill style={{ background: '#0c0a08' }} /><Sequence durationInFrames={165} layout="none"><BrandEnd at={0} /></Sequence><EndScreen at={165} /></>;

/** End screen (last ~12 s): space for YouTube end-screen elements. */
const EndScreen: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const o = lin(f, at, at + 12);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 150, top: 300, width: 760, height: 428, border: '4px solid rgba(240,201,106,0.8)', display: 'flex', alignItems: 'flex-end', padding: 18, fontFamily: HEAD, fontSize: 34, letterSpacing: 4, color: C.gold }}>WATCH NEXT</div>
      <div style={{ position: 'absolute', right: 230, top: 330, width: 360, height: 360, borderRadius: 180, border: '4px solid rgba(240,201,106,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontSize: 40, letterSpacing: 4, color: C.gold }}>SUBSCRIBE</div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 120, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 6, color: 'rgba(246,236,212,0.75)' }}>BURIED CHRONICLES · HISTORY NEVER TRULY DISAPPEARS</div>
    </AbsoluteFill>
  );
};

export const SCENE_COMPS = Array.from({ length: 69 }, (_, i) => S[i + 1]);
const PARTS: [number, string][] = [[8, 'PART 1 · THE CITY'], [17, 'PART 2 · URANUS'], [25, 'PART 3 · NO BREAKOUT'], [33, 'PART 4 · WINTER STORM'], [41, 'PART 5 · CHRISTMAS'], [48, 'PART 6 · THE END'], [57, 'PART 7 · THE PRISONERS'], [60, 'THE VERDICT'], [69, '']];
export const SECTION = (n: number) => { let l = ''; for (const [s, t] of PARTS) if (n >= s) l = t; return n >= 69 ? '' : l; };
export const CHAPTER_OUT: Record<number, () => number> = {
  8: () => wf(8, 'prize') - 4, 17: () => wf(17, 'flanks') + 30, 25: () => wf(25, 'fuel') + 10, 33: () => wf(33, 'manstein') + 6, 41: () => wf(41, 'pocket') + 8, 48: () => wf(48, 'terms') + 6, 57: () => wf(57, 'captivity') + 8, 60: () => 9999,
};
void Img; void staticFile; void C; void (null as unknown as Path); void (null as unknown as Cut); void SERIF;
