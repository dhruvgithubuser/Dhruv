import React from 'react';
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { doc, Stamp, Stat, type Cut } from './doc';
import * as I from './iz';
import { Quote } from './kit';
import { Chapter } from './ink';
import { Shake } from './vfx';
import { P, SatMap, type LL, type Path } from './SatMap';
import { BrandEnd } from './Brand';
import { C, HEAD, SANS, SCENES, SERIF, TYPE, ease, lin, pf, wf } from './theme';

/*
 * "13 Small Ships vs Yamato: The Battle off Samar (1944)" · Buried Chronicles · 16:9 documentary.
 * Real photographs (U.S. Navy / NARA / NHHC, Japanese Navy photos in the public domain; wreck photos Victor Vescovo CC BY-SA 4.0),
 * each tagged and credited; parchment maps on Sentinel-2 imagery; stamps, counters, quote cards, chapter cards and kinetic text.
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

/* ───────── Samar helpers ───────── */
const NAVY = '#3d6fb0', NOTE = 'SHIP TRACKS APPROXIMATE · PRESENT-DAY IMAGERY';
const ch = (n: number, kicker: string, title: string, sub: string, out: () => number) => (F: number) => <Chapter at={0} out={Math.min(F, out())} kicker={kicker} title={title} sub={sub} />;
/** Why Kurita turned back: the five reasons, revealed one by one. */
const REASONS = ['HE THOUGHT HE FACED HALSEY’S FLEET CARRIERS', 'HE LOST CONTROL: TORPEDOES DROVE YAMATO NORTH', 'HE NEVER GOT THE SIGNAL THAT HALSEY WAS GONE', 'FUEL, AND THREE HEAVY CRUISERS LOST TO AIRCRAFT', 'HIS OWN ACCOUNTS: EXHAUSTION · SAVING LIVES'];
const Reasons: React.FC<{ shown: number; at: number }> = ({ shown, at }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Img src={staticFile('assets/doc/dd_smoke.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) brightness(0.3) contrast(1.2)', transform: `scale(${1.05 + f * 0.0004})` }} />
      <div style={{ position: 'absolute', left: 150, top: 110, fontFamily: HEAD, fontWeight: 700, fontSize: 58, letterSpacing: 6, color: C.gold }}>WHY DID YAMATO TURN BACK?</div>
      {REASONS.slice(0, shown + 1).map((m, i) => {
        const cur = i === shown, k = cur ? ease(f, at, at + 14) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: 150, top: 220 + i * 120, display: 'flex', alignItems: 'center', gap: 34, opacity: cur ? lin(f, at, at + 8) : 0.5, transform: `translateX(${(1 - k) * -80}px)` }}>
            <div style={{ width: 88, height: 88, borderRadius: 44, background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 58, color: '#fff' }}>{i + 1}</div>
            <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 48, letterSpacing: 2, color: '#f6ecd4', textShadow: '0 6px 18px #000' }}>{m}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
/** A photo for the first part of a scene, then a map from frame `at`. */
const Split: React.FC<{ photo: React.ReactNode; at: number; children: React.ReactNode }> = ({ photo, at, children }) => (<><AbsoluteFill>{photo}</AbsoluteFill><Sequence from={at} layout="none"><AbsoluteFill>{children}</AbsoluteFill></Sequence></>);
const KURITA_IN: LL[] = [P.palawan, [11.5, 120.6], P.sibuyan, [12.75, 123.6], P.sanbernardino, [12.55, 125.0], [12.2, 125.7], P.kurita0];
const KURITA_S: LL[] = [P.kurita0, [11.9, 126.0], [11.5, 125.95], [11.15, 125.85], P.leytegulf];
const NISHI: LL[] = [P.brunei, [7.5, 119.5], [8.8, 123.2], [9.6, 124.9], P.surigao, P.leytegulf];
const OZAWA: LL[] = [[24.5, 128.5], [21.5, 126.0], P.engano];
const HALSEY: LL[] = [[13.3, 126.6], [15.5, 125.9], [17.8, 124.0], [18.3, 123.0]];
const TAFFY_E: LL[] = [P.taffy3, [11.6, 126.6], [11.45, 126.95]];

