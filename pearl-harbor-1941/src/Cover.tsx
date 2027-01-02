import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts, Parchment } from './kit';
import { tear } from './ink';
import { C, HEAD, TYPE } from './theme';

/** YouTube thumbnail (1920x1080, exported at 1280x720): "THEY KNEW?" over the burning Arizona, torn-paper style. */
export const Cover: React.FC = () => (
  <AbsoluteFill>
    <Fonts />
    <Parchment />
    <div style={{ position: 'absolute', left: 820, top: 60, width: 1060, height: 760, transform: 'rotate(2deg)', filter: 'drop-shadow(0 26px 30px rgba(20,12,4,0.6))' }}>
      <div style={{ position: 'absolute', inset: 0, background: '#efe6d2', clipPath: tear(1060, 760, 3, 14, 30) }}>
        <div style={{ position: 'absolute', left: 22, top: 22, right: 22, bottom: 22, overflow: 'hidden', clipPath: tear(1016, 716, 9, 8, 34) }}>
          <Img src={staticFile('assets/archival/arizona.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '45% 40%', filter: 'grayscale(1) sepia(0.3) contrast(1.25) brightness(0.95)' }} />
        </div>
      </div>
    </div>
    <div style={{ position: 'absolute', left: 70, top: 90, transform: 'rotate(-3deg)' }}>
      <div style={{ background: C.red, clipPath: tear(560, 110, 4, 8, 24), width: 560, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 72, letterSpacing: 6, color: '#f6ecd4' }}>PEARL HARBOR</div>
    </div>
    <div style={{ position: 'absolute', left: 60, top: 250, fontFamily: HEAD, fontWeight: 700, fontSize: 300, lineHeight: 0.9, color: C.ink, WebkitTextStroke: '6px #efe6d2', paintOrder: 'stroke fill', textShadow: '0 12px 30px rgba(20,12,4,0.35)' }}>THEY<br /><span style={{ color: C.red }}>KNEW?</span></div>
    <div style={{ position: 'absolute', left: 80, top: 860, transform: 'rotate(-2deg)', border: `10px solid ${C.red}`, padding: '4px 34px', fontFamily: HEAD, fontWeight: 700, fontSize: 92, letterSpacing: 4, color: C.red, background: 'rgba(239,230,210,0.9)' }}>SPOTTED 46 MIN EARLY</div>
    <div style={{ position: 'absolute', right: 70, bottom: 60, fontFamily: TYPE, fontWeight: 700, fontSize: 52, color: C.ink, background: '#efe6d2', padding: '6px 22px', transform: 'rotate(-1deg)' }}>DEC 7, 1941</div>
  </AbsoluteFill>
);
