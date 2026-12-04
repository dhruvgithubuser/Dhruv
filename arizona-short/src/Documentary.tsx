import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BigCaption, Finish, Fonts } from './kit';
import { Flicker, LightLeak } from './vfx';
import cues from './data/sfx-cues.json';
import { SCENE_COMPS } from './Scenes';
import { DURATION_FRAMES, FPS, PHRASES, SCENES, sec } from './theme';

const OVERLAP = 10;
const duckAt = (t: number) => { let d = 0; for (const p of PHRASES) d = Math.max(d, Math.max(0, Math.min(1, Math.min(t - (p.start - 0.3), p.end + 0.4 - t) / 0.3 + 1))); return d; };
const Fade: React.FC<{ first: boolean; children: React.ReactNode }> = ({ first, children }) => {
  const f = useCurrentFrame(); const o = first ? 1 : interpolate(f, [0, OVERLAP], [0, 1], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

const KEY = new Set(["pov", "survived", "arizona", "back", "december", "7", "1941", "sailor", "battleship", "row", "8", "bomb", "turrets", "magazine", "1177", "shipmates", "half", "vestal", "hand", "lauren", "bruner", "70", "secondtolast", "never", "raised", "inside", "oil", "1962", "memorial", "1982", "choice", "divers", "ashes", "44", "chose", "last", "2019", "78", "lou", "conter", "2024", "102", "left"]);
const CHUNKS = (() => {
  const out: { words: { w: string; start: number; end: number }[]; start: number; end: number }[] = [];
  for (const p of PHRASES) {
    if (p.scene === 1) continue; // the 1.5 s hook line is already the on-screen headline
    let cur: { w: string; start: number; end: number }[] = [];
    (p.words ?? []).forEach((w, i, all) => {
      cur.push(w);
      if (cur.length >= 4 || (cur.length >= 2 && /[,.?!:]["”]?$/.test(w.w)) || i === all.length - 1) { out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end }); cur = []; }
    });
  }
  return out.map((c, i) => ({ ...c, end: Math.min(out[i + 1]?.start ?? c.end + 0.6, c.end + 0.45) }));
})();
/** Persistent POV tag (the whole Short is told as "you", an Arizona sailor). Hidden during the hook and the loop frame. */
const PovTag: React.FC = () => {
  const f = useCurrentFrame();
  const a = sec(PHRASES[1].start - 0.2), b = sec(PHRASES[PHRASES.length - 1].end);
  if (f < a || f > b) return null;
  return <div style={{ position: 'absolute', left: 0, right: 0, top: 96, textAlign: 'center', opacity: interpolate(f, [a, a + 8], [0, 1], { extrapolateRight: 'clamp' }) }}><span style={{ fontFamily: 'Oswald', fontWeight: 700, fontSize: 30, letterSpacing: 4, color: '#f0c96a', background: 'rgba(14,10,6,0.7)', padding: '4px 16px', border: '2px solid rgba(240,201,106,0.6)' }}>POV · YOU: A SAILOR ON THE USS ARIZONA</span></div>;
};
const Captions: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const ch = CHUNKS.find((c) => t >= c.start - 0.05 && t < c.end);
  if (!ch) return null;
  const k = spring({ frame: f - sec(ch.start - 0.05), fps, config: { damping: 15, stiffness: 240 } });
  return <BigCaption words={ch.words} t={t} keys={KEY} k={k} />;
};

export const ArizonaSurvivors: React.FC = () => (
  <AbsoluteFill style={{ background: '#1d1b19' }}>
    <Fonts />
    {SCENE_COMPS.map((Comp, i) => {
      const S = SCENES[i];
      return (
        <Sequence key={S.n} from={S.from} durationInFrames={S.frames + (i < SCENE_COMPS.length - 1 ? OVERLAP : 0)} name={`Scene ${S.n}`}>
          <Fade first={i === 0}><Comp /><LightLeak /></Fade>
        </Sequence>
      );
    })}
    <Finish />
    <Flicker />
    <Captions />
    <PovTag />
    <Audio src={staticFile('assets/sound/voiceover.mp3')} />
    <Audio src={staticFile('assets/music/score.mp3')} volume={(fr) => interpolate(fr, [0, 20], [0, 1], { extrapolateRight: 'clamp' }) * (0.5 - 0.36 * duckAt(fr / FPS))} />
    {(cues as { file: string; at: number; volume: number }[]).map((c, i) => (
      <Sequence key={i} from={Math.max(0, Math.round(c.at * FPS))} durationInFrames={Math.min(DURATION_FRAMES, 30 * 20)} name={`sfx ${c.file}`}>
        <Audio src={staticFile(`assets/sound/${c.file}`)} volume={(fr) => c.volume * (1 - 0.35 * duckAt(c.at + fr / FPS))} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