const P8_0 = doc(8, [{ id: 'zuikaku', m: { z0: 1.05, z1: 1.2 } }]);
const P11_1 = doc(11, [{ id: 'halsey', m: { z0: 1.0, z1: 1.12, py: 0.3 } }]);
const P52_2 = doc(52, [{ id: 'gb_smoke', m: { z0: 1.0, z1: 1.1 } }, { id: 'y_chikuma', at: 'most', m: { z0: 1.0, z1: 1.1 } }]);

// PART 0 · COLD OPEN
S[1] = doc(1, [{ id: 'y_chikuma', m: { z0: 1.25, z1: 1.05 } }, { id: 'avenger', at: 'dawn' }], () => <>
  <Kinetic items={[{ at: wf(1, 'thirteen') - 2, t: '13 SMALL SHIPS' }, { at: wf(1, 'biggest') - 2, t: 'VS YAMATO', color: '#ffcf86' }]} y={330} size={120} column />
  <Stamp at={wf(1, 'dawn') + 4} top="25 OCTOBER 1944 · 06:37" sub="EAST OF SAMAR · THE PHILIPPINES" /></>);
S[2] = doc(2, [{ id: 'y_chikuma', m: { z0: 1.05, z1: 1.3, x0: 0.35, x1: 0.3 } }], () => <Quote at={6} text="I can see pagoda masts. I see the biggest meatball flag on the biggest battleship I ever saw!" by="Ensign William C. Brooks, TBF Avenger pilot, 06:37" x={330} y={170} w={1260} />);
S[3] = doc(3, [{ id: 'y_truk' }, { id: 'y_trials', at: 'behind' }], () => <Stat at={wf(3, 'eleven') - 2} to={23} label="JAPANESE WARSHIPS" top={170} />);
S[4] = doc(4, [{ id: 'gb' }, { id: 'dd_smoke', at: 'rest' }], () => <I.Chips items={[{ at: wf(4, 'six') - 4, t: '6 ESCORT CARRIERS' }, { at: wf(4, 'rest') - 4, t: '3 DESTROYERS · 4 DESTROYER ESCORTS' }, { at: wf(4, 'gun') - 4, t: 'BIGGEST GUN: 5-INCH · 7-MILE RANGE' }]} />);
S[5] = doc(5, [{ id: 'fanshaw_straddle', m: { z0: 1.05, z1: 1.2 } }], () => <BigTitle at={wf(5, 'this') - 4} kicker="THE BATTLE OFF SAMAR · 1944" top="13 SMALL SHIPS" sub="VS YAMATO" size={150} />);

// PART 1 · THE TRAP
S[6] = () => { const f6 = F(6); return <><SatMap lv="7" snow={false} note={NOTE} keys={[{ at: 0, cam: { c: [12.5, 124.5], z: 0.75 } }, { at: f6, cam: { c: [11.5, 125.2], z: 0.9 } }]}
  marks={[{ at: P.leytegulf, label: 'LEYTE GULF', sub: 'U.S. INVASION FLEET', t: 20, kind: 'hq' }, { at: P.manila, label: 'MANILA', t: 30, kind: 'dot', side: 'l' }]} />{ch(6, 'PART 1', 'THE TRAP', 'OCTOBER 1944', () => wf(6, 'bait') + 20)(f6)}</>; };
S[7] = doc(7, [{ id: 'armada' }, { id: 'leyte_beach', at: 'landed' }], () => <><Stat at={wf(7, 'thirty') - 2} to={130000} label="U.S. SOLDIERS LANDED ON LEYTE" top={170} /><Stamp at={wf(7, 'shgo') ? wf(7, 'shgo') - 2 : wf(7, 'plan')} top="SHŌ-GO 1" sub="JAPAN'S PLAN · ONE LAST THROW OF THE DICE" /></>);
S[8] = () => <Split at={wf(8, 'job') - 6} photo={<P8_0 />}>
  <SatMap lv="7" snow={false} note={NOTE} keys={[{ at: 0, cam: { c: [16.5, 124.5], z: 0.7 } }, { at: F(8), cam: { c: [16.0, 124.8], z: 0.75 } }]}
    paths={[{ pts: OZAWA, color: GOLD, draw: [4, 60], label: 'OZAWA · DECOY CARRIERS' }]} marks={[{ at: P.engano, label: 'CAPE ENGAÑO', t: 30, kind: 'x', side: 'l' }, { at: P.leytegulf, label: 'LEYTE GULF', t: 0, kind: 'hq' }]} /></Split>;
