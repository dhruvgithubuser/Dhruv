import { OVR } from './DocScenes';
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { Calendar, Mark, Particles, Stamp, usePop } from './kit';
import { ClockStamp, Doc, FRONT16, InkMap, MEUSE, BULGE, Paper, PL, Pin, Pt, Route, TornPhoto, tear } from './ink';
import * as I from './iz';
import { Bomber, C47, Chute, DayStrip, Explosion, Fighter, Fire, GI, Men, Mound, Num, Ring, Scene2D, Searchlights, Sherman, SNOW, SNOW_NIGHT, SNOW_SUN, Town, Tracers, Truck, Walker } from './parts';
import { Shake } from './vfx';
import assets from './data/assets.json';
import { C, HEAD, SCENES, SERIF, TYPE, ease, hash01, lin, wf } from './theme';

/*
 * "How 22,000 Americans Held Bastogne at Christmas (1944)" - 16:9 documentary.
 * Real photographs (U.S. Army / NARA, public domain) are shown as moving depth-parallax shots or framed prints,
 * always tagged REAL PHOTO with a credit. Maps are drawn from Natural Earth data; fronts, roads and the ring are schematic.
 * 2D illustrations are labelled ILLUSTRATION and use faceless silhouettes or generic soldiers, never a real person.
 * Every on-screen quotation is verified wording (the German note, McAuliffe's reply and Christmas message).
 */

const HAVE = new Set(assets as string[]);
const A = (n: string) => (HAVE.has(n) ? `assets/archival/${n}` : 'assets/backgrounds/paper.jpg');
const F = useCurrentFrame;
const fr = I.fr;
const out = (n: number) => SCENES[n - 1].frames;
const geo = (P: (lon: number, lat: number) => Pt, k: keyof typeof PL) => P(...PL[k]);
const S: Record<number, React.FC> = {};

