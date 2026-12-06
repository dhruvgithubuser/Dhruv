import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Counter, Stamp } from './kit';
import { ARIZONA, Cam2, ClockStamp, DRYDOCK, Doc, FULL, HarborMap, INK, NEV0, Paper, PlaneIcon, Pin, Profile, ROW, Slate, Strip, Tag, TornPhoto, camMix, routeAt } from './ink';
import { Explosion, Shake } from './vfx';
import { C, HEAD, SCENES, TYPE, ease, hash01, lin, wf } from './theme';

/*
 * "Pearl Harbor's Bravest Battleship? USS Nevada" (v2): parchment documentary Short, 9:16.
 * One hand-inked schematic harbour map carries the story (Nevada's route in red ink), cut with torn-paper real photos,
 * typed Medal of Honor citation clippings (verbatim), and an ink side-profile of the ship for the hits.
 * Every photo is a real 1941-44 photo; nothing is AI-generated.
 */
const end = (n: number) => SCENES[n - 1].frames + 12;
const ROWCAM: Cam2 = { z: 1.75, x: 560, y: 500 };
const follow = (p: number, z = 1.7, dy = 0): Cam2 => { const r = routeAt(p); return { z, x: r.x, y: r.y + dy }; };

/* 1 · Hook: your battleship is the only one moving */
const S01: React.FC = () => {
  const f = useCurrentFrame();
  const nev = 0.05 * ease(f, 6, 70);
  return (
    <Shake hits={[2, 30]} amp={10}>
      <HarborMap nev={nev} burn={0} cam={{ z: 2.0, x: 610, y: 500 }}>
        <Explosion at={2} x={ROW[1].out![0]} y={ROW[1].out![1]} s={0.45} seed={3} />
        <Explosion at={30} x={ROW[2].out![0]} y={ROW[2].out![1]} s={0.4} seed={6} />
        <Tag at={10} p={[NEV0[0] + 20, NEV0[1] - 30]} to={[800, 330]} text="YOU" size={34} />
      </HarborMap>
      <Strip at={0} y={1280} kicker="POV" title="Your battleship is the only one moving" size={80} />
    </Shake>
  );
};

/* 2 · 7 Dec 1941: eight battleships; Nevada at the end of the row, nothing alongside */
const S02: React.FC = () => {
  const f = useCurrentFrame();
  const t8 = wf(2, '8'), tRow = wf(2, 'battleship'), tNev = wf(2, 'nevada'), tNo = wf(2, 'no');
  const cam = camMix(FULL, ROWCAM, ease(f, tRow - 10, tRow + 20));
  return (
    <AbsoluteFill>
      {f >= t8 - 6 && <HarborMap draw={t8 - 6} ships={t8 + 6} labels={t8 + 20} cam={cam} nevColor={f >= tNev ? C.red : '#4a4a4a'}>
        <Pin p={DRYDOCK} label="Pennsylvania (dry dock)" at={t8 + 30} anchor="middle" dx={0} dy={62} size={26} color={INK} />
        <Tag at={tNev} out={tNo - 14} p={NEV0} to={[NEV0[0] + 90, NEV0[1] + 110]} text="NEVADA" size={30} />
        {ROW.slice(0, 3).map((s, i) => <Tag key={s.name} at={tNo - 14 + i * 4} p={s.out!} to={[s.out![0] + 120, s.out![1] + 45]} text="SHIP ALONGSIDE" size={20} color={INK} />)}
        <Tag at={tNo + 4} p={NEV0} to={[NEV0[0] - 160, NEV0[1] - 140]} text="NOTHING ALONGSIDE" size={24} />
      </HarborMap>}
      <TornPhoto src="assets/archival/harbor41.jpg" at={2} out={t8 + 4} x={44} y={300} w={960} h={740} rot={-1.5} caption="REAL PHOTO · PEARL HARBOR FROM THE AIR · OCT 1941" />
      <Slate at={4} out={t8 + 2} a="7 DECEMBER 1941" b="SUNDAY · PEARL HARBOR" y={160} />
      <ClockStamp at={t8} out={tRow - 4} t="8" label="BATTLESHIPS" x={900} y={150} size={120} rot={4} />
    </AbsoluteFill>
  );
};