S[9] = () => <SatMap lv="7" snow={false} note={NOTE} keys={[{ at: 0, cam: { c: [11.3, 122.8], z: 0.72 } }, { at: F(9), cam: { c: [11.5, 123.5], z: 0.82 } }]}
  paths={[{ pts: NISHI, color: RED, draw: [wf(9, 'south') - 10, wf(9, 'south') + 50], label: 'NISHIMURA' }, { pts: KURITA_IN, color: RED, draw: [wf(9, 'north') - 10, wf(9, 'north') + 60], label: 'KURITA' }]}
  marks={[{ at: P.leytegulf, label: 'LEYTE GULF', t: 0, kind: 'hq' }, { at: P.sanbernardino, label: 'SAN BERNARDINO STRAIT', t: wf(9, 'strait') - 6, kind: 'dot', side: 'l' }]} />;
S[10] = doc(10, [{ id: 'musashi_brunei' }, { id: 'musashi_attack', at: 'aircraft' }, { id: 'musashi_sink', at: 'moment' }], () => <Stamp at={wf(10, 'aircraft') - 2} top="24 OCTOBER 1944" sub="SIBUYAN SEA · MUSASHI SUNK" />);
S[11] = () => <Split at={wf(11, 'that') - 6} photo={<P11_1 />}>
  <SatMap lv="7" snow={false} note={NOTE} keys={[{ at: 0, cam: { c: [14.5, 125.0], z: 0.72 } }, { at: F(11), cam: { c: [14.0, 125.0], z: 0.78 } }]}
    paths={[{ pts: HALSEY, color: NAVY, draw: [6, 70], label: 'HALSEY · THIRD FLEET', w: 16 }, { pts: OZAWA, color: GOLD, draw: [-40, -20] }]}
    marks={[{ at: P.sanbernardino, label: 'SAN BERNARDINO STRAIT', sub: 'UNGUARDED', t: wf(11, 'unguarded') - 6, kind: 'x', side: 'l' }, { at: P.engano, label: 'OZAWA', t: 0, kind: 'dot', side: 'l' }]} /></Split>;
S[12] = () => <SatMap lv="8" snow={false} note={NOTE} keys={[{ at: 0, cam: { c: [12.4, 124.6], z: 0.8 } }, { at: F(12), cam: { c: [12.0, 125.4], z: 0.95 } }]}
  paths={[{ pts: KURITA_IN.slice(3), color: RED, draw: [4, wf(12, 'south') + 10], label: 'KURITA' }, { pts: KURITA_S.slice(0, 2), color: RED, draw: [wf(12, 'south'), wf(12, 'south') + 40] }]}
  marks={[{ at: P.sanbernardino, label: 'SAN BERNARDINO STRAIT', sub: '03:00', t: 4, kind: 'dot', side: 'l' }, { at: P.taffy3, label: 'TAFFY 3', t: wf(12, 'taffy') - 4, kind: 'hq' }]} />;

