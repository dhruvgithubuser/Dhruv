import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts } from './kit';
import { C, HEAD, TYPE } from './theme';

/* 9:16 cover: Leutze's "Washington Crossing the Delaware" (1851, public domain), cropped on Washington.
   Text does not repeat the title ("Washington's 3-Word Password on Christmas Night (1776)") and keeps the answer hidden. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#0a0908' }}>
    <Fonts />
    <Img src={staticFile('assets/archival/t_leutze.jpg')} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover', objectPosition: '37% 40%', transform: 'translateY(330px) scale(1.55)', transformOrigin: '42% 38%', filter: 'sepia(0.35) contrast(1.2) brightness(0.88) saturate(0.85)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.35) 30%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.25) 70%, rgba(0,0,0,0.92) 100%)' }} />
    {Array.from({ length: 70 }, (_, i) => { const a = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1, b = Math.abs(Math.sin(i * 78.233) * 1234.5) % 1; const s = 3 + (i % 3) * 4; return <div key={i} style={{ position: 'absolute', left: b * 1080, top: a * 1920, width: s, height: s, borderRadius: '50%', background: '#f4efe6', opacity: 0.55, filter: i % 3 === 2 ? 'blur(2px)' : 'none' }} />; })}
    <div style={{ position: 'absolute', left: 50, top: 120, background: C.redHi, color: '#fff', fontFamily: HEAD, fontWeight: 700, fontSize: 40, letterSpacing: 6, padding: '4px 18px' }}>CHRISTMAS NIGHT · 1776</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 220, lineHeight: 0.92, color: '#fff', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', textShadow: '0 14px 50px rgba(0,0,0,0.9)' }}>NO WAY</div>
      <div style={{ display: 'inline-block', marginTop: 16, background: C.redHi, padding: '0 44px', fontFamily: HEAD, fontWeight: 700, fontSize: 210, lineHeight: 1.06, color: '#fff', letterSpacing: 4 }}>BACK</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 220, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', border: '4px solid #f0c96a', padding: '8px 30px', fontFamily: TYPE, fontWeight: 700, fontSize: 46, letterSpacing: 8, color: '#f0c96a', background: 'rgba(0,0,0,0.6)' }}>THE PASSWORD: ? ? ?</div>
    </div>
    <div style={{ position: 'absolute', left: 40, bottom: 70, fontFamily: TYPE, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: 'rgba(246,236,212,0.7)' }}>PAINTING · EMANUEL LEUTZE, 1851 · THE MET</div>
  </AbsoluteFill>
);