/** Steam gauge (pressure dial) for the second boiler. */
const Gauge: React.FC<{ at: number; rise: number; x: number; y: number }> = ({ at, rise, x, y }) => {
  const f = useCurrentFrame(); const k = ease(f, at, at + 14);
  if (k <= 0) return null;
  const v = 0.12 + 0.7 * ease(f, rise, rise + 40) + 0.015 * Math.sin(f / 2.3);
  const a = -220 + 260 * v;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: k }}>
      <g transform={`translate(${x},${y}) scale(${0.8 + 0.2 * k})`}>
        <circle r={230} fill="#e9dfc6" stroke={INK} strokeWidth={14} /><circle r={200} fill="none" stroke={INK} strokeWidth={3} />
        {Array.from({ length: 14 }, (_, i) => { const t = ((-220 + i * 20) * Math.PI) / 180; return <line key={i} x1={Math.cos(t) * 170} y1={Math.sin(t) * 170} x2={Math.cos(t) * (i % 2 ? 188 : 196)} y2={Math.sin(t) * (i % 2 ? 188 : 196)} stroke={INK} strokeWidth={i % 2 ? 3 : 6} />; })}
        <path d={`M${Math.cos((-20 * Math.PI) / 180) * 180},${Math.sin((-20 * Math.PI) / 180) * 180} A180,180 0 0 1 ${Math.cos((40 * Math.PI) / 180) * 180},${Math.sin((40 * Math.PI) / 180) * 180}`} fill="none" stroke={C.red} strokeWidth={14} />
        <text y={-70} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={34} letterSpacing={4} fill={INK}>STEAM</text>
        <g transform={`rotate(${a})`}><path d="M-12,0 L0,-8 L165,0 L0,8 Z" fill={C.red} /></g>
        <circle r={22} fill={INK} />
        <text y={110} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={46} fill={f >= rise ? C.red : INK}>{f >= rise ? 'BOILER 2: LIT' : 'BOILER 1'}</text>
      </g>
      {f >= rise && Array.from({ length: 8 }, (_, i) => { const kk = ((f - rise) * 1.2 + i * 12) % 90 / 90; return <circle key={i} cx={x + 150 + kk * 120} cy={y - 200 - kk * 160} r={18 + kk * 50} fill="#f6f1e6" opacity={0.7 * (1 - kk)} />; })}
    </svg>
  );
};

/* 3 · Captain ashore; a young ensign has already lit a second boiler */
const S03: React.FC = () => {
  const f = useCurrentFrame();
  const tAsh = wf(3, 'ashore'), tEns = wf(3, 'ensign'), tSec = wf(3, 'second');
  return (
    <AbsoluteFill>
      <HarborMap nev={0} burn={0} cam={{ z: 2.2, x: 640, y: 430 }} dim={0.45} />
      <Doc at={2} x={60} y={170} w={960} head="USS NEVADA · 7 DEC 1941 · MORNING" lines={['CAPTAIN ......... ASHORE', 'ON DECK ...... ENS. JOE TAUSSIG', 'BOILERS ........ 1 → 2']} size={42} stamp={{ at: tAsh, t: 'ABSENT' }} />
      <Gauge at={tEns - 8} rise={tSec} x={540} y={900} />
      <div style={{ position: 'absolute', left: 60, top: 1180, fontFamily: TYPE, fontWeight: 700, fontSize: 22, letterSpacing: 2, color: 'rgba(42,33,23,0.75)', opacity: lin(f, tSec, tSec + 10) }}>A SECOND BOILER WAS ALREADY LIT (DANFS · WIKIPEDIA)</div>
    </AbsoluteFill>
  );
};

