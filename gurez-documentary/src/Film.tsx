import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Assets, Ctx, H, W, reset, seg, win } from './engine/core';
import { Meta } from './engine/ParchmentMap';
import { SceneName, w } from './timeline';
import CUT from './cut.json';
import { himalaya } from './scenes/himalaya'; import { map } from './scenes/map'; import { reliefScene } from './scenes/relief'; import { village } from './scenes/village'; import { face, wallShot } from './scenes/avalanche'; import { army, boy, count, end, signal, silence } from './scenes/aftermath';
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
  const f = useCurrentFrame(), { fps } = useVideoConfig(), ft = f / fps, t = CUT.stage[Math.min(f, CUT.stage.length - 1)], ref = useRef<HTMLCanvasElement>(null), [D, setD] = useState<{ A: Assets; M: Meta } | null>(null), [h] = useState(() => delayRender('assets', { timeoutInMilliseconds: 120000 }));
  useEffect(() => { load().then((d) => { setD(d); }).catch((e) => { throw e; }); }, []);
  useLayoutEffect(() => {
    if (!D || !ref.current) return; const c = ref.current.getContext('2d')!; reset(c); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); for (const s of active(t)) { reset(c); DRAW[s](c, D.A, D.M, t); }
    reset(c); // finishing: dip between village night and the dawn face, film grain, lens vignette
    const dip = win(t, 29.85, 30.5, 0.28, 0.35); if (dip > 0) { c.globalAlpha = dip; c.fillStyle = '#060b18'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    // cold open: ridge -> white -> buried roofs -> white -> the film
    const wh = Math.max(1 - seg(ft, 0, 0.5), win(ft, CUT.cutA - 0.22, CUT.cutA + 0.42, 0.2, 0.4), win(ft, CUT.cutB - 0.35, CUT.cutB + 0.6, 0.33, 0.55)); if (wh > 0) { c.globalAlpha = wh; c.fillStyle = ft < 0.5 ? '#050a16' : '#e6edf5'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    const g = c.createRadialGradient(W / 2, H / 2, 700, W / 2, H / 2, 1250); g.addColorStop(0, 'rgba(4,10,24,0)'); g.addColorStop(1, 'rgba(4,10,24,.42)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'overlay'; c.globalAlpha = 0.10; const gx = (f * 137) % 512, gy = (f * 211) % 512; for (let x = -gx; x < W; x += 512) for (let y = -gy; y < H; y += 512) c.drawImage(D.A.grain, x, y); reset(c); continueRender(h);
  }, [D, f]);
  return <canvas ref={ref} width={W} height={H} style={{ position: 'absolute', width: W, height: H }} />;
};
/** All on-screen text is caption-sized. Position never moves, so the eye can stay on the picture. */
const Captions: React.FC = () => { const t = useCurrentFrame() / 30, c = CUT.caps.find((k) => t >= k.a && t < k.b); if (!c) return null; return <div style={{ position: 'absolute', left: 80, right: 80, bottom: 300, textAlign: 'center', opacity: seg(t, c.a, c.a + 0.1) }}><span style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 42, lineHeight: 1.25, color: '#fff', background: 'rgba(8,14,28,.62)', padding: '5px 18px 8px', boxDecorationBreak: 'clone', borderRadius: 6 }}>{c.text}</span></div>; };
const S = (x: number) => CUT.stage.findIndex((v, i) => i / 30 > CUT.cutB && v >= x) / 30; // stage time -> film time
const Small: React.FC<{ a: number; b: number; y: number; size?: number; children: React.ReactNode }> = ({ a, b, y, size = 28, children }) => { const t = useCurrentFrame() / 30, o = win(t, a, b, 0.35); return o > 0 ? <div style={{ position: 'absolute', left: 80, right: 80, top: y, opacity: o * 0.95, textAlign: 'center', fontFamily: 'Barlow', fontWeight: 600, fontSize: size, lineHeight: 1.3, color: '#fff', textShadow: '0 1px 8px rgba(0,10,30,.9), 0 0 3px rgba(0,10,30,.8)' }}>{children}</div> : null; };
const Legend: React.FC = () => { const t = useCurrentFrame() / 30, st = CUT.starts[12], b = S(72.3), R = [['107 rescued', w(11, 4), '#ffc06a'], ['31 bodies found', w(11, 6), '#eef3fa'], ['25 missing', w(11, 9), '#ff7a5a']] as const; return t < st - 0.2 || t > b + 0.4 ? null : <div style={{ position: 'absolute', left: 80, right: 80, top: 540, display: 'flex', justifyContent: 'center', gap: 46, opacity: 1 - seg(t, b, b + 0.35), fontFamily: 'Barlow', fontWeight: 700, fontSize: 38 }}>{R.map(([s, at, c]) => <span key={s} style={{ color: c, opacity: seg(t, S(at) - 0.05, S(at) + 0.2) }}>{s}</span>)}</div>; };
export const Film: React.FC<{ audio?: boolean }> = ({ audio = true }) => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Stage />
    <Legend />
    <Small a={S(9)} b={S(18.9)} y={1700} size={26}>India and J&amp;K outlines: Datameet, after Survey of India.<br />District, roads, rivers: OpenStreetMap, Overture.</Small>
    <Small a={S(33.0)} b={S(46.2)} y={1716}>Illustrated reconstruction. Not the actual slope or path.</Small>
    <Small a={CUT.starts[12] - 0.3} b={S(72.3)} y={1716}>Rescued: Indian Army. Bodies and missing: police. As of 1 January 2027.</Small>
    <Small a={S(80.2)} b={S(85.2)} y={560} size={42}>Gund Gul Sheikh, Gurez Valley<br />News reached the world on 31 December 2026</Small>
    <Small a={S(80.6)} b={S(85.2)} y={1180} size={26}>Residents and reports place the avalanche between 27 and 29 December.<br />Figures are provisional, as of 1 January 2027.<br />Reporting: The Tribune, PTI, Kashmir Observer, The Week, Free Press Journal,<br />ETV Bharat, The Federal, The Kashmir Images.<br />Map: GeoNames, Datameet, OpenStreetMap contributors, Overture Maps, AWS Terrain Tiles.</Small>
    <Captions />
    {audio ? <Audio src={staticFile('audio/mix.wav')} /> : null}
  </AbsoluteFill>
);