/* ───────────── helpers ───────────── */
const Win: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = 0, b = 1e9, children }) => {
  const f = F(); const o = lin(f, a, a + 10) * (1 - lin(f, b - 10, b));
  return o > 0 ? <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill> : null;
};
const Big: React.FC<{ at: number; t: string; y: number; size?: number; color?: string; x?: number; out?: number; shadow?: boolean }> = ({ at, t, y, size = 110, color = '#2a2117', x, out: o2, shadow }) => {
  const f = F(); const o = lin(f, at, at + 8) * (o2 !== undefined ? 1 - lin(f, o2 - 8, o2) : 1); if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x ?? 0, right: x === undefined ? 0 : undefined, top: y, textAlign: x === undefined ? 'center' : 'left', opacity: o, fontFamily: HEAD, fontWeight: 700, fontSize: size, lineHeight: 1.02, color, textShadow: shadow ? '0 6px 24px rgba(0,0,0,0.85)' : undefined, transform: `translateY(${(1 - ease(f, at, at + 12)) * 20}px)` }}>{t}</div>;
};
const Box: React.FC<{ at: number; x: number; y: number; w?: number; h?: number; t: string; s?: string; red?: boolean; ok?: boolean; bad?: boolean; size?: number }> = ({ at, x, y, w = 520, h = 170, t, s, red, ok, bad, size = 46 }) => {
  const k = usePop(at, 13); if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 40}px) rotate(${(hash01(x + y, 2) - 0.5) * 4}deg)`, filter: 'drop-shadow(0 12px 14px rgba(20,12,4,0.45))' }}>
      <div style={{ background: red ? C.red : '#efe6d2', clipPath: tear(w, h, (x + y) % 17, 6, 24), height: h, padding: '24px 30px', boxSizing: 'border-box' }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: size, lineHeight: 1.05, color: red ? '#f6ecd4' : '#2a2117' }}>{ok ? '✓ ' : bad ? '✕ ' : ''}{t}</div>
        {s && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 25, color: red ? '#f6ecd4' : C.red, marginTop: 10 }}>{s}</div>}
      </div>
    </div>
  );
};
const Credit: React.FC<{ t: string; light?: boolean }> = ({ t, light }) => <div style={{ position: 'absolute', left: 40, bottom: 22, fontFamily: TYPE, fontWeight: 700, fontSize: 18, letterSpacing: 2, color: light ? 'rgba(246,236,212,0.8)' : 'rgba(42,33,23,0.7)' }}>{t}</div>;
const Ph: React.FC<Omit<React.ComponentProps<typeof TornPhoto>, 'src'> & { img: string }> = ({ img, ...p }) => <TornPhoto src={A(img)} {...p} />;
const Pr: React.FC<Omit<React.ComponentProps<typeof I.Print>, 'src'> & { img: string }> = ({ img, ...p }) => <I.Print src={A(img)} {...p} />;
const Snow: React.FC<{ n?: number; o?: number }> = ({ n = 70, o = 0.7 }) => <Particles kind="snow" n={n} o={o} />;
const Countries: React.FC<{ P: (lon: number, lat: number) => Pt; at?: number }> = ({ P, at = 0 }) => {
  const f = F(); const L: [string, number, number, number][] = [['FRANCE', 3.4, 48.9, 60], ['BELGIUM', 4.3, 50.62, 46], ['GERMANY', 8.4, 50.4, 60], ['NETHERLANDS', 5.6, 51.62, 34], ['LUX.', 6.0, 49.6, 28]];
  return <g opacity={lin(f, at, at + 20) * 0.55}>{L.map(([t, lo, la, s]) => { const [x, y] = P(lo, la); return <text key={t} x={x} y={y} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={s} letterSpacing={10} fill="#2a2117">{t}</text>; })}</g>;
};
const FMap: React.FC<{ at?: number; dur?: number; zoom?: { s: number; x: number; y: number; at: number; dur?: number }; children?: (P: (lon: number, lat: number) => Pt) => React.ReactNode }> = ({ at = -80, dur = 50, zoom, children }) => (
  <InkMap m="front" at={at} dur={dur} grid={2} zoom={zoom}>{(P) => (<><Countries P={P} at={at} />{children?.(P)}</>)}</InkMap>
);
const AMap: React.FC<{ at?: number; dur?: number; zoom?: { s: number; x: number; y: number; at: number; dur?: number }; children?: (P: (lon: number, lat: number) => Pt) => React.ReactNode }> = ({ at = -80, dur = 50, zoom, children }) => (
  <InkMap m="ardennes" at={at} dur={dur} grid={0.5} zoom={zoom}>{(P) => children?.(P)}</InkMap>
);
const Line: React.FC<{ pts: Pt[]; at: number; color?: string; w?: number; dash?: string; dur?: number; fill?: string; label?: string; lp?: Pt }> = ({ pts, at, color = C.blue, w = 8, dash, dur = 40, fill, label, lp }) => {
  const f = F(); const p = ease(f, at, at + dur); if (p <= 0) return null;
  const d = 'M' + pts.map((q) => q.join(',')).join(' L') + (fill ? ' Z' : '');
  return (<g>
    {fill && <path d={d} fill={fill} opacity={lin(f, at + dur * 0.5, at + dur)} />}
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={dash ? undefined : `${p} 1`} style={dash ? { strokeDasharray: dash } : undefined} opacity={dash ? p : 1} />
    {label && lp && <text x={lp[0]} y={lp[1]} fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={34} fill={color} stroke="#efe6d2" strokeWidth={6} paintOrder="stroke" opacity={lin(f, at + dur * 0.6, at + dur)}>{label}</text>}
  </g>);
};
const Arrow: React.FC<{ a: Pt; b: Pt; at: number; color?: string; w?: number; bend?: number; dur?: number }> = ({ a, b, at, color = C.redHi, w = 16, bend = 0, dur = 34 }) => <Route pts={[a, b]} at={at} dur={dur} color={color} width={w} bend={bend} />;
const DAYS: Record<number, [string, string]> = { 1: ['16 DECEMBER 1944', 'Saturday'], 2: ['17 DECEMBER 1944', 'Sunday'], 4: ['19 DECEMBER 1944', 'Tuesday'], 7: ['22 DECEMBER 1944', 'Friday'], 9: ['24 DECEMBER 1944', 'Christmas Eve'], 10: ['25 DECEMBER 1944', 'Christmas Day'], 11: ['26 DECEMBER 1944', 'Tuesday'] };
const Day: React.FC<{ d: number; kicker: string; out: number; at?: number }> = ({ d, kicker, out: o, at = 2 }) => <DayStrip at={at} out={o} kicker={kicker} title={`DAY ${d}`} sub={`${DAYS[d][1]}, ${DAYS[d][0].toLowerCase().replace(/^(\d+) (\w)/, (_m, a, b) => `${a} ${b.toUpperCase()}`)}`} />;
/** The German note / the reply, as typed sheets. */
const NoteSheet: React.FC<{ at: number; lines?: string[]; quote?: string; y?: number; out?: number }> = ({ at, lines, quote, y = 150, out: o }) => (
  <Doc at={at} out={o} x={330} y={y} w={1260} head="TO THE U.S.A. COMMANDER OF THE ENCIRCLED TOWN OF BASTOGNE." sub="22 DECEMBER 1944 · ENGLISH TEXT OF THE GERMAN NOTE" lines={lines} quote={quote} rot={-1} />
);
const Wall: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: '#8a7f74' }}>
    <AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(50,40,32,0.55) 0 5px, transparent 5px 70px), repeating-linear-gradient(90deg, rgba(50,40,32,0.5) 0 5px, transparent 5px 150px)', opacity: 0.7 }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 45%, rgba(255,240,220,0.18), rgba(0,0,0,0.55))' }} />
    {children}
  </AbsoluteFill>
);

/* ───────────── COLD OPEN (1-7) ───────────── */
S[1] = () => { const f = F(); const t = Math.max(0, 7200 - Math.floor(lin(f, 18, out(1) + 10) * 640)); const hh = Math.floor(t / 3600), mm = Math.floor((t % 3600) / 60), ss = t % 60;
  return (<Paper dark={0.55}>
    <NoteSheet at={0} lines={['A term of two hours will be granted', 'beginning with the presentation of this note.']} y={110} />
    <ClockStamp at={wf(1, 'surrender') - 6} t={`${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`} label="TO ANSWER" x={700} y={640} />
  </Paper>); };
S[2] = () => (<Paper><Ring roads={-60} perim={-40} ring={4} attacks={[{ deg: 20, at: 10 }, { deg: 140, at: 18 }, { deg: 250, at: 26 }]} />
  <I.Chips left items={[{ at: wf(2, 'surrounded') - 4, t: 'SURROUNDED' }, { at: wf(2, 'outnumbered') - 4, t: 'OUTNUMBERED' }, { at: wf(2, 'short') - 4, t: 'SHORT OF AMMUNITION' }, { at: wf(2, 'food') - 2, t: 'FOOD · MEDICINE' }]} top={260} /></Paper>);
S[3] = () => { const f = F(); return (<Scene2D pal={SNOW} fog={1}>
  <C47 x={1200 - f * 3} y={760} s={0.6} color="#5c636b" />
  <rect x={0} y={640} width={1080} height={260} fill="#c9ced4" opacity={0.75} filter="url(#soft2)" />
  <GI x={420} y={1150} s={0.85} pose="stand" /><Mound x={420} y={1160} w={300} /><GI x={700} y={1170} s={0.8} pose="stand" flip /><Mound x={700} y={1180} w={280} />
  <I.Haze o={0.6} y={500} /><Snow n={90} /></Scene2D>); };
S[3] = ((Inner) => () => (<AbsoluteFill><Inner /><Big at={wf(3, 'plane') - 6} t="NO PLANES. NO SUPPLIES." y={110} size={90} color="#f6ecd4" shadow /></AbsoluteFill>))(S[3]);
S[4] = () => (<AbsoluteFill><I.PhotoBg src={A('mcauliffe.jpg')} />
  <Calendar at={2} x={200} y={260} day="22" month="DECEMBER" year="1944" s={1.3} />
  <Pr img="mcauliffe.jpg" at={wf(4, 'american') - 4} x={980} y={90} w={600} h={720} rot={2} label="BRIG. GEN. ANTHONY McAULIFFE" pos="50% 22%" />
  <Credit light t="U.S. ARMY PORTRAIT, TAKEN LATER IN HIS CAREER" /></AbsoluteFill>);
S[5] = () => { const f = F(); const c = wf(5, 'crumples'); const k = ease(f, c, c + 18);
  return (<Paper dark={0.5}>
    <div style={{ position: 'absolute', left: 960, top: 470, transform: `translate(-50%,-50%) scale(${1 - 0.82 * k}) rotate(${k * 160}deg)` }}>
      <div style={{ width: 900, height: 600, background: 'linear-gradient(170deg,#f3ead4,#d9c9a2)', borderRadius: `${k * 50}%`, boxShadow: '0 20px 40px rgba(0,0,0,0.5)', padding: 50, boxSizing: 'border-box', fontFamily: TYPE, fontWeight: 700, fontSize: 36, color: '#2a2117' }}>TO THE U.S.A. COMMANDER OF THE ENCIRCLED TOWN OF BASTOGNE.{Array.from({ length: 7 }, (_, i) => <div key={i} style={{ height: 10, background: 'rgba(42,33,23,0.25)', marginTop: 26, width: `${90 - (i % 3) * 12}%` }} />)}</div>
    </div>
    <Big at={wf(5, 'one') - 4} t="HIS ANSWER: ONE WORD." y={760} size={100} color="#f6ecd4" shadow />
  </Paper>); };
S[6] = I.one(6, 'p_krinkelt', () => (<><Snow /><I.Title at={8} text="BASTOGNE" sub="The siege, day by day · December 1944" /></>));
S[7] = () => { const f = F(); const r = wf(7, 'oneword');
  return (<Wall>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 380, letterSpacing: 30, color: '#f3efe6', opacity: 0.9, filter: 'blur(1px)' }}>? ? ? ?</div>
    <div style={{ position: 'absolute', left: 380, top: 470, width: 1160, height: 150, transform: `rotate(-3deg) translateX(${(1 - ease(f, r - 4, r + 10)) * -1600}px)`, filter: 'drop-shadow(0 12px 14px rgba(0,0,0,0.5))' }}>
      <div style={{ background: C.red, clipPath: tear(1160, 150, 4, 8, 26), height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 70, letterSpacing: 6, color: '#f6ecd4' }}>THE ANSWER · LATER IN THIS FILM</div>
    </div>
  </Wall>); };

/* ───────────── PART 1 · SEVEN ROADS (8-18) ───────────── */
S[8] = () => (<Paper><FMap at={-10} dur={60} /><DayStrip at={2} out={out(8) + 14} kicker="PART 1" title="SEVEN ROADS" sub="December 1944" /></Paper>);
S[9] = () => (<Paper><FMap at={-200}>{(P) => (<>
  <Line pts={[[6.05, 51.77], [6.1, 51.2], [6.05, 50.8], [6.25, 50.55], [6.27, 50.2], [6.42, 49.81], [6.6, 49.4], [7.0, 49.15], [7.6, 49.05], [8.2, 48.5]].map(([a, b]) => P(a, b))} at={6} color={C.blue} w={10} dur={40} label="ALLIED FRONT, DECEMBER 1944" lp={P(6.6, 51.2)} />
  <Pin p={geo(P, 'paris')} label="Paris" at={wf(9, 'france') - 4} color={C.blue} /><Pin p={geo(P, 'brussels')} label="Brussels" at={wf(9, 'belgium') - 4} color={C.blue} /><Pin p={geo(P, 'antwerp')} label="Antwerp" at={wf(9, 'belgium')} color={C.blue} />
</>)}</FMap><Stamp text="LIBERATED" at={wf(9, 'liberated')} x={520} y={760} size={64} rot={-6} color={C.blue} /><Stamp text="BEATEN?" at={wf(9, 'beaten') - 2} x={1380} y={760} size={64} rot={5} /></Paper>);
S[10] = () => (<Paper><Box at={wf(10, 'army') - 8} x={300} y={300} w={620} t="ONE LAST ARMY" s="HELD BACK IN SECRET" /><Box at={wf(10, 'gamble') - 6} x={1000} y={420} w={620} t="ONE LAST GAMBLE" red /></Paper>);
S[11] = () => (<Paper>
  <Ph img="plan.jpg" at={4} x={1080} y={90} w={640} h={530} rot={3} caption="THE GERMAN PLAN" credit="MAP · U.S. ARMY CENTER OF MILITARY HISTORY" seed={5} />
  <Doc at={wf(11, 'code') - 6} x={140} y={240} w={860} head="CODE NAME" lines={['WACHT AM RHEIN']} sub="“WATCH ON THE RHINE”" rot={-2} />
</Paper>);
S[12] = () => (<Paper><Num at={wf(12, 'four') - 4} to={410000} x={520} y={300} label="MEN" prefix="" suffix="+" /><Num at={wf(12, 'fourteen') - 4} to={1400} x={1400} y={300} label="TANKS & ARMORED VEHICLES" suffix="+" />
  <Men at={wf(12, 'men')} n={42} cols={14} x={140} y={620} gap={52} s={0.7} color="#5a534a" /><Credit t="FIGURES: GERMAN FORCES COMMITTED TO THE OFFENSIVE (APPROX.)" /></Paper>);
S[13] = () => (<Paper><FMap at={-200}>{(P) => (<>
  <Line pts={MEUSE.map(([a, b]) => P(a, b))} at={-40} color="#3d6e9e" w={9} label="R. MEUSE" lp={P(4.0, 49.95)} />
  <Line pts={FRONT16.map(([a, b]) => P(a, b))} at={-40} color={C.blue} w={10} />
  <Arrow a={P(6.3, 50.25)} b={P(4.95, 50.3)} at={wf(13, 'smash') - 4} bend={30} />
  <Arrow a={P(4.95, 50.32)} b={P(4.45, 51.15)} at={wf(13, 'antwerp') - 14} bend={-20} />
  <Pin p={geo(P, 'antwerp')} label="Antwerp" at={wf(13, 'antwerp') - 4} />
</>)}</FMap><I.Chips items={[{ at: wf(13, 'ardennes') - 4, t: 'THROUGH THE ARDENNES' }, { at: wf(13, 'fourth') - 4, t: 'MEUSE BY DAY 4' }, { at: wf(13, 'antwerp') - 2, t: 'THEN ANTWERP' }]} top={720} /></Paper>);
S[14] = () => (<Paper><FMap at={-200}>{(P) => (<>
  <Line pts={MEUSE.map(([a, b]) => P(a, b))} at={-60} color="#3d6e9e" w={9} />
  <Route pts={[P(6.3, 50.25), P(4.95, 50.3)]} at={-60} color={C.redHi} width={16} bend={30} /><Route pts={[P(4.95, 50.32), P(4.45, 51.15)]} at={-60} color={C.redHi} width={16} bend={-20} />
  {[[5.2, 51.45], [5.9, 51.0], [4.0, 51.0], [3.6, 51.25]].map(([a, b], i) => { const [x, y] = P(a, b); return <g key={i} opacity={lin(F(), 10 + i * 5, 18 + i * 5)}><rect x={x - 50} y={y - 30} width={100} height={60} fill={C.blue} stroke="#efe6d2" strokeWidth={5} /><path d={`M${x - 50},${y - 30} L${x + 50},${y + 30} M${x + 50},${y - 30} L${x - 50},${y + 30}`} stroke="#efe6d2" strokeWidth={5} /></g>; })}
</>)}</FMap><Big at={wf(14, 'four') - 4} t="4 ALLIED ARMIES CUT OFF" y={860} size={84} color={C.red} /></Paper>);
S[15] = () => { const f = F(); return (<Scene2D pal={SNOW} camX={f * 2} road fog={0.6}><Snow n={60} o={0.8} /></Scene2D>); };
S[15] = ((Inner) => () => (<AbsoluteFill><Inner /><I.Chips items={[{ at: wf(15, 'roads') - 6, t: 'TANKS NEED ROADS' }, { at: wf(15, 'few') - 6, t: 'THE ARDENNES: FEW ROADS' }]} top={160} /></AbsoluteFill>))(S[15]);
S[16] = () => { const f = F(); return (<Paper><AMap at={-30} dur={50}>{(P) => { const b = geo(P, 'bastogne'); const ends: Pt[] = [P(5.79, 50.13), P(6.0, 50.15), P(5.93, 49.96), P(5.81, 49.75), P(5.43, 49.85), P(5.45, 50.05), P(5.5, 50.16)];
  return (<>{ends.map((e, i) => <path key={i} d={`M${b[0]},${b[1]} L${e[0]},${e[1]}`} stroke="#2a2117" strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={`${ease(f, wf(16, 'seven') + i * 4, wf(16, 'seven') + i * 4 + 20)} 1`} />)}
    <Pin p={b} label="?" at={wf(16, 'town') - 4} size={60} /></>); }}</AMap>
  <Num at={wf(16, 'seven') - 2} to={7} x={250} y={80} label="MAIN ROADS" size={190} dur={14} color={C.red} /></Paper>); };
S[17] = () => (<Paper><AMap at={-200} zoom={{ s: 1.5, x: 1040, y: 560, at: -10, dur: 30 }}>{(P) => <Pin p={geo(P, 'bastogne')} label="" at={-30} size={60} />}</AMap><Stamp text="BASTOGNE" at={0} x={960} y={420} size={150} rot={-5} /></Paper>);
S[18] = () => (<Paper><Ring roads={-200} labels={4} title="THE CROSSROADS" /><I.Chips left items={[{ at: wf(18, 'controls') - 4, t: 'HOLD THE TOWN = HOLD THE ROADS' }, { at: wf(18, 'barely') - 4, t: 'U.S. COMMAND: NOT ALARMED' }]} top={860} /></Paper>);

/* ───────────── PART 2 · DAY 1 (19-28) ───────────── */
S[19] = () => (<Paper dark={0.25}><Day d={1} kicker="PART 2 · THE STORM" out={out(19) + 14} at={0} /></Paper>);
S[20] = () => { const f = F(); const hits = [8, 20, 31, 44, 57, 70, 84, 97, 110];
  return (<Shake hits={hits} amp={14}><Scene2D pal={SNOW_NIGHT} stars>
    {hits.map((h, i) => <Explosion key={i} at={h} x={120 + ((i * 377) % 900)} y={930 - (i % 3) * 30} s={0.55} seed={i} />)}
    {hits.map((h, i) => f >= h && f < h + 8 ? <rect key={`l${i}`} x={0} y={640} width={1080} height={607} fill="#ffcf8a" opacity={0.25 * (1 - (f - h) / 8)} /> : null)}
  </Scene2D><ClockStamp at={4} t="05:30" label="16 DECEMBER" x={1350} y={110} /></Shake>); };
S[21] = I.mk(21, (Fr) => (<><I.Shot id="p_germans" from={0} to={Fr} /><I.Dim /><I.Haze o={0.55} y={700} /><Snow n={40} o={0.5} /><I.Chips items={[{ at: wf(21, 'telephone') - 4, t: 'PHONE LINES CUT' }, { at: wf(21, 'infantry') - 4, t: 'INFANTRY OUT OF THE FOG' }]} top={760} /></>));
S[22] = () => (<Paper>
  <Ph img="eisenhower.jpg" at={4} x={90} y={150} w={360} h={470} rot={-3} caption="EISENHOWER" credit="U.S. ARMY" seed={8} />
  <Ph img="bradley.jpg" at={12} x={470} y={190} w={340} h={440} rot={2} caption="BRADLEY" credit="U.S. ARMY" seed={9} />
  <Box at={wf(22, 'quiet') - 6} x={900} y={150} w={880} t="“A QUIET SECTOR”" s="THE VIEW AT ALLIED HQ" />
  <Box at={wf(22, 'rough') - 4} x={960} y={360} w={760} h={120} t="ROUGH TERRAIN" size={40} />
  <Box at={wf(22, 'tired') - 4} x={960} y={500} w={760} h={120} t="TIRED GERMAN DIVISIONS" size={40} />
  <Box at={wf(22, 'nothing') - 4} x={960} y={640} w={760} h={120} t="NOTHING TO WORRY ABOUT" size={40} />
</Paper>);
S[23] = () => (<Paper>
  <Box at={-60} x={960} y={360} w={760} h={120} t="ROUGH TERRAIN" size={40} /><Box at={-60} x={960} y={500} w={760} h={120} t="TIRED GERMAN DIVISIONS" size={40} /><Box at={-60} x={960} y={640} w={760} h={120} t="NOTHING TO WORRY ABOUT" size={40} />
  <Mark at={wf(23, 'wrong') - 2} x={1240} y={460} s={300} /><Stamp text="SURPRISE" at={wf(23, 'surprise') - 4} x={480} y={470} size={120} rot={-8} />
</Paper>);
S[24] = I.one(24, 'p_stvith', () => (<><Snow /><I.Chips items={[{ at: wf(24, '28th') - 4, t: 'U.S. 28TH INFANTRY DIVISION' }, { at: wf(24, 'worn') - 4, t: 'WORN OUT AFTER MONTHS OF FIGHTING' }]} top={760} /></>));
S[25] = () => { const f = F(); return (<Paper>
  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
    <line x1={260} y1={760} x2={1660} y2={760} stroke="#2a2117" strokeWidth={6} />
    {Array.from({ length: 10 }, (_, i) => <g key={i}><line x1={260 + i * 155.5} y1={745} x2={260 + i * 155.5} y2={775} stroke="#2a2117" strokeWidth={4} /><text x={260 + i * 155.5} y={815} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={26} fill="#2a2117">{i}</text></g>)}
    <text x={1700} y={815} fontFamily={TYPE} fontWeight={700} fontSize={26} fill="#2a2117">MILES</text>
    {[0, 1].map((i) => <rect key={i} x={480 + i * 640} y={660} width={260} height={70} fill={C.blue} stroke="#efe6d2" strokeWidth={5} opacity={lin(f, wf(25, 'battalions') - 4 + i * 6, wf(25, 'battalions') + 4 + i * 6)} />)}
    {[0, 1, 2].map((i) => { const k = ease(f, wf(25, 'three') - 6 + i * 5, wf(25, 'three') + 20 + i * 5); return <path key={i} d={`M${420 + i * 480},${140 + 0} L${420 + i * 480},${140 + 380 * k}`} stroke={C.redHi} strokeWidth={70} strokeLinecap="round" opacity={k > 0 ? 0.9 : 0} />; })}
  </svg>
  <Big at={wf(25, 'battalions') - 4} t="2 BATTALIONS" x={300} y={880} size={70} color={C.blue} /><Big at={wf(25, 'three') - 4} t="VS 3 GERMAN DIVISIONS" x={900} y={880} size={70} color={C.red} />
</Paper>); };
S[26] = () => (<Paper><Box at={wf(26, 'stop') - 6} x={300} y={330} w={620} t="STOP IT" bad red /><Box at={wf(26, 'slow') - 6} x={1000} y={330} w={620} t="SLOW IT" ok /></Paper>);
S[27] = () => (<Paper><AMap at={-30} dur={40}>{(P) => (<>
  <Line pts={FRONT16.map(([a, b]) => P(a, b))} at={-20} color={C.blue} w={12} />
  {[[6.25, 50.08, 5.95, 50.02], [6.3, 49.95, 5.97, 49.94], [6.25, 50.2, 5.95, 50.12]].map(([a, b, c, d], i) => <Arrow key={i} a={P(a, b)} b={P(c, d)} at={wf(27, 'village') + i * 8} />)}
  <Pin p={geo(P, 'clervaux')} label="Clervaux" at={wf(27, 'village') + 10} color={C.blue} /><Pin p={geo(P, 'wiltz')} label="Wiltz: last stand" at={wf(27, 'wiltz') - 4} color={C.blue} anchor="end" dx={-26} />
  <Pin p={geo(P, 'bastogne')} label="Bastogne" at={-20} />
</>)}</AMap></Paper>);
S[28] = () => { const f = F(); const h = Math.floor(lin(f, 6, out(28)) * 8); return (<Paper dark={0.15}>
  <ClockStamp at={2} t={`+${h} HRS`} label="TIME BOUGHT" x={620} y={260} /><Big at={wf(28, 'someone') - 4} t="WHO REACHES BASTOGNE FIRST?" y={720} size={90} color={C.red} /></Paper>); };

/* ───────────── PART 3 · THE RACE (29-43) ───────────── */
S[29] = () => (<Paper dark={0.25}><Day d={2} kicker="PART 3 · THE RACE" out={out(29) + 14} at={0} /></Paper>);
S[30] = () => (<Paper><FMap at={-200}>{(P) => (<>
  <Pin p={geo(P, 'reims')} label="Reims area: rest camps" at={wf(30, 'resting') - 4} color={C.blue} anchor="end" dx={-26} />
  <Pin p={geo(P, 'bastogne')} label="Bastogne" at={8} />
</>)}</FMap><I.Chips left items={[{ at: wf(30, '82nd') - 4, t: '82ND AIRBORNE' }, { at: wf(30, '101st') - 4, t: '101ST AIRBORNE' }]} top={200} /><Stamp text="ONLY RESERVES" at={wf(30, 'only') - 2} x={1400} y={820} size={66} rot={-5} /></Paper>);
S[31] = () => { const f = F(); return (<Paper><FMap at={-200} zoom={{ s: 1.6, x: 860, y: 540, at: 0, dur: 50 }}>{(P) => { const a = geo(P, 'mourmelon'), b = geo(P, 'bastogne'); const p = ease(f, wf(31, 'truck') - 4, wf(31, 'truck') + 60);
  return (<><Pin p={a} label="Mourmelon" at={-20} color={C.blue} anchor="end" dx={-26} /><Pin p={b} label="Bastogne" at={-20} />
    <path d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke={C.blue} strokeWidth={8} strokeDasharray="20 14" pathLength={1} />
    <g transform={`translate(${a[0] + (b[0] - a[0]) * p},${a[1] + (b[1] - a[1]) * p})`}><rect x={-34} y={-18} width={68} height={36} rx={6} fill={C.blue} stroke="#efe6d2" strokeWidth={4} /><circle cx={-18} cy={20} r={8} fill="#2a2117" /><circle cx={18} cy={20} r={8} fill="#2a2117" /></g></>); }}</FMap>
  <Num at={wf(31, 'hundred') - 4} to={107} x={1500} y={160} label="MILES BY TRUCK" size={170} color={C.blue} /></Paper>); };
S[32] = () => { const f = F(); return (<Scene2D pal={SNOW_NIGHT} stars camX={-f * 3} road>
  {[0, 1, 2].map((i) => <Truck key={i} x={140 + i * 360 + ((f * 1.5) % 40)} y={1130 + i * 6} s={0.62} night />)}
  <Snow n={80} /></Scene2D>); };
S[32] = ((Inner) => () => (<AbsoluteFill><Inner /><I.Chips items={[{ at: wf(32, 'coats') - 6, t: 'NO WINTER COATS' }, { at: wf(32, 'ammunition') - 6, t: 'NOT ENOUGH AMMUNITION' }]} top={140} /></AbsoluteFill>))(S[32]);
S[33] = () => (<Paper><Box at={wf(33, 'taylor') - 8} x={260} y={300} w={760} t="MAJ. GEN. MAXWELL TAYLOR" s="COMMANDER, 101ST AIRBORNE" /><Box at={wf(33, 'united') - 6} x={1060} y={420} w={640} t="IN THE UNITED STATES" s="AT A CONFERENCE" red /></Paper>);
S[34] = () => (<AbsoluteFill><I.PhotoBg src={A('mcauliffe.jpg')} />
  <Pr img="mcauliffe.jpg" at={4} x={260} y={90} w={600} h={720} rot={-2} label="ANTHONY McAULIFFE" pos="50% 22%" />
  <I.Chips items={[{ at: wf(34, 'artillery') - 4, t: 'ARTILLERY CHIEF, 101ST' }, { at: wf(34, 'mcauliffe') - 2, t: 'NOW IN COMMAND' }]} top={360} />
  <Credit light t="U.S. ARMY PORTRAIT, TAKEN LATER IN HIS CAREER" /></AbsoluteFill>);
S[35] = I.one(35, 'p_tds', () => (<><Snow n={40} o={0.5} /><I.Chips items={[{ at: wf(35, '10th') - 4, t: '10TH ARMORED DIVISION' }, { at: wf(35, '705th') - 4, t: '705TH TANK DESTROYER BATTALION' }]} top={760} /></>));
S[36] = I.mk(36, (Fr) => { const c = wf(36, 'paratroopers') - 4; return (<><Win b={c + 10}><Paper dark={0.25}><Day d={4} kicker="THE RACE" out={c + 10} at={0} /></Paper></Win>
  <I.Shot id="p_infantry" from={c} to={Fr} /><I.Dim /><Snow /><I.Chips items={[{ at: wf(36, 'straight') - 4, t: 'STRAIGHT INTO THE GERMAN ADVANCE' }]} top={780} /></>); });
S[37] = () => (<Paper><AMap at={-200} zoom={{ s: 2.2, x: 1060, y: 520, at: 0, dur: 50 }}>{(P) => (<>
  <Pin p={geo(P, 'bastogne')} label="Bastogne" at={-20} size={30} /><Pin p={geo(P, 'noville')} label="Noville" at={wf(37, 'noville') - 4} size={30} color={C.blue} />
  <Arrow a={P(5.86, 50.12)} b={P(5.775, 50.07)} at={wf(37, 'entire') - 4} w={12} />
</>)}</AMap>
  <Box at={wf(37, 'battalion') - 4} x={80} y={640} w={700} h={150} t="1 PARATROOPER BATTALION" size={40} />
  <Box at={wf(37, 'desobry') - 6} x={80} y={800} w={700} h={150} t="+ TEAM DESOBRY" s="MAJ. WILLIAM DESOBRY" size={40} />
  <Box at={wf(37, 'entire') - 4} x={1120} y={740} w={720} h={170} t="VS AN ENTIRE PANZER DIVISION" red size={44} /></Paper>);
S[38] = () => { const f = F(); return (<Shake hits={[20, 52, 80, 120]} amp={10}><Scene2D pal={SNOW_NIGHT} stars>
  <Town y={1010} lit />
  <Fire x={260} y={900} s={0.8} /><Fire x={700} y={880} s={0.7} seed={5} />
  {[20, 52, 80, 120, 150].map((h, i) => <Explosion key={i} at={h} x={160 + i * 190} y={1000} s={0.45} seed={i + 2} />)}
  <Tracers x={300} y={1080} n={5} /><Tracers x={820} y={1080} n={4} seed={7} />
  <rect x={0} y={640} width={1080} height={607} fill="#ff8a3a" opacity={0.06 + 0.04 * Math.sin(f / 3)} />
</Scene2D><I.Chips items={[{ at: wf(38, 'two') - 4, t: 'NOVILLE: HELD FOR 2 DAYS' }, { at: wf(38, 'bigger') - 6, t: 'THE GERMANS SEE A MUCH BIGGER FORCE' }]} top={140} /></Shake>); };
S[39] = () => (<Paper><Big at={4} t="THE BATTALION AT NOVILLE" y={70} size={70} /><Men at={6} n={60} cols={15} x={420} y={260} gap={72} lostFrom={40} lostAt={wf(39, 'lost') - 4} />
  <Num at={wf(39, 'two') - 4} to={200} x={960} y={790} label="OF ABOUT 600 MEN LOST" prefix="MORE THAN " size={110} color={C.red} /><Credit t="EACH FIGURE ≈ 10 MEN" /></Paper>);
S[40] = () => (<Paper><Ring roads={-200} labels={-200} perim={4} /><Stamp text="TIME BOUGHT" at={wf(40, 'time') - 4} x={960} y={200} size={100} rot={-5} color={C.blue} /></Paper>);
S[41] = () => (<Paper><AMap at={-200}>{(P) => (<>
  <Pin p={geo(P, 'bastogne')} label="Bastogne" at={-20} />
  <Route pts={[P(5.95, 50.05), P(5.85, 49.93), P(5.7, 49.9), P(5.55, 49.94), P(5.5, 50.02)]} at={wf(41, 'swing') - 4} dur={50} color={C.redHi} width={16} />
  <Route pts={[P(5.82, 50.12), P(5.6, 50.12), P(5.5, 50.06)]} at={wf(41, 'west') - 8} dur={40} color={C.redHi} width={16} />
</>)}</AMap></Paper>);
S[42] = () => (<Paper><Ring roads={-200} labels={-200} perim={-200} cut={wf(42, 'seven') - 8} cutStep={6} /><ClockStamp at={wf(42, 'noon') - 4} t="NOON" label="21 DECEMBER" x={80} y={110} /></Paper>);
S[43] = () => (<Paper><Ring roads={-200} labels={-200} perim={-200} cut={-200} ring={-10} /><Stamp text="SURROUNDED" at={wf(43, 'surrounded') - 4} x={960} y={150} size={120} rot={-4} /></Paper>);

/* ───────────── PART 4 · INSIDE THE RING (44-55) ───────────── */
S[44] = () => { const c = 70; return (<Paper><Win b={c}><DayStrip at={0} out={c} kicker="PART 4" title="INSIDE THE RING" sub="21 – 22 December 1944" /></Win>
  <Win a={c - 6}><Num at={c - 4} to={22000} x={960} y={300} label="AMERICAN SOLDIERS INSIDE THE RING" prefix="" suffix="+" size={200} color={C.blue} /></Win></Paper>); };
S[45] = () => (<Paper><Num at={-30} to={22000} x={520} y={200} label="AMERICANS" suffix="+" size={150} color={C.blue} dur={1} /><Num at={wf(45, 'fiftyfour') - 4} to={54000} x={1400} y={200} label="GERMANS" prefix="≈" size={150} color={C.red} />
  <Big at={wf(45, 'five') - 4} t="≈ 5 TO 1" y={560} size={170} color={C.red} /><Big at={wf(45, 'estimate') - 4} t="BY ONE ESTIMATE" y={760} size={50} color="#2a2117" /></Paper>);
S[46] = () => (<Paper><Ring roads={-200} labels={-200} cut={-200} ring={-200} perim={wf(46, 'circle') - 8} foxholes={wf(46, 'circle') + 20} /><Stamp text="NO BACK DOOR" at={wf(46, 'back') - 4} x={1560} y={900} size={70} rot={-6} /></Paper>);
S[47] = () => { const f = F(); return (<Scene2D pal={SNOW_NIGHT} stars>
  {[[200, 1150], [520, 1170], [840, 1140]].map(([x, y], i) => <g key={i}><GI x={x} y={y + 40} s={0.8} pose="stand" flip={i === 1} dark={0.45} /><Mound x={x} y={y + 40} w={280} /></g>)}
  <rect x={0} y={640} width={1080} height={607} fill="#9fb4d6" opacity={0.08 + 0.02 * Math.sin(f / 20)} />
  <Snow n={140} o={0.9} /></Scene2D>); };
S[47] = ((Inner) => () => (<AbsoluteFill><Inner /><I.Chips items={[{ at: wf(47, 'snow') - 4, t: 'SNOW' }, { at: wf(47, 'fog') - 4, t: 'FOG' }, { at: wf(47, 'freezing') - 4, t: 'FREEZING NIGHTS IN OPEN FOXHOLES' }]} top={140} /></AbsoluteFill>))(S[47]);
S[48] = () => { const f = F(); const c = wf(48, 'medical');
  return (<Paper><Big at={wf(48, 'raid') - 6} t="FIRST NIGHT: A GERMAN RAID ON THE REAR AREA" y={150} size={60} />
    <div style={{ position: 'absolute', left: 760, top: 300, width: 400, height: 400, background: '#f4efe4', boxShadow: '0 20px 40px rgba(0,0,0,0.35)', opacity: lin(f, wf(48, 'raid') + 6, wf(48, 'raid') + 16) }}>
      <div style={{ position: 'absolute', left: 150, top: 60, width: 100, height: 280, background: C.redHi }} /><div style={{ position: 'absolute', left: 60, top: 150, width: 280, height: 100, background: C.redHi }} />
    </div>
    <Stamp text="LOST" at={c + 6} x={960} y={500} size={150} rot={-10} color="#2a2117" />
    <Big at={c} t="THE 101ST LOSES ALMOST ITS ENTIRE MEDICAL COMPANY" y={790} size={56} color={C.red} /></Paper>); };
S[49] = () => (<Paper><Ring roads={-200} labels={-200} cut={-200} ring={-200} perim={-200} guns={wf(49, 'fire') - 6} /><I.Chips left items={[{ at: wf(49, 'battalions') - 4, t: 'ARTILLERY IN THE CENTRE' }, { at: wf(49, 'every') - 4, t: 'FIRES IN EVERY DIRECTION' }]} top={200} />
  <Stamp text="EVERY SHELL COUNTS" at={wf(49, 'counts') - 6} x={1500} y={900} size={58} rot={-5} /></Paper>);
S[50] = () => { const f = F(); return (<Paper>
  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
    {Array.from({ length: 36 }, (_, i) => { const a = hash01(i, 3) * Math.PI * 2; const r0 = 620 + hash01(i, 4) * 200; const k = ease(f, wf(50, 'gathers') - 4 + i * 0.8, wf(50, 'gathers') + 30 + i * 0.8);
      const tx = 960 + ((i % 9) - 4) * 56, ty = 540 + (Math.floor(i / 9) - 1.5) * 70; const x = 960 + Math.cos(a) * r0 + (tx - 960 - Math.cos(a) * r0) * k, y = 540 + Math.sin(a) * r0 * 0.6 + (ty - 540 - Math.sin(a) * r0 * 0.6) * k;
      return <g key={i} transform={`translate(${x},${y})`}><circle cy={-30} r={11} fill={k > 0.98 ? C.blue : '#7a6b55'} /><path d="M-16,-16 L16,-16 L12,18 L-12,18 Z" fill={k > 0.98 ? C.blue : '#7a6b55'} /></g>; })}
  </svg>
  <Big at={wf(50, 'roberts') - 6} t="COL. WILLIAM ROBERTS · 10TH ARMORED" y={90} size={60} /><Num at={wf(50, 'six') - 4} to={600} x={960} y={790} label="STRAGGLERS FROM BROKEN UNITS" prefix="" suffix="+" size={120} color={C.blue} />
</Paper>); };
S[51] = () => (<Paper><Stamp text="TEAM SNAFU" at={2} x={960} y={440} size={190} rot={-6} color={C.blue} /><Big at={14} t="“SITUATION NORMAL: ALL FOULED UP” (THE POLITE VERSION)" y={760} size={44} /></Paper>);
S[52] = () => (<Paper><Ring roads={-200} labels={-200} cut={-200} ring={-200} perim={-200} attacks={[{ deg: 300, at: wf(52, 'break') - 20, hold: wf(52, 'break') + 22 }]} tank={{ deg: 300, at: wf(52, 'rush') - 4 }} />
  <I.Chips items={[{ at: wf(52, 'middle') - 4, t: 'TANKS WAIT IN THE MIDDLE' }, { at: wf(52, 'rush') - 4, t: 'THEN RUSH TO ANY BREAK-IN' }]} top={820} /></Paper>);
S[53] = () => (<Scene2D pal={SNOW} fog={1}><I.Haze o={0.7} y={300} /><Snow n={40} o={0.6} /></Scene2D>);
S[53] = ((Inner) => () => (<AbsoluteFill><Inner /><Big at={wf(53, 'sky') - 4} t="THE SKY." y={380} size={220} color="#f6ecd4" shadow /></AbsoluteFill>))(S[53]);
S[54] = () => { const f = F(); return (<AbsoluteFill><Scene2D pal={SNOW} fog={1}>
  <C47 x={300} y={760} s={0.6} color="#6b7178" /><Fighter x={760} y={720} s={0.8} />
  <rect x={0} y={640} width={1080} height={220} fill="#c9ced4" opacity={0.85} filter="url(#soft2)" /></Scene2D>
  <Mark at={wf(54, 'supply') - 2} x={520} y={140} s={220} /><Mark at={wf(54, 'fighterbombers') - 2} x={1240} y={100} s={220} />
  <Big at={wf(54, 'low') - 4} t="LOW CLOUD" y={820} size={100} color="#f6ecd4" shadow />{void f}</AbsoluteFill>); };
S[55] = () => (<Paper dark={0.2}><Ring roads={-200} labels={-200} cut={-200} ring={-200} perim={-200} /><Big at={wf(55, 'own') - 6} t="ON ITS OWN" y={110} size={110} color={C.red} /></Paper>);

/* ───────────── PART 5 · THE DEMAND (56-70) ───────────── */
S[56] = () => (<Paper dark={0.25}><Day d={7} kicker="PART 5 · THE DEMAND" out={out(56) + 14} at={0} /></Paper>);
S[57] = () => { const f = F(); return (<Scene2D pal={SNOW} fog={0.5}>
  {[0, 1, 2, 3].map((i) => <Walker key={i} x={-60 + f * 2.2 + i * 95} y={1150 + (i % 2) * 14} s={0.62} phase={i * 1.3} flag={i === 0} />)}
  <Snow n={60} o={0.7} /></Scene2D>); };
S[57] = ((Inner) => () => (<AbsoluteFill><Inner /><I.Chips items={[{ at: wf(57, 'truce') - 6, t: 'UNDER A FLAG OF TRUCE' }]} top={140} /></AbsoluteFill>))(S[57]);
S[58] = () => (<Paper><NoteSheet at={4} lines={[]} y={180} /><Box at={wf(58, 'heinrich') - 8} x={500} y={640} w={920} t="FROM: GEN. HEINRICH VON LÜTTWITZ" s="COMMANDER, XLVII PANZER CORPS" /></Paper>);
S[59] = () => (<Paper><NoteSheet at={-40} quote="...the U.S.A. forces in and near Bastogne have been encircled by strong German armored units." y={180} /></Paper>);
S[60] = () => (<Paper><NoteSheet at={-40} quote="There is only one possibility to save the encircled U.S.A. troops from total annihilation: that is the honorable surrender of the encircled town." y={120} /></Paper>);
S[61] = () => { const f = F(); const t = Math.max(0, 7200 - Math.floor(lin(f, 4, out(61)) * 240)); return (<Paper dark={0.4}><ClockStamp at={0} t={`${Math.floor(t / 3600)}:${String(Math.floor((t % 3600) / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`} label="TWO HOURS TO THINK IT OVER" x={640} y={360} /></Paper>); };
S[62] = () => (<Shake hits={[wf(62, 'fire') + 2]} amp={16}><Paper dark={0.2}><NoteSheet at={-40} quote="...one German Artillery Corps and six heavy A. A. Battalions are ready to annihilate the U.S.A. troops in and near Bastogne." y={100} />
  <I.Flash at={wf(62, 'fire')} /></Paper></Shake>);
S[63] = () => { const f = F(); const p = ease(f, 6, out(63)); return (<Paper><Ring roads={-200} labels={-200} cut={-200} ring={-200} perim={-200} />
  <div style={{ position: 'absolute', left: 960 + (1 - p) * 300 - 30, top: 560 - (1 - p) * 300 - 40, width: 60, height: 80, background: '#f3ead4', border: '3px solid #2a2117', transform: 'rotate(-8deg)' }} />
  <Big at={4} t="TO 101ST AIRBORNE HEADQUARTERS" y={90} size={64} /></Paper>); };
S[64] = () => { const f = F(); const c = wf(64, 'crumples'); const t0 = wf(64, 'throws'); const k = ease(f, c, c + 16); const th = ease(f, t0 - 4, t0 + 16);
  const bx = 960 + th * 420, by = 430 - Math.sin(th * Math.PI) * 260 + th * 360;
  return (<Paper dark={0.35}>
    <div style={{ position: 'absolute', left: bx, top: by, transform: `translate(-50%,-50%) scale(${1 - 0.86 * k}) rotate(${k * 200 + th * 300}deg)`, opacity: 1 - lin(f, t0 + 14, t0 + 18) }}>
      <div style={{ width: 900, height: 600, background: 'linear-gradient(170deg,#f3ead4,#d9c9a2)', borderRadius: `${k * 50}%`, boxShadow: '0 20px 40px rgba(0,0,0,0.5)', padding: 50, boxSizing: 'border-box', fontFamily: TYPE, fontWeight: 700, fontSize: 36, color: '#2a2117' }}>TO THE U.S.A. COMMANDER OF THE ENCIRCLED TOWN OF BASTOGNE.{Array.from({ length: 7 }, (_, i) => <div key={i} style={{ height: 10, background: 'rgba(42,33,23,0.25)', marginTop: 26, width: `${90 - (i % 3) * 12}%` }} />)}</div>
    </div>
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: lin(f, t0 - 14, t0 - 4) }}><path d="M1300,760 L1460,760 L1440,960 L1320,960 Z" fill="#5a4a36" stroke="#2a2117" strokeWidth={6} />{[0, 1, 2, 3].map((i) => <line key={i} x1={1320 + i * 35} y1={770} x2={1330 + i * 32} y2={950} stroke="#3a2f22" strokeWidth={4} />)}</svg>
    <I.QuoteCard at={wf(64, 'mutters') + 2} text="Aw, nuts." by="McAULIFFE, ACCORDING TO THOSE IN THE ROOM" y={150} />
    <Big at={4} t="ACCORDING TO THOSE IN THE ROOM" y={960} size={40} color="#efe6d2" out={wf(64, 'mutters')} />
  </Paper>); };
S[65] = () => (<Paper><Box at={wf(65, 'formal') - 6} x={460} y={360} w={1000} t="A FORMAL DEMAND NEEDS A FORMAL REPLY" size={50} /></Paper>);
S[66] = () => { const f = F(); return (<Paper dark={0.3}><div style={{ position: 'absolute', left: 560, top: 240, width: 800, height: 560, background: 'linear-gradient(170deg,#f3ead4,#e2d3ae)', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
  <div style={{ position: 'absolute', left: 60, top: 70, width: 6, height: 60, background: '#2a2117', opacity: Math.floor(f / 8) % 2 }} /></div></Paper>); };
S[67] = () => { const f = F(); const n = wf(67, 'nuts'); return (<Shake hits={[n + 1]} amp={18}><Paper dark={0.3}>
  <div style={{ position: 'absolute', left: 460, top: 120, width: 1000, height: 820, background: 'linear-gradient(170deg,#f6efdc,#e2d3ae)', boxShadow: '0 24px 50px rgba(0,0,0,0.55)', transform: 'rotate(-1deg)', padding: '70px 80px', boxSizing: 'border-box', fontFamily: TYPE, fontWeight: 700, color: '#2a2117' }}>
    <div style={{ fontSize: 48 }}>{'To the German Commander:'.slice(0, Math.ceil(24 * lin(f, 0, 16)))}</div>
    <div style={{ fontSize: 160, letterSpacing: 0, whiteSpace: 'nowrap', textAlign: 'center', marginTop: 120, color: C.red, opacity: f >= n ? 1 : 0, transform: `scale(${1.6 - 0.6 * ease(f, n, n + 6)})` }}>N U T S !</div>
    <div style={{ fontSize: 48, textAlign: 'right', marginTop: 140, opacity: lin(f, wf(67, 'american') - 4, wf(67, 'american') + 4) }}>The American Commander</div>
  </div><I.Flash at={n} color="255,255,255" dur={8} /></Paper></Shake>); };
S[68] = () => { const f = F(); const h = wf(68, 'hands'); const q = wf(68, 'confused'); return (<AbsoluteFill><Scene2D pal={SNOW}>
  <GI x={360} y={1180} s={0.8} pose={f >= h ? 'lift' : 'stand'} /><Walker x={700} y={1180} s={0.8} flip still />
  {f >= h && <rect x={430 + 120 * ease(f, h, h + 20)} y={950} width={44} height={56} fill="#f3ead4" stroke="#6a5d48" strokeWidth={3} />}
  {f >= q && <text x={700} y={830} textAnchor="middle" fontFamily={HEAD} fontWeight={700} fontSize={150 * ease(f, q, q + 8)} fill={C.redHi}>?</text>}
  <Snow n={40} o={0.6} /></Scene2D>
  <I.Chips left items={[{ at: wf(68, 'harper') - 6, t: 'COL. JOSEPH HARPER' }, { at: wf(68, '327th') - 4, t: '327TH GLIDER INFANTRY' }, { at: wf(68, 'mean') - 4, t: '“WHAT DOES IT MEAN?”' }]} top={140} /></AbsoluteFill>); };
S[69] = () => (<Paper dark={0.35}><I.Verdict at={wf(69, 'plain') - 2} text="IN PLAIN ENGLISH: GO TO HELL." x={960} y={500} size={96} rot={-4} /></Paper>);
S[70] = () => (<Paper><Ring roads={-200} labels={-200} cut={-200} ring={-200} perim={-200} attacks={[{ deg: 30, at: 0, hold: 34 }, { deg: 120, at: 8, hold: 42 }, { deg: 200, at: 16, hold: 50 }, { deg: 290, at: 4, hold: 38 }]} />
  <Stamp text="THE RING HOLDS" at={wf(70, 'holds') - 4} x={960} y={120} size={90} rot={-4} color={C.blue} /></Paper>);

/* ───────────── PART 6 · THE SKY OPENS (71-77) ───────────── */
S[71] = () => { const f = F(); const c = 66; return (<AbsoluteFill><Scene2D pal={SNOW_SUN}>
  <rect x={0} y={640} width={1080} height={607} fill="#7f8996" opacity={0.7 - 0.5 * lin(f, 20, out(71))} />
  {[[260, 1150], [620, 1170]].map(([x, y], i) => <g key={i}><GI x={x} y={y + 40} s={0.85} pose="stand" flip={i === 1} /><Mound x={x} y={y + 40} w={290} /></g>)}
  <Snow n={30} o={0.5} /></Scene2D><DayStrip at={0} out={c} kicker="PART 6" title="THE SKY OPENS" sub="Saturday, 23 December 1944" /></AbsoluteFill>); };
S[72] = () => { const f = F(); return (<Scene2D pal={SNOW_SUN}>
  {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={i < 2 ? 300 - f * 6 - i * 100 : 800 + f * 6 + (i - 2) * 100} cy={720 + i * 30} rx={380} ry={80} fill="#c9ced4" opacity={0.9} filter="url(#soft2)" />)}
</Scene2D>); };
S[72] = ((Inner) => () => (<AbsoluteFill><Inner /><Big at={4} t="THE CLOUDS ARE BREAKING" y={140} size={96} color="#1d2a3a" /></AbsoluteFill>))(S[72]);
S[73] = I.one(73, 'p_airdrop_sky', () => <I.Chips items={[{ at: wf(73, 'transport') - 4, t: 'C-47 TRANSPORTS' }]} top={780} />);
S[74] = () => { const f = F(); return (<Scene2D pal={SNOW_SUN} label>
  {[0, 1, 2].map((i) => <C47 key={i} x={-200 + f * 5 + i * 260} y={700 + i * 26} s={0.42} />)}
  {Array.from({ length: 34 }, (_, i) => { const t0 = (hash01(i, 3) * 60) | 0; const k = Math.max(0, f - t0); return f < t0 ? null : <Chute key={i} x={60 + hash01(i, 1) * 960 + 10 * Math.sin(k / 12 + i)} y={700 + k * (1.6 + hash01(i, 2))} s={0.5 + hash01(i, 4) * 0.35} />; })}
</Scene2D>); };
S[74] = ((Inner) => () => (<AbsoluteFill><Inner /><Big at={wf(74, 'hundreds') - 4} t="HUNDREDS OF PARACHUTES" y={560} size={84} color="#f6ecd4" shadow /></AbsoluteFill>))(S[74]);
S[75] = I.two(75, 'p_airdrop_men', 'p_supply', 'ammunition', () => <I.Chips items={[{ at: wf(75, 'four') - 4, t: '4 OF THE NEXT 5 DAYS' }, { at: wf(75, 'ammunition') - 4, t: 'ABOVE ALL: AMMUNITION' }]} top={760} />);
S[76] = I.mk(76, (Fr) => { const c = Math.round(Fr * 0.5); const Air: React.FC = () => { const f = F(); return (<Scene2D pal={SNOW_SUN}>
  <Fighter x={1100 - f * 9} y={700 + f * 4} s={0.9} rot={18} /><Sherman x={640} y={1150} s={0.5} />
  <Explosion at={30} x={640} y={1110} s={0.8} /><Tracers x={1000 - 30 * 9} y={820} n={3} /></Scene2D>); };
  return (<><Win b={c + 10}><Shake hits={[30]} amp={14}><Air /></Shake></Win><Win a={c}><I.Shot id="p_panther" from={c} to={Fr} fadeIn={0} /><I.Dim /></Win>
    <I.Chips items={[{ at: wf(76, 'hunt') - 4, t: 'FIGHTER-BOMBERS RETURN' }]} top={140} /></>); });
S[77] = () => { const f = F(); return (<Scene2D pal={SNOW_SUN}>{[0, 1, 2, 3].map((i) => <Fighter key={i} x={-120 + f * 7 + (i % 2) * 90 - i * 40} y={760 + i * 36} s={0.55} />)}</Scene2D>); };
S[77] = ((Inner) => () => (<AbsoluteFill><Inner /><Big at={wf(77, 'side') - 8} t="THE SKY CHANGES SIDES" y={800} size={96} color="#1d2a3a" /></AbsoluteFill>))(S[77]);

/* ───────────── PART 7 · CHRISTMAS (78-92) ───────────── */
S[78] = () => (<Paper dark={0.25}><Day d={9} kicker="PART 7 · CHRISTMAS" out={out(78) + 14} at={0} /></Paper>);
S[79] = () => { const f = F(); return (<Scene2D pal={SNOW_NIGHT} stars><Searchlights /><Town y={1030} />{[0, 1, 2].map((i) => <Bomber key={i} x={1150 - f * 4 - i * 220} y={700 + i * 40} s={0.5} />)}<Tracers x={300} y={1030} n={6} /><Tracers x={760} y={1030} n={5} seed={9} /></Scene2D>); };
S[80] = () => { const f = F(); const b = wf(80, 'bombs'); return (<Shake hits={[b + 4, b + 18]} amp={20}><Scene2D pal={SNOW_NIGHT} stars>
  <Town y={1030} cross /><Explosion at={b + 4} x={520} y={960} s={1.1} /><Explosion at={b + 18} x={300} y={990} s={0.7} seed={4} />
  {f > b + 10 && <Fire x={520} y={980} s={1.1} />}<rect x={0} y={640} width={1080} height={607} fill="#ff7a2a" opacity={f > b + 4 ? 0.08 : 0} />
</Scene2D><Num at={wf(80, 'twentyone') - 2} to={21} x={1560} y={120} label="KILLED" size={170} color="#f6ecd4" dur={10} /></Shake>); };
S[81] = () => { const f = F(); return (<Paper dark={0.55}>
  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}><defs><radialGradient id="flame"><stop offset="0" stopColor="#fff1a8" /><stop offset="0.5" stopColor="#ff9a2e" /><stop offset="1" stopColor="#c8401a" stopOpacity="0" /></radialGradient></defs>
    <circle cx={480} cy={430} r={160} fill="#ffcf7a" opacity={0.16} /><rect x={455} y={470} width={50} height={190} fill="#efe6d2" /><ellipse cx={480} cy={440 - 4 * Math.sin(f / 4)} rx={20} ry={44 + 6 * Math.sin(f / 3)} fill="url(#flame)" /></svg>
  <Box at={wf(81, 'rene') - 8} x={800} y={300} w={900} h={200} t="RENÉE LEMAIRE" s="BELGIAN NURSE, FROM BASTOGNE" size={74} />
  <Box at={wf(81, 'volunteered') - 6} x={840} y={540} w={820} h={140} t="VOLUNTEERED TO CARE FOR U.S. WOUNDED" size={36} />
</Paper>); };
S[82] = () => (<Paper dark={0.2}><Men at={4} n={7} cols={7} x={560} y={460} gap={130} s={2} lostFrom={6} lostAt={wf(82, 'seventh') - 4} /><Big at={wf(82, 'six') - 4} t="CARRIED 6 SOLDIERS OUT" y={140} size={90} />
  <Big at={wf(82, 'seventh') - 4} t="DIED TRYING TO SAVE A 7TH" y={720} size={80} color={C.red} /><Big at={2} t="BY ONE ACCOUNT" y={890} size={40} /></Paper>);
S[83] = () => (<Paper><Box at={wf(83, 'augusta') - 8} x={220} y={260} w={760} h={200} t="AUGUSTA CHIWY" s="VOLUNTEER NURSE · SURVIVED" size={74} /><Box at={wf(83, '2011') - 6} x={1000} y={520} w={720} h={170} t="2011" s="HONORED BY THE UNITED STATES" red size={80} /></Paper>);
S[84] = I.mk(84, () => { const c = wf(84, 'germans') - 4; return (<><Win b={c + 10}><Paper dark={0.25}><Day d={10} kicker="CHRISTMAS" out={c + 10} at={0} /></Paper></Win>
  <Win a={c}><Paper><Ring roads={-200} labels={-200} cut={-200} ring={-200} perim={-200} attacks={[{ deg: 250, at: c + 8 }, { deg: 290, at: c + 16 }, { deg: 220, at: c + 24 }]} /><Big at={c + 4} t="THE BIGGEST ASSAULT YET · FROM THE WEST" y={70} size={60} color={C.red} /></Paper></Win></>); });
S[85] = () => (<Shake hits={[wf(85, 'break') + 6]} amp={16}><Paper><Ring roads={-200} labels={-200} cut={-200} ring={-200} perim={-200} attacks={[{ deg: 250, at: -40 }, { deg: 290, at: wf(85, 'break') - 20, pen: true }, { deg: 220, at: -30 }]} /><Stamp text="BREAKTHROUGH" at={wf(85, 'break') + 2} x={400} y={180} size={80} rot={-6} /></Paper></Shake>);
S[86] = () => (<Paper><Ring roads={-200} labels={-200} cut={-200} ring={-200} perim={-200} attacks={[{ deg: 250, at: -40, hold: wf(86, 'hold') }, { deg: 290, at: -60, pen: true, hold: wf(86, 'destroyed') - 4 }, { deg: 220, at: -30, hold: wf(86, 'hold') + 10 }]} tank={{ deg: 290, at: wf(86, 'destroyers') - 10 }} />
  <I.Chips items={[{ at: wf(86, 'glider') - 4, t: 'GLIDER INFANTRY HOLD' }, { at: wf(86, 'destroyed') - 4, t: 'PANZERS DESTROYED' }]} top={800} /></Paper>);
S[87] = () => (<Paper><Ring roads={-200} labels={-200} cut={-200} ring={-200} perim={-200} /><Stamp text="LINE CLOSED" at={wf(87, 'closed') - 4} x={960} y={130} size={90} rot={-4} color={C.blue} /></Paper>);
S[88] = () => (<AbsoluteFill><I.PhotoBg src={A('letter.jpg')} /><Pr img="letter.jpg" at={wf(88, 'message') - 10} x={1000} y={40} w={620} h={860} rot={2} label="McAULIFFE'S CHRISTMAS MESSAGE" pos="50% 20%" />
  <I.Chips left items={[{ at: wf(88, 'every') - 4, t: 'TO EVERY MAN IN BASTOGNE' }, { at: wf(88, 'christmas') - 2, t: '24 DECEMBER 1944' }]} top={360} /><Credit light t="REAL DOCUMENT · U.S. ARMY" /></AbsoluteFill>);
S[89] = () => (<AbsoluteFill><I.PhotoBg src={A('letter.jpg')} /><I.QuoteCard at={2} text="What's merry about all this, you ask? We're fighting - it's cold - we aren't home." by="McAULIFFE, CHRISTMAS MESSAGE, 24 DEC 1944" y={300} /></AbsoluteFill>);
S[90] = () => (<AbsoluteFill><I.PhotoBg src={A('letter.jpg')} /><I.QuoteCard at={2} text="We have stopped cold everything that has been thrown at us from the North, East, South and West." by="McAULIFFE, CHRISTMAS MESSAGE, 24 DEC 1944" y={280} /></AbsoluteFill>);
S[91] = () => { const f = F(); const z = 1 + 1.2 * ease(f, wf(91, 'demand') - 6, wf(91, 'reply') + 10); return (<AbsoluteFill style={{ background: '#0b0805' }}>
  <Img src={staticFile(A('letter.jpg'))} style={{ position: 'absolute', left: 560, top: -40, width: 800, height: 1150, objectFit: 'cover', transform: `scale(${z})`, transformOrigin: '46% 80%', filter: 'sepia(0.3) contrast(1.1)' }} />
  <I.Chips items={[{ at: wf(91, 'demand') - 4, t: 'THE GERMAN DEMAND' }, { at: wf(91, 'reply') - 4, t: '...AND THE ONE-WORD REPLY' }]} top={300} /><Credit light t="McAULIFFE'S CHRISTMAS MESSAGE · REAL DOCUMENT · U.S. ARMY" /></AbsoluteFill>); };
S[92] = I.one(92, 'p_xmas', () => <I.Chips items={[{ at: wf(92, 'heintz') - 4, t: 'HEINTZ BARRACKS, BASTOGNE' }, { at: wf(92, 'surrounded') - 4, t: 'STILL SURROUNDED' }]} top={780} />);

/* ───────────── PART 8 · THE RELIEF (93-102) ───────────── */
S[93] = () => { const c = out(93) + 14; return (<Paper><AMap at={-60}>{(P) => (<><Pin p={geo(P, 'bastogne')} label="Bastogne" at={-20} /><Arrow a={P(5.81, 49.66)} b={P(5.72, 49.95)} at={20} color={C.blue} w={22} /></>)}</AMap><DayStrip at={0} out={c} kicker="PART 8" title="HELP FROM THE SOUTH" /></Paper>); };
S[94] = () => (<Paper><FMap at={-200}>{(P) => (<><Pin p={geo(P, 'verdun')} label="Verdun" at={wf(94, 'verdun') - 6} /><Pin p={geo(P, 'bastogne')} label="Bastogne" at={-20} /></>)}</FMap>
  <Calendar at={wf(94, '19th') - 6} x={140} y={120} day="19" month="DECEMBER" year="1944" />
  <Ph img="eisenhower.jpg" at={wf(94, 'eisenhower') - 8} x={1340} y={160} w={380} h={500} rot={3} caption="EISENHOWER" credit="U.S. ARMY" seed={14} />
  <Box at={wf(94, 'patton') - 4} x={1220} y={760} w={560} h={130} t="→ GEN. GEORGE PATTON" size={40} /></Paper>);
S[95] = () => (<Paper><FMap at={-200}>{(P) => (<><Pin p={geo(P, 'bastogne')} label="Bastogne" at={-20} /><Pin p={P(6.95, 49.23)} label="Third Army (Saar front)" at={0} color={C.blue} />
  <Route pts={[P(6.95, 49.23), P(5.95, 49.5)]} at={wf(95, 'north') - 6} dur={30} color={C.blue} width={16} bend={-80} /><Route pts={[P(5.95, 49.5), P(5.73, 49.95)]} at={wf(95, 'attack') - 4} dur={20} color={C.blue} width={16} /></>)}</FMap>
  <Big at={wf(95, 'long') - 4} t="HOW LONG?" y={820} size={120} color={C.red} /></Paper>);
S[96] = () => (<Paper><Big at={wf(96, 'disbelief') - 6} t="TO THE DISBELIEF OF THE OTHER GENERALS" y={90} size={56} /><Num at={wf(96, 'two') - 4} to={2} x={560} y={320} label="DIVISIONS" size={260} color={C.blue} dur={8} /><Num at={wf(96, 'fortyeight') - 4} to={48} x={1360} y={320} label="HOURS" size={260} color={C.red} dur={16} /></Paper>);
S[97] = () => (<Paper><Doc at={2} x={520} y={160} w={880} head="THIRD ARMY" sub="PLANS FOR THE ATTACK NORTH" ruled={6} stamp={{ at: wf(97, 'plans') - 2, t: 'ALREADY ORDERED', color: C.blue }} /></Paper>);
S[98] = () => { const f = F(); return (<Shake hits={[40, 110]} amp={8}><Scene2D pal={SNOW} camX={f * 3} road>
  <Sherman x={700} y={1170} s={0.42} wob={0.3} /><Sherman x={250} y={1150} s={0.34} wob={0.3} />
  {[0, 1, 2].map((i) => <GI key={i} x={460 + i * 70} y={1180} s={0.55} pose="walk" phase={i} />)}
  <Explosion at={40} x={900} y={1010} s={0.5} /><Explosion at={110} x={120} y={1000} s={0.45} seed={6} /><Snow n={80} /></Scene2D>
  <I.Chips items={[{ at: wf(98, '4th') - 4, t: '4TH ARMORED DIVISION' }, { at: wf(98, 'village') - 4, t: 'VILLAGE BY VILLAGE' }]} top={140} /></Shake>); };
S[99] = () => (<Paper dark={0.25}><Day d={11} kicker="THE RELIEF" out={out(99) + 14} at={0} /></Paper>);
S[100] = I.mk(100, (Fr) => { const c = wf(100, 'cobra') - 4; return (<><Win b={c + 10}><Paper><AMap at={-200} zoom={{ s: 2.6, x: 1040, y: 600, at: 0, dur: 40 }}>{(P) => (<><Pin p={geo(P, 'bastogne')} label="Bastogne" at={-20} size={26} /><Pin p={geo(P, 'assenois')} label="Assenois" at={6} size={22} color={C.blue} /><Route pts={[P(5.66, 49.9), geo(P, 'assenois'), P(5.70, 49.99)]} at={8} dur={40} color={C.blue} width={8} /></>)}</AMap>
    <ClockStamp at={wf(100, 'five') - 6} t="≈ 4:50 PM" label="26 DECEMBER" x={100} y={110} /></Paper></Win>
    <I.Shot id="p_cobraking" from={c} to={Fr} /><I.Dim /><I.Chips items={[{ at: c + 6, t: 'COBRA KING' }, { at: wf(100, 'southwest') - 4, t: 'SOUTHWEST OF BASTOGNE' }]} top={780} /></>); });
S[101] = I.one(101, 'p_cobraking', () => <I.Verdict at={wf(101, 'first') - 2} text="FIRST IN" x={1500} y={260} size={90} rot={-6} color={C.blue} />, 0);
S[102] = () => (<Paper><Ring roads={-200} labels={-200} cut={-200} ring={-200} perim={-200} relief={wf(102, 'broken') - 10} /><Stamp text="THE SIEGE IS OVER" at={wf(102, 'siege') - 4} x={960} y={120} size={84} rot={-4} color={C.blue} /></Paper>);

/* ───────────── PART 9 · THE ARGUMENT (103-112) ───────────── */
S[103] = () => (<AbsoluteFill><I.PhotoBg src={A('patton_mcauliffe.jpg')} /><Pr img="patton_mcauliffe.jpg" at={-10} x={1060} y={130} w={640} h={540} rot={2} label="PATTON DECORATES McAULIFFE" pos="50% 40%" />
  <DayStrip at={0} out={out(103) + 14} kicker="PART 9" title="DID PATTON SAVE BASTOGNE?" /><Credit light t="U.S. ARMY PHOTO" /></AbsoluteFill>);
S[104] = () => (<Paper><Big at={-20} t="DID PATTON SAVE BASTOGNE?" y={70} size={74} /><Box at={wf(104, 'men') - 6} x={180} y={280} w={720} h={210} t="THE PARATROOPERS" s="WE NEVER NEEDED RESCUING" size={60} /><Box at={wf(104, 'argument') - 4} x={1020} y={280} w={720} h={210} t="THE TANKERS" s="WE BROKE THE RING" red size={60} /></Paper>);
S[105] = () => (<Paper><Big at={-20} t="DID PATTON SAVE BASTOGNE?" y={70} size={74} /><Box at={-30} x={180} y={280} w={720} h={210} t="THE PARATROOPERS" s="WE NEVER NEEDED RESCUING" size={60} /><Box at={-30} x={1020} y={280} w={720} h={210} t="THE TANKERS" s="WE BROKE THE RING" red size={60} />
  <Box at={wf(105, 'held') - 4} x={180} y={560} w={720} h={140} t="✓ THEY HELD THE TOWN" size={46} /><Box at={wf(105, 'opened') - 4} x={1020} y={560} w={720} h={140} t="✓ THE TANKS OPENED THE ROAD" size={46} /></Paper>);
S[106] = I.one(106, 'p_inftanks', () => <I.Chips items={[{ at: wf(106, 'mcauliffe') - 4, t: 'McAULIFFE:' }, { at: wf(106, '10th') - 4, t: '10TH ARMORED, INSIDE THE RING' }, { at: wf(106, 'credit') - 6, t: 'NEVER GIVEN ENOUGH CREDIT' }]} top={700} />);
S[107] = I.one(107, 'p_houff', () => (<><Snow n={50} o={0.6} /><Calendar at={wf(107, 'january') - 6} x={1440} y={120} day="25" month="JANUARY" year="1945" /><I.Chips left items={[{ at: wf(107, 'weeks') - 4, t: 'THE FIGHTING GOES ON FOR WEEKS' }, { at: wf(107, 'end') - 4, t: 'THE BULGE ENDS' }]} top={760} /></>));
S[108] = () => (<Paper><FMap at={-200}>{(P) => <Line pts={BULGE.map(([a, b]) => P(a, b))} at={-20} color={C.redHi} w={7} fill="rgba(192,57,43,0.28)" label="THE BULGE" lp={P(4.55, 50.55)} />}</FMap>
  <Stamp text="LARGEST & BLOODIEST" at={wf(108, 'largest') - 4} x={620} y={830} size={70} rot={-5} /><Big at={wf(108, 'united') - 4} t="U.S. BATTLE OF WORLD WAR II" x={1050} y={800} size={56} color={C.red} /></Paper>);
S[109] = () => (<Paper dark={0.15}><Big at={2} t="101ST AIRBORNE · 19 DEC 1944 – 6 JAN 1945" y={70} size={60} />
  <Num at={wf(109, 'fortyone') - 10} to={341} x={400} y={330} label="KILLED" size={170} color={C.red} /><Num at={wf(109, 'ninetyone') - 10} to={1691} x={960} y={330} label="WOUNDED" size={170} /><Num at={wf(109, 'sixteen', 1) - 10} to={516} x={1520} y={330} label="MISSING" size={170} color="#5a534a" />
  <Credit t="SOURCE: 101ST AIRBORNE DIVISION CASUALTY FIGURES, AS CITED ON WIKIPEDIA (SIEGE OF BASTOGNE)" /></Paper>);
S[110] = () => (<Paper><FMap at={-200}>{(P) => (<><Line pts={MEUSE.map(([a, b]) => P(a, b))} at={-60} color="#3d6e9e" w={9} label="R. MEUSE" lp={P(4.0, 49.95)} /><Line pts={BULGE.map(([a, b]) => P(a, b))} at={-60} color={C.redHi} w={7} fill="rgba(192,57,43,0.25)" />
  {(() => { const [x, y] = P(5.01, 50.23); return <g transform={`translate(${x},${y})`} opacity={lin(F(), wf(110, 'never') - 4, wf(110, 'never') + 4)}><path d="M-40,-40 L40,40 M40,-40 L-40,40" stroke="#2a2117" strokeWidth={14} strokeLinecap="round" /></g>; })()}</>)}</FMap>
  <I.Chips items={[{ at: wf(110, 'time') - 4, t: 'OUT OF TIME' }, { at: wf(110, 'fuel') - 4, t: 'OUT OF FUEL' }, { at: wf(110, 'roads') - 4, t: 'OUT OF ROADS' }]} top={640} /></Paper>);
S[111] = I.one(111, 'p_wiltz', () => (<><Snow /><Big at={wf(111, 'battered') - 4} t="THE BATTERED BASTARDS OF BASTOGNE" y={820} size={80} color="#f6ecd4" shadow /></>));
S[112] = () => (<AbsoluteFill><I.PhotoBg src={A('mcauliffe.jpg')} /><Pr img="mcauliffe.jpg" at={-10} x={260} y={90} w={600} h={720} rot={-2} label="GEN. ANTHONY “NUTS” McAULIFFE" pos="50% 22%" />
  <I.Verdict at={wf(112, 'nuts') - 2} text="“NUTS”" x={1360} y={450} size={150} rot={-6} /><Credit light t="U.S. ARMY PORTRAIT" /></AbsoluteFill>);

/* ───────────── ENDING (113-116) ───────────── */
S[113] = () => { const f = F(); return (<AbsoluteFill><Scene2D pal={SNOW_SUN}>
  <Town y={1000} color="#7d8790" />
  <rect x={340} y={1060} width={400} height={70} fill="#b9b3a6" stroke="#6e6a5e" strokeWidth={4} /><Sherman x={540} y={1062} s={0.5} />
  <Snow n={30} o={0.5} /></Scene2D>
  <I.Chips items={[{ at: wf(113, 'sherman') - 4, t: 'A SHERMAN IN THE MAIN SQUARE' }, { at: wf(113, 'named') - 4, t: 'PLACE McAULIFFE' }]} top={140} />{void f}</AbsoluteFill>); };
S[114] = () => { const f = F(); const t = Math.max(0, 7200 - Math.floor(lin(f, 4, out(114)) * 300)); return (<Paper dark={0.6}><Ring dark roads={-200} labels={-200} cut={-200} ring={-200} perim={-200} />
  <ClockStamp at={2} t={`${Math.floor(t / 3600)}:${String(Math.floor((t % 3600) / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`} label="TO ANSWER" x={90} y={90} /></Paper>); };
S[115] = () => { const f = F(); const n = wf(115, 'word'); return (<AbsoluteFill style={{ background: '#0d0b09' }}>
  <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontFamily: TYPE, fontWeight: 700, fontSize: 280, letterSpacing: 40, color: '#f3ead4', opacity: f >= n ? 1 : 0, transform: `scale(${1.3 - 0.3 * ease(f, n, n + 8)})` }}>NUTS!</div></AbsoluteFill>); };
S[116] = () => { const f = F(); return (<Paper dark={0.2}>
  <div style={{ position: 'absolute', left: 120, top: 250, width: 920, height: 518, border: '6px dashed rgba(42,33,23,0.45)', borderRadius: 12, opacity: lin(f, 10, 20) }} />
  <Big at={10} t="WATCH NEXT" y={150} size={70} x={120} color={C.red} />
  <div style={{ position: 'absolute', left: 120, top: 800, width: 920, fontFamily: HEAD, fontWeight: 700, fontSize: 54, color: '#2a2117', opacity: lin(f, 16, 26) }}>THE GHOST ARMY: RUBBER TANKS</div>
  <div style={{ position: 'absolute', left: 1330, top: 330, width: 360, height: 360, borderRadius: '50%', border: '6px dashed rgba(42,33,23,0.45)', opacity: lin(f, 20, 30) }} />
  <div style={{ position: 'absolute', left: 1240, top: 740, width: 540, textAlign: 'center', fontFamily: TYPE, fontWeight: 700, fontSize: 34, letterSpacing: 4, color: '#2a2117', opacity: lin(f, 24, 34) }}>BURIED CHRONICLES</div>
  <div style={{ position: 'absolute', left: 60, right: 60, bottom: 40, textAlign: 'center', fontFamily: TYPE, fontSize: 21, letterSpacing: 2, color: 'rgba(42,33,23,0.78)', opacity: lin(f, 30, 40) }}>SOURCES: WIKIPEDIA (SIEGE OF BASTOGNE · BATTLE OF THE BULGE · ANTHONY McAULIFFE · RENÉE LEMAIRE) · U.S. ARMY CENTER OF MILITARY HISTORY · PHOTOS: U.S. ARMY / NARA (PUBLIC DOMAIN) · MUSIC: ORIGINAL SCORE</div>
</Paper>); };

/** Section badge (top-right) per scene, hidden while a chapter strip is on screen. */
const SECT: [number, number, string][] = [[9, 18, 'SEVEN ROADS'], [20, 28, 'DAY 1 · 16 DEC'], [30, 35, 'DAY 2 · 17 DEC'], [37, 40, 'DAY 4 · 19 DEC'], [41, 43, '20 – 21 DEC'], [45, 55, 'INSIDE THE RING'],
  [57, 70, 'DAY 7 · 22 DEC'], [72, 77, 'DAY 8 · 23 DEC'], [79, 83, 'DAY 9 · 24 DEC'], [85, 92, 'DAY 10 · 25 DEC'], [94, 98, 'THE RELIEF'], [100, 102, 'DAY 11 · 26 DEC'], [104, 112, 'AFTERMATH']];
export const SECTION = (n: number) => SECT.find(([a, b]) => n >= a && n <= b)?.[2] ?? null;
export const CHAPTER_OUT: Record<number, () => number> = {};
export const SCENE_COMPS = Array.from({ length: 116 }, (_, i) => OVR[i + 1] ?? S[i + 1]);
void fr; void Truck; void GI; void Fire;
