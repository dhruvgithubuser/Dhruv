import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Finish, Fonts } from './kit';
import { Flicker, LightLeak } from './vfx';
import cues from './data/sfx-cues.json';
import { CHAPTER_OUT, SCENE_COMPS, SECTION } from './Scenes';
import { Badge, tear } from './ink';
import { C, DURATION_FRAMES, FPS, PHRASES, SANS, SCENES, sec } from './theme';

const OVERLAP = 14;
const duckAt = (t: number) => { let d = 0; for (const p of PHRASES) d = Math.max(d, Math.max(0, Math.min(1, Math.min(t - (p.start - 0.3), p.end + 0.4 - t) / 0.3 + 1))); return d; };
/** Torn-paper wipe: the incoming scene is revealed behind a jagged, moving paper edge. */
const Fade: React.FC<{ first: boolean; seed: number; children: React.ReactNode }> = ({ first, seed, children }) => {
  const f = useCurrentFrame();
  if (first || f >= OVERLAP) return <AbsoluteFill>{children}</AbsoluteFill>;
  const k = interpolate(f, [0, OVERLAP], [0, 1], { extrapolateRight: 'clamp' }) ** 0.8;
  const edge = -160 + k * 2300; const pts: string[] = ['0px 0px'];
  for (let y = 0; y <= 1080; y += 30) pts.push(`${edge - 120 * (y / 1080) + 40 * Math.sin(y * 0.05 + seed) + 22 * Math.sin(y * 0.31 + seed * 3)}px ${y}px`);
  pts.push('0px 1080px');
  return (
    <AbsoluteFill style={{ filter: 'drop-shadow(10px 0 0 #efe6d2) drop-shadow(12px 0 14px rgba(20,12,4,0.55))' }}>
      <AbsoluteFill style={{ clipPath: `polygon(${pts.join(',')})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
const SectionBadge: React.FC = () => {
  const f = useCurrentFrame();
  const i = SCENES.findIndex((S) => f >= S.from && f < S.from + S.frames); if (i < 0) return null;
  const n = i + 1; const label = SECTION(n); if (!label) return null;
  const local = f - SCENES[i].from; const out = CHAPTER_OUT[n]?.();
  if (out !== undefined && local < out) return null;
  const fresh = out !== undefined || !SECTION(n - 1) || SECTION(n - 1) !== label;
  const o = fresh ? interpolate(local - (out ?? 0), [0, 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1;
  return <AbsoluteFill style={{ opacity: o }}><Badge n={0} label={label} /></AbsoluteFill>;
};
void tear;

const KEY = new Set(["surprise", "five", "warnings", "2403", "failed", "together", "1941", "japan", "kimmel", "short", "warning", "one", "rumor", "grew", "discounted", "ten", "two", "grid", "zones", "target", "yoshikawa", "spy", "decrypted", "october", "dismissed", "three", "war", "not", "sabotage", "close", "hit", "hitokappu", "six", "414", "nagumo", "hawaii", "four", "342", "periscope", "ward", "637", "sinks", "first", "doubted", "2002", "702", "opana", "radar", "hours", "late", "130", "tyler", "nothing", "740", "cleared", "183", "1", "dawn", "purple", "magic", "fourteenth", "too", "marshall", "western", "union", "cable", "messenger", "748", "353", "171", "sunk", "arizona", "1177", "188", "68", "2008", "218", "109", "1178", "29", "mistake", "infamy", "germany", "italy", "global", "relieved", "dereliction", "1999", "52", "47", "know", "conspiracy", "hint", "unprepared", "pieces", "whole", "buried", "chronicles"]);
const CHUNKS = (() => {
  const out: { words: { w: string; start: number; end: number }[]; start: number; end: number }[] = [];
  for (const p of PHRASES) {
    let cur: { w: string; start: number; end: number }[] = [];
    (p.words ?? []).forEach((w, i, all) => {
      cur.push(w);
      if (cur.length >= 6 || (cur.length >= 2 && /[,.?!:]["”]?$/.test(w.w)) || i === all.length - 1) { out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end }); cur = []; }
    });
  }
  return out.map((c, i) => ({ ...c, end: Math.min(out[i + 1]?.start ?? c.end + 0.6, c.end + 0.45) }));
})();
const Captions: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const ch = CHUNKS.find((c) => t >= c.start - 0.05 && t < c.end);
  if (!ch) return null;
  const k = spring({ frame: f - sec(ch.start - 0.05), fps, config: { damping: 15, stiffness: 240 } });
  return (
    <div style={{ position: 'absolute', left: 160, right: 160, bottom: 70, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 16px', transform: `scale(${0.94 + 0.06 * k})`, opacity: Math.min(1, k * 1.6) }}>
      {ch.words.map((w, i) => {
        const on = t >= w.start - 0.03;
        const key = KEY.has(w.w.toLowerCase().replace(/[^a-z0-9]/g, ''));
        return <span key={i} style={{ fontFamily: SANS, fontWeight: 800, fontSize: key ? 66 : 60, lineHeight: 1.15, textTransform: 'uppercase', color: on ? (key ? C.gold : '#fff') : 'rgba(255,255,255,0.5)', WebkitTextStroke: '9px #111', paintOrder: 'stroke fill', textShadow: '0 6px 18px rgba(0,0,0,0.7)' }}>{w.w}</span>;
      })}
    </div>
  );
};

export const PearlHarbor: React.FC = () => (
  <AbsoluteFill style={{ background: '#1d1b19' }}>
    <Fonts />
    {SCENE_COMPS.map((Comp, i) => {
      const S = SCENES[i];
      return (
        <Sequence key={S.n} from={S.from} durationInFrames={S.frames + (i < SCENE_COMPS.length - 1 ? OVERLAP : 0)} name={`Scene ${S.n}`}>
          <Fade first={i === 0} seed={i}><Comp /><LightLeak /></Fade>
        </Sequence>
      );
    })}
    <SectionBadge />
    <Finish />
    <Flicker />
    <Captions />
    <Audio src={staticFile('assets/sound/voiceover.mp3')} volume={1.0} />
    <Audio src={staticFile('assets/music/score.mp3')} volume={(fr) => interpolate(fr, [0, 20], [0, 1], { extrapolateRight: 'clamp' }) * (0.55 - 0.4 * duckAt(fr / FPS))} />
    {(cues as { file: string; at: number; volume: number }[]).map((c, i) => (
      <Sequence key={i} from={Math.max(0, Math.round(c.at * FPS))} durationInFrames={Math.min(DURATION_FRAMES, 30 * 20)} name={`sfx ${c.file}`}>
        <Audio src={staticFile(`assets/sound/${c.file}`)} volume={(fr) => c.volume * (1 - 0.45 * duckAt(c.at + fr / FPS))} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
