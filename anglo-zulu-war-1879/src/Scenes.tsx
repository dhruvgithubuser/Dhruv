import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Counter, Headline, Mark, Note, Notes, Stamp, Calendar, usePop } from './kit';
import { Chapter, ClockStamp, Doc, InkMap, InkWash, Paper, PL, Pin, Pt, Route, TornPhoto, tear } from './ink';
import * as I from './iz';
import { Helio, InkEclipse, Ledger, Mission, SafricaLayers, Square, Timeline, VC, ZuluLayers } from './zw';
import assets from './data/assets.json';
import maps from './data/maps.json';
import { C, HEAD, SANS, SCENES, SERIF, TYPE, ease, hash01, lin, wf } from './theme';

/*
 * "The ENTIRE Anglo-Zulu War in 20 Minutes" (1879) - 16:9 documentary, parchment + ink motion graphics.
 * Real images (photographs, period engravings and paintings; public domain) arrive as torn scraps and framed prints,
 * each credited. Clips from the earlier Isandlwana film are AI reconstructions, always labelled DRAMATIZED RECONSTRUCTION,
 * and never depict a real person. Maps use Natural Earth coastlines; borders, rivers and battle plans are schematic.
 */

const HAVE = new Set(assets as string[]);
const A = (...names: string[]) => { for (const n of names) if (HAVE.has(n)) return `assets/archival/${n}`; return null; };
const Ph: React.FC<Omit<React.ComponentProps<typeof TornPhoto>, 'src'> & { img: string[] }> = ({ img, ...p }) => { const s = A(...img); return s ? <TornPhoto src={s} {...p} /> : null; };
const Pr: React.FC<Omit<React.ComponentProps<typeof I.Print>, 'src'> & { img: string[] }> = ({ img, ...p }) => { const s = A(...img); return s ? <I.Print src={s} {...p} /> : null; };
const F = useCurrentFrame;
const LAND = { safrica: maps.safrica.d, zulu: maps.zulu.d };
const Win: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = 0, b = 1e9, children }) => {
  const f = F(); const o = lin(f, a, a + 10) * (1 - lin(f, b - 10, b));
  return o > 0 ? <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill> : null;
};
const Big: React.FC<{ at: number; t: string; y: number; size?: number; color?: string; x?: number; out?: number }> = ({ at, t, y, size = 110, color = C.ink, x, out }) => {
  const f = F(); const o = lin(f, at, at + 8) * (out !== undefined ? 1 - lin(f, out - 8, out) : 1); if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x ?? 0, right: x === undefined ? 0 : undefined, top: y, textAlign: x === undefined ? 'center' : 'left', opacity: o, fontFamily: HEAD, fontWeight: 700, fontSize: size, lineHeight: 1.02, color, transform: `translateY(${(1 - ease(f, at, at + 12)) * 20}px)` }}>{t}</div>;
};
/** Torn-paper card with a title and a small line. */
const Box: React.FC<{ at: number; x: number; y: number; w?: number; h?: number; t: string; s?: string; red?: boolean; ok?: boolean; bad?: boolean }> = ({ at, x, y, w = 420, h = 170, t, s, red, ok, bad }) => {
  const k = usePop(at, 13); if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 40}px) rotate(${(hash01(x + y, 2) - 0.5) * 4}deg)`, filter: 'drop-shadow(0 12px 14px rgba(20,12,4,0.45))' }}>
      <div style={{ background: red ? C.red : '#efe6d2', clipPath: tear(w, h, (x + y) % 17, 6, 24), height: h, padding: '24px 30px', boxSizing: 'border-box' }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 44, lineHeight: 1.05, color: red ? '#f6ecd4' : C.ink }}>{ok ? '✓ ' : bad ? '✕ ' : ''}{t}</div>
        {s && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 25, color: red ? '#f6ecd4' : C.red, marginTop: 10 }}>{s}</div>}
      </div>
    </div>
  );
};
const Credit: React.FC<{ t: string }> = ({ t }) => <div style={{ position: 'absolute', left: 40, bottom: 22, fontFamily: TYPE, fontWeight: 700, fontSize: 18, letterSpacing: 2, color: 'rgba(42,33,23,0.7)' }}>{t}</div>;
const ZMap: React.FC<{ at?: number; dur?: number; zoom?: { s: number; x: number; y: number; at: number; dur?: number }; kingdom?: number; children?: (P: (lon: number, lat: number) => Pt) => React.ReactNode }> = ({ at = -80, dur = 50, zoom, kingdom = 1, children }) => (
  <InkMap m="zulu" at={at} dur={dur} grid={1} zoom={zoom}>{(P) => (<><ZuluLayers P={P} land={LAND.zulu} at={at} kingdom={kingdom} />{children?.(P)}</>)}</InkMap>
);
const SMap: React.FC<{ at?: number; hi?: 'zulu' | 'british' | 'all'; layers?: number; children?: (P: (lon: number, lat: number) => Pt) => React.ReactNode }> = ({ at = -80, hi, layers = 0, children }) => (
  <InkMap m="safrica" at={at} dur={60} grid={5}>{(P) => (<><SafricaLayers P={P} land={LAND.safrica} at={layers} hi={hi} />{children?.(P)}</>)}</InkMap>
);
const geo = (P: (lon: number, lat: number) => Pt, k: keyof typeof PL) => P(...PL[k]);
/** Regiments by age: rows of shields in different colours. */
const Shields: React.FC<{ at: number }> = ({ at }) => {
  const f = F(); const cols = ['#2a2117', '#efe6d2', '#8e1b16', '#7a5a2a', '#c9b48a'];
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: 5 * 14 }, (_, i) => { const r = Math.floor(i / 14), c = i % 14; const k = ease(f, at + r * 8 + c * 0.8, at + r * 8 + c * 0.8 + 8); const x = 300 + c * 96, y = 300 + r * 130;
        return <g key={i} opacity={k} transform={`translate(${x},${y + (1 - k) * 20})`}><ellipse rx={30} ry={52} fill={cols[r]} stroke="#2a2117" strokeWidth={4} /><line x1={0} y1={-62} x2={0} y2={62} stroke="#2a2117" strokeWidth={4} />{r % 2 === 0 && <ellipse rx={12} ry={20} cy={-8} fill={cols[(r + 2) % 5]} opacity={0.8} />}</g>; })}
      {['AGE SET 1', 'AGE SET 2', 'AGE SET 3', 'AGE SET 4', 'AGE SET 5'].map((t, r) => <text key={t} x={240} y={312 + r * 130} textAnchor="end" fontFamily={TYPE} fontWeight={700} fontSize={26} fill="#2a2117" opacity={lin(f, at + r * 8, at + r * 8 + 10)}>{t}</text>)}
    </svg>
  );
};
/** Two-column verdict table: ✕ on the left, ✓ on the right. */
const Compare: React.FC<{ at: number; l: string; r: string; rows: [string, string][]; step?: number }> = ({ at, l, r, rows, step = 8 }) => {
  const f = F();
  return (
    <AbsoluteFill>
      <Box at={at} x={230} y={150} w={680} h={130} t={l} red />
      <Box at={at + 4} x={1010} y={150} w={680} h={130} t={r} />
      {rows.map(([a, b], i) => (<React.Fragment key={i}>
        <Box at={at + 10 + i * step} x={250} y={330 + i * 150} w={640} h={120} t={a} bad />
        <Box at={at + 14 + i * step} x={1030} y={330 + i * 150} w={640} h={120} t={b} ok />
      </React.Fragment>))}
      {f < 0 ? null : null}
    </AbsoluteFill>
  );
};
const Chap: React.FC<{ n: number; title: string; sub?: string; out: number }> = ({ n, title, sub, out }) => <Chapter at={0} out={out} kicker={`PART ${n}`} title={title} sub={sub} />;
const OUT = 96; // chapter strips stay ~3 s
const dark = (n: number, el: React.ReactNode) => I.mk(n, () => <>{el}</>);

const S: Record<number, React.FC> = {};

/* ───────────── 0:00 HOOK ───────────── */
S[1] = I.mk(1, (Fr) => { const c = wf(1, 'on'); return (<>
  <I.Shot id="i03_redcoats_line" from={0} to={c + 8} fadeIn={0} /><I.Volley y={640} x0={200} x1={1700} />
  <I.Shot id="i29_chest_charge" from={c} to={Fr} /><I.Dim />
  <I.Slate at={c} place="ISANDLWANA" date="22 JANUARY 1879" />
  <I.Count at={wf(1, '1300') - 4} to={1300} label="KILLED BEFORE SUNSET" suffix="+" />
</>); });
S[2] = I.one(2, 'i30_eclipse', () => <><I.Eclipse at={wf(2, 'dark') - 30} dur={80} disc /><I.Slate at={6} place="SOUTHERN AFRICA" date="2:30 PM · THE SUN GOES DARK" /></>);
S[3] = I.two(3, 'i31_melee_tents', 'i32_last_stand', 'army', () => <I.Chips items={[{ at: wf(3, 'british') - 4, t: 'BRITISH CAMP' }, { at: wf(3, 'zulu') - 4, t: 'OVERRUN BY THE ZULU ARMY' }]} />);
S[4] = I.one(4, 'i42_burning', () => <I.Chips items={[{ at: wf(4, 'capital') - 6, t: 'JULY 1879 · CAPITAL BURNED' }, { at: wf(4, 'prisoner') - 6, t: 'AUGUST 1879 · KING CAPTURED' }]} top={300} />);
S[5] = () => (<Paper dark={0.12}>
  <Ph img={['fripp.jpg']} at={-20} x={1000} y={130} w={800} h={520} rot={2} caption="ISANDLWANA · PAINTING BY C. E. FRIPP, 1885" seed={5} />
  <Big at={wf(5, 'lost') - 6} t="LOST TO SPEARS" y={180} size={120} x={90} color={C.red} />
  <Big at={wf(5, 'still') - 6} t="...AND STILL" y={330} size={100} x={90} />
  <Big at={wf(5, 'destroyed') - 6} t="DESTROYED A KINGDOM" y={440} size={100} x={90} />
  <Note text="HOW?" at={wf(5, 'kingdom') + 6} x={90} y={600} size={40} />
</Paper>);
S[6] = I.one(6, 'i01_mountain_dawn', () => <><I.Title at={4} text="THE ANGLO-ZULU WAR" sub="1879 · six months · every battle that mattered" /></>, 0);

/* ───────────── 0:40 PART 1 · AN ULTIMATUM BUILT TO BE REFUSED ───────────── */
S[7] = () => (<Paper><SMap at={OUT - 20} /><Chap n={1} title="AN ULTIMATUM" sub="built to be refused" out={OUT} /><Calendar at={OUT + 10} x={1500} y={90} day="1878" month="SOUTHERN AFRICA" s={0.8} /></Paper>);
S[8] = () => { const f = F(); return (<Paper><SMap layers={0} hi="british">{(P) => (<>
  <Pin p={geo(P, 'cape')} label="Cape Town" at={wf(8, 'cape') - 4} color={C.blue} dx={24} dy={-20} />
  <Pin p={geo(P, 'durban')} label="Durban" at={wf(8, 'natal') - 4} color={C.blue} anchor="end" dx={-26} />
  {f > wf(8, 'transvaal') - 6 && <circle cx={P(28.4, -25.2)[0]} cy={P(28.4, -25.2)[1]} r={170 * ease(f, wf(8, 'transvaal') - 6, wf(8, 'transvaal') + 10)} fill="none" stroke={C.red} strokeWidth={6} strokeDasharray="14 10" />}
</>)}</SMap></Paper>); };
S[9] = () => { const f = F(); const a = wf(9, 'join') - 4; return (<Paper><SMap layers={-60}>{(P) => (<>
  {f > a && <ellipse cx={P(25.5, -29)[0]} cy={P(25.5, -29)[1]} rx={820} ry={440} fill="none" stroke={C.red} strokeWidth={10} pathLength={1} strokeDasharray={`${ease(f, a, a + 40)} 1`} transform={`rotate(-8 ${P(25.5, -29)[0]} ${P(25.5, -29)[1]})`} />}
</>)}</SMap>
  <Note text="LORD CARNARVON'S PLAN: ONE CONFEDERATION, UNDER BRITISH RULE" at={wf(9, 'plan') - 6} x={60} y={60} size={32} />
  <Note text="THE MODEL: CANADA, 1867" at={wf(9, 'canada') - 6} x={60} y={130} size={32} />
</Paper>); };
S[10] = () => (<Paper>
  <Ph img={['frere.jpg']} at={-10} x={250} y={110} w={560} h={700} rot={-2.5} caption="SIR HENRY BARTLE FRERE" credit="CARTE DE VISITE · PUBLIC DOMAIN" pos="50% 25%" seed={7} />
  <Doc at={wf(10, 'commissioner') - 10} x={980} y={260} w={760} head="HIGH COMMISSIONER" sub="SOUTHERN AFRICA · FROM 1877" lines={['TASK: BUILD THE', 'CONFEDERATION']} />
</Paper>);
S[11] = () => (<Paper><SMap layers={-60} hi="zulu" />
  <Note text="AN INDEPENDENT KINGDOM ON NATAL'S BORDER" at={wf(11, 'border') - 6} x={60} y={60} size={32} />
  <Note text="ARMY: TENS OF THOUSANDS" at={wf(11, 'thousands') - 6} x={60} y={130} size={32} />
</Paper>);
S[12] = () => (<Paper>
  <Ph img={['cetshwayo1875.jpg']} at={-10} x={250} y={90} w={600} h={720} rot={2} caption="KING CETSHWAYO kaMPANDE, c. 1875" credit="PHOTOGRAPH · PUBLIC DOMAIN" pos="50% 25%" seed={9} />
  <Notes lines={['KING OF THE ZULU', 'RULED FROM 1873']} at={wf(12, 'ruled') - 8} x={1000} y={300} size={40} gap={80} />
  <Stamp text="DID NOT WANT WAR" at={wf(12, 'want') - 2} x={1360} y={620} size={80} rot={-6} />
</Paper>);
S[13] = () => (<Paper>
  <Ph img={['hicksbeach.jpg']} at={-10} x={140} y={150} w={460} h={560} rot={-2} caption="SIR MICHAEL HICKS BEACH" credit="COLONIAL SECRETARY · PUBLIC DOMAIN" pos="50% 25%" seed={11} />
  <Doc at={wf(13, 'november') - 10} x={720} y={170} w={1080} head="LONDON · NOVEMBER 1878" quote="we cannot have a Zulu war in addition to other greater and too possible troubles." rot={-1} />
</Paper>);
S[14] = () => (<Paper>
  <Counter to={6000} at={wf(14, '6000') - 8} x={960} y={240} size={220} prefix="≈" suffix=" MILES" label="CAPE TOWN → LONDON" color={C.red} />
  <Note text="LETTERS TRAVELLED BY SHIP · WEEKS EACH WAY" at={wf(14, 'letters') - 6} x={520} y={640} size={36} />
</Paper>);
S[15] = () => (<Paper>
  <Doc at={-6} x={460} y={150} w={1000} head="BOUNDARY COMMISSION · 1878" sub="ZULU KINGDOM v. TRANSVAAL" lines={['FINDING: ALMOST', 'ENTIRELY FOR THE ZULUS']} ruled={3} stamp={{ at: wf(15, 'held'), t: 'WITHHELD' }} />
</Paper>);
S[16] = () => (<Paper><ZMap>{(P) => (<>
  <Pin p={P(30.62, -28.62)} label="Incidents 1 & 2" at={wf(16, 'wives') - 4} anchor="end" dx={-28} />
</>)}</ZMap><Note text="SIHAYO'S WIVES: FLED TO NATAL, SEIZED, EXECUTED" at={wf(16, 'sihayo') - 4} x={60} y={60} size={32} /></Paper>);
S[17] = () => (<Paper><ZMap>{(P) => (<>
  <Pin p={P(30.62, -28.62)} label="1 & 2" at={-20} anchor="end" dx={-28} />
  <Pin p={P(31.0, -28.97)} label="Incident 3" at={wf(17, 'surveyor') - 4} dy={44} />
</>)}</ZMap><Note text="A SURVEYOR AND HIS ASSISTANT DETAINED, THEN RELEASED" at={wf(17, 'detained') - 6} x={60} y={60} size={32} /></Paper>);
S[18] = () => (<Paper>
  <Box at={0} x={160} y={300} w={500} t="INCIDENT 1" s="SIHAYO'S WIFE" />
  <Box at={6} x={710} y={330} w={500} t="INCIDENT 2" s="SIHAYO'S WIFE" />
  <Box at={12} x={1260} y={300} w={500} t="INCIDENT 3" s="SURVEYORS DETAINED" />
  <Stamp text="FLIMSY GROUNDS" at={wf(18, 'flimsy') - 2} x={960} y={640} size={110} rot={-5} />
</Paper>);
S[19] = I.one(19, 'i04_ultimatum_tree', () => <I.Slate at={8} place="THE THUKELA RIVER" date="11 DECEMBER 1878" />);
S[20] = dark(20, <><I.PhotoBg src="assets/backgrounds/paper.jpg" /><I.Ultimatum at={4} stamp={1e9} /></>);
S[21] = dark(21, <><I.PhotoBg src="assets/backgrounds/paper.jpg" /><I.Ultimatum at={-60} stamp={wf(21, 'disband')} /></>);
S[22] = () => (<Paper>
  <Headline text="A DEMAND BUILT TO BE REFUSED" at={0} y={90} size={86} />
  <Calendar at={wf(22, 'deadlines') - 6} x={760} y={300} day="10" month="JANUARY" year="1879" s={1.1} />
  <Stamp text="DEADLINE EXPIRED" at={wf(22, '10') + 6} x={960} y={820} size={80} rot={-5} />
</Paper>);
S[23] = () => (<Paper>
  <Doc at={-6} x={330} y={140} w={1260} head="FRERE → LONDON" lines={['FULL TEXT OF THE ULTIMATUM', 'REACHES LONDON: EARLY JANUARY 1879']} ruled={2} stamp={{ at: wf(23, 'late') - 2, t: 'TOO LATE' }} />
</Paper>);
S[24] = () => (<Paper>
  <Ph img={['chelmsford.jpg']} at={wf(24, 'commander') - 10} x={1160} y={100} w={560} h={700} rot={2.5} caption="LT. GEN. LORD CHELMSFORD" credit="PORTRAIT · RIJKSMUSEUM, CC0" pos="50% 25%" seed={13} />
  <Counter to={17000} at={wf(24, '17000') - 6} x={90} y={300} size={190} suffix="+" label="MEN ON THE BORDER" align="left" color={C.red} />
</Paper>);

/* ───────────── 2:30 PART 2 · THE ZULU ARMY ───────────── */
S[25] = I.one(25, 'i10_army_gathers', () => <><AbsoluteFill style={{ background: 'rgba(20,14,8,0.35)' }} /><Chap n={2} title="THE ZULU ARMY" out={Math.max(OUT, SCENES[24].frames)} /></>, 0);
S[26] = () => (<Paper>
  <Ph img={['zulusoldiers1882.jpg']} at={-10} x={760} y={110} w={1040} h={680} rot={1.5} caption="ZULU SOLDIERS · ENGRAVING, 1882" credit="BRITISH LIBRARY · PUBLIC DOMAIN" seed={15} />
  <Notes lines={['FOUNDED BY SHAKA', 'IN THE 1810s', 'A NATION ORGANISED FOR WAR']} at={wf(26, 'shaka') - 6} x={80} y={300} size={36} gap={74} step={14} />
</Paper>);
S[27] = () => (<Paper><Headline text="AMABUTHO · AGE REGIMENTS" at={0} y={70} size={80} /><Shields at={wf(27, 'regiment') - 6} />
  <Note text="IBUTHO = ONE REGIMENT OF MEN THE SAME AGE" at={wf(27, 'ibutho') - 4} x={420} y={150} size={32} /></Paper>);
S[28] = I.one(28, 'i02_impi_ridge', () => <I.Chips items={[{ at: wf(28, 'paid') - 6, t: 'NOT PAID PROFESSIONALS' }, { at: wf(28, 'citizen') - 6, t: 'A CITIZEN ARMY' }, { at: wf(28, 'called') - 6, t: 'CALLED UP BY THE KING' }]} />);
S[29] = () => (<Paper>
  <Headline text="HOW MANY?" at={0} y={100} size={90} />
  <Counter to={35000} at={wf(29, '35000') - 6} x={560} y={360} size={170} label="LOW ESTIMATE" />
  <Counter to={60000} at={wf(29, '60000') - 6} x={1360} y={360} size={170} label="HIGH ESTIMATE" color={C.red} />
  <Note text="ESTIMATES · NO RELIABLE COUNT EXISTS" at={wf(29, 'men')} x={620} y={720} size={30} />
</Paper>);
S[30] = () => (<Paper>
  <Ph img={['zulu_warriors.jpg']} at={-10} x={200} y={110} w={900} h={680} rot={-2} caption="ZULU WARRIORS" credit="PERIOD PHOTOGRAPH · PUBLIC DOMAIN" seed={17} />
  <Notes lines={['IKLWA: SHORT, HEAVY', 'STABBING SPEAR', 'COWHIDE SHIELD']} at={wf(30, 'iklwa') - 4} x={1220} y={320} size={38} gap={80} step={16} />
</Paper>);
S[31] = () => (<Paper>
  <Box at={wf(31, 'firearms') - 6} x={200} y={250} w={700} t="SOME FIREARMS" s="OLD MUSKETS · OUTDATED RIFLES" />
  <Box at={wf(31, 'powder') - 6} x={1000} y={330} w={700} t="POOR POWDER" s="FEW TRAINED TO SHOOT WELL" />
  <Note text="THE SPEAR AND SHIELD WERE STILL THE MAIN WEAPONS" at={wf(31, 'well')} x={400} y={700} size={32} />
</Paper>);
S[32] = dark(32, <I.BuffaloDiagram hi="all" />);
S[33] = dark(33, <I.BuffaloDiagram hi="chest" />);
S[34] = dark(34, <I.BuffaloDiagram hi="horns" />);
S[35] = dark(35, <I.BuffaloDiagram hi="loins" />);
S[36] = dark(36, <><I.BattleMap mode="horns" dur={SCENES[35].frames} /><I.Verdict at={wf(36, 'trap') - 4} text="THE TRAP CLOSES" y={150} size={64} /></>);
S[37] = () => (<Paper>
  <Ph img={['martini.jpg']} at={-10} x={120} y={260} w={1100} h={380} rot={-1.5} caption="MARTINI-HENRY RIFLE" credit="ARMÉMUSEUM, STOCKHOLM · PUBLIC DOMAIN" seed={19} />
  <Notes lines={['BREECH-LOADER', 'HEAVY LEAD BULLET', 'DEADLY AT LONG RANGE']} at={wf(37, 'breechloader') - 6} x={1300} y={330} size={38} gap={80} step={14} />
</Paper>);
S[38] = I.one(38, 'i25_guns', () => <I.Chips items={[{ at: wf(38, 'field') - 4, t: 'FIELD GUNS' }, { at: wf(38, 'rockets') - 4, t: 'ROCKETS' }, { at: wf(38, 'gatling') - 4, t: 'GATLING GUNS (LATER)' }]} />);
S[39] = () => (<Paper>
  <Ph img={['chelmsford.jpg']} at={-10} x={200} y={100} w={520} h={660} rot={-2} caption="LORD CHELMSFORD" seed={21} pos="50% 25%" />
  <Doc at={wf(39, 'worry') - 8} x={860} y={200} w={880} head="CHELMSFORD'S BIGGEST WORRY" lines={['NOT DEFEAT.', 'THAT THE ZULUS WOULD', 'AVOID A BATTLE.']} />
</Paper>);

/* ───────────── 4:30 PART 3 · INVASION ───────────── */
S[40] = I.one(40, 'i06_crossing', () => <><AbsoluteFill style={{ background: 'rgba(20,14,8,0.3)' }} /><Chap n={3} title="INVASION" sub="11 January 1879" out={Math.max(OUT, SCENES[39].frames)} /></>, 0);
const COLS: { k: string; word: [number, string]; pts: [number, number][]; label: string; dx?: number }[] = [
  { k: 'pearson', word: [42, 'coast'], pts: [[31.4, -29.17], [31.47, -28.95], [31.47, -28.893]], label: 'No. 1 · PEARSON' },
  { k: 'wood', word: [43, 'north'], pts: [[30.32, -27.66], [30.6, -27.72], [30.77, -27.7]], label: 'No. 4 · WOOD' },
  { k: 'centre', word: [44, 'centre'], pts: [[30.536, -28.348], [30.652, -28.358]], label: 'No. 3 · CHELMSFORD' },
];
const Columns: React.FC<{ n: number; durn?: boolean }> = ({ n, durn }) => { const f = F(); return (
  <ZMap>{(P) => (<>
    <Pin p={geo(P, 'ulundi')} label="oNdini (Ulundi)" at={n === 41 ? wf(41, 'ondini') - 6 : -30} color={C.red} dy={-24} />
    {COLS.map((c) => { const at = n > c.word[0] ? -40 : n === c.word[0] ? wf(n, c.word[1]) - 6 : 1e9; const pts = c.pts.map(([a, b]) => P(a, b)); const u = geo(P, 'ulundi'); const last = pts[pts.length - 1];
      return <g key={c.k}><Route pts={pts.length === 2 ? pts : pts} at={at} dur={30} width={9} />
        {f > at + 20 && <><path d={`M${last[0]},${last[1]} L${u[0]},${u[1]}`} stroke={C.red} strokeWidth={4} strokeDasharray="10 12" opacity={0.6 * lin(f, at + 20, at + 34)} />
          <text x={pts[0][0] + (c.k === 'pearson' ? 30 : -20)} y={pts[0][1] + (c.k === 'wood' ? -30 : 50)} textAnchor={c.k === 'pearson' ? 'start' : 'end'} fontFamily={HEAD} fontWeight={700} fontSize={36} fill={C.red} stroke="#efe6d2" strokeWidth={7} paintOrder="stroke" opacity={lin(f, at + 10, at + 20)}>{c.label}</text></>}</g>; })}
    {durn && <Pin p={P(30.98, -28.97)} label="No. 2 · DURNFORD (reserve)" at={wf(45, 'durnford') - 6} color={C.blue} dy={50} anchor="middle" dx={0} size={30} />}
    {n === 44 && <Pin p={geo(P, 'rorkes')} label="Rorke's Drift" at={wf(44, 'rorkes') - 4} color={C.ink} anchor="end" dx={-26} dy={40} size={32} />}
  </>)}</ZMap>); };
S[41] = () => <Paper><Columns n={41} /><Note text="THREE COLUMNS · ONE TARGET" at={wf(41, 'three') - 6} x={60} y={60} size={34} /></Paper>;
S[42] = () => <Paper><Columns n={42} /></Paper>;
S[43] = () => <Paper><Columns n={43} /></Paper>;
S[44] = () => <Paper><Columns n={44} /></Paper>;
S[45] = () => <Paper><Columns n={45} durn /></Paper>;
S[46] = I.one(46, 'i13_wagons', () => <><I.Count at={wf(46, '4700') - 6} to={4700} label="THE CENTRE COLUMN" /><I.Chips left top={600} items={[{ at: wf(46, 'regulars') - 4, t: 'BRITISH REGULARS' }, { at: wf(46, 'colonial') - 4, t: 'COLONIAL VOLUNTEERS' }, { at: wf(46, 'natal') - 4, t: 'NATAL NATIVE CONTINGENT' }]} /></>);
S[47] = I.one(47, 'i11_march', () => <I.Chips items={[{ at: wf(47, 'ox') - 4, t: 'HEAVY OX WAGONS' }, { at: wf(47, 'tracks') - 4, t: 'ROUGH TRACKS' }, { at: wf(47, 'rivers') - 4, t: 'RIVERS TO CROSS' }]} />);
S[48] = I.mk(48, (Fr) => { const c = wf(48, 'isandlwana'); return (<><I.Shot id="i12_camp" from={0} to={c + 8} /><I.Dim /><I.Slate at={8} place="CAMP · 20 JANUARY 1879" />
  <Win a={c}><I.PhotoBg src="assets/archival/battlefield.jpg" /><I.Print src="assets/archival/battlefield.jpg" at={c} label="ISANDLWANA HILL TODAY" w={1100} h={600} y={120} /></Win>{Fr < 0 ? null : null}</>); });
S[49] = I.one(49, 'i12_camp', () => <><I.Verdict at={wf(49, 'dig') - 4} text="NO TRENCHES" x={560} y={300} size={70} /><I.Verdict at={wf(49, 'laager') - 2} text="NO LAAGER" x={1360} y={420} size={70} rot={5} /><I.Chips items={[{ at: wf(49, 'dare') - 6, t: '"THEY WOULD NOT DARE"' }]} top={760} /></>);
S[50] = I.mk(50, (Fr) => { const c = wf(50, 'ntshingwayo'); return (<><I.Shot id="i16_night_march" from={0} to={Fr} /><I.Dim /><I.Count at={wf(50, '20000') - 6} to={20000} label="ZULU ARMY · ON THE MARCH" />
  <Pr img={['ntshingwayo.jpg']} at={c - 6} label="NTSHINGWAYO kaMAHOLE (SEATED), 1879" x={160} y={150} w={560} h={560} rot={-3} /></>); });
S[51] = I.one(51, 'i10_army_gathers', () => <I.QuoteCard at={wf(51, 'march') - 8} text="March slowly, attack at dawn, and eat up the red soldiers." by="KING CETSHWAYO'S ORDER, AS RECORDED" />);

/* ───────────── 6:00 PART 4 · ISANDLWANA ───────────── */
S[52] = I.mk(52, (Fr) => { const c = wf(52, 'british') - 8; return (<><I.Shot id="i15_valley_hidden" from={0} to={c + 8} fadeIn={0} /><I.Dim /><Chap n={4} title="ISANDLWANA" sub="22 January 1879" out={Math.min(OUT, c - 4)} />
  <I.Slate at={OUT} place="NGWEBENI VALLEY" date="21 JANUARY · 7 MILES FROM THE CAMP" out={c} />
  <Win a={c}><I.BattleMap mode="hidden" dur={Fr - c} /></Win></>); });
S[53] = dark(53, <I.BattleMap mode="split" dur={SCENES[52].frames} />);
S[54] = dark(54, <><I.BattleMap mode="summary" dur={SCENES[53].frames} /><I.Verdict at={wf(54, 'split') - 4} text="FORCE SPLIT" y={140} size={76} /></>);
S[55] = I.one(55, 'i12_camp', () => <><I.Count at={wf(55, '1300') - 6} to={1300} label="LEFT IN CAMP" /><I.Chips left top={620} items={[{ at: wf(55, 'pulleine') - 6, t: 'LT. COL. HENRY PULLEINE' }]} /></>);
S[56] = I.one(56, 'i19_patrol', () => <><I.Slate at={4} place="10:30 AM" date="DURNFORD ARRIVES" /><I.Chips items={[{ at: wf(56, '500') - 4, t: '+ ABOUT 500 MEN' }, { at: wf(56, 'horsemen') - 4, t: 'MOSTLY AFRICAN HORSEMEN' }, { at: wf(56, 'rocket') - 4, t: 'ROCKET BATTERY' }]} /></>);
S[57] = () => (<Paper dark={0.1}>
  <Counter to={1800} at={4} x={560} y={300} size={200} label="IN THE CAMP" color={C.blue} />
  <Counter to={20000} at={wf(57, 'men')} x={1360} y={300} size={200} label="HIDDEN 7 MILES AWAY" color={C.red} />
  <Big at={14} t="VS" y={370} size={90} />
</Paper>);
S[58] = I.two(58, 'i19_patrol', 'i20_discovery', 'reached', () => <I.Slate at={4} place="AROUND 11 AM" date="LT. CHARLES RAW'S SCOUTS" />);
S[59] = I.one(59, 'i21_warriors_rise', () => <I.Count at={wf(59, '20000') - 4} to={20000} label="THE MAIN ZULU ARMY" />, 6);
S[60] = I.one(60, 'i22_horns_run', () => <I.Chips items={[{ at: wf(60, 'rose') - 4, t: 'DISCOVERED A DAY EARLY' }, { at: wf(60, 'run') - 6, t: 'DEPLOYED ON THE RUN' }]} />);
S[61] = dark(61, <I.BattleMap mode="horns" dur={SCENES[60].frames + 60} />);
S[62] = dark(62, <><I.BattleMap mode="horns" dur={20} p={1} /><I.Chips items={[{ at: wf(62, 'chest') - 4, t: 'CHEST · 7,000–9,000' }, { at: wf(62, 'horns') - 4, t: 'HORNS · AROUND BOTH FLANKS' }]} top={150} /></>);
S[63] = I.mk(63, (Fr) => { const c = wf(63, 'line') - 4; return (<><I.Shot id="i23_firing_line" from={0} to={c + 8} /><I.Dim /><Win a={c}><I.BattleMap mode="line" dur={Fr - c} /></Win></>); });
S[64] = I.one(64, 'i23_firing_line', () => <><I.Volley y={700} x0={160} x1={1760} n={14} /><I.Chips items={[{ at: wf(64, 'volley') - 4, t: 'VOLLEY AFTER VOLLEY' }, { at: wf(64, 'pinned') - 4, t: 'THE CHEST GOES TO GROUND' }]} /></>);
S[65] = dark(65, <I.BattleMap mode="line" dur={SCENES[64].frames} />);
S[66] = I.two(66, 'i26_warriors_ground', 'i27_ammo', 'far', () => <><I.Chips items={[{ at: wf(66, 'riverbed') - 4, t: 'DURNFORD · IN A DRY RIVERBED' }, { at: wf(66, 'ammunition') - 4, t: 'AMMUNITION RUNNING OUT' }]} /></>);
S[67] = () => (<Paper dark={0.08}>
  <Headline text="HOW DID SPEARS OVERRUN RIFLES?" at={0} y={140} size={96} color={C.red} />
  <Note text="FOR A CENTURY, ONE STORY EXPLAINED IT ALL" at={wf(67, 'century') - 4} x={540} y={420} size={36} />
  <Stamp text="DEBATED" at={wf(67, 'all') + 4} x={960} y={700} size={110} rot={-5} />
</Paper>);
S[68] = I.one(68, 'i28_ammo_box', () => <><I.Chips items={[{ at: wf(68, 'screwed') - 6, t: 'BOXES SCREWED SHUT' }, { at: wf(68, 'screwdrivers') - 6, t: 'TOO FEW SCREWDRIVERS' }]} /><I.Verdict at={wf(68, 'them') + 4} text="THE LEGEND" y={900} size={60} color={C.gold} /></>);
S[69] = () => (<Paper>
  <Doc at={-4} x={300} y={140} w={1320} head="THE AMMUNITION QUESTION" sub="WHAT MODERN HISTORIANS ARGUE" lines={['MAIN FIRING LINE: MAY NEVER', 'HAVE RUN DRY', 'FAR FLANKS (DURNFORD): PROBABLY DID']} stamp={{ at: wf(69, 'probably') + 4, t: 'DISPUTED' }} />
</Paper>);
S[70] = dark(70, <><I.BattleMap mode="line" dur={20} p={1} /><I.Chips left top={600} items={[{ at: wf(70, 'wide') - 4, t: 'FRONT TOO WIDE' }, { at: wf(70, 'few') - 4, t: 'TOO FEW MEN' }, { at: wf(70, 'laager') - 4, t: 'NO LAAGER' }]} /></>);
S[71] = I.mk(71, (Fr) => { const c = wf(71, 'chest') - 6; return (<><I.BattleMap mode="collapse" dur={c + 10} /><Win a={c}><I.Shot id="i29_chest_charge" from={c} to={Fr} /><I.Dim /></Win></>); });
S[72] = I.one(72, 'i30_eclipse', () => <><I.Eclipse at={wf(72, 'sky') - 10} dur={60} /><I.Slate at={6} place="2:30 PM" /></>);
S[73] = () => (<Paper dark={0.15}><InkEclipse at={0} dur={SCENES[72].frames} /><Note text="A SOLAR ECLIPSE · PARTIAL OVER THE BATTLEFIELD" at={wf(73, 'eclipse') - 6} x={60} y={60} size={32} /></Paper>);
S[74] = I.one(74, 'i30_eclipse', () => <><I.Eclipse at={-60} dur={20} disc /><I.QuoteCard at={wf(74, 'sun') - 8} text="The sun turned black in the middle of the battle." by="A ZULU WARRIOR, REMEMBERING ISANDLWANA" /></>);
S[75] = dark(75, <><I.BattleMap mode="closed" dur={SCENES[74].frames} /><I.Eclipse at={-60} dur={10} /></>);
S[76] = I.two(76, 'i31_melee_tents', 'i32_last_stand', 'small', () => <I.Eclipse at={-60} dur={10} />);
S[77] = I.two(77, 'i33_flight', 'i34_river', 'path', () => <I.Slate at={wf(77, 'fugitives') - 10} place="FUGITIVES' DRIFT" date="THE BUFFALO RIVER" />);
S[78] = I.one(78, 'i35_colour', () => <I.Chips items={[{ at: wf(78, 'melvill') - 4, t: 'LTS. MELVILL & COGHILL' }, { at: wf(78, 'colour') - 4, t: "THE QUEEN'S COLOUR, 24TH" }, { at: wf(78, '1907') - 4, t: 'VICTORIA CROSS · 1907' }]} />);
S[79] = I.one(79, 'i36_dusk_field', () => <><I.Verdict at={wf(79, 'fallen') - 4} text="THE CAMP HAS FALLEN" size={80} /><I.Slate at={4} place="ABOUT 3:30 PM" /></>);
S[80] = () => { const f = F(); const k1 = wf(80, '1300'); return (<Paper dark={0.05}>
  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
    {Array.from({ length: 180 }, (_, i) => { const c = i % 30, r = Math.floor(i / 30); const on = lin(f, 4 + i * 0.15, 10 + i * 0.15); const dead = i < 130 && f >= k1 + (i % 30); return <g key={i} transform={`translate(${130 + c * 56},${200 + r * 62})`} opacity={on}><path d="M0,-20 L0,20 M-14,-6 L14,-6" stroke={dead ? C.red : C.ink} strokeWidth={dead ? 7 : 5} strokeLinecap="round" opacity={dead ? 1 : 0.55} /></g>; })}
  </svg>
  <Note text="EACH MARK = 10 MEN" at={6} x={130} y={120} size={28} />
  <Counter to={1300} at={k1} x={560} y={620} size={150} suffix="+" label="KILLED OF ~1,800" color={C.red} />
  <Counter to={52} at={wf(80, '52') - 4} x={1150} y={620} size={150} label="OFFICERS KILLED" />
  <Counter to={5} at={wf(80, 'five') - 4} x={1600} y={620} size={150} label="IMPERIAL OFFICERS LIVED" color={C.blue} />
</Paper>); };
S[81] = () => (<Paper dark={0.05}>
  <Headline text="ZULU DEAD: NEVER COUNTED" at={0} y={110} size={84} />
  <Big at={wf(81, 'estimates') - 6} t="1,000 – 3,000" y={360} size={220} color={C.red} />
  <Note text="ESTIMATES ONLY · KNIGHT; LOCK & QUANTRILL" at={wf(81, 'estimates') + 10} x={600} y={690} size={30} />
</Paper>);
S[82] = I.one(82, 'i36_dusk_field', () => <><I.Slate at={4} place="SUNDOWN" date="CHELMSFORD RETURNS" /><I.QuoteCard at={wf(82, 'but') - 8} text="But I left over 1,000 men to guard the camp." by="LORD CHELMSFORD, 22 JANUARY 1879" y={560} /></>);
S[83] = dark(83, <I.ZuluMap dur={SCENES[82].frames} zoom={[1.7, 660, 470]} title="22 JANUARY, AFTERNOON">
  <I.Place k="isandlwana" name="ISANDLWANA" />
  <I.Place k="rorkes" name="RORKE'S DRIFT" at={wf(83, 'rorkes') - 10} color="#ff9a8a" big dx={-230} dy={40} />
  <Clock83 />
</I.ZuluMap>);
function Clock83() { const f = F(); return <I.Route pts={[[30.75, -28.32], [30.62, -28.4], [30.536, -28.348]]} t={ease(f, wf(83, 'crossed') - 10, wf(83, 'rorkes') + 10)} color="#ff6a5a" label="UNDI CORPS" lx={20} ly={60} w={10} />; }
S[84] = () => { const f = F(); return (<Paper dark={0.25}>
  <Counter to={4000} at={wf(84, '4000') - 6} x={560} y={330} size={160} prefix="UP TO " label="ZULU WARRIORS" color={C.red} />
  <Counter to={150} at={wf(84, '150') - 6} x={1450} y={330} size={160} prefix="≈" label="DEFENDERS" color={C.blue} />
  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}><Route pts={[[1000, 430], [1240, 430]]} at={wf(84, 'heading') - 6} dur={20} width={12} /></svg>
  {f < 0 ? null : null}
</Paper>); };

/* ───────────── 10:30 PART 5 · RORKE'S DRIFT ───────────── */
S[85] = I.mk(85, (Fr) => { const c = Math.max(OUT, wf(85, 'supply') - 8); return (<><I.Shot id="i38_rorkes" from={0} to={c + 10} fadeIn={0} /><I.Dim /><Chap n={5} title="RORKE'S DRIFT" sub="22–23 January 1879" out={OUT} />
  <Win a={c}><Paper><Mission labels /></Paper></Win>{Fr < 0 ? null : null}</>); });
S[86] = () => (<Paper>
  <Ph img={['bromhead.jpg']} at={wf(86, 'bromhead') - 8} x={180} y={110} w={480} h={600} rot={-2.5} caption="LT. GONVILLE BROMHEAD" credit="24TH FOOT · PUBLIC DOMAIN" pos="50% 25%" seed={23} />
  <Ph img={['chard.jpg']} at={wf(86, 'chard') - 8} x={760} y={140} w={480} h={600} rot={2} caption="LT. JOHN CHARD" credit="ROYAL ENGINEERS · PUBLIC DOMAIN" pos="50% 25%" seed={25} />
  <Box at={wf(86, 'senior') - 6} x={1330} y={330} w={460} t="CHARD COMMANDS" s="SENIOR OFFICER" />
</Paper>);
S[87] = I.one(87, 'i33_flight', () => <I.Chips items={[{ at: wf(87, 'news') - 4, t: 'SURVIVORS RIDE IN' }, { at: wf(87, 'gone') - 4, t: 'THE CAMP IS GONE' }, { at: wf(87, 'coming') - 4, t: 'THE ZULUS ARE COMING' }]} />);
S[88] = () => (<Paper><Mission walls={1e9} />
  <Box at={wf(88, 'run') - 4} x={1380} y={150} w={480} h={150} t="RUN?" s="CAUGHT IN THE OPEN" red />
  <Note text="ACTING ASST. COMMISSARY JAMES DALTON: STAY" at={wf(88, 'dalton') - 4} x={60} y={60} size={30} />
</Paper>);
S[89] = () => (<Paper><Mission walls={wf(89, 'walls') - 6} /><Note text="MEALIE BAGS · BISCUIT BOXES" at={wf(89, 'mealie') - 4} x={60} y={60} size={32} /></Paper>);
S[90] = () => (<Paper><Mission nnc={wf(90, 'fled') - 20} />
  <Counter to={150} at={wf(90, '150') - 6} x={1640} y={150} size={110} prefix="≈" label="LEFT" color={C.red} />
</Paper>);
S[91] = () => (<Paper>
  <Ph img={['dabulamanzi.jpg']} at={wf(91, 'dabulamanzi') - 8} x={1180} y={100} w={540} h={680} rot={2} caption="PRINCE DABULAMANZI kaMPANDE" credit="ENGRAVING · PUBLIC DOMAIN" pos="50% 25%" seed={27} />
  <Counter to={4000} at={wf(91, '3000') - 6} x={90} y={300} size={170} prefix="3,000–" label="THE UNDI CORPS" align="left" color={C.red} />
  <Note text="THE KING'S HALF-BROTHER" at={wf(91, 'halfbrother') - 4} x={90} y={600} size={36} />
</Paper>);
S[92] = () => (<Paper><ZMap zoom={{ s: 2.2, x: 700, y: 560, at: -80, dur: 1 }}>{(P) => (<>
  <Route pts={[P(30.75, -28.33), P(30.4, -28.4)]} at={wf(92, 'crossed') - 6} dur={24} width={10} />
  <Pin p={geo(P, 'rorkes')} label="Rorke's Drift" at={-30} color={C.ink} anchor="end" dx={-26} dy={-20} size={30} />
</>)}</ZMap>
  <Doc at={-6} x={1180} y={90} w={680} head="THE KING'S ORDER" lines={['DO NOT CROSS', 'INTO NATAL']} stamp={{ at: wf(92, 'crossed'), t: 'BROKEN' }} />
</Paper>);
S[93] = () => (<Paper><Mission attack={wf(93, 'attack') - 8} /><ClockStamp at={0} t="4:30 PM" x={1400} y={150} /></Paper>);
S[94] = () => (<Paper dark={0.1}>
  <Ph img={['neuville.jpg']} at={-6} x={150} y={70} w={1620} h={780} rot={-1} caption="THE DEFENCE OF RORKE'S DRIFT · ALPHONSE DE NEUVILLE, 1880 (PAINTING)" seed={29} />
</Paper>);
S[95] = () => (<Paper><Mission attack={-200} fire={wf(95, 'alight') - 10} />
  <Ph img={['hook.jpg']} at={wf(95, 'hook') - 8} x={1440} y={60} w={360} h={440} rot={3} caption="PTE. HENRY HOOK" credit="PUBLIC DOMAIN" pos="50% 25%" seed={31} />
  <Note text="HOLES HACKED THROUGH THE WALLS · PATIENTS DRAGGED OUT" at={wf(95, 'hacked') - 4} x={60} y={60} size={30} />
</Paper>);
S[96] = () => (<Paper><Mission attack={-200} fire={-200} fall={wf(96, 'pulled') - 4} redoubt={wf(96, 'redoubt') - 6} night={wf(96, 'darkness') - 6} /></Paper>);
S[97] = () => (<Paper><Mission attack={-200} fire={-200} fall={-200} redoubt={-200} night={-200} />
  <Ph img={['butler.jpg']} at={wf(97, 'fighting') - 6} x={1180} y={140} w={680} h={420} rot={2.5} caption="LADY BUTLER, 1880 (PAINTING)" seed={33} />
</Paper>);
S[98] = () => (<Paper><Mission fall={-200} redoubt={-200} night={-200} dawn={0} />
  <ClockStamp at={0} t="DAWN" x={1440} y={150} color={C.blue} />
  <Counter to={900} from={20000} at={wf(98, '20000') - 4} dur={50} x={330} y={700} size={110} label="ROUNDS LEFT OF 20,000" color={C.red} />
</Paper>);
S[99] = () => (<Paper>
  <Counter to={17} at={wf(99, '17') - 4} x={560} y={300} size={230} label="DEFENDERS KILLED" color={C.blue} />
  <Counter to={351} at={wf(99, '351') - 4} x={1360} y={300} size={230} label="ZULU BODIES COUNTED" color={C.red} />
  <Note text="THE TRUE ZULU TOLL WAS HIGHER" at={wf(99, 'counted') + 4} x={1060} y={700} size={30} />
</Paper>);
S[100] = () => (<Paper>
  <VC at={-4} highlight={wf(100, 'seven') > 0 ? 7 : 0} />
  <Counter to={11} at={wf(100, '11') - 2} x={1240} y={120} size={120} label="VICTORIA CROSSES" color={C.red} />
  <Note text="7 TO THE 24TH · MOST EVER FOR ONE REGIMENT IN A SINGLE ACTION" at={wf(100, 'seven') - 4} x={640} y={880} size={28} />
</Paper>);
S[101] = () => (<Paper>
  <Ph img={['wolseley.jpg']} at={-8} x={110} y={140} w={440} h={560} rot={-2} caption="SIR GARNET WOLSELEY (LATER PORTRAIT)" credit="PUBLIC DOMAIN" pos="50% 20%" seed={35} />
  <Doc at={wf(101, 'wolseley') - 6} x={640} y={90} w={1200} head="WOLSELEY ON RORKE'S DRIFT" quote="it is monstrous making heroes of those who, shut up in buildings at Rorke's Drift, could not bolt and fought like rats for their lives, which they could not otherwise save." rot={-1} />
</Paper>);
S[102] = () => (<Paper>
  <Headline text="WHY DID IT HOLD?" at={0} y={80} size={90} />
  {[['WALLS', 'walls'], ['A SMALL PERIMETER', 'perimeter'], ['AMMUNITION CLOSE', 'ammunition'], ['NOWHERE TO RUN', 'nowhere']].map(([t, w], i) => <Box key={t} at={wf(102, w) - 6} x={200 + (i % 2) * 800} y={300 + Math.floor(i / 2) * 260} w={720} t={t} ok />)}
</Paper>);
S[103] = () => <Paper><Compare at={0} l="ISANDLWANA" r="RORKE'S DRIFT" rows={[['NO WALLS', 'WALLS'], ['TWO-MILE FRONT', 'TINY PERIMETER'], ['AMMO FAR AWAY', 'AMMO AT HAND']]} step={6} /></Paper>;

/* ───────────── 13:00 PART 6 · BRITAIN HITS BACK ───────────── */
S[104] = () => (<Paper><Chap n={6} title="BRITAIN HITS BACK" out={OUT} />
  <Headline text="WHY DIDN'T ISANDLWANA WIN THE WAR?" at={OUT} y={200} size={84} color={C.red} />
  <Timeline at={OUT + 10} upto={1} y={720} />
</Paper>);
S[105] = () => (<Paper><ZMap>{(P) => (<>
  <Pin p={geo(P, 'durban')} label="Durban" at={wf(105, 'durban') - 6} color={C.blue} dy={-24} />
</>)}</ZMap>
  <Box at={wf(105, 'army') - 6} x={60} y={60} w={620} h={150} t="BRITAIN SENDS ANOTHER ARMY" red />
  <Calendar at={wf(105, 'march') - 6} x={1480} y={620} day="7" month="MARCH" year="1879" s={0.8} />
</Paper>);
S[106] = () => (<Paper><ZMap>{(P) => (<>
  <Route pts={[P(31.4, -29.17), P(31.47, -28.893)]} at={-30} dur={20} width={9} />
  <Pin p={P(31.42, -29.02)} label="Inyezane · 22 Jan" at={wf(106, 'inyezane') - 6} color={C.red} anchor="end" dx={-26} />
</>)}</ZMap><Note text="PEARSON WINS · THE SAME DAY AS ISANDLWANA" at={wf(106, 'same') - 6} x={60} y={60} size={32} /></Paper>);
S[107] = () => { const f = F(); return (<Paper><ZMap zoom={{ s: 1.7, x: 1055, y: 700, at: -80, dur: 1 }}>{(P) => { const e = geo(P, 'eshowe'); return (<>
  <Pin p={e} label="Eshowe" at={wf(107, 'eshowe') - 6} color={C.red} dy={-24} />
  {f > wf(107, 'surrounded') - 6 && Array.from({ length: 36 }, (_, i) => { const th = (i / 36) * Math.PI * 2; const r = 120 - 30 * ease(f, wf(107, 'surrounded') - 6, wf(107, 'surrounded') + 30); return <circle key={i} cx={e[0] + Math.cos(th) * r} cy={e[1] + Math.sin(th) * r * 0.8} r={6} fill="#1a120c" />; })}
</>); }}</ZMap>
  <Ph img={['laager57.jpg']} at={wf(107, 'mission') - 6} x={80} y={140} w={520} h={350} rot={-2} caption="ENTRENCHING A LAAGER · THE GRAPHIC" seed={37} />
  <Note text="BESIEGED FOR MORE THAN TWO MONTHS" at={wf(107, 'months') - 6} x={80} y={600} size={32} />
</Paper>); };
S[108] = () => (<Paper><ZMap zoom={{ s: 1.7, x: 1055, y: 700, at: -80, dur: 1 }}>{(P) => (<>
  <Pin p={geo(P, 'eshowe')} label="Eshowe" at={-30} color={C.red} dy={-24} />
  <Pin p={geo(P, 'lowerdrift')} label="Fort Tenedos" at={wf(108, 'tenedos') - 10} color={C.blue} anchor="end" dx={-26} />
  <Helio a={geo(P, 'lowerdrift')} b={geo(P, 'eshowe')} at={wf(108, 'heliograph') - 6} />
</>)}</ZMap><Note text="HELIOGRAPH: SUNLIGHT FLASHED BY MIRROR" at={wf(108, 'heliograph') - 4} x={60} y={60} size={32} /></Paper>);
S[109] = () => (<Paper><ZMap>{(P) => (<>
  <Pin p={geo(P, 'ntombe')} label="Ntombe River · 12 Mar" at={wf(109, 'ntombe') - 6} color={C.red} dy={-24} />
</>)}</ZMap>
  <Ph img={['ntombe.jpg']} at={wf(109, 'escort') - 6} x={1180} y={420} w={640} h={420} rot={2} caption="NTOMBE · PERIOD ENGRAVING" seed={39} />
  <Counter to={100} at={wf(109, '80') - 4} x={60} y={700} size={120} prefix="80–" label="BRITISH KILLED" align="left" color={C.red} />
</Paper>);
S[110] = () => (<Paper><ZMap>{(P) => (<>
  <Pin p={geo(P, 'hlobane')} label="Hlobane · 28 Mar" at={wf(110, 'hlobane') - 6} color={C.red} dy={-24} />
  <Pin p={geo(P, 'kambula')} label="Wood's camp" at={-30} color={C.blue} anchor="end" dx={-26} dy={40} size={30} />
</>)}</ZMap>
  <Ph img={['buller.jpg']} at={wf(110, 'bullers') - 6} x={1420} y={330} w={400} h={500} rot={2} caption="REDVERS BULLER" pos="50% 25%" seed={41} />
</Paper>);
/** Hlobane, schematic cross-section: plateau, the steep "Devil's Pass" stair, Buller's men forced down it as the main army arrives. */
S[111] = () => { const f = F(); const ar = wf(111, 'appeared') - 8, dn = wf(111, 'driven') - 6, dv = wf(111, 'devils') - 2;
  const ridge = 'M0,1080 L0,520 L260,470 L900,440 L1060,450 L1120,560 L1180,600 L1230,700 L1300,740 L1360,790 L1440,810 L1920,830 L1920,1080 Z';
  const path: [number, number][] = [[980, 430], [1110, 545], [1200, 620], [1290, 725], [1360, 780], [1480, 800]];
  const at = (k: number): [number, number] => { const L = path.length - 1, u = Math.min(L - 1e-6, Math.max(0, k * L)), i = Math.floor(u), r = u - i; return [path[i][0] + (path[i + 1][0] - path[i][0]) * r, path[i][1] + (path[i + 1][1] - path[i][1]) * r]; };
  return (<Paper dark={0.1}>
    <Headline text="HLOBANE · 28 MARCH 1879" at={-6} y={90} size={70} />
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
      <path d={ridge} fill="#b9a67c" stroke="#2a2117" strokeWidth={6} opacity={0.95} />
      {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={1110 + hash01(i, 7) * 300} cy={560 + hash01(i, 8) * 320} r={6 + 10 * hash01(i, 9)} fill="#6b5636" opacity={0.7} />)}
      <text x={420} y={420} fontFamily={TYPE} fontWeight={700} fontSize={30} fill="#2a2117" letterSpacing={3}>HLOBANE PLATEAU</text>
      {/* the main Zulu army arrives from the left */}
      {f > ar && Array.from({ length: 70 }, (_, i) => { const k = ease(f, ar + (i % 10), ar + 60 + (i % 10)); return <circle key={i} cx={-200 + k * (380 + (i * 37) % 420)} cy={505 + ((i * 53) % 60) - k * 20} r={8} fill="#1a120c" opacity={k} />; })}
      {f > ar && <text x={80} y={600} fontFamily={HEAD} fontWeight={700} fontSize={44} fill={C.red} opacity={lin(f, ar + 20, ar + 30)}>MAIN ZULU ARMY</text>}
      {/* Buller's men forced down the pass */}
      {f > dn && Array.from({ length: 16 }, (_, i) => { const k = ease(f, dn + i * 4, dn + 130 + i * 4); const [x, y] = at(k); return <circle key={i} cx={x + ((i * 17) % 30) - 15} cy={y - 14} r={13} fill="#c0281f" stroke="#fff4e0" strokeWidth={3} opacity={lin(f, dn + i * 4, dn + i * 4 + 4) * (i % 4 === 3 ? 1 - lin(f, dn + 60, dn + 80) : 1)} />; })}
      {f > dn && <path d={`M${path.map((p) => p.join(',')).join(' L')}`} fill="none" stroke={C.red} strokeWidth={6} strokeDasharray="0.012 0.01" pathLength={1} opacity={0.8} />}
      <text x={1480} y={700} fontFamily={TYPE} fontWeight={700} fontSize={26} fill="#2a2117" opacity={lin(f, dn, dn + 10)}>BULLER'S HORSEMEN</text>
      <text x={60} y={1040} fontFamily={TYPE} fontWeight={700} fontSize={20} fill="rgba(42,33,23,0.6)" letterSpacing={3}>SCHEMATIC · NOT TO SCALE</text>
    </svg>
    <Stamp text="DEVIL'S PASS" at={dv} x={1250} y={300} size={84} rot={-5} />
    <Note text="HEAVY LOSSES" at={wf(111, 'losses') - 4} x={1330} y={420} size={34} />
  </Paper>); };
S[112] = () => (<Paper><ZMap>{(P) => (<>
  <Pin p={geo(P, 'kambula')} label="Kambula · 29 Mar" at={wf(112, 'kambula') - 8} color={C.blue} anchor="end" dx={-26} />
  <Route pts={[P(31.0, -27.72), P(30.8, -27.7)]} at={wf(112, 'army') - 6} dur={30} width={12} />
</>)}</ZMap>
  <Ph img={['wood.jpg']} at={wf(112, 'woods') - 8} x={1420} y={320} w={400} h={500} rot={2} caption="EVELYN WOOD (LATER PORTRAIT)" pos="50% 25%" seed={45} />
  <Counter to={20000} at={wf(112, '20000') - 6} x={60} y={130} size={110} prefix="≈" label="ZULU ARMY" align="left" color={C.red} />
</Paper>);
S[113] = () => (<Paper><Doc at={-6} x={420} y={170} w={1080} head="THE KING'S WARNING" lines={['DO NOT ATTACK', 'FORTIFIED POSITIONS']} ruled={2} stamp={{ at: wf(113, 'anyway') - 4, t: 'IGNORED' }} /></Paper>);
S[114] = () => (<Paper><Square at={-30} attack={wf(114, 'zulus') - 10} fire={wf(114, 'charged')} label="WOOD'S LAAGER" sub="about 2,000 men" /><ClockStamp at={wf(114, 'four') - 6} t="4 HRS" x={1400} y={150} /></Paper>);
S[115] = () => (<Paper>
  <Counter to={28} at={wf(115, '28') - 4} x={560} y={180} size={200} label="BRITISH KILLED" color={C.blue} />
  <Counter to={2000} at={wf(115, '2000') - 4} x={1300} y={180} size={160} prefix="UP TO " label="ZULU KILLED" color={C.red} />
  <Timeline at={wf(115, 'turning') - 10} upto={4} y={760} />
  <Stamp text="TURNING POINT" at={wf(115, 'turning') + 6} x={960} y={570} size={80} rot={-4} />
</Paper>);
S[116] = () => (<Paper dark={0.1}>
  <Ph img={['gingindlovu.jpg']} at={-6} x={200} y={80} w={1120} h={700} rot={-1.5} caption="GINGINDLOVU · ILLUSTRATED LONDON NEWS, 1879" seed={47} />
  <Box at={wf(116, 'laager') - 6} x={1360} y={220} w={480} t="INSIDE A LAAGER" s="HE HAD LEARNED" />
  <Box at={wf(116, '1000') - 6} x={1360} y={460} w={480} t="≈1,000 ZULUS KILLED" red />
</Paper>);
S[117] = () => (<Paper><ZMap zoom={{ s: 1.7, x: 1055, y: 700, at: -80, dur: 1 }}>{(P) => (<>
  <Route pts={[P(31.4, -29.17), P(31.58, -29.02), P(31.47, -28.893)]} at={0} dur={40} width={9} />
  <Pin p={geo(P, 'eshowe')} label="Eshowe" at={-30} color={C.red} dy={-24} />
</>)}</ZMap><Stamp text="RELIEVED · 3 APRIL" at={wf(117, 'relieved') - 2} x={1300} y={640} size={80} rot={-5} /></Paper>);
S[118] = () => <Paper><Compare at={0} l="IN THE OPEN" r="BEHIND WALLS & WAGONS" rows={[['ISANDLWANA', "RORKE'S DRIFT"], ['THIN LINE', 'KAMBULA'], ['FAR FROM AMMO', 'GINGINDLOVU']]} step={10} /></Paper>;

/* ───────────── 15:00 PART 7 · NAPOLEON'S HEIR ───────────── */
S[119] = () => (<Paper dark={0.1}><Chap n={7} title="NAPOLEON'S HEIR" out={Math.max(OUT, SCENES[118].frames - 10)} /></Paper>);
S[120] = () => { const f = F(); const o = wf(120, 'only') - 8; return (<Paper>
  <Ph img={['prince1878.jpg', 'prince1879.jpg']} at={-8} x={240} y={80} w={560} h={740} rot={-2} caption="LOUIS-NAPOLÉON, THE PRINCE IMPERIAL" credit="PHOTOGRAPH, 1878 · BNF, PUBLIC DOMAIN" pos="50% 25%" seed={49} />
  {!A('prince1878.jpg') && !A('prince1879.jpg') && (<>
    <Big at={-6} t="LOUIS-NAPOLÉON" y={250} size={130} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 410, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 52, color: C.red, opacity: lin(f, 4, 14) }}>the Prince Imperial</div>
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
      <line x1={960} y1={520} x2={960} y2={520 + 120 * ease(f, o, o + 14)} stroke="#2a2117" strokeWidth={5} />
    </svg>
    <Box at={o - 10} x={710} y={490} w={500} t="EMPEROR NAPOLEON III" s="DEPOSED 1870" />
    <Box at={o + 6} x={710} y={700} w={500} t="ONLY CHILD · BORN 1856" red />
  </>)}
  {(A('prince1878.jpg') || A('prince1879.jpg')) && <Notes lines={['BORN 1856', 'ONLY CHILD OF', 'EMPEROR NAPOLEON III']} at={o} x={980} y={320} size={40} gap={84} step={12} />}
</Paper>); };
S[121] = () => { const px = A('prince1878.jpg', 'prince1879.jpg') ? 960 : 580; return (<Paper>
  <Ph img={['prince1878.jpg', 'prince1879.jpg']} at={-40} x={240} y={80} w={560} h={740} rot={-2} pos="50% 25%" seed={49} />
  <Box at={wf(121, 'exile') - 6} x={px} y={140} w={760} t="EXILE IN ENGLAND" s="AFTER 1870" />
  <Box at={wf(121, 'woolwich') - 6} x={px} y={360} w={760} t="ROYAL MILITARY ACADEMY" s="WOOLWICH" />
  <Box at={wf(121, 'napoleon') - 6} x={px} y={580} w={760} t='"NAPOLEON IV"' s="TO FRENCH BONAPARTISTS" red />
</Paper>); };
S[122] = () => (<Paper>
  <Box at={wf(122, 'eugnie') - 6} x={200} y={260} w={700} t="EMPRESS EUGÉNIE" s="HIS MOTHER" />
  <Box at={wf(122, 'victoria') - 6} x={1020} y={300} w={700} t="QUEEN VICTORIA" />
  <Stamp text="ALLOWED TO GO" at={wf(122, 'zululand') - 6} x={960} y={700} size={90} rot={-4} />
</Paper>);
S[123] = () => (<Paper><Doc at={-6} x={420} y={150} w={1080} head="CHELMSFORD'S ORDER" lines={['ESCORT AT ALL TIMES']} sub="IN CHARGE: LT. JAHLEEL CAREY" ruled={3} /></Paper>);
S[124] = () => (<Paper><ZMap>{(P) => (<>
  <Pin p={geo(P, 'prince')} label="1 June 1879" at={wf(124, 'june') - 6} color={C.red} dy={-24} />
</>)}</ZMap>
  <Notes lines={['NOON · A DESERTED HOMESTEAD', 'NO LOOKOUT POSTED']} at={wf(124, 'noon') - 6} x={60} y={60} size={32} step={20} />
</Paper>);
S[125] = I.one(125, 'i19_patrol', () => <><I.Flash at={wf(125, 'fire') - 2} /><I.Count at={wf(125, '40') - 6} to={40} prefix="≈" label="ZULUS ATTACK" /></>);
S[126] = () => (<Paper>
  <Box at={wf(126, 'holster') - 6} x={150} y={300} w={500} t="HORSE BOLTS" s="HE GRABS THE HOLSTER" />
  <Box at={wf(126, 'strap') - 6} x={710} y={340} w={500} t="THE STRAP BREAKS" red />
  <Box at={wf(126, 'fell') - 6} x={1270} y={300} w={500} t="HE FALLS" s="ARM TRAMPLED" />
  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}><Route pts={[[650, 380], [710, 420]]} at={wf(126, 'strap') - 8} dur={8} width={6} /><Route pts={[[1210, 420], [1270, 380]]} at={wf(126, 'fell') - 8} dur={8} width={6} /></svg>
</Paper>);
S[127] = () => (<Paper dark={0.12}>
  <Ph img={['princedeath.jpg']} at={-6} x={260} y={70} w={1400} h={800} rot={-1} caption="THE DEATH OF THE PRINCE IMPERIAL · PAUL JAMIN, 1882 (PAINTING)" seed={51} />
</Paper>);
S[128] = () => (<Paper><Doc at={-6} x={420} y={140} w={1080} head="2 JUNE 1879 · THE BODY RECOVERED" sub="EXAMINED BY SURGEON-MAJOR F. B. SCOTT" ruled={4} stamp={{ at: wf(128, '18') - 4, t: '18 WOUNDS' }} /></Paper>);
S[129] = () => (<Paper>
  <Box at={wf(129, 'troopers') - 6} x={300} y={300} w={600} t="2 TROOPERS" s="KILLED" />
  <Box at={wf(129, 'guide') - 6} x={1020} y={300} w={600} t="1 GUIDE" s="KILLED" />
  <Note text="CAREY AND THE REST ESCAPE" at={wf(129, 'escaped') - 6} x={640} y={620} size={36} />
</Paper>);
S[130] = I.one(130, 'i40_london', () => <I.Chips items={[{ at: wf(130, 'courtmartialled') - 6, t: 'CAREY COURT-MARTIALLED' }, { at: wf(130, 'europe') - 4, t: 'EUROPE SHOCKED' }, { at: wf(130, 'sensation') - 6, t: 'AN INTERNATIONAL SENSATION' }]} />);

/* ───────────── 16:30 PART 8 · ULUNDI ───────────── */
S[131] = () => (<Paper><Chap n={8} title="ULUNDI" sub="4 July 1879" out={OUT} />
  <Ph img={['wolseley.jpg']} at={OUT} x={1180} y={90} w={520} h={680} rot={2} caption="SIR GARNET WOLSELEY" pos="50% 20%" seed={53} />
  <Box at={OUT + 6} x={180} y={330} w={760} t="SENT TO REPLACE CHELMSFORD" red />
</Paper>);
S[132] = () => (<Paper>
  <Ph img={['chelmsford.jpg']} at={-6} x={200} y={100} w={520} h={660} rot={-2} caption="LORD CHELMSFORD" pos="50% 25%" seed={55} />
  <Doc at={wf(132, 'final') - 8} x={860} y={240} w={880} head="THE RACE" lines={['ONE FINAL BATTLE', 'BEFORE WOLSELEY ARRIVES']} />
</Paper>);
S[133] = () => (<Paper>
  <Box at={wf(133, 'peace') - 6} x={240} y={260} w={700} t="ZULU ENVOYS" s="ASKING FOR PEACE" />
  <Box at={wf(133, 'tusks') - 6} x={1000} y={300} w={700} t="ELEPHANT TUSKS" s="A GIFT" />
  <Stamp text="TURNED AWAY" at={wf(133, 'away') - 2} x={960} y={680} size={100} rot={-5} />
</Paper>);
S[134] = () => (<Paper><ZMap zoom={{ s: 1.6, x: 1049, y: 470, at: -80, dur: 1 }}>{(P) => (<>
  <Pin p={geo(P, 'ulundi')} label="oNdini" at={wf(134, 'ondini') - 6} color={C.red} dy={-26} />
  <Route pts={[P(31.4, -28.45), P(31.42, -28.33)]} at={wf(134, 'crossed') - 6} dur={30} width={10} />
</>)}</ZMap><ClockStamp at={0} t="4 JULY 1879" x={1260} y={170} /></Paper>);
S[135] = () => (<Paper><Square at={wf(135, 'square') - 10} /></Paper>);
S[136] = () => (<Paper><Square at={-30} /><Stamp text="THE SQUARE IS THE FORTRESS" at={wf(136, 'fortress') - 4} x={960} y={130} size={70} rot={-3} /></Paper>);
S[137] = () => (<Paper><Square at={-30} attack={wf(137, 'attacked') - 20} /><Counter to={15000} at={wf(137, '12000') - 4} x={260} y={60} size={80} prefix="12,000–" label="ZULUS" color={C.red} align="left" /></Paper>);
S[138] = () => (<Paper><Square at={-30} attack={-60} fire={0} /></Paper>);
S[139] = () => (<Paper><Square at={-30} attack={-60} fire={-10} broken={wf(139, 'broke') - 6} /><ClockStamp at={wf(139, 'half') - 4} t="≈30 MIN" x={1380} y={150} /></Paper>);
S[140] = () => (<Paper><Square at={-30} attack={-60} broken={-60} lancers={wf(140, 'lancers') - 6} />
  <Ph img={['lancers.jpg']} at={wf(140, 'chased') - 6} x={1300} y={560} w={540} h={340} rot={2} caption="17TH LANCERS AT ULUNDI" seed={57} />
</Paper>);
S[141] = () => (<Paper>
  <Counter to={13} at={wf(141, '13') - 4} x={560} y={300} size={230} label="BRITISH KILLED" color={C.blue} />
  <Counter to={1500} at={wf(141, '1500') - 4} x={1360} y={300} size={230} prefix="≈" label="ZULU CASUALTIES" color={C.red} />
</Paper>);
S[142] = () => (<Paper dark={0.1}>
  <Ph img={['burningulundi.jpg']} at={-6} x={200} y={80} w={1520} h={780} rot={-1} caption="THE BURNING OF ULUNDI · PERIOD ENGRAVING" seed={59} />
  <Stamp text="BURNED FOR DAYS" at={wf(142, 'days') - 4} x={1500} y={880} size={70} rot={-4} />
</Paper>);
S[143] = () => (<Paper>
  <Ph img={['chelmsford.jpg']} at={-6} x={240} y={100} w={520} h={660} rot={-2} caption="LORD CHELMSFORD" pos="50% 25%" seed={61} />
  <Box at={wf(143, 'wolseley') - 6} x={900} y={260} w={800} t="HANDS OVER TO WOLSELEY" s="JULY 1879" />
  <Box at={wf(143, 'never') - 6} x={900} y={500} w={800} t="NEVER COMMANDS IN THE FIELD AGAIN" red />
</Paper>);
S[144] = () => (<Paper><ZMap>{(P) => (<>
  <Pin p={geo(P, 'ngome')} label="Ngome forest" at={wf(144, 'ngome') - 8} color={C.red} dy={-24} />
</>)}</ZMap>
  <Calendar at={wf(144, 'august') - 6} x={1480} y={560} day="28" month="AUGUST" year="1879" s={0.8} />
  <Note text="EXILED TO CAPE TOWN" at={wf(144, 'exile') - 6} x={60} y={60} size={34} />
</Paper>);

/* ───────────── 18:00 PART 9 · WHAT HAPPENED NEXT ───────────── */
S[145] = () => { const f = F(); return (<Paper><ZMap kingdom={1}>{(P) => (<>
  {Array.from({ length: 13 }, (_, i) => { const [lo, la] = [30.55 + (i % 5) * 0.46 + hash01(i, 3) * 0.15, -27.6 - Math.floor(i / 5) * 0.48 - hash01(i, 4) * 0.12]; const [x, y] = P(lo, la); const k = ease(f, OUT + 10 + i * 3, OUT + 16 + i * 3);
    return <g key={i} opacity={k}><circle cx={x} cy={y} r={34} fill="#efe6d2" stroke={C.red} strokeWidth={4} /><text x={x} y={y + 12} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={34} fill={C.red}>{i + 1}</text></g>; })}
</>)}</ZMap><Chap n={9} title="WHAT HAPPENED NEXT" out={OUT} /><Note text="WOLSELEY'S SETTLEMENT: 13 CHIEFDOMS" at={OUT + 4} x={60} y={60} size={34} /></Paper>); };
S[146] = I.one(146, 'i39_zulu_return', () => <I.Chips items={[{ at: wf(146, 'rival') - 4, t: 'RIVAL FACTIONS' }, { at: wf(146, 'war') - 4, t: 'CIVIL WAR' }]} />);
S[147] = I.mk(147, () => (<><I.PhotoBg src={A('cetshwayo.jpg') ?? 'assets/backgrounds/paper.jpg'} />
  <Pr img={['cetshwayo.jpg']} at={wf(147, 'london') - 10} label="CETSHWAYO IN LONDON, 1882" w={620} h={720} y={80} rot={-2} />
  <I.Chips items={[{ at: wf(147, 'victoria') - 4, t: 'MEETS QUEEN VICTORIA' }, { at: wf(147, 'photograph') - 4, t: 'PHOTOGRAPHED, 1882' }]} top={300} /></>));
S[148] = () => (<Paper>
  <Box at={wf(148, '1883') - 6} x={150} y={300} w={520} t="1883" s="RESTORED · IT FAILS" />
  <Box at={wf(148, 'rivals') - 6} x={700} y={340} w={520} t="DRIVEN OUT" s="BY HIS RIVALS" />
  <Box at={wf(148, 'february') - 6} x={1250} y={300} w={520} t="FEB 1884" s="DIES AT ESHOWE" red />
</Paper>);
S[149] = () => (<Paper><ZMap kingdom={1}>{() => null}</ZMap><Stamp text="ANNEXED · 1887" at={wf(149, '1887') - 4} x={1100} y={420} size={110} rot={-6} color={C.blue} /></Paper>);
S[150] = () => (<Paper>
  <Ph img={['frere.jpg']} at={wf(150, 'frere') - 8} x={1260} y={100} w={480} h={620} rot={2} caption="SIR BARTLE FRERE" pos="50% 25%" seed={63} />
  <Box at={wf(150, 'disraelis') - 6} x={150} y={260} w={900} t="1880: DISRAELI'S GOVERNMENT FALLS" s="THE WAR WAS ONE CAUSE" />
  <Box at={wf(150, 'recalled') - 6} x={150} y={500} w={900} t="FRERE RECALLED" red />
</Paper>);

/* ───────────── 19:00 THE VERDICT ───────────── */
S[151] = () => (<Paper><Headline text="WHY DID BRITAIN WIN?" at={0} y={60} size={80} /><Ledger at={wf(151, 'battle') - 10} step={5} /></Paper>);
S[152] = () => (<Paper><Headline text="WHY DID BRITAIN WIN?" at={-30} y={60} size={80} /><Ledger at={-60} hiZulu={wf(152, 'thousands') - 6} />
  <Stamp text="IRREPLACEABLE" at={wf(152, 'replace') - 4} x={1500} y={900} size={70} rot={-5} /></Paper>);
S[153] = I.mk(153, (Fr) => { const c = wf(153, 'for') - 4; return (<><I.Shot id="i01_mountain_dawn" from={0} to={c + 8} fadeIn={6} /><I.Eclipse at={0} dur={c} disc /><I.Dim />
  <I.Slate at={6} place="ISANDLWANA" date="22 JANUARY 1879" />
  <Win a={c}><I.Shot id="i45_cairns" from={c} to={Fr} /><I.Dim /><I.Eclipse at={-60} dur={10} /></Win></>); });
S[154] = () => { const f = F(); return (<Paper dark={0.2}>
  <div style={{ position: 'absolute', left: 120, top: 250, width: 920, height: 518, border: '6px dashed rgba(42,33,23,0.45)', borderRadius: 12, opacity: lin(f, 10, 20) }} />
  <Big at={10} t="WATCH NEXT" y={150} size={70} x={120} color={C.red} />
  <div style={{ position: 'absolute', left: 120, top: 800, width: 920, fontFamily: HEAD, fontWeight: 700, fontSize: 54, color: C.ink, opacity: lin(f, 16, 26) }}>ISANDLWANA: THE FULL BATTLE</div>
  <div style={{ position: 'absolute', left: 1330, top: 330, width: 360, height: 360, borderRadius: '50%', border: '6px dashed rgba(42,33,23,0.45)', opacity: lin(f, 20, 30) }} />
  <div style={{ position: 'absolute', left: 1240, top: 740, width: 540, textAlign: 'center', fontFamily: TYPE, fontWeight: 700, fontSize: 34, letterSpacing: 4, color: C.ink, opacity: lin(f, 24, 34) }}>BURIED CHRONICLES</div>
  <div style={{ position: 'absolute', left: 0, right: 0, bottom: 40, textAlign: 'center', fontFamily: TYPE, fontSize: 22, letterSpacing: 3, color: 'rgba(42,33,23,0.75)', opacity: lin(f, 30, 40) }}>SOURCES: KNIGHT (2003) · LABAND · NATIONAL ARMY MUSEUM · WIKIPEDIA · MUSIC: "WAR TRAILER", YEVHEN ASTAFIEV</div>
</Paper>); };

/** Section badge (top-right) per scene, hidden while a chapter strip is on screen. */
const SECT: [number, number, string][] = [[7, 24, 'THE ULTIMATUM'], [25, 39, 'THE ZULU ARMY'], [40, 51, 'INVASION'], [52, 84, 'ISANDLWANA'], [85, 103, "RORKE'S DRIFT"], [104, 118, 'BRITAIN HITS BACK'], [119, 130, "NAPOLEON'S HEIR"], [131, 144, 'ULUNDI'], [145, 150, 'AFTERMATH'], [151, 152, 'THE VERDICT']];
export const SECTION = (n: number) => SECT.find(([a, b]) => n >= a && n <= b)?.[2] ?? null;
const CH = [7, 25, 40, 52, 85, 104, 119, 131, 145];
export const CHAPTER_OUT: Record<number, () => number> = Object.fromEntries(CH.map((n) => [n, () => (n === 25 || n === 40 ? Math.max(OUT, SCENES[n - 1].frames) : n === 119 ? Math.max(OUT, SCENES[118].frames - 10) : OUT)]));
export const SCENE_COMPS = Array.from({ length: 154 }, (_, i) => S[i + 1]);
void Mark; void InkWash; void SANS; void SERIF;