// PART 2 · CONTACT
S[13] = doc(13, [{ id: 'gb_smoke', m: { z0: 1.0, z1: 1.12 } }], ch(13, 'PART 2', 'CONTACT', '25 OCTOBER 1944 · 06:45', () => wf(13, 'support') + 30));
S[14] = doc(14, [{ id: 'sprague', m: { z0: 1.0, z1: 1.12, py: 0.25 } }], () => <NameCard at={6} name="REAR ADM. CLIFTON SPRAGUE" role="COMMANDER, TAFFY 3" />);
S[15] = doc(15, [{ id: 'y_fire' }, { id: 'fanshaw_straddle', at: 'coloured' }], () => <><I.Flash at={wf(15, 'fire')} /><I.Flash at={wf(15, 'fire') + 12} /><Stat at={wf(15, 'seventeen') - 2} to={17} label="MILES AWAY" top={170} /><Stamp at={wf(15, 'seven') - 4} top="ABOUT 07:00" sub="YAMATO OPENS FIRE" /></>);
S[16] = doc(16, [{ id: 'stlo', m: { z0: 1.0, z1: 1.1 } }], () => <><Stat at={wf(16, 'eighteen') - 2} to={18} label="KNOTS · HIS CARRIERS" left top={200} /><Stat at={wf(16, 'thirty') - 2} to={30} label="KNOTS · JAPANESE CRUISERS" top={200} color="#e05a4a" /></>);
S[17] = () => <SatMap lv="9" snow={false} note={NOTE} keys={[{ at: 0, cam: { c: [11.7, 126.4], z: 0.9 } }, { at: F(17), cam: { c: [11.6, 126.6], z: 1.0 } }]}
  paths={[{ pts: TAFFY_E, color: NAVY, draw: [wf(17, 'squall') - 10, wf(17, 'squall') + 40], label: 'TAFFY 3 TURNS EAST', w: 14 }, { pts: KURITA_S.slice(0, 2), color: RED, draw: [0, 40] }]}
  marks={[{ at: P.taffy3, label: 'TAFFY 3', t: 0, kind: 'hq' }, { at: P.kurita0, label: 'KURITA', t: 0, kind: 'x', side: 'l' }]}
  tags={[{ at: [11.25, 127.15], text: 'RAIN SQUALL', t: wf(17, 'squall') - 4, size: 54 }, { at: [11.85, 126.75], text: 'SMOKE', t: wf(17, 'smoke') - 4, size: 46 }]} />;
S[18] = doc(18, [{ id: 'avenger', m: { z0: 1.15, z1: 1.3 } }, { id: 'tbf_torp', at: 'depth' }]);

// PART 3 · JOHNSTON CHARGES
S[19] = doc(19, [{ id: 'johnston' }], ch(19, 'PART 3', 'JOHNSTON CHARGES', 'USS JOHNSTON (DD-557)', () => wf(19, 'orders') + 30));
S[20] = doc(20, [{ id: 'evans_comm', m: { z0: 1.0, z1: 1.15, py: 0.3 } }], () => <NameCard at={wf(20, 'evans') - 4} name="CDR. ERNEST E. EVANS" role="CAPTAIN, USS JOHNSTON" />);
S[21] = doc(21, [{ id: 'evans44', m: { z0: 1.0, z1: 1.1, py: 0.28 } }], () => <Quote at={wf(21, 'this') - 4} text="This is going to be a fighting ship. I intend to go in harm's way, and anyone who doesn't want to go along had better get off right now." by="Cdr. Ernest E. Evans, 27 Oct 1943 · as his crew remembered it" x={300} y={160} w={1320} />);
S[22] = () => <SatMap lv="9" snow={false} note={NOTE} keys={[{ at: 0, cam: { c: [11.75, 126.25], z: 1.15 } }, { at: F(22), cam: { c: [11.85, 126.15], z: 1.35 } }]}
  paths={[{ pts: [[11.6, 126.35], [11.75, 126.2], [11.88, 126.05]], color: NAVY, draw: [wf(22, 'charged') - 6, wf(22, 'alone')], label: 'JOHNSTON', w: 12 }]}
  marks={[{ at: P.kurita0, label: 'CENTER FORCE', sub: '23 WARSHIPS', t: 0, kind: 'x', side: 'l' }, { at: P.taffy3, label: 'TAFFY 3', t: 0, kind: 'hq' }]} />;
S[23] = doc(23, [{ id: 'dd_smoke', m: { z0: 1.2, z1: 1.35 } }, { id: 'kumano_bow', at: 'hit' }], () => <><Stat at={wf(23, 'ten') - 2} to={10} label="TORPEDOES" top={170} out={wf(23, 'hit')} /><I.Flash at={wf(23, 'hit')} /><Stamp at={wf(23, 'bow') - 2} top="KUMANO" sub="BOW BLOWN OFF · PHOTOGRAPHED 26 OCT 1944" /></>);
S[24] = doc(24, [{ id: 'y_air', m: { z0: 1.1, z1: 1.3 } }, { id: 'johnston_refuel', at: 'more', m: { z0: 1.2, z1: 1.35 } }], () => <><I.Flash at={wf(24, 'yamato')} color="255,120,60" /><I.Chips items={[{ at: wf(24, 'three') - 2, t: '3 × 18.1-INCH SHELLS' }, { at: wf(24, 'fingers') - 4, t: 'EVANS LOSES TWO FINGERS' }]} /></>);
S[25] = doc(25, [{ id: 'dd_smoke', m: { z0: 1.0, z1: 1.15, x0: 0.7, x1: 0.6 } }]);

