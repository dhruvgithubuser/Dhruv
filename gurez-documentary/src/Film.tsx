import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Assets, Ctx, H, W, reset, seg, win } from './engine/core';
import { Meta } from './engine/ParchmentMap';
import { Title, Counter } from './engine/KineticTypography';
import { CAPTIONS, SCENES, SceneName, lineEnd, w } from './timeline';
import { himalaya } from './scenes/himalaya'; import { map } from './scenes/map'; import { reliefScene } from './scenes/relief'; import { village } from './scenes/village'; import { face, wallShot } from './scenes/avalanche'; import { army, boy, count, end, signal, silence, DAY0, DAYLEN } from './scenes/aftermath';
const IMG: Record<string, string> = { fog: 'plates/fog.png', grain: 'plates/grain.png', far: 'plates/far.png', mid: 'plates/mid.png', near: 'plates/near.png', face: 'plates/face.png', tulail_h: 'geo/tulail_h.png', ...Object.fromEntries([...Array(10)].map((_, i) => ['puff' + i, `plates/puff${i}.png`])), ...Object.fromEntries(['india', 'jk', 'band', 'gurez', 'tulail'].map((k) => ['map_' + k, `geo/${k}.jpg`])) };
let loaded: Promise<{ A: Assets; M: Meta }> | null = null;
const load = () => (loaded ??= (async () => {
  const A: Assets = {}, M: Meta = {} as Meta;
  const font = async (n: string, f: string, d: FontFaceDescriptors = {}) => { const x = new FontFace(n, `url(${staticFile('fonts/' + f + '.woff2')})`, d); await x.load(); document.fonts.add(x); };
  await Promise.all([...Object.entries(IMG).map(async ([k, s]) => { const i = new Image(); i.src = staticFile(s); await i.decode(); A[k] = i; }), ...['india', 'jk', 'band', 'gurez', 'tulail'].map(async (k) => { M[k] = await (await fetch(staticFile(`geo/${k}.json`))).json(); }),
    font('Anton', 'anton-latin-400-normal'), font('Barlow', 'barlow-condensed-latin-700-normal', { weight: '700' }), font('Barlow', 'barlow-condensed-latin-600-normal', { weight: '600' }), font('IM Fell', 'im-fell-english-latin-400-normal'), font('IM Fell', 'im-fell-english-latin-400-italic', { style: 'italic' }), font('Newsreader', 'newsreader-latin-400-italic', { style: 'italic' })]);
  return { A, M };
})());
const DRAW: Record<SceneName, (c: Ctx, A: Assets, M: Meta, t: number) => void> = { himalaya: (c, A, _m, t) => himalaya(c, A, t), map, relief: reliefScene, village: (c, A, _m, t) => village(c, A, t), face: (c, A, _m, t) => face(c, A, t), wall: (c, A, _m, t) => wallShot(c, A, t), silence: (c, A, _m, t) => silence(c, A, t), signal: (c, A, _m, t) => signal(c, A, t), army: (c, A, _m, t) => army(c, A, t), count: (c, A, _m, t) => count(c, A, t), boy: (c, A, _m, t) => boy(c, A, t), end: (c, A, _m, t) => end(c, A, t) };
/** which scene owns the frame; overlaps are hand-offs under white/fog/scroll */
const active = (t: number): SceneName[] => t < 6.05 ? ['himalaya'] : t < 6.95 ? ['himalaya', 'map'] : t < 15.3 ? ['map'] : t < 19.75 ? ['relief'] : t < 30.15 ? ['village'] : t < 39.72 ? ['face'] : t < 46.45 ? ['wall'] : t < 53.55 ? ['silence'] : t < 58.8 ? ['signal'] : t < 65.45 ? ['army'] : t < 72.85 ? ['count'] : t < 76.25 ? ['boy'] : ['end'];
const Stage: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps, ref = useRef<HTMLCanvasElement>(null), [D, setD] = useState<{ A: Assets; M: Meta } | null>(null), [h] = useState(() => delayRender('assets', { timeoutInMilliseconds: 120000 }));
  useEffect(() => { load().then((d) => { setD(d); }).catch((e) => { throw e; }); }, []);
  useLayoutEffect(() => {
    if (!D || !ref.current) return; const c = ref.current.getContext('2d')!; reset(c); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); for (const s of active(t)) { reset(c); DRAW[s](c, D.A, D.M, t); }
    reset(c); // finishing: dip between village night and the dawn face, film grain, lens vignette
    const dip = win(t, 29.85, 30.5, 0.28, 0.35); if (dip > 0) { c.globalAlpha = dip; c.fillStyle = '#060b18'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    const g = c.createRadialGradient(W / 2, H / 2, 700, W / 2, H / 2, 1250); g.addColorStop(0, 'rgba(4,10,24,0)'); g.addColorStop(1, 'rgba(4,10,24,.42)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'overlay'; c.globalAlpha = 0.10; const gx = (f * 137) % 512, gy = (f * 211) % 512; for (let x = -gx; x < W; x += 512) for (let y = -gy; y < H; y += 512) c.drawImage(D.A.grain, x, y); reset(c); continueRender(h);
  }, [D, f]);
  return <canvas ref={ref} width={W} height={H} style={{ position: 'absolute', width: W, height: H }} />;
};
const Captions: React.FC = () => { const t = useCurrentFrame() / 30, c = CAPTIONS.find((k) => t >= k.a && t < k.b); if (!c) return null; const u = seg(t, c.a, c.a + 0.14); return <div style={{ position: 'absolute', left: 60, right: 60, bottom: 292, textAlign: 'center', opacity: u, transform: `translateY(${(1 - u) * 14}px)` }}><span style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 50, lineHeight: 1.25, color: '#fff', background: 'rgba(8,14,28,.72)', padding: '6px 22px 9px', boxDecorationBreak: 'clone', borderRadius: 6 }}>{c.text}</span></div>; };
const AM = '#ffc06a', RED = '#ff6a47';
const DayTicker: React.FC = () => { const t = useCurrentFrame() / 30, a = win(t, DAY0 - 0.1, 53.6, 0.3); if (a <= 0) return null; const d = Math.min(4, Math.max(0, (t - DAY0) / DAYLEN)), i = Math.floor(d + 0.001), N = ['SUN 27', 'MON 28', 'TUE 29', 'WED 30', 'THU 31']; return <div style={{ position: 'absolute', left: 70, right: 70, top: 250, opacity: a, filter: 'drop-shadow(0 3px 18px rgba(14,26,52,.55))' }}><div style={{ display: 'flex', alignItems: 'flex-end', gap: 26 }}><Counter v={Math.min(4, Math.ceil(d - 0.001))} size={330} color="#fff" /><span style={{ fontFamily: 'Anton', fontSize: 128, color: '#fff', lineHeight: 1, paddingBottom: 58 }}>{d > 0.001 && d <= 1.001 ? 'DAY' : 'DAYS'}</span></div><div style={{ position: 'relative', height: 90, marginTop: 6 }}><div style={{ position: 'absolute', top: 12, left: 0, right: 0, height: 5, background: 'rgba(255,255,255,.45)' }} /><div style={{ position: 'absolute', top: 12, left: 0, width: `${(d / 4) * 100}%`, height: 5, background: RED }} />{N.map((n, k) => <div key={n} style={{ position: 'absolute', left: `${k * 25}%`, transform: `translateX(${k === 0 ? 0 : k === 4 ? -100 : -50}%)`, top: 0, textAlign: k === 0 ? 'left' : k === 4 ? 'right' : 'center', fontFamily: 'Barlow', fontWeight: 700, whiteSpace: 'nowrap', fontSize: 38, color: '#fff', opacity: k <= i ? 1 : 0.6 }}><div style={{ width: 28, height: 28, borderRadius: 14, background: k <= i ? RED : '#dfe7f1', border: '4px solid #fff', margin: k === 0 ? 0 : k === 4 ? '0 0 0 auto' : '0 auto', boxSizing: 'border-box' }} /><div style={{ marginTop: 10 }}>{n}</div></div>)}</div></div>; };
const Count: React.FC = () => { const t = useCurrentFrame() / 30, a = win(t, w(11, 2) - 0.1, 72.5, 0.35, 0.3); if (a <= 0) return null; const R = [[107, 'RESCUED', w(11, 4), 0.75, AM], [30, 'BODIES RECOVERED', w(11, 6), 0.5, '#eef3fa'], [26, 'STILL MISSING', w(11, 9), 0.45, RED]] as const; return <div style={{ position: 'absolute', left: 90, right: 90, top: 196, opacity: a }}><div style={{ fontFamily: 'Barlow', fontWeight: 700, fontSize: 38, color: '#a9bad6', letterSpacing: '.08em' }}>ABOUT 163 PEOPLE IN THE AREA</div><div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>{R.map(([n, l, s, d, c]) => { const u = seg(t, s - 0.05, s + d), o = seg(t, s - 0.1, s + 0.15); return <div key={l} style={{ opacity: o, transform: `translateY(${(1 - o) * 30}px)`, width: l === 'RESCUED' ? 290 : 300 }}><div style={{ lineHeight: 1 }}><Counter v={n * u} size={190} color={c} /></div><div style={{ fontFamily: 'Barlow', fontWeight: 700, fontSize: 36, color: c, lineHeight: 1.05, marginTop: 6 }}>{l}</div></div>; })}</div></div>; };
const Note: React.FC<{ a: number; b: number; children: React.ReactNode; y?: number }> = ({ a, b, children, y = 1716 }) => { const t = useCurrentFrame() / 30, o = win(t, a, b, 0.3); return o > 0 ? <div style={{ position: 'absolute', left: 70, right: 70, top: y, opacity: o * 0.92, textAlign: 'center', fontFamily: 'Barlow', fontWeight: 600, fontSize: 30, lineHeight: 1.25, color: '#fff', textShadow: '0 1px 8px rgba(0,10,30,.9), 0 0 3px rgba(0,10,30,.8)' }}>{children}</div> : null; };
export const Film: React.FC<{ audio?: boolean }> = ({ audio = true }) => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Stage />
    <Title t0={w(0, 0) - 0.05} t1={5.7} y={270} lines={[{ s: 'THE', size: 84, style: 'blur', track: 0.3 }, { s: 'HIMALAYAS', size: 212, at: w(0, 3) - w(0, 0) }]} />
    <Title t0={w(3, 0)} t1={w(3, 4)} y={250} lines={[{ s: '15 FEET', size: 158, style: 'slam', at: 0.1 }, { s: 'OF SNOW', size: 104, at: w(3, 3) - w(3, 0) }]} x={556} />
    <Title t0={w(3, 4) - 0.06} t1={w(3, 6) - 0.05} y={250} lines={[{ s: 'NO ROAD', size: 232, style: 'wipe' }]} />
    <Title t0={w(3, 6) - 0.06} t1={23.55} y={250} lines={[{ s: 'NO NETWORK', size: 200, style: 'wipe' }]} />
    <Title t0={w(4, 4)} t1={w(4, 7) + 0.12} y={196} align="center" lines={[{ s: 'AWAKE ALL NIGHT', size: 122, style: 'track', track: 0.01 }]} />
    <Title t0={w(4, 8) - 0.05} t1={w(4, 12) + 0.2} y={330} lines={[{ s: 'SHOES ON.', size: 196 }, { s: 'READY TO RUN.', size: 148, at: w(4, 10) - w(4, 8), color: AM }]} />
    <Title t0={w(4, 15)} t1={30.1} y={330} align="center" lines={[{ s: 'NOWHERE TO GO', size: 142, style: 'blur' }]} />
    <Title t0={30.5} t1={34.1} y={250} lines={[{ s: 'SUNDAY', size: 110, color: AM }, { s: '27 DECEMBER', size: 176, at: w(5, 1) - 30.5 }, { s: 'AROUND 7:30 AM', size: 92, at: w(5, 3) - 30.5, style: 'wipe' }]} />
    <Title t0={w(6, 0) - 0.02} t1={38.2} y={230} lines={[{ s: 'THE', size: 120, style: 'slam' }, { s: 'MOUNTAIN', size: 214, style: 'slam', at: w(6, 1) - w(6, 0) }, { s: 'MOVED', size: 300, style: 'slam', at: w(6, 2) - w(6, 0) }]} />
    <Title t0={w(7, 0)} t1={w(7, 4) - 0.1} y={250} lines={[{ s: 'HOUSE', size: 210, style: 'slam', at: 0.08 }, { s: 'AFTER HOUSE', size: 176, style: 'slam', at: w(7, 2) - w(7, 0) }]} />
    <Title t0={w(7, 4) - 0.02} t1={46.0} y={230} lines={[{ s: '71', size: 420, style: 'slam', at: 0.1, color: '#fff', lh: 0.98 }, { s: 'PEOPLE INSIDE', size: 128, at: 0.4 }, { s: 'by one local account', size: 58, font: 'Newsreader', italic: true, style: 'plain', at: w(7, 7) - w(7, 4) }]} />
    <Title t0={w(8, 1) - 0.1} t1={DAY0 - 0.25} y={1290} align="center" shadow={false} lines={[{ s: 'silence', size: 120, font: 'Newsreader', italic: true, style: 'track', track: 0.12, color: '#33465f' }]} />
    <DayTicker />
    <Title t0={53.95} t1={w(9, 9) - 0.1} y={250} lines={[{ s: 'THURSDAY', size: 88, color: AM }, { s: '31 DECEMBER', size: 168, at: 0.12 }, { s: 'Abdul Qayoom, from the next village', size: 58, font: 'Newsreader', italic: true, style: 'plain', at: w(9, 3) - 53.95 }]} />
    <Title t0={w(9, 11) - 0.05} t1={58.7} y={250} lines={[{ s: 'A SIGNAL', size: 230, style: 'track', track: 0.01, color: AM }]} />
    <Title t0={w(10, 2)} t1={w(10, 5) - 0.15} y={280} lines={[{ s: 'GROUNDED', size: 226, style: 'slam', at: 0.1 }]} />
    <Title t0={w(10, 5)} t1={w(10, 9) - 0.05} y={250} lines={[{ s: 'SO THE ARMY', size: 120 }, { s: 'WALKED', size: 300, at: w(10, 8) - w(10, 5) }]} />
    <Title t0={w(10, 9) - 0.05} t1={65.3} y={250} lines={[{ s: '8 TEAMS', size: 190, style: 'wipe' }, { s: '10 HOURS', size: 190, style: 'wipe', at: w(10, 11) - w(10, 9), color: AM }, { s: 'THROUGH THE NIGHT', size: 96, style: 'track', at: w(10, 13) - w(10, 9) }]} />
    <Count />
    <Title t0={73.1} t1={76.1} y={270} align="center" lines={[{ s: 'AMONG THE LIVING', size: 76, style: 'track', track: 0.1 }, { s: 'A SIX-YEAR-OLD BOY', size: 116, at: w(12, 3) - 73.1, color: '#ffe0b0' }]} />
    <Title t0={w(13, 0)} t1={79.75} y={270} lines={[{ s: 'THE SEARCH', size: 196 }, { s: 'GOES ON', size: 196, at: w(13, 2) - w(13, 0), color: AM }]} />
    <Title t0={80.5} t1={85.3} y={500} align="center" lines={[{ s: 'GUREZ', size: 330, style: 'track', track: 0.06 }, { s: 'Gund Gul Sheikh, Tulail Valley', size: 62, font: 'Newsreader', italic: true, style: 'plain', at: 0.6 }, { s: '27 December 2026', size: 62, font: 'Newsreader', italic: true, style: 'plain', at: 0.8 }]} />
    <Note a={33.0} b={46.2}>Illustrated reconstruction. Not the actual slope or path.</Note>
    <Note a={w(11, 2)} b={72.5}>Source: Indian Army (Chinar Corps), 1 Jan 2027. Police count: 31 dead, 25 missing.<br />Officials have said the toll may rise.</Note>
    <Note a={9} b={18.9} y={1690}>India and J&amp;K outlines: Datameet, after Survey of India.<br />District, roads, rivers: OpenStreetMap, Overture.</Note>
    <Note a={81.3} b={85.4} y={1230}>Figures are provisional, as of 1 January 2027.<br />Reporting: The Tribune, PTI, Kashmir Observer, The Week,<br />Free Press Journal, ETV Bharat, The Federal.<br />Map: GeoNames, Datameet, OpenStreetMap contributors,<br />Overture Maps, AWS Terrain Tiles.</Note>
    <Captions />
    {audio ? <Audio src={staticFile('audio/mix.wav')} /> : null}
  </AbsoluteFill>
); void lineEnd; void SCENES;