/* 4 · 8:10, a torpedo; her gunners shoot the plane down */
const S04: React.FC = () => {
  const f = useCurrentFrame();
  const tT = wf(4, 'torpedo'), tHit = wf(4, 'tears'), tShoot = wf(4, 'shoot'), tPl = wf(4, 'plane');
  // Kate: low run in from the south-east, drops at ~tT, passes over Nevada, hit at tShoot, falls into the loch
  const run = ease(f, tT - 40, tShoot + 4);
  const px = 900 - 380 * run, py = 640 - 330 * run;
  const fall = lin(f, tShoot + 4, tShoot + 40);
  const tor = lin(f, tT, tHit);
  const drop: [number, number] = [800, 560];
  return (
    <Shake hits={[tHit]} amp={24}>
      <HarborMap nev={0} burn={0} cam={{ z: 2.05, x: 650, y: 470 }}>
        {f >= tT && <line x1={drop[0]} y1={drop[1]} x2={drop[0] + (NEV0[0] + 14 - drop[0]) * tor} y2={drop[1] + (NEV0[1] + 18 - drop[1]) * tor} stroke="#f6f1e6" strokeWidth={8} strokeDasharray="10 8" />}
        {f >= tShoot && f < tShoot + 30 && Array.from({ length: 5 }, (_, i) => { const t = ((f - tShoot) * 0.12 + i * 0.2) % 1; return <line key={i} x1={NEV0[0] + (px - NEV0[0]) * t} y1={NEV0[1] + (py - NEV0[1]) * t} x2={NEV0[0] + (px - NEV0[0]) * (t + 0.08)} y2={NEV0[1] + (py - NEV0[1]) * (t + 0.08)} stroke="#ffb13b" strokeWidth={4} />; })}
        {fall > 0 && Array.from({ length: 8 }, (_, i) => <circle key={i} cx={px - i * 10 * fall} cy={py + 60 * fall - i * 14 * fall} r={8 + i * 3} fill="#2e2924" opacity={0.5 * (1 - i / 8)} />)}
        {f < tShoot + 40 && <PlaneIcon x={px - 40 * fall} y={py + 80 * fall} s={1.2 - 0.5 * fall} rot={-140 + 200 * fall} />}
        {f >= tShoot + 40 && <Explosion at={tShoot + 40} x={px - 40} y={py + 80} s={0.25} seed={9} />}
        <Explosion at={tHit} x={NEV0[0] + 10} y={NEV0[1] + 14} s={0.5} seed={2} />
        <Tag at={tHit + 8} p={[NEV0[0] + 16, NEV0[1] + 20]} to={[NEV0[0] + 120, NEV0[1] + 175]} text="TORPEDO HIT" size={28} />
        <Tag at={tShoot + 14} p={[px - 40, py + 80]} to={[px - 40, py - 40]} text="SHOT DOWN" size={28} />
      </HarborMap>
      <ClockStamp at={0} t="8:10 AM" x={540} y={150} size={120} />
      <TornPhoto src="assets/archival/kate.jpg" at={tPl - 6} x={500} y={820} w={480} h={330} rot={3} pos="30% 30%" caption="REAL PHOTO · A B5N 'KATE' · 7 DEC 1941" seed={8} />
    </Shake>
  );
};

/* 5 · 8:40 underway; Chief Boatswain Edwin Hill casts off the lines and swims back */
const S05: React.FC = () => {
  const f = useCurrentFrame();
  const tU = wf(5, 'underway'), tChief = wf(5, 'chief'), tSwim = wf(5, 'swims');
  const nev = 0.1 * ease(f, tU - 10, tU + 120);
  return (
    <AbsoluteFill>
      <HarborMap nev={nev} burn={0} cam={follow(nev, 1.9, 40)} dim={0.35 * lin(f, tChief - 6, tChief + 6)}>
        <Tag at={tU} out={tChief} p={[routeAt(nev).x, routeAt(nev).y]} to={[routeAt(nev).x + 120, routeAt(nev).y + 170]} text="UNDERWAY" size={30} />
      </HarborMap>
      <ClockStamp at={0} out={tChief + 4} t="8:40 AM" label="SHE MOVES" x={540} y={150} size={120} />
      <TornPhoto src="assets/archival/hill.jpg" at={tChief - 4} x={50} y={170} w={400} h={560} rot={-3} pos="50% 30%" caption="REAL PHOTO · EDWIN J. HILL" seed={12} />
      <Doc at={tChief + 6} x={470} y={250} w={570} head="MEDAL OF HONOR · CHIEF BOATSWAIN HILL" quote="...led his men of the linehandling details of the U.S.S. Nevada to the quays, cast off the lines and swam back to his ship." size={36} rot={2} foot="CITATION (POSTHUMOUS)" />
      {f >= tSwim && <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <path d="M120,1050 C260,980 380,1120 520,1040 S760,980 940,1060" fill="none" stroke={C.red} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={`${ease(f, tSwim, tSwim + 30)} 1`} />
        <text x={540} y={1130} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={44} letterSpacing={3} fill={C.red} opacity={lin(f, tSwim + 10, tSwim + 20)}>QUAY → SWIM → SHIP</text>
      </svg>}
    </AbsoluteFill>
  );
};