// PART 4 · THE SMALL BOYS
S[26] = doc(26, [{ id: 'heermann_smoke' }], () => <>{ch(26, 'PART 4', 'THE SMALL BOYS ATTACK', '07:16', () => wf(26, 'order') + 6)(F(26))}<Stamp at={wf(26, 'attack') - 2} top="07:16" sub="SPRAGUE ORDERS THE DESTROYERS TO ATTACK" /></>);
S[27] = doc(27, [{ id: 'hoel' }, { id: 'heermann_smoke', at: 'heermann', m: { z0: 1.2, z1: 1.3 } }, { id: 'sbr', at: 'behind' }], () => <Stamp at={wf(27, 'escort') - 4} top="USS SAMUEL B. ROBERTS" sub="DESTROYER ESCORT · BUILT TO HUNT SUBMARINES" />);
S[28] = doc(28, [{ id: 'copeland', m: { z0: 1.0, z1: 1.12, py: 0.3 } }], () => <><NameCard at={4} out={wf(28, 'told') + 4} name="LT. CDR. ROBERT W. COPELAND" role="CAPTAIN, USS SAMUEL B. ROBERTS" /><Quote at={wf(28, 'told')} text="...a fight against overwhelming odds from which survival could not be expected..." by="Copeland to his crew, 25 Oct 1944" x={500} y={200} w={1120} /></>);
S[29] = () => <SatMap lv="9" snow={false} note={NOTE} keys={[{ at: 0, cam: { c: [11.8, 126.2], z: 1.1 } }, { at: F(29), cam: { c: [12.0, 126.1], z: 1.0 } }]}
  paths={[{ pts: [[11.65, 126.3], [11.8, 126.12]], color: NAVY, draw: [4, 30], label: 'HOEL', w: 12 }, { pts: [[11.9, 126.0], [12.05, 125.98], [12.3, 126.0], [12.5, 126.05]], color: RED, draw: [wf(29, 'north') - 6, F(29) - 10], label: 'YAMATO TURNS AWAY', w: 16 }]}
  marks={[{ at: [11.9, 126.0], label: 'YAMATO', t: 0, kind: 'x', side: 'l' }]} />;
S[30] = doc(30, [{ id: 'sbr', m: { z0: 1.15, z1: 1.3 } }, { id: 'chikuma_leyte', at: 'set' }], () => <Kinetic column y={230} size={84} items={[{ at: wf(30, 'highexplosive') - 2, t: 'HIGH-EXPLOSIVE' }, { at: wf(30, 'armourpiercing') - 2, t: 'ARMOUR-PIERCING' }, { at: wf(30, 'practice') - 2, t: 'PRACTICE ROUNDS' }, { at: wf(30, 'star') - 2, t: 'STAR SHELLS', color: '#ffcf86' }]} />);
S[31] = doc(31, [{ id: 'dd_smoke', m: { z0: 1.05, z1: 1.2 } }], () => <Teletype at={wf(31, 'reporting') - 6} label="WHAT JAPANESE COMMANDERS REPORTED" lines={['AMERICAN CRUISERS SIGHTED', 'EVEN BATTLESHIPS?']} />);

