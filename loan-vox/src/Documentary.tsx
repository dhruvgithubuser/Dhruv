import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Finish, Fonts } from './kit';
import { Flicker } from './vfx';
import cues from './data/sfx-cues.json';
import { SCENE_COMPS } from './Scenes';
import { C, DURATION_FRAMES, FPS, PHRASES, SANS, SCENES, sec } from './theme';

const OVERLAP = 10;
const duckAt = (t: number) => { let d = 0; for (const p of PHRASES) d = Math.max(d, Math.max(0, Math.min(1, Math.min(t - (p.start - 0.3), p.end + 0.4 - t) / 0.3 + 1))); return d; };
const Fade: React.FC<{ first: boolean; children: React.ReactNode }> = ({ first, children }) => {
  const f = useCurrentFrame(); const o = first ? 1 : interpolate(f, [0, OVERLAP], [0, 1], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

// v2 captions: short 1-3 word chunks on a solid dark plate, all words full white, the spoken word in gold. Nothing faded.
const CHUNKS = (() => {
  const out: { words: { w: string; start: number; end: number }[]; start: number; end: number }[] = [];
  for (const p of PHRASES) {
    let cur: { w: string; start: number; end: number }[] = [];
    (p.words ?? []).forEach((w, i, all) => {
      cur.push(w);
      const long = cur.map((x) => x.w).join(' ').length;
      const glue = /^\d[\d,]*$/.test(w.w) && /^(million|men)/i.test(all[i + 1]?.w ?? '');
      if (!glue && (cur.length >= 3 || long > 16 || /[,.?!:]["”]?$/.test(w.w) || i === all.length - 1)) { out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end }); cur = []; }
    });
  }
  return out.map((c, i) => ({ ...c, end: Math.min(out[i + 1]?.start ?? c.end + 0.6, c.end + 0.5) }));
})();
const Captions: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const ch = CHUNKS.find((c) => t >= c.start - 0.05 && t < c.end);
  if (!ch) return null;
  const k = spring({ frame: f - sec(ch.start - 0.05), fps, config: { damping: 16, stiffness: 260 } });
  const cur = ch.words.reduce((a, w, i) => (t >= w.start - 0.03 ? i : a), 0);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1230, display: 'flex', justifyContent: 'center' }}>
      <div style={{ maxWidth: 1000, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 24px', transform: `scale(${0.9 + 0.1 * k})`, opacity: Math.min(1, k * 2) }}>
        {ch.words.map((w, i) => (
          <span key={i} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 92, lineHeight: 1.1, textTransform: 'uppercase', letterSpacing: 0.5, color: i === cur ? C.gold : '#fff',
            WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', textShadow: '0 8px 24px rgba(0,0,0,0.85)', transform: i === cur ? 'scale(1.08)' : undefined, display: 'inline-block' }}>{w.w.replace(/[".“”]/g, '').replace(/,(?!\d)/g, '')}</span>
        ))}
      </div>
    </div>
  );
};

export const Prince: React.FC = () => (
  <AbsoluteFill style={{ background: '#1d1b19' }}>
    <Fonts />
    {SCENE_COMPS.map((Comp, i) => {
      const S = SCENES[i];
      return (
        <Sequence key={S.n} from={S.from} durationInFrames={S.frames + (i < SCENE_COMPS.length - 1 ? OVERLAP : 0)} name={`Scene ${S.n}`}>
          <Fade first={i === 0}><Comp /></Fade>
        </Sequence>
      );
    })}
    <Finish />
    <Flicker />
    <Captions />
    <Audio src={staticFile('assets/sound/voiceover.mp3')} />
    <Audio src={staticFile('assets/music/score.mp3')} volume={(fr) => interpolate(fr, [0, 6], [0, 1], { extrapolateRight: 'clamp' }) * (0.95 - 0.55 * duckAt(fr / FPS))} />
    {(cues as { file: string; at: number; volume: number }[]).map((c, i) => (
      <Sequence key={i} from={Math.max(0, Math.round(c.at * FPS))} durationInFrames={Math.min(DURATION_FRAMES, 30 * 20)} name={`sfx ${c.file}`}>
        <Audio src={staticFile(`assets/sound/${c.file}`)} volume={(fr) => c.volume * (1 - 0.35 * duckAt(c.at + fr / FPS))} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
