import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Bar, Calendar, Counter, Headline, Note, Quote, Src, Stamp, usePop } from './kit';
import { Explosion, Shake, VfxDefs } from './vfx';
import { Airfield, Chapter, ClockStamp, Doc, Five, Harbor, InkMap, InkWash, Paper, PL, Pin, PlaneIcon, Pt, Route, Scope, ShipIcon, TornPhoto, proj, tear } from './ink';
import assets from './data/assets.json';
import { C, HEAD, SANS, SCENES, SERIF, TYPE, ease, hash01, lin, wf } from './theme';

/*
 * "Pearl Harbor: 5 Warnings America Ignored" (1941) - 16:9 parchment / ink / torn-paper documentary.
 * Real photographs (U.S. Navy, National Archives, Library of Congress; public domain) arrive as torn scraps.
 * Maps are drawn from Natural Earth coastline data; harbor, airfield and radar diagrams are labelled schematics.
 * Every on-screen quotation is verified wording; nothing here is invented dialogue.
 */

const HAVE = new Set(assets as string[]);
/** First available archival image among the candidates (assets.json is written from public/assets/archival). */
const A = (...names: string[]) => { for (const n of names) if (HAVE.has(n)) return `assets/archival/${n}`; return null; };
const Ph: React.FC<Omit<React.ComponentProps<typeof TornPhoto>, 'src'> & { img: string[] }> = ({ img, ...p }) => { const s = A(...img); return s ? <TornPhoto src={s} {...p} /> : null; };
const dur = (n: number) => SCENES[n - 1].frames;
const F = useCurrentFrame;
/** Fade a block in at `a` and out at `b`. */
const Win: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = 0, b = 1e9, children }) => {
  const f = F(); const o = lin(f, a, a + 10) * (1 - lin(f, b - 10, b));
  return o > 0 ? <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill> : null;
};
/** Flow-chart node on torn paper. */
const Box: React.FC<{ at: number; x: number; y: number; w?: number; t: string; s?: string; red?: boolean }> = ({ at, x, y, w = 420, t, s, red }) => {
  const k = usePop(at, 13); if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 40}px) rotate(${(hash01(x, 2) - 0.5) * 4}deg)`, filter: 'drop-shadow(0 12px 14px rgba(20,12,4,0.45))' }}>
      <div style={{ background: red ? C.red : '#efe6d2', clipPath: tear(w, 170, x % 17, 6, 24), height: 170, padding: '26px 30px', boxSizing: 'border-box' }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 46, lineHeight: 1.05, color: red ? '#f6ecd4' : C.ink }}>{t}</div>
        {s && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 26, color: red ? '#f6ecd4' : C.red, marginTop: 10 }}>{s}</div>}
      </div>
    </div>
  );
};
/** Ink arrow between two points (HTML overlay). */
const Arrow: React.FC<{ at: number; a: Pt; b: Pt; color?: string; dur?: number; bend?: number }> = ({ at, a, b, color = C.red, dur: d = 20, bend = 0 }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}><Route pts={[a, b]} at={at} dur={d} color={color} width={6} bend={bend} /></svg>
);
/** Ciphertext that resolves into plain words. */
const Cipher: React.FC<{ at: number; x: number; y: number; rows: string[]; solve: number; size?: number }> = ({ at, x, y, rows, solve, size = 40 }) => {
  const f = F(); if (f < at) return null;
  const AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: lin(f, at, at + 8) }}>
      {rows.map((r, j) => (
        <div key={j} style={{ fontFamily: TYPE, fontWeight: 700, fontSize: size, letterSpacing: 6, color: C.ink, lineHeight: 1.5, whiteSpace: 'pre' }}>
          {r.split('').map((ch, i) => { const done = f >= solve + i * 1.2 + j * 6; return <span key={i} style={{ color: done ? C.red : C.ink }}>{ch === ' ' ? ' ' : done ? ch : AL[Math.floor(hash01(i * 31 + j * 7 + Math.floor(f / 3), 5) * 26)]}</span>; })}
        </div>
      ))}
    </div>
  );
};
const Truck: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = F(); const k = lin(f, at, at + 20);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: k }}>
      <g transform={`translate(${x},${y})`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round">
        <path d="M0,0 L230,0 L230,-120 L0,-120 Z" fill="rgba(122,107,85,0.35)" /><path d="M230,0 L330,0 L330,-60 L295,-100 L230,-100 Z" fill="rgba(122,107,85,0.55)" /><path d="M250,-60 L310,-60 L290,-88 L250,-88 Z" />
        <circle cx={60} cy={10} r={30} fill="#efe6d2" /><circle cx={270} cy={10} r={30} fill="#efe6d2" />
      </g>
    </svg>
  );
};
/** 2,403 ink dots, one per death; `red` highlights the first n (civilians). */
const Dots: React.FC<{ at: number; red?: number; redAt?: number }> = ({ at, red = 0, redAt = 1e9 }) => {
  const f = F(); const cols = 89; const shown = Math.floor(2403 * ease(f, at, at + 60));
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: shown }, (_, i) => { const c = i % cols, r = Math.floor(i / cols); const isRed = i >= 2403 - red && f >= redAt;
        return <circle key={i} cx={300 + c * 15} cy={330 + r * 15} r={5.2} fill={isRed ? C.redHi : C.ink} opacity={isRed ? 1 : 0.82} />; })}
    </svg>
  );
};
const Big: React.FC<{ at: number; t: string; y: number; size?: number; color?: string; x?: number; out?: number }> = ({ at, t, y, size = 110, color = C.ink, x, out }) => {
  const f = F(); const o = lin(f, at, at + 8) * (out !== undefined ? 1 - lin(f, out - 8, out) : 1); if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x ?? 0, right: x === undefined ? 0 : undefined, top: y, textAlign: x === undefined ? 'center' : 'left', opacity: o, fontFamily: HEAD, fontWeight: 700, fontSize: size, lineHeight: 1.02, color, transform: `translateY(${(1 - ease(f, at, at + 12)) * 20}px)` }}>{t}</div>;
};
const OAHU = proj('oahu'), PAC = proj('pacific'), USA = proj('usa');

/* ───────────── scenes ───────────── */
const S: Record<number, React.FC> = {};

// 1 HOOK (title on frame 0)
S[1] = () => {
  const f = F();
  return (
    <Paper dark={0.08}>
      <Ph img={['jpview.jpg']} at={-40} x={960} y={150} w={830} h={520} rot={2.5} caption="PEARL HARBOR, DEC 7, 1941 · FROM A JAPANESE PLANE" credit="U.S. NAVY / NATIONAL ARCHIVES" seed={4} />
      <div style={{ position: 'absolute', left: 90, top: 150, width: 860, whiteSpace: 'nowrap' }}>
        <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 36, letterSpacing: 8, color: C.red }}>PEARL HARBOR · 1941</div>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 150, lineHeight: 1, color: C.red, marginTop: 12 }}>5 WARNINGS</div>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 98, lineHeight: 1, color: C.ink }}>AMERICA IGNORED</div>
        <div style={{ height: 10, width: 640, background: C.ink, marginTop: 20 }} />
      </div>
      <Counter to={2403} at={wf(1, '2403')} dur={40} x={90} y={580} size={150} label="DEAD · DECEMBER 7, 1941" align="left" color={C.red} />
      <Stamp text="THEY KNEW?" at={wf(1, 'why') - 2} x={1390} y={770} size={100} rot={-6} />
      {f < 0 ? null : null}
    </Paper>
  );
};
// 2 five warnings
S[2] = () => { const a = wf(2, 'some'); return (
  <Paper><Headline text="FIVE WARNINGS" sub="MONTHS AHEAD · MINUTES AHEAD" at={0} y={70} size={90} />
    <Five at={[a, a + 10, a + 20, wf(2, 'minutes') - 6, wf(2, 'minutes') + 4]} failed={wf(2, 'failed')} y={330} /></Paper>); };
// 3 nobody put them together
S[3] = () => (
  <Paper><Headline text="WHY DID NOBODY CONNECT THEM?" at={wf(3, 'why') - 4} y={70} size={84} />
    <Five at={[-30, -30, -30, -30, -30]} string={wf(3, 'together') - 30} y={330} /></Paper>);
// 4 collapsing relations
S[4] = () => { const f = F(); const t = PAC(...PL.tokyo), h = PAC(...PL.oahuE);
  return (<Paper><InkMap m="pacific" dur={70}>{() => (<>
    <Pin p={t} label="Japan" at={20} anchor="end" dx={-28} />
    <Pin p={h} label="Hawaii (U.S.)" at={34} color={C.blue} anchor="end" dx={-28} dy={-26} />
    {f > 50 && <path d={`M${t[0] + 60},${t[1] - 40} ${Array.from({ length: 16 }, (_, i) => { const x = t[0] + 60 + ((h[0] - t[0] - 120) * (i + 1)) / 16; const y = t[1] - 40 + ((h[1] - t[1]) * (i + 1)) / 16 + (i % 2 ? 26 : -26); return `L${x},${y}`; }).join(' ')}`} fill="none" stroke={C.red} strokeWidth={6} pathLength={1} strokeDasharray={`${ease(f, 50, 100)} 1`} />}
  </>)}</InkMap>
  <Calendar at={wf(4, '1941') - 2} x={1440} y={110} day="1941" month="YEAR" s={0.9} />
  <Note text="JAPAN ↔ UNITED STATES: RELATIONS COLLAPSING" at={6} x={90} y={80} size={32} /></Paper>); };
// 5 the fleet at Pearl Harbor, Oahu
S[5] = () => { const p = OAHU(...PL.pearl);
  return (<Paper><InkMap m="oahu" dur={60} grid={0.1}>{() => (<>
    <Pin p={p} label="Pearl Harbor" at={wf(5, 'pearl')} dx={30} dy={-24} size={46} />
    <text x={960} y={330} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={64} fill={C.ink} opacity={lin(F(), wf(5, 'oahu'), wf(5, 'oahu') + 10)}>O A H U</text>
  </>)}</InkMap>
  <Note text="U.S. PACIFIC FLEET · HOME BASE" at={wf(5, 'fleet') - 4} x={90} y={80} size={32} />
  <Note text="≈2,400 MI FROM CALIFORNIA · ≈3,900 MI FROM JAPAN" at={wf(5, 'middle') - 4} x={90} y={140} size={28} /></Paper>); };
// 6 Kimmel and Short
S[6] = () => (<Paper>
  <Ph img={['kimmel.jpg']} at={wf(6, 'admiral') - 6} x={230} y={120} w={560} h={600} rot={-3} caption="ADM. HUSBAND E. KIMMEL (CENTER) · NAVY" credit="U.S. NAVY · NH 57100" pos="50% 25%" seed={6} />
  <Ph img={['short.jpg']} at={wf(6, 'general') - 6} x={1080} y={140} w={560} h={600} rot={2.5} caption="LT. GEN. WALTER C. SHORT · ARMY" credit="U.S. ARMY" pos="50% 25%" seed={8} />
</Paper>);
// 7 battleships, planes, warnings
S[7] = () => { const b = wf(7, 'planes') - 6, w = wf(7, 'warnings') - 4; return (<Paper>
  <Win b={b + 10}><Harbor /><Src text="SCHEMATIC · NOT TO SCALE" /></Win>
  <Win a={b} b={w + 10}><Airfield at={b} /><Note text="ARMY AIRFIELDS · OAHU" at={b + 4} x={90} y={80} size={32} /></Win>
  <Win a={w}>{[0, 1, 2, 3, 4].map((i) => <Doc key={i} at={w + i * 7} x={200 + i * 300} y={160 + (i % 2) * 90} w={420} head="CONFIDENTIAL" ruled={5} rot={(hash01(i, 9) - 0.5) * 10} />)}</Win>
</Paper>); };
// 8 WARNING 1: Grew's cable
S[8] = () => { const c = wf(8, 'the', 0) - 2; return (<Paper>
  <Chapter at={0} out={c} kicker="WARNING 1 OF 5" title="THE RUMOR" sub="January 27, 1941" />
  <Win a={c - 6}>
    <Ph img={['grew.jpg']} at={wf(8, 'joseph') - 8} x={180} y={120} w={500} h={620} rot={-2.5} caption="AMB. JOSEPH C. GREW · TOKYO" credit="LIBRARY OF CONGRESS" pos="50% 25%" seed={9} />
    <Calendar at={c} x={1350} y={150} day="27" month="JAN" year="1941" />
    <Note text="CABLE: TOKYO → WASHINGTON" at={wf(8, 'cable') - 4} x={880} y={560} size={40} />
  </Win></Paper>); };
// 9 the rumor
S[9] = () => (<Paper>
  <Doc at={0} x={300} y={110} w={1320} head="CABLE · AMERICAN EMBASSY, TOKYO · JAN 27, 1941" sub="SOURCE: PERU'S MINISTER TO JAPAN (A RUMOR)" quote="...a surprise mass attack on Pearl Harbor..." lines={['IN CASE OF "TROUBLE" WITH THE U.S.']} stamp={{ at: wf(9, 'pearl') + 12, t: 'RUMOR' }} />
</Paper>);
// 10 discounted
S[10] = () => (<Paper>
  <Box at={0} x={100} y={200} t="AMB. GREW" s="TOKYO" />
  <Arrow at={wf(10, 'head') - 14} a={[530, 290]} b={[720, 290]} />
  <Box at={wf(10, 'head')} x={740} y={200} t="ADM. HAROLD STARK" s="CHIEF OF NAVAL OPERATIONS" w={470} />
  <Arrow at={wf(10, 'kimmel') - 14} a={[1220, 290]} b={[1390, 290]} />
  <Box at={wf(10, 'kimmel')} x={1410} y={200} t="ADM. KIMMEL" s="HAWAII" />
  <Stamp text="DISCOUNTED" at={wf(10, 'discounted')} x={960} y={560} size={130} rot={-6} />
</Paper>);
// 11 too thin; 10 months away
S[11] = () => (<Paper>
  <Big at={0} t="TOO THIN TO ACT ON?" y={130} size={96} />
  <Counter to={10} at={wf(11, 'ten') - 4} dur={24} x={960} y={330} size={240} suffix="+" label="MONTHS BEFORE THE ATTACK" color={C.red} />
  <Note text="JAN 27, 1941 ............ DEC 7, 1941" at={wf(11, 'ten')} x={560} y={690} size={34} />
</Paper>);
// 12 WARNING 2: Tokyo -> Honolulu
S[12] = () => { const c = wf(12, 'tokyo') - 4; const t = PAC(...PL.tokyo), h = PAC(...PL.oahuE); return (<Paper>
  <Chapter at={0} out={c} kicker="WARNING 2 OF 5" title="THE SHIP GRID" sub="September 24, 1941" />
  <Win a={c - 6}><InkMap m="pacific" at={c - 6} dur={40}>{() => (<>
    <Pin p={t} label="Tokyo" at={c} anchor="end" dx={-28} />
    <Pin p={h} label="Honolulu consulate" at={c + 20} anchor="end" dx={-28} dy={-26} />
    <Route pts={[t, h]} at={wf(12, 'coded')} dur={50} bend={160} />
  </>)}</InkMap>
  <Note text="CODED MESSAGE · TOKYO → HONOLULU · SEPT 24, 1941" at={wf(12, 'coded')} x={90} y={80} size={32} /></Win></Paper>); };
// 13 five zones + grid
S[13] = () => { const f = F(); return (<Paper>
  <Harbor zones={lin(f, wf(13, 'five') - 4, wf(13, 'five') + 40)} grid={lin(f, wf(13, 'grid') - 6, wf(13, 'grid') + 30)} />
  <Note text='THE "BOMB PLOT" MESSAGE · 5 ZONES' at={0} x={90} y={70} size={32} /><Src text="SCHEMATIC OF THE GRID THE MESSAGE ASKED FOR" />
</Paper>); };
// 14 target map
S[14] = () => (<Paper><Harbor zones={1} grid={1} aim={wf(14, 'ship') - 20} />
  <Stamp text="A TARGET MAP" at={wf(14, 'target')} x={1500} y={240} size={92} rot={-8} /></Paper>);
// 15 Yoshikawa
S[15] = () => (<Paper>
  <Doc at={0} x={260} y={130} w={1000} head="JAPANESE CONSULATE · HONOLULU" lines={['STAFF MEMBER: TAKEO YOSHIKAWA', 'REAL JOB: SPY FOR JAPANESE NAVY', 'TASK: REPORT WARSHIP POSITIONS']} />
  <Stamp text="SPY" at={wf(15, 'spy')} x={1500} y={420} size={140} rot={8} />
</Paper>);
// 16 codebreakers; decrypted mid-October
S[16] = () => (<Paper>
  <Note text="U.S. CODEBREAKERS · JAPANESE DIPLOMATIC CODE" at={0} x={90} y={70} size={32} />
  <Cipher at={0} x={200} y={200} rows={['STRICTLY SECRET', 'DIVIDE PEARL HARBOR', 'INTO FIVE AREAS', 'REPORT WARSHIPS']} solve={wf(16, 'decrypted') - 30} size={52} />
  <Calendar at={wf(16, 'middle') - 4} x={1360} y={180} day="MID" month="OCT" year="1941" />
  <Note text="SENT SEPT 24 → DECRYPTED ≈3 WEEKS LATER" at={wf(16, 'october')} x={1060} y={620} size={30} />
  <Src text="PARAPHRASE OF THE MESSAGE'S CONTENT, NOT ITS WORDING" />
</Paper>);
// 17 dismissed
S[17] = () => (<Paper><Harbor zones={1} grid={1} label={false} />
  <Stamp text="DISMISSED" at={wf(17, 'dismissed')} x={960} y={430} size={160} rot={-7} />
  <Note text='"OF LITTLE CONSEQUENCE"' at={wf(17, 'consequence') - 4} x={620} y={620} size={44} /></Paper>);
// 18 WARNING 3: war warning
S[18] = () => { const c = wf(18, 'washington') - 4; const d = USA(...PL.dc), h = USA(...PL.honoluluUS); return (<Paper>
  <Chapter at={0} out={c} kicker="WARNING 3 OF 5" title="THE WAR WARNING" sub="November 27, 1941" />
  <Win a={c - 6}><InkMap m="usa" at={c - 6} dur={40}>{() => (<>
    <Pin p={d} label="Washington" at={c} anchor="end" dx={-28} />
    <Pin p={h} label="Hawaii" at={c + 12} dy={-26} />
    <Route pts={[d, h]} at={wf(18, 'message')} dur={50} bend={260} />
  </>)}</InkMap>
  <Note text="TO PACIFIC COMMANDERS · NOV 27, 1941" at={wf(18, 'message')} x={90} y={80} size={32} /></Win></Paper>); };
// 19 the dispatch
S[19] = () => (<Paper>
  <Doc at={0} x={260} y={100} w={1400} head="NAVY DEPARTMENT · NOVEMBER 27, 1941" quote="This dispatch is to be considered a war warning." lines={['', 'AN AGGRESSIVE MOVE BY JAPAN IS', 'EXPECTED WITHIN THE NEXT FEW DAYS']} />
</Paper>);
// 20 not named
S[20] = () => (<Paper>
  <Doc at={-30} x={260} y={100} w={1400} head="NAVY DEPARTMENT · NOVEMBER 27, 1941" quote="This dispatch is to be considered a war warning." lines={['', 'POSSIBLE TARGETS: PHILIPPINES,', 'THAI OR KRA PENINSULA, BORNEO']} />
  <Stamp text="PEARL HARBOR NOT NAMED" at={wf(20, 'not') - 2} x={960} y={720} size={90} rot={-4} />
</Paper>);
// 21 sabotage only
S[21] = () => (<Paper>
  <Ph img={['short.jpg']} at={-20} x={160} y={120} w={500} h={600} rot={-2} caption="LT. GEN. WALTER C. SHORT" pos="50% 25%" seed={8} />
  <Stamp text="ALERT: SABOTAGE ONLY" at={wf(21, 'sabotage') - 2} x={1210} y={260} size={84} rot={-5} />
  <Note text="FEARED: SABOTEURS ON THE ISLAND" at={wf(21, 'saboteurs') - 2} x={830} y={470} size={38} />
  <Note text="NOT: BOMBERS FROM THE SEA" at={wf(21, 'bombers') - 2} x={830} y={560} size={38} color={C.red} />
</Paper>);
// 22 planes parked close together
S[22] = () => (<Paper><Airfield at={0} target={wf(22, 'hit') - 4} />
  <Note text="PARKED WINGTIP TO WINGTIP · EASY TO GUARD" at={wf(22, 'guard') - 6} x={90} y={70} size={32} />
  <Big at={wf(22, 'hit') - 2} t="EASY TO HIT" y={160} size={96} color={C.red} x={1240} />
  <Src text="SCHEMATIC" /></Paper>);
// 23 fleet sails from Hitokappu
S[23] = () => (<Paper>
  <Ph img={['hitokappu.jpg', 'carrier.jpg']} at={0} x={160} y={110} w={980} h={600} rot={-1.5} caption="JAPANESE WARSHIPS AT HITOKAPPU BAY, NOV 1941" credit="IMPERIAL JAPANESE NAVY / PUBLIC DOMAIN" seed={12} />
  <Calendar at={wf(23, 'before') - 4} x={1360} y={160} day="26" month="NOV" year="1941" />
  <Note text="HITOKAPPU BAY · KURIL ISLANDS" at={wf(23, 'hitokappu') - 4} x={1240} y={640} size={30} />
</Paper>);
// 24 Kido Butai route
S[24] = () => { const hi = PAC(...PL.hitokappu); const route: Pt[] = [hi, PAC(165, 42.5), PAC(185, 40.5), PAC(198, 31), PAC(...PL.launch)]; return (<Paper>
  <InkMap m="pacific" at={-40} dur={20}>{() => (<>
    <Pin p={hi} label="Hitokappu Bay" at={0} anchor="start" dx={28} dy={56} />
    <Route pts={route} at={10} dur={260} />
    {Array.from({ length: 6 }, (_, i) => <g key={i} opacity={lin(F(), wf(24, 'six') + i * 4, wf(24, 'six') + i * 4 + 6)}><ShipIcon x={hi[0] + 120 + i * 40} y={hi[1] + 90 + (i % 2) * 26} l={60} rot={10} color="#2a2117" /></g>)}
    <Pin p={PAC(...PL.oahuE)} label="Hawaii" at={wf(24, 'hawaii') - 4} color={C.blue} anchor="end" dx={-28} dy={-26} />
  </>)}</InkMap>
  <Counter to={6} at={wf(24, 'six') - 2} dur={20} x={300} y={420} size={120} align="left" label="AIRCRAFT CARRIERS" color={C.red} />
  <Counter to={414} at={wf(24, '414') - 2} dur={30} x={760} y={420} size={120} align="left" label="AIRCRAFT" color={C.red} />
  <Note text="VICE ADM. CHUICHI NAGUMO" at={wf(24, 'nagumo') - 4} x={300} y={660} size={32} /></Paper>); };
// 25 WARNING 4: Condor periscope
S[25] = () => { const c = wf(25, '342') + 10; const e = OAHU(...PL.entrance); const f = F(); return (<Paper>
  <Chapter at={0} out={c} kicker="WARNING 4 OF 5" title="THE SUBMARINE" sub="December 7, 1941 · 3:42 AM" />
  <Win a={c - 6}><InkMap m="oahu" at={c - 6} dur={30} zoom={{ s: 2.2, x: e[0], y: e[1], at: c, dur: 90 }}>{() => (<>
    <Pin p={e} label="Harbor entrance" at={c + 40} dx={-30} anchor="end" size={26} />
    {f > wf(25, 'periscope') && <g transform={`translate(${e[0] + 30},${e[1] + 8})`}><rect x={-2} y={-24} width={4} height={24} fill={C.ink} /><rect x={-2} y={-24} width={10} height={4} fill={C.ink} />{[0, 1, 2].map((i) => <circle key={i} r={8 + ((f * 0.6 + i * 10) % 30)} fill="none" stroke={C.ink} strokeWidth={1.5} opacity={1 - ((f * 0.6 + i * 10) % 30) / 30} />)}</g>}
  </>)}</InkMap>
  <ClockStamp at={c} t="3:42 AM" label="MINESWEEPER CONDOR SPOTS A PERISCOPE" x={90} y={90} />
  <Note text="ALERTS: DESTROYER USS WARD" at={wf(25, 'ward') - 4} x={90} y={360} size={36} /></Win></Paper>); };
// 26 Ward opens fire at 6:37
S[26] = () => { const fire = wf(26, 'fire'); return (<Paper><Shake hits={[fire, fire + 10]} amp={14}>
  <Ph img={['ward.jpg']} at={0} x={140} y={150} w={960} h={520} rot={-2} caption="DESTROYER USS WARD (DD-139)" credit="U.S. NAVY / NATIONAL ARCHIVES" seed={14} />
  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}><defs><VfxDefs /></defs><Explosion at={fire} x={560} y={560} s={0.4} seed={3} /></svg>
  <ClockStamp at={wf(26, '637') - 2} t="6:37 AM" label="WARD OPENS FIRE" x={1230} y={140} />
  <Note text="LT. CMDR. WILLIAM OUTERBRIDGE" at={wf(26, 'outerbridge') - 4} x={1200} y={440} size={32} />
  <Stamp text="MIDGET SUB SUNK" at={wf(26, 'sinks') - 2} x={1480} y={620} size={74} rot={-6} />
</Shake></Paper>); };
// 27 first shots
S[27] = () => (<Paper>
  <Ph img={['wardcrew.jpg']} at={0} x={1000} y={130} w={780} h={560} rot={2} caption="THE WARD'S NO. 3 GUN CREW" credit="U.S. NAVY / NATIONAL ARCHIVES" seed={15} />
  <Big at={0} t="FIRST AMERICAN SHOTS" y={150} size={92} x={90} color={C.red} />
  <Big at={6} t="OF THE PACIFIC WAR" y={250} size={80} x={90} />
  <Counter to={71} at={wf(27, 'hour') - 4} dur={24} x={90} y={420} size={150} suffix=" MIN" align="left" label="BEFORE THE BOMBS FELL" color={C.red} />
</Paper>);
// 28 report unconfirmed
S[28] = () => (<Paper>
  <Doc at={0} x={360} y={120} w={1200} head="USS WARD → 14TH NAVAL DISTRICT" sub="CONTACT REPORT · DEC 7, 1941" ruled={6} />
  <Stamp text="UNCONFIRMED" at={wf(28, 'confirmed') - 4} x={760} y={560} size={96} rot={-8} />
  <Stamp text="STILL PROCESSING" at={wf(28, 'processed') - 4} x={1280} y={420} size={74} rot={6} color={C.ink} />
</Paper>);
// 29 doubted
S[29] = () => (<Paper>
  <Ph img={['ward.jpg']} at={-20} x={420} y={140} w={1000} h={560} rot={-1} seed={14} />
  <Stamp text="DID IT HIT ANYTHING?" at={wf(29, 'doubted') - 4} x={920} y={420} size={92} rot={-5} />
  <Note text="DOUBTED FOR DECADES" at={wf(29, 'decades') - 2} x={90} y={80} size={34} /></Paper>);
// 30 wreck found 2002
S[30] = () => { const f = F(); const at = wf(30, '2002') - 4; return (<Paper>
  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
    <path d={`M0,690 ${Array.from({ length: 40 }, (_, i) => `L${i * 50 + 50},${690 + 22 * Math.sin(i * 0.9) + 10 * hash01(i, 3)}`).join(' ')} L1920,1080 L0,1080 Z`} fill="rgba(122,107,85,0.35)" stroke={C.ink} strokeWidth={4} />
    <g transform="translate(960,648) rotate(-6)" opacity={lin(f, at, at + 20)}><path d="M-210,0 Q-210,-36 -150,-38 L170,-38 Q230,-30 230,0 Q230,30 170,38 L-150,38 Q-210,36 -210,0 Z" fill="#4a4a4a" stroke={C.ink} strokeWidth={4} /><rect x={-20} y={-80} width={60} height={44} fill="#4a4a4a" stroke={C.ink} strokeWidth={4} /><circle cx={120} cy={-10} r={16} fill="#efe6d2" stroke={C.ink} strokeWidth={3} /></g>
    {[0, 1, 2].map((i) => { const k = ((f + i * 25) % 75) / 75; return <circle key={i} cx={960} cy={620} r={60 + 500 * k} fill="none" stroke={C.ink} strokeWidth={3} opacity={(1 - k) * 0.6 * lin(f, at - 30, at)} />; })}
  </svg>
  <Calendar at={at} x={1440} y={110} day="28" month="AUG" year="2002" />
  <Big at={at + 4} t="PROOF: THE WRECK" y={140} size={92} x={90} color={C.red} />
  <Note text="FOUND OFF PEARL HARBOR · 61 YEARS LATER" at={at + 12} x={90} y={270} size={32} />
  <Src text="ILLUSTRATION" /></Paper>); };
// 31 WARNING 5: Opana Point
S[31] = () => { const c = wf(31, '702') + 8; const o = OAHU(...PL.opana); return (<Paper>
  <Chapter at={0} out={c} kicker="WARNING 5 OF 5" title="THE RADAR" sub="December 7, 1941 · 7:02 AM" />
  <Win a={c - 6}><InkMap m="oahu" at={c - 6} dur={30}>{() => (<>
    <Pin p={o} label="Opana Point radar" at={wf(31, 'opana') - 4} dx={30} dy={60} size={44} />
  </>)}</InkMap>
  <ClockStamp at={c} t="7:02 AM" x={90} y={130} />
  <Note text="2 ARMY PRIVATES · 1 MOBILE RADAR" at={wf(31, 'privates') - 4} x={90} y={420} size={34} /></Win></Paper>); };
// 32 four hours a day
S[32] = () => (<Paper>
  <Ph img={['scr270.jpg']} at={0} x={120} y={130} w={900} h={560} rot={-2} caption="SCR-270 MOBILE RADAR (TYPE USED AT OPANA)" credit="U.S. ARMY" seed={16} />
  <Counter to={4} at={wf(32, 'four') - 4} dur={16} x={1160} y={150} size={200} suffix=" HRS" align="left" label="A DAY · BY SHORT'S ORDER" color={C.red} />
  <Note text="SCHEDULED SHUTDOWN: 7:00 AM" at={wf(32, '7') - 4} x={1160} y={520} size={34} />
</Paper>);
// 33 late breakfast truck
S[33] = () => (<Paper>
  <Truck x={720 - 300 * lin(F(), 0, 140)} y={600} at={0} />
  <ClockStamp at={0} t="7:00" label="SHUTDOWN TIME" x={1300} y={120} color={C.ink} />
  <Stamp text="TRUCK LATE" at={wf(33, 'late') - 2} x={760} y={300} size={110} rot={-6} />
  <Note text="SO THEY KEPT PRACTICING" at={wf(33, 'practicing') - 10} x={1100} y={560} size={36} /><Src text="ILLUSTRATION" /></Paper>);
// 34 biggest echo, 130 miles
S[34] = () => { const at = wf(34, 'echo') - 10; return (<Paper>
  <Note text="PVT. JOSEPH LOCKARD" at={0} x={90} y={70} size={32} /><Note text="PVT. GEORGE ELLIOTT" at={wf(34, 'george') - 4} x={90} y={130} size={32} />
  <Scope at={at} r0={137} r1={130} dur={dur(34) - at} />
  <Stamp text="BIGGEST ECHO EVER" at={wf(34, 'biggest') - 2} x={1460} y={170} size={64} rot={6} />
</Paper>); };
// 35 information center: McDonald
S[35] = () => { const o = OAHU(...PL.opana), s = OAHU(...PL.shafter); return (<Paper>
  <InkMap m="oahu" at={-40} dur={20}>{() => (<>
    <Pin p={o} label="Opana radar" at={0} dx={30} dy={60} size={40} />
    <Pin p={s} label="Information Center, Fort Shafter" at={10} color={C.blue} anchor="end" dx={-30} dy={-26} size={34} />
    <Route pts={[o, s]} at={wf(35, 'call') - 30} dur={30} bend={-80} color={C.blue} width={6} />
  </>)}</InkMap>
  <Note text="MOST STAFF: AT BREAKFAST" at={wf(35, 'breakfast') - 6} x={90} y={70} size={32} />
  <Note text="PVT. JOSEPH McDONALD TAKES THE CALL" at={wf(35, 'mcdonald') - 4} x={90} y={130} size={32} /></Paper>); };
// 36 Lt. Kermit Tyler
S[36] = () => { const f = F(); const b = wf(36, 'b17') > 0 ? wf(36, 'b17') : wf(36, 'american'); return (<Paper>
  <Ph img={['tyler.jpg']} at={wf(36, 'officer') - 6} x={160} y={130} w={520} h={600} rot={-2} caption="KERMIT TYLER (LATER PHOTO)" credit="U.S. AIR FORCE" pos="50% 30%" seed={17} />
  <Note text="NEW · BARELY TRAINED" at={wf(36, 'new') - 2} x={820} y={160} size={40} />
  <Note text="EXPECTING: U.S. B-17 BOMBERS FROM THE MAINLAND" at={b - 6} x={820} y={250} size={34} color={C.blue} />
  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>{[0, 1, 2, 3].map((i) => <g key={i} opacity={lin(f, b + i * 4, b + i * 4 + 8)}><PlaneIcon x={900 + i * 160 + 2 * (f - b)} y={480 + (i % 2) * 70} s={1.8} color={C.blue} /></g>)}</svg>
</Paper>); };
// 37 Tyler says it is nothing
S[37] = () => (<Paper>
  <Box at={0} x={110} y={250} t="LT. TYLER" s="INFORMATION CENTER" />
  <Box at={wf(37, 'mcdonald') - 4} x={750} y={250} t="PVT. McDONALD" s="CALLS RADAR BACK" />
  <Box at={wf(37, 'lockard') - 4} x={1390} y={250} t="PVT. LOCKARD" s="OPANA RADAR" />
  <Arrow at={wf(37, 'mcdonald')} a={[1180, 340]} b={[1380, 340]} color={C.blue} />
  <Arrow at={wf(37, 'insists')} a={[740, 360]} b={[540, 360]} color={C.blue} />
  <Stamp text="IT'S NOTHING" at={wf(37, 'nothing') - 2} x={330} y={580} size={80} rot={-6} />
  <Src text="WORDING PARAPHRASED" /></Paper>);
// 38 7:40 contact lost
S[38] = () => (<Paper>
  <Scope at={0} r0={60} r1={22} dur={wf(38, '740')} lost={wf(38, 'contact')} />
  <Note text="NOT TO WORRY" at={0} x={90} y={70} size={34} color={C.red} />
  <ClockStamp at={wf(38, '740') - 2} t="7:40 AM" label="CONTACT LOST" x={700} y={50} /></Paper>);
// 39 the plot survives
S[39] = () => (<Paper>
  <Ph img={['plot.jpg']} at={0} x={300} y={110} w={1320} h={600} rot={-1} caption="THE ORIGINAL OPANA RADAR PLOT, DEC 7, 1941" credit="NATIONAL ARCHIVES" seed={18} />
  <Stamp text="STILL SURVIVES" at={wf(39, 'survives') - 2} x={1560} y={190} size={60} rot={8} /></Paper>);
// 40 Navy board: cleared
S[40] = () => (<Paper>
  <Doc at={0} x={360} y={110} w={1200} head="NAVY BOARD FINDINGS · LT. KERMIT TYLER" lines={['• LITTLE OR NO TRAINING', '• NO SUPERVISION', '• NO STAFF']} stamp={{ at: wf(40, 'cleared') - 2, t: 'CLEARED', color: C.green }} />
</Paper>);
// 41 first wave, 183 planes
S[41] = () => { const f = F(); const p = OAHU(...PL.pearl); return (<Paper>
  <InkMap m="oahu" at={-40} dur={20}>{() => (<>
    <Pin p={p} label="Pearl Harbor" at={0} dx={30} dy={-24} />
    {Array.from({ length: 24 }, (_, i) => { const k = lin(f, i * 2, dur(41)); const x0 = 700 + (i % 6) * 70 + (Math.floor(i / 6) % 2) * 35, y0 = -60 - Math.floor(i / 6) * 60; return <PlaneIcon key={i} x={x0 + (p[0] - 900) * k} y={y0 + (p[1] - 100) * k} s={1.1} rot={78} color={C.red} />; })}
  </>)}</InkMap>
  <Counter to={183} at={wf(41, '183') - 4} dur={30} x={90} y={90} size={150} align="left" label="FIRST WAVE · JAPANESE AIRCRAFT" color={C.red} />
  <Note text="LED BY CMDR. MITSUO FUCHIDA" at={wf(41, 'fuchida') - 6} x={90} y={360} size={32} /></Paper>); };
// 42 one more warning: 1 PM Washington
S[42] = () => { const c = wf(42, 'codebreakers') - 4; return (<Paper>
  <Chapter at={0} out={c} kicker="ONE MORE WARNING" title="THE 14-PART MESSAGE" sub="Washington, December 6–7, 1941" />
  <Win a={c - 6}>
    <Doc at={c} x={140} y={120} w={820} head="JAPANESE MESSAGE · DECODED" lines={['DELIVER TO U.S. GOVERNMENT:', '1:00 PM WASHINGTON TIME']} ruled={3} />
    <ClockStamp at={wf(42, '1') - 2} t="1:00 PM" label="WASHINGTON" x={1140} y={110} color={C.ink} />
    <ClockStamp at={wf(42, 'dawn') - 2} t="7:30 AM" label="HAWAII · DAWN" x={1140} y={420} />
  </Win></Paper>); };
// 43 Purple / Magic
S[43] = () => (<Paper>
  <Big at={wf(43, 'purple') - 4} t="CODE: PURPLE" y={130} size={110} color={C.ink} />
  <Big at={wf(43, 'magic') - 4} t="U.S. PROGRAM: MAGIC" y={280} size={110} color={C.red} />
  <Cipher at={0} x={480} y={480} rows={['JAPANESE DIPLOMATIC CIPHER']} solve={wf(43, 'read') - 20} size={44} /></Paper>);
// 44 fourteen parts
S[44] = () => { const f = F(); const d = wf(44, 'decoded') - 4, late = wf(44, 'late') - 4; return (<Paper>
  {Array.from({ length: 14 }, (_, i) => { const at = 6 + i * 3; const k = ease(f, at, at + 10); const x = 140 + (i % 7) * 240, y = 150 + Math.floor(i / 7) * 290; const last = i === 13;
    return (<div key={i} style={{ position: 'absolute', left: x, top: y, width: 200, height: 250, opacity: k, transform: `rotate(${(hash01(i, 6) - 0.5) * 8}deg) translateY(${(1 - k) * 40}px)`, filter: 'drop-shadow(0 10px 10px rgba(20,12,4,0.4))' }}>
      <div style={{ position: 'absolute', inset: 0, background: '#efe6d2', clipPath: tear(200, 250, i + 30, 6, 22), padding: 20, boxSizing: 'border-box' }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 64, color: last ? C.red : C.ink }}>{i + 1}</div>
        {[0, 1, 2].map((j) => <div key={j} style={{ height: 7, background: 'rgba(42,33,23,0.2)', marginTop: 14, width: `${88 - j * 14}%` }} />)}
      </div>
      {!last && f >= d + i * 2 && <div style={{ position: 'absolute', left: 30, top: 170, transform: 'rotate(-12deg)', border: `4px solid ${C.green}`, color: C.green, fontFamily: HEAD, fontWeight: 700, fontSize: 26, padding: '0 8px' }}>DEC 6</div>}
      {last && f >= late && <div style={{ position: 'absolute', left: 10, top: 160, transform: 'rotate(-12deg)', border: `5px solid ${C.red}`, color: C.red, fontFamily: HEAD, fontWeight: 700, fontSize: 32, padding: '0 8px', background: 'rgba(239,230,210,0.9)' }}>TOO LATE</div>}
    </div>); })}
</Paper>); };
// 45 Marshall orders a warning
S[45] = () => { const f = F(); const d = USA(...PL.dc); const T: [Pt, string][] = [[USA(...PL.sf), 'West Coast'], [USA(...PL.honoluluUS), 'Hawaii']];
  return (<Paper><InkMap m="usa" at={-40} dur={20}>{() => (<>
    <Pin p={d} label="Washington" at={0} anchor="end" dx={-28} />
    {T.map(([p, l], i) => <Pin key={l} p={p} label={l} at={wf(45, 'warning') + i * 6} color={C.blue} dy={-24} size={32} anchor={p[0] < 400 ? 'start' : 'end'} dx={p[0] < 400 ? 26 : -26} />)}
    {[0, 1, 2].map((i) => { const k = ((f - wf(45, 'ordered') + i * 20) % 60) / 60; return f > wf(45, 'ordered') ? <circle key={i} cx={d[0]} cy={d[1]} r={30 + 260 * k} fill="none" stroke={C.red} strokeWidth={4} opacity={1 - k} /> : null; })}
  </>)}</InkMap>
  <Note text="GEN. GEORGE C. MARSHALL · ARMY CHIEF OF STAFF" at={wf(45, 'george') - 6} x={90} y={70} size={32} /></Paper>); };
// 46 sent by Western Union
S[46] = () => { const f = F(); const d = USA(...PL.dc), s = USA(...PL.sf), h = USA(...PL.honoluluUS); const rx = 520, ry = 300; const x = wf(46, 'radio') - 6;
  return (<Paper><InkMap m="usa" at={-40} dur={20}>{() => (<>
    <Pin p={d} label="Washington" at={0} anchor="end" dx={-28} />
    <Pin p={h} label="Honolulu" at={0} dy={-26} />
    <Route pts={[d, s, h]} at={wf(46, 'western') - 6} dur={90} color={C.ink} width={6} />
    <g transform={`translate(${rx},${ry})`} opacity={lin(f, x, x + 8)}><path d="M0,0 L-40,140 M0,0 L40,140 M-26,90 L26,90 M-14,46 L14,46" stroke={C.ink} strokeWidth={6} fill="none" />{[1, 2].map((i) => <path key={i} d={`M${-26 * i},${-20 * i} Q0,${-40 * i} ${26 * i},${-20 * i}`} stroke={C.ink} strokeWidth={4} fill="none" />)}<path d="M-80,-60 L80,140 M80,-60 L-80,140" stroke={C.red} strokeWidth={12} opacity={lin(f, x + 6, x + 12)} /></g>
  </>)}</InkMap>
  <Note text="ATMOSPHERIC CONDITIONS: MILITARY RADIO OUT" at={wf(46, 'atmospheric') - 4} x={90} y={70} size={32} />
  <Note text="SENT AS A COMMERCIAL TELEGRAM · WESTERN UNION" at={wf(46, 'western') - 4} x={90} y={130} size={32} color={C.red} /></Paper>); };
// 47 messenger on his way
S[47] = () => (<Paper>
  <Doc at={0} x={420} y={110} w={1080} head="TELEGRAM · WASHINGTON → FORT SHAFTER" sub="FROM GEN. MARSHALL · DEC 7, 1941" ruled={6} stamp={{ at: wf(47, 'attack') - 2, t: 'TOO LATE' }} />
  <Note text="MESSENGER STILL ON HIS WAY" at={wf(47, 'messenger') - 2} x={90} y={70} size={32} /></Paper>);
// 48 7:48 attack
S[48] = () => { const t = wf(48, '748'); const hits = [t + 6, t + 16, t + 30, t + 44, t + 58, t + 80, t + 100, t + 120]; return (<Paper dark={0.25}><Shake hits={hits} amp={18}>
  <Harbor hits={hits} smoke={lin(F(), t + 30, t + 120)} label={false} />
  <InkWash at={t} o={0.25} />
  <ClockStamp at={t - 2} t="7:48 AM" label="THE FIRST WAVE STRIKES" x={90} y={90} />
  <Counter to={353} at={wf(48, '353') - 4} dur={30} x={1400} y={170} size={140} align="left" label="PLANES · 2 WAVES" color={C.red} />
</Shake></Paper>); };
// 49 second wave 171
S[49] = () => (<Paper dark={0.2}>
  <Ph img={['kate.jpg', 'jpview.jpg']} at={0} x={110} y={130} w={980} h={580} rot={-2} caption="JAPANESE BOMBER OVER HICKAM FIELD, DEC 7" credit="U.S. NAVY / NATIONAL ARCHIVES" seed={20} />
  <Counter to={171} at={wf(49, '171') - 4} dur={26} x={1240} y={150} size={160} align="left" label="SECOND WAVE" color={C.red} />
  <Note text="LT. CMDR. SHIGEKAZU SHIMAZAKI" at={wf(49, 'shimazaki') - 8} x={1200} y={440} size={30} /></Paper>);
// 50 Battleship Row
S[50] = () => { const hits = [0, 6, 12, 18, 26, 34, 40, 48]; return (<Paper dark={0.3}><Shake hits={hits} amp={14}>
  <Harbor hits={hits} smoke={1} sunk={wf(50, 'four') - 4} />
  <Stamp text="EVERY BATTLESHIP DAMAGED" at={wf(50, 'damaged') - 4} x={480} y={160} size={60} rot={-3} />
  <Stamp text="4 SUNK" at={wf(50, 'four') - 2} x={430} y={300} size={100} rot={6} /></Shake></Paper>); };
// 51 Arizona
S[51] = () => { const ex = wf(51, 'exploded'); return (<Paper dark={0.3}><Shake hits={[ex]} amp={26}>
  <Ph img={['arizona.jpg', 'westvirginia.jpg', 'nevada.jpg']} at={0} x={120} y={110} w={1020} h={620} rot={-1.5} caption="USS ARIZONA, DECEMBER 7, 1941" credit="NATIONAL ARCHIVES" seed={21} />
  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}><defs><VfxDefs /></defs><Explosion at={ex} x={640} y={420} s={1.2} seed={6} /></svg>
  <Counter to={1177} at={wf(51, '1177') - 4} dur={40} x={1250} y={190} size={170} align="left" label="MEN KILLED ABOARD" color={C.red} />
</Shake></Paper>); };
// 52 airfields 188
S[52] = () => (<Paper dark={0.2}>
  <Airfield at={-40} burn={wf(52, 'destroyed') - 10} />
  <Ph img={['ewa.jpg']} at={wf(52, '188') - 30} x={1240} y={420} w={520} h={300} rot={3} caption="EWA FIELD, DEC 7, 1941" seed={22} />
  <Counter to={188} at={wf(52, '188') - 4} dur={30} x={90} y={70} size={150} align="left" label="U.S. AIRCRAFT LOST" color={C.red} /></Paper>);
// 53 2,403
S[53] = () => (<Paper><Dots at={0} red={68} redAt={wf(53, '68') - 2} />
  <Counter to={2403} at={0} dur={60} x={90} y={70} size={130} align="left" label="AMERICANS KILLED" color={C.ink} />
  <Note text="68 CIVILIANS" at={wf(53, '68') - 2} x={1180} y={200} size={40} color={C.red} /></Paper>);
// 54 breakdown
S[54] = () => { const R: [string, number, string][] = [['sailors', 2008, 'NAVY'], ['218', 218, 'ARMY (SOLDIERS & AIRMEN)'], ['109', 109, 'MARINES'], ['68', 68, 'CIVILIANS']]; return (<Paper>
  {R.map(([w, v, l], i) => <Bar key={l} at={(i === 0 ? wf(54, '2008') : i === 3 ? 6 + 30 : wf(54, w)) - 4} x={180} y={170 + i * 130} w={1100} p={v / 2008} label={l} value={v.toLocaleString('en-US')} color={i === 3 ? C.redHi : C.ink} h={70} />)}
  <Counter to={1178} at={wf(54, '1178') - 4} dur={30} x={1580} y={640} size={110} label="WOUNDED" color={C.red} /></Paper>); };
// 55 Japan's losses
S[55] = () => { const f = F(); return (<Paper>
  <Big at={0} t="JAPAN'S LOSSES" y={90} size={90} />
  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>{Array.from({ length: 29 }, (_, i) => <g key={i} opacity={lin(f, wf(55, '29') + i, wf(55, '29') + i + 5)}><PlaneIcon x={300 + (i % 10) * 90} y={330 + Math.floor(i / 10) * 80} s={1.2} /></g>)}
    {Array.from({ length: 5 }, (_, i) => <g key={`s${i}`} opacity={lin(f, wf(55, 'five') + i * 3, wf(55, 'five') + i * 3 + 6)} transform={`translate(${380 + i * 170},680)`}><path d="M-70,0 Q-70,-18 -40,-18 L50,-18 Q74,-10 74,0 Q74,10 50,18 L-40,18 Q-70,18 -70,0 Z" fill="#4a4a4a" stroke={C.ink} strokeWidth={3} /><rect x={-8} y={-38} width={22} height={20} fill="#4a4a4a" stroke={C.ink} strokeWidth={3} /></g>)}</svg>
  <Note text="29 AIRCRAFT" at={wf(55, '29')} x={1300} y={360} size={44} /><Note text="5 MIDGET SUBMARINES" at={wf(55, 'five')} x={1300} y={660} size={44} /></Paper>); };
// 56 Yamamoto: a great mistake
S[56] = () => (<Paper>
  <Harbor label={false} smoke={0.5} />
  <AbsoluteFill style={{ background: 'rgba(239,230,210,0.55)' }} />
  <Note text="NO THIRD STRIKE" at={wf(56, 'third') - 6} x={90} y={70} size={36} color={C.red} />
  <Quote at={wf(56, 'great') - 6} text="A great mistake." by="ADM. ISOROKU YAMAMOTO, ON NOT LAUNCHING A THIRD STRIKE" x={420} y={330} w={1080} /></Paper>);
// 57 note delivered late
S[57] = () => (<Paper>
  <ClockStamp at={0} t="1:18 PM" label="ATTACK BEGINS (WASHINGTON TIME)" x={200} y={180} />
  <ClockStamp at={wf(57, 'hour') - 8} t="2:20 PM" label="JAPAN'S NOTE DELIVERED" x={1080} y={180} color={C.ink} />
  <Stamp text="MORE THAN AN HOUR LATE" at={wf(57, 'after') - 2} x={960} y={600} size={80} rot={-4} /></Paper>);
// 58 FDR infamy
S[58] = () => (<Paper>
  <Ph img={['fdr.jpg']} at={0} x={120} y={120} w={720} h={520} rot={-2} caption="FDR ADDRESSES CONGRESS, DEC 8, 1941" credit="NATIONAL ARCHIVES" seed={24} />
  <Ph img={['tribune.jpg']} at={wf(58, 'america') - 6} x={1320} y={430} w={440} h={330} rot={4} seed={25} />
  <Quote at={wf(58, 'date') - 6} text="a date which will live in infamy" by="PRESIDENT FRANKLIN D. ROOSEVELT" x={940} y={130} w={880} />
  <Stamp text="WAR DECLARED" at={wf(58, 'declared') - 2} x={560} y={760} size={70} rot={-5} /></Paper>);
// 59 Germany and Italy
S[59] = () => (<Paper>
  <Calendar at={0} x={180} y={170} day="11" month="DEC" year="1941" />
  <Box at={wf(59, 'germany') - 4} x={760} y={170} t="GERMANY" s="DECLARES WAR ON THE U.S." w={520} red />
  <Box at={wf(59, 'italy') - 4} x={1300} y={170} t="ITALY" s="DECLARES WAR ON THE U.S." w={520} red />
  <Big at={wf(59, 'global') - 4} t="A GLOBAL WAR" y={500} size={140} color={C.ink} /></Paper>);
// 60 relieved of command
S[60] = () => (<Paper>
  <Ph img={['kimmel.jpg']} at={0} x={230} y={120} w={560} h={600} rot={-3} caption="ADM. HUSBAND E. KIMMEL" pos="50% 25%" seed={6} />
  <Ph img={['short.jpg']} at={4} x={1080} y={140} w={560} h={600} rot={2.5} caption="LT. GEN. WALTER C. SHORT" pos="50% 25%" seed={8} />
  <Stamp text="RELIEVED OF COMMAND" at={wf(60, 'relieved') - 2} x={960} y={430} size={100} rot={-6} /></Paper>);
// 61 Roberts Commission
S[61] = () => (<Paper>
  <Doc at={0} x={300} y={110} w={1320} head="PRESIDENTIAL COMMISSION (ROBERTS COMMISSION)" sub="FINDINGS ON ADM. KIMMEL AND GEN. SHORT" lines={['', '"ERRORS OF JUDGMENT"', '"DERELICTION OF DUTY"']} />
  <Note text="FINDINGS TO CONGRESS: JANUARY 1942" at={wf(61, 'congress') - 4} x={560} y={700} size={34} /></Paper>);
// 62 1999 Senate 52-47
S[62] = () => (<Paper>
  <Big at={0} t="U.S. SENATE · 1999" y={90} size={90} />
  <Counter to={52} at={wf(62, '52') - 4} dur={20} x={640} y={250} size={220} label="FOR" color={C.green} />
  <Counter to={47} at={wf(62, '47') - 4} dur={20} x={1280} y={250} size={220} label="AGAINST" color={C.red} />
  <Note text="NON-BINDING RESOLUTION TO EXONERATE KIMMEL & SHORT" at={wf(62, 'nonbinding') - 4} x={420} y={600} size={32} />
  <Stamp text="NO PRESIDENT ACTED" at={wf(62, 'president') - 2} x={960} y={760} size={70} rot={-4} /></Paper>);
// 63 did America know?
S[63] = () => (<Paper>
  <Big at={0} t="DID AMERICA KNOW?" y={140} size={150} color={C.red} />
  <Big at={wf(63, 'conspiracy') - 4} t="THE CONSPIRACY THEORY" y={420} size={80} />
  <Stamp text="REJECTED BY MOST HISTORIANS" at={wf(63, 'reject') - 2} x={960} y={640} size={80} rot={-4} /></Paper>);
// 64 no hint in Purple
S[64] = () => (<Paper>
  <Cipher at={0} x={260} y={160} rows={['MAGIC INTERCEPTS, 1941', 'NEGOTIATIONS · DEADLINES', 'CONSULATE REPORTS', '. . . . . . . . . . . .']} solve={0} size={50} />
  <Stamp text="NO HINT OF PEARL HARBOR" at={wf(64, 'hint') - 2} x={1080} y={620} size={80} rot={-5} /></Paper>);
// 65 unprepared
S[65] = () => (<Paper>
  <Big at={0} t="UNPREPARED" y={130} size={200} color={C.red} />
  {['WASHINGTON', 'THE NAVY', 'THE ARMY', 'HAWAII'].map((t, i) => <Box key={t} at={wf(65, 'every') - 8 + i * 5} x={130 + i * 430} y={460} w={400} t={t} s="✕" />)}</Paper>);
// 66 the pieces
S[66] = () => (<Paper><Headline text="WHAT AMERICA HAD WAS PIECES" at={0} y={60} size={80} />
  <Five at={[wf(66, 'rumor') - 4, wf(66, 'ship') - 4, wf(66, 'war') - 4, wf(66, 'submarine') - 4, wf(66, 'radar') - 4]} y={330} /></Paper>);
// 67 no one had the whole picture
S[67] = () => (<Paper><Headline text="NO ONE HAD THE WHOLE PICTURE" at={wf(67, 'whole') - 8} y={60} size={80} color={C.red} />
  <Five at={[-30, -30, -30, -30, -30]} string={0} snap={wf(67, 'system')} y={330} /></Paper>);
// 68 2,403 paid
S[68] = () => (<Paper dark={0.35}>
  <Ph img={['memorial.jpg', 'arizona.jpg']} tone="bw" at={0} x={300} y={90} w={1320} h={560} rot={-1} caption={A('memorial.jpg') ? 'USS ARIZONA MEMORIAL · NAMES OF THE DEAD' : 'USS ARIZONA, DECEMBER 7, 1941'} seed={26} />
  <Counter to={2403} from={2403} at={0} dur={1} x={960} y={700} size={120} label="PAID FOR IT" color={C.red} light /></Paper>);
// 69 CTA
S[69] = () => { const f = F(); return (<Paper>
  <Ph img={['poster.jpg']} at={0} x={1260} y={110} w={520} h={680} rot={3} credit="U.S. GOVERNMENT POSTER, 1942" seed={27} />
  <Big at={0} t="WHICH WARNING" y={150} size={110} x={90} />
  <Big at={4} t="SHOULD HAVE" y={270} size={110} x={90} />
  <Big at={8} t="CHANGED EVERYTHING?" y={390} size={110} x={90} color={C.red} />
  <Note text="TELL ME IN THE COMMENTS ↓" at={wf(69, 'comments') - 6} x={90} y={560} size={40} />
  <div style={{ position: 'absolute', left: 90, top: 660, opacity: lin(f, wf(69, 'follow') - 4, wf(69, 'follow') + 6) }}><span style={{ background: C.red, color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 44, padding: '14px 34px', letterSpacing: 2 }}>FOLLOW BURIED CHRONICLES</span></div>
</Paper>); };

/** Section badge (top-right) per scene, hidden while a chapter card is on screen. */
export const SECTION = (n: number) => n >= 8 && n <= 11 ? 'WARNING 1 OF 5' : n <= 17 && n >= 12 ? 'WARNING 2 OF 5' : n >= 18 && n <= 22 ? 'WARNING 3 OF 5' : n >= 23 && n <= 24 ? 'MEANWHILE' : n >= 25 && n <= 30 ? 'WARNING 4 OF 5' : n >= 31 && n <= 41 ? 'WARNING 5 OF 5' : n >= 42 && n <= 47 ? 'THE LAST WARNING' : n >= 48 && n <= 57 ? 'DECEMBER 7, 1941' : n >= 58 && n <= 62 ? 'AFTERMATH' : n >= 63 && n <= 65 ? 'THE VERDICT' : null;
export const CHAPTER_OUT: Record<number, () => number> = { 8: () => wf(8, 'the', 0) - 2, 12: () => wf(12, 'tokyo') - 4, 18: () => wf(18, 'washington') - 4, 25: () => wf(25, '342') + 10, 31: () => wf(31, '702') + 8, 42: () => wf(42, 'codebreakers') - 4 };
export const SCENE_COMPS = Array.from({ length: 69 }, (_, i) => S[i + 1]);