// PART 5 · THE PRICE
S[32] = doc(32, [{ id: 'kalinin_hit', m: { z0: 1.05, z1: 1.2 } }], () => <><I.Flash at={wf(32, 'shell')} color="255,140,80" /></>);
S[33] = doc(33, [{ id: 'gb_straddle', m: { z0: 1.0, z1: 1.15 } }, { id: 'gb_smoke', at: 'rolled', m: { z0: 1.2, z1: 1.35 } }], () => <><Stat at={wf(33, 'fifteen') - 2} to={15} suffix="+" label="HITS IN 40 MINUTES" top={170} out={wf(33, 'rolled')} /><Stamp at={wf(33, 'only') - 4} top="USS GAMBIER BAY" sub="THE ONLY U.S. CARRIER SUNK BY ENEMY GUNFIRE" /></>);
S[34] = doc(34, [{ id: 'hoel', m: { z0: 1.1, z1: 1.25 } }, { id: 'sbr', at: 'samuel', m: { z0: 1.1, z1: 1.2 } }], () => <Stat at={wf(34, 'forty') - 2} to={40} suffix="+" label="HITS ON HOEL" top={170} out={wf(34, 'samuel')} />);
S[35] = () => <SatMap lv="9" snow={false} note={NOTE} keys={[{ at: 0, cam: { c: [11.5, 126.3], z: 1.15 } }, { at: F(35), cam: { c: [11.5, 126.35], z: 1.3 } }]}
  paths={[{ pts: [[11.75, 126.05], [11.55, 126.15], [11.42, 126.3]], color: RED, draw: [wf(35, 'cruiser') - 6, wf(35, 'cruiser') + 40], label: 'YAHAGI + DESTROYERS' }, { pts: [[11.55, 126.45], [11.5, 126.32]], color: NAVY, draw: [wf(35, 'threw') - 6, wf(35, 'threw') + 24], label: 'JOHNSTON', w: 12 }]}
  marks={[{ at: [11.4, 126.55], label: 'ESCORT CARRIERS', t: 0, kind: 'hq' }]} />;
S[36] = doc(36, [{ id: 'johnston', m: { z0: 1.15, z1: 1.3, x0: 0.5, x1: 0.45 } }], () => <Stamp at={wf(36, 'yukikaze') - 2} top="THE SALUTE" sub="DESTROYER YUKIKAZE · AS SURVIVORS AND JAPANESE ACCOUNTS RECALL" />);
S[37] = doc(37, [{ id: 'evans44', m: { z0: 1.1, z1: 1.2, py: 0.28 } }], () => <Stat at={wf(37, 'hundred') - 4} to={186} prefix="" label="DIED WITH JOHNSTON (SOURCES: 186–187)" top={170} color="#e05a4a" />);

// PART 6 · WHY DID YAMATO TURN BACK?
S[38] = () => <><SatMap lv="8" snow={false} note={NOTE} keys={[{ at: 0, cam: { c: [11.5, 125.7], z: 0.95 } }, { at: F(38), cam: { c: [11.2, 125.5], z: 1.05 } }]}
  paths={[{ pts: KURITA_S, color: RED, draw: [10, F(38) - 20], label: 'TO LEYTE GULF', w: 16 }]} marks={[{ at: P.leytegulf, label: 'LEYTE GULF', sub: 'THE INVASION FLEET', t: wf(38, 'leyte') - 4, kind: 'hq' }]} />
  {ch(38, 'PART 6', 'WHY DID YAMATO TURN BACK?', '09:20', () => wf(38, 'three') - 6)(F(38))}</>;
S[39] = doc(39, [{ id: 'kurita', m: { z0: 1.0, z1: 1.1, py: 0.3 } }], () => <><Stamp at={2} top="09:20" sub="VICE ADM. TAKEO KURITA" /><Quote at={wf(39, 'all') - 4} text="All ships, my course north, speed 20." by="Vice Adm. Takeo Kurita, 25 Oct 1944" x={640} y={220} w={1000} /></>);
S[40] = () => <Reasons shown={0} at={wf(40, 'start') - 4} />;
S[41] = () => <Reasons shown={1} at={wf(41, 'second') - 4} />;
S[42] = () => <Reasons shown={2} at={wf(42, 'third') - 4} />;
S[43] = () => <Reasons shown={3} at={wf(43, 'fourth') - 4} />;
S[44] = () => <><Reasons shown={4} at={wf(44, 'explanations') - 4} /></>;
S[45] = doc(45, [{ id: 'gb_smoke', m: { z0: 1.25, z1: 1.4, x0: 0.6, x1: 0.55 } }], () => <I.Verdict at={wf(45, 'damn') - 2} text={'“THEY’RE GETTING AWAY!”'} x={960} y={420} size={92} rot={-3} />);