/* 6 · Below decks: Donald Ross in the forward dynamo room */
const S06: React.FC = () => {
  const f = useCurrentFrame();
  const tRoss = wf(6, 'ross'), tPow = wf(6, 'power'), tBl = wf(6, 'blinded');
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(29,27,25,${0.25 + 0.2 * lin(f, tBl, tBl + 20)})` }} />
      <TornPhoto src="assets/archival/ross.jpg" at={tRoss - 10} x={600} y={150} w={400} h={470} rot={3} pos="50% 25%" caption="REAL PHOTO · DONALD K. ROSS" seed={15} />
      <Doc at={tPow + 4} x={40} y={190} w={560} head="MEDAL OF HONOR · MACHINIST ROSS" quote="...performed all the duties himself until blinded and unconscious." size={38} rot={-2} foot="THE FIRST MEDAL OF HONOR OF WWII" />
      <Profile at={0} y={900} room={{ at: tPow - 6, label: 'FORWARD DYNAMO ROOM' }} smoke={tBl} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 70% 55%, rgba(0,0,0,0) 10%, rgba(10,8,6,${0.55 * lin(f, tBl + 6, tBl + 30)}) 60%)` }} />
    </AbsoluteFill>
  );
};

/* 7 · Past the burning Arizona */
const S07: React.FC = () => {
  const f = useCurrentFrame();
  const nev = 0.1 + 0.22 * ease(f, 0, end(7));
  return (
    <HarborMap nev={nev} burn={0} cam={follow(nev, 1.8, -20)}>
      <Pin p={ARIZONA} label="Arizona" at={wf(7, 'burning') - 6} dx={-28} anchor="end" dy={-10} size={40} />
      <Tag at={wf(7, 'arizona')} p={ARIZONA} to={[ARIZONA[0] - 150, ARIZONA[1] + 120]} text="BURNING" size={28} />
    </HarborMap>
  );
};

/* 8 · The dive bombers; plan: sink her in the channel and trap the fleet */
const S08: React.FC = () => {
  const f = useCurrentFrame();
  const tDive = wf(8, 'dive'), tCh = wf(8, 'channel'), tTrap = wf(8, 'trap');
  const nev = 0.32 + 0.26 * ease(f, 0, end(8));
  const N = routeAt(nev);
  const cam = camMix(follow(nev, 1.6), { z: 1.15, x: 560, y: 760 }, ease(f, tCh - 16, tCh + 10));
  return (
    <Shake hits={[tDive + 18, tDive + 44]} amp={12}>
      <HarborMap nev={nev} burn={0} labels={0} cam={cam}>
        {Array.from({ length: 6 }, (_, i) => {
          const k = lin(f, tDive - 10 + i * 5, tDive + 10 + i * 5); if (k <= 0) return null;
          const a = (f * 3 + i * 60) * Math.PI / 180; const r = 170 - 30 * Math.sin(f / 9 + i);
          const x = N.x + Math.cos(a) * r, y = N.y + Math.sin(a) * r * 0.8;
          return <g key={i} opacity={k}><PlaneIcon x={x} y={y} s={0.95} rot={(a * 180) / Math.PI + 90} /></g>;
        })}
        {[0, 1, 2, 3].map((i) => <Explosion key={i} at={tDive + 18 + i * 13} x={N.x + (hash01(i, 4) - 0.5) * 110} y={N.y + (hash01(i, 7) - 0.5) * 90} s={0.28} seed={i + 11} />)}
        {f >= tCh && <path d="M520,900 C510,1000 500,1100 495,1240 L632,1240 C640,1100 660,980 680,880 Z" fill="rgba(192,57,43,0.18)" stroke={C.red} strokeWidth={5} strokeDasharray="16 10" opacity={lin(f, tCh, tCh + 8)} />}
        <Tag at={tCh + 2} p={[580, 1010]} to={[300, 960]} text="PLAN: SINK HER HERE" size={30} />
        {f >= tTrap && <g opacity={lin(f, tTrap, tTrap + 6)}><path d="M470,1110 L660,1170 M470,1170 L660,1110" stroke={C.red} strokeWidth={14} strokeLinecap="round" /></g>}
        <Tag at={tTrap + 4} p={[565, 1140]} to={[840, 1100]} text="FLEET TRAPPED" size={30} />
      </HarborMap>
    </Shake>
  );
};

/* 9 · At least six bombs (and one torpedo) */
const S09: React.FC = () => {
  const f = useCurrentFrame();
  const t6 = wf(9, 'six') - 8;
  const H6 = [[900, 64], [850, 58], [800, 40], [560, 66], [520, -12], [612, -120]];
  return (
    <Shake hits={H6.map((_, i) => t6 + i * 5)} amp={14}>
      <AbsoluteFill style={{ background: 'rgba(29,27,25,0.12)' }} />
      <Profile at={-30} y={840} torp={{ at: 0 }} hits={H6.map(([x, y], i) => ({ at: t6 + i * 5, x, y }))} smoke={t6 + 4} />
      <Counter to={6} at={t6} dur={28} x={540} y={170} size={240} suffix="+" label="BOMB HITS" color={C.red} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 56, color: INK, opacity: lin(f, t6 + 20, t6 + 30) }}>+ 1 TORPEDO</div>
    </Shake>
  );
};

/* 10 · Run aground at Hospital Point, clear of the channel */
const S10: React.FC = () => {
  const f = useCurrentFrame();
  const tAg = wf(10, 'aground'), tHosp = wf(10, 'hospital');
  const nev = 0.58 + 0.42 * ease(f, 0, tAg + 4);
  return (
    <AbsoluteFill>
      <HarborMap nev={nev} burn={0} labels={0} cam={camMix(follow(nev, 1.6), { z: 1.6, x: 600, y: 930 }, ease(f, 0, tAg))}>
        <Pin p={[656, 972]} label="Hospital Point" at={tHosp - 4} size={36} dy={-26} />
        <Tag at={tAg + 4} p={[640, 972]} to={[470, 1070]} text="RUN AGROUND" size={30} />
      </HarborMap>
      <TornPhoto src="assets/archival/nevada_beached.jpg" at={tHosp + 6} x={110} y={140} w={820} h={450} rot={-2} pos="50% 45%" caption="REAL PHOTO · NEVADA AGROUND AT HOSPITAL POINT · 7 DEC 1941" seed={21} />
    </AbsoluteFill>
  );
};

/** Grid of ink crosses (one per man killed). */
const Crosses: React.FC<{ n: number; at: number; x: number; y: number; cols: number; gap: number; color?: string }> = ({ n, at, x, y, cols, gap, color = INK }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: n }, (_, i) => { const k = lin(f, at + i * 0.6, at + i * 0.6 + 6); if (k <= 0) return null; const cx = x + (i % cols) * gap, cy = y + Math.floor(i / cols) * gap;
        return <g key={i} opacity={k} transform={`translate(${cx},${cy}) scale(${0.6 + 0.4 * k})`}><rect x={-4} y={-22} width={8} height={44} fill={color} /><rect x={-16} y={-12} width={32} height={8} fill={color} /></g>; })}
    </svg>
  );
};

/* 11 · Hill dies at the bow; 60 killed, 109 wounded */
const S11: React.FC = () => {
  const f = useCurrentFrame();
  const t60 = wf(11, '60'), t109 = wf(11, '109');
  return (
    <AbsoluteFill>
      <TornPhoto src="assets/archival/hill.jpg" at={0} out={t60 - 2} x={60} y={190} w={380} h={520} rot={-2} pos="50% 30%" caption="EDWIN J. HILL · 1894–1941" seed={12} />
      <Doc at={6} out={t60 - 2} x={480} y={270} w={560} head="MEDAL OF HONOR CITATION" quote="...while on the forecastle, attempting to let go the anchors, he was blown overboard and killed..." size={36} rot={2} />
      {f >= t60 - 4 && <>
        <Crosses n={60} at={t60 - 4} x={150} y={220} cols={10} gap={86} />
        <Counter to={60} at={t60} dur={24} x={300} y={790} size={190} label="KILLED" color={C.red} />
        <Counter to={109} at={t109} dur={24} x={780} y={790} size={190} label="WOUNDED" color={INK} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', fontFamily: TYPE, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: 'rgba(42,33,23,0.75)', opacity: lin(f, t109 + 10, t109 + 20) }}>USS NEVADA · 7 DECEMBER 1941 (DANFS)</div>
      </>}
    </AbsoluteFill>
  );
};