// PART 7 · AFTER THE BATTLE
S[46] = doc(46, [{ id: 'wp_kamikaze' }, { id: 'stlo_boom', at: 'carrier' }], () => <>{ch(46, 'PART 7', 'AFTER THE BATTLE', '25–27 OCTOBER 1944', () => wf(46, 'hours') + 10)(F(46))}<I.Flash at={wf(46, 'sunk')} color="255,140,80" /><Stamp at={wf(46, 'sunk') - 2} top="USS ST. LO · 10:51" sub="SUNK BY A KAMIKAZE" /></>);
S[47] = doc(47, [{ id: 'heermann_smoke', m: { z0: 1.3, z1: 1.45, x0: 0.3, x1: 0.25 } }], () => <Stamp at={wf(47, 'two') - 4} top="2 DAYS ADRIFT" sub="THEIR POSITION WAS RADIOED WRONGLY" />);
S[48] = doc(48, [{ id: 'heermann_smoke', m: { z0: 1.45, z1: 1.55, x0: 0.25, x1: 0.22 } }], () => <Teletype at={wf(48, 'who') - 6} label="THE RESCUE · 27 OCTOBER 1944 · AS A SURVIVOR RECALLED" lines={['WHO WON THE WORLD SERIES?', 'ST. LOUIS CARDINALS!']} />);
S[49] = doc(49, [{ id: 'chikuma_nowaki' }], () => <><Stat at={wf(49, 'thousand') - 4} to={1000} suffix="+" label="AMERICANS KILLED" left top={170} /><Stat at={wf(49, 'three', 1) - 4} to={3000} prefix="~" label="JAPANESE KILLED" top={170} color="#e05a4a" /></>);
S[50] = doc(50, [{ id: 'nimitz_halsey', m: { z0: 1.0, z1: 1.12 } }], () => <><Quote at={4} out={wf(50, 'evans') - 2} text="...nothing short of special dispensation from the Lord Almighty." by="Fleet Admiral Chester W. Nimitz" x={300} y={180} w={1320} /><I.Chips items={[{ at: wf(50, 'evans') - 2, t: 'MEDAL OF HONOR · CDR. ERNEST E. EVANS' }, { at: wf(50, 'presidential') - 4, t: 'PRESIDENTIAL UNIT CITATION · TAFFY 3' }]} /></>);
S[51] = doc(51, [{ id: 'jw_bow', kind: 'PHOTO · 2021' }, { id: 'sbr_wreck', at: 'samuel', kind: 'PHOTO · 2022' }], () => <><Stat at={wf(51, 'johnston') - 2} to={6460} suffix=" M" label="USS JOHNSTON" left top={170} out={wf(51, 'samuel')} /><Stat at={wf(51, 'samuel') - 2} to={6865} prefix="~" suffix=" M" label="USS SAMUEL B. ROBERTS · DEEPEST WRECK EVER FOUND" top={170} /></>);
S[52] = () => { const e = pf(52, 0, 'end'); return <><AbsoluteFill>{<P52_2 />}</AbsoluteFill>
  <Kinetic items={[{ at: wf(52, 'greatest') - 2, t: 'ONE OF THE GREATEST' }, { at: wf(52, 'last') - 2, t: 'LAST STANDS IN NAVAL HISTORY', color: '#ffcf86' }]} y={330} size={90} column />
  <Sequence from={e + 20} layout="none"><AbsoluteFill style={{ background: '#0c0a08' }} /><Sequence durationInFrames={165} layout="none"><BrandEnd at={0} /></Sequence><EndScreen at={165} /></Sequence></>; };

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

export const SCENE_COMPS = Array.from({ length: 52 }, (_, i) => S[i + 1]);
const PARTS: [number, string][] = [[6, 'PART 1 · THE TRAP'], [13, 'PART 2 · CONTACT'], [19, 'PART 3 · JOHNSTON'], [26, 'PART 4 · THE SMALL BOYS'], [32, 'PART 5 · THE PRICE'], [38, 'PART 6 · WHY?'], [46, 'PART 7 · AFTER'], [52, '']];
export const SECTION = (n: number) => { let l = ''; for (const [s, t] of PARTS) if (n >= s) l = t; return n >= 52 ? '' : l; };
export const CHAPTER_OUT: Record<number, () => number> = {
  6: () => wf(6, 'bait') + 20, 13: () => wf(13, 'support') + 30, 19: () => wf(19, 'orders') + 30, 26: () => wf(26, 'order') + 6, 38: () => wf(38, 'three') - 6, 46: () => wf(46, 'hours') + 10,
};
void Img; void staticFile; void C; void (null as unknown as Path); void (null as unknown as Cut); void SERIF; void SANS; void TYPE; void I; void BLUE;