/* 12 · Raised, and sent back to war */
const S12: React.FC = () => {
  const f = useCurrentFrame();
  const STOPS: [string, string][] = [['7 DEC 1941', 'AGROUND'], ['12 FEB 1942', 'REFLOATED'], ['1942', 'PUGET SOUND REBUILD'], ['MAY 1943', 'BACK IN ACTION · ATTU']];
  const p = ease(f, 0, 56);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <line x1={200} y1={220} x2={200} y2={220 + 900 * p} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
        {STOPS.map(([d, t], i) => { const k = lin(f, i * 14, i * 14 + 8); return <g key={i} opacity={k} transform={`translate(0 ${260 + i * 260})`}>
          <circle cx={200} cy={0} r={26} fill={i === 3 ? C.red : '#efe6d2'} stroke={INK} strokeWidth={6} />
          <text x={260} y={-12} fontFamily={TYPE} fontWeight={700} fontSize={36} letterSpacing={3} fill={C.red}>{d}</text>
          <text x={260} y={46} fontFamily={HEAD} fontWeight={700} fontSize={64} fill={INK}>{t}</text>
        </g>; })}
      </svg>
      <Stamp text="BACK TO WAR" at={wf(12, 'war')} x={640} y={1150} size={84} rot={-6} />
    </AbsoluteFill>
  );
};

/* 13 · D-Day: her guns fired on Utah Beach; the only battleship at both */
const S13: React.FC = () => {
  const f = useCurrentFrame();
  const tOnly = wf(13, 'only'), tBoth = wf(13, 'both');
  const card = (x: number, at: number, a: string, b: string, rot: number) => {
    const k = ease(f, at, at + 12); if (k <= 0) return null;
    return <div style={{ position: 'absolute', left: x, top: 600, width: 440, transform: `translateY(${(1 - k) * 80}px) rotate(${rot}deg)`, opacity: k, background: '#efe6d2', padding: '40px 30px', boxShadow: '0 18px 30px rgba(20,12,4,0.5)', borderTop: `12px solid ${C.red}`, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 70, lineHeight: 1, color: INK }}>{a}</div>
      <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 34, letterSpacing: 3, color: C.red, marginTop: 14 }}>{b}</div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 110, color: C.red, lineHeight: 1, marginTop: 16, opacity: lin(f, tBoth, tBoth + 6) }}>✓</div>
    </div>;
  };
  return (
    <AbsoluteFill>
      <TornPhoto src="assets/archival/nevada_normandy.jpg" at={0} out={tOnly} x={50} y={250} w={950} h={760} rot={-1.5} pos="50% 50%" caption="REAL PHOTO · NEVADA FIRES ON UTAH BEACH · 6 JUNE 1944" seed={25} />
      <Slate at={4} out={tOnly} a="6 JUNE 1944" b="D-DAY · NORMANDY" y={120} />
      {card(60, tOnly - 4, 'PEARL HARBOR', '7 DEC 1941', -3)}
      {card(580, tOnly + 6, 'D-DAY', '6 JUNE 1944', 3)}
      {f >= tOnly + 10 && <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><path d="M300,610 Q540,500 800,610" fill="none" stroke={C.redHi} strokeWidth={7} pathLength={1} strokeDasharray={`${ease(f, tOnly + 10, tOnly + 30)} 1`} /></svg>}
      <Strip at={tOnly + 2} y={180} title="The only battleship at both" size={74} />
    </AbsoluteFill>
  );
};

/* 14 · The one ship that moved (recap of the whole route) */
const S14: React.FC = () => {
  const f = useCurrentFrame();
  const nev = ease(f, 0, 70);
  return (
    <AbsoluteFill>
      <HarborMap nev={nev} burn={0} labels={0} cam={camMix({ z: 1.3, x: 560, y: 600 }, { z: 1.0, x: 540, y: 640 }, ease(f, 0, 70))} />
      <Strip at={wf(14, 'one') - 4} y={150} kicker="USS NEVADA · 7 DEC 1941" title="The one ship that moved" size={86} from="right" rot={1.5} />
    </AbsoluteFill>
  );
};

const wrap = (C0: React.FC, n: number): React.FC => () => <AbsoluteFill><PaperBG n={n} /><C0 /></AbsoluteFill>;
const PaperBG: React.FC<{ n: number }> = ({ n }) => <Paper dark={n === 6 ? 0.2 : 0} />;
export const SCENE_COMPS: React.FC[] = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14].map((c, i) => wrap(c, i + 1));
