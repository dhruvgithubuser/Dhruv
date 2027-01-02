import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts, Parchment } from './kit';
import { tear } from './ink';
import { C, HEAD, TYPE } from './theme';

/** YouTube thumbnail (1920x1080, exported at 1280x720): "SPEARS VS RIFLES" beside C. E. Fripp's Isandlwana painting (1885, public domain), torn-paper style, eclipse disc echoing the hook. */
export const Cover: React.FC = () => (
  <AbsoluteFill>
    <Fonts />
    <Parchment />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 30% 50%, rgba(0,0,0,0) 40%, rgba(20,12,4,0.45) 100%)' }} />
    <div style={{ position: 'absolute', left: 760, top: 70, width: 1120, height: 800, transform: 'rotate(2deg)', filter: 'drop-shadow(0 26px 30px rgba(20,12,4,0.6))' }}>
      <div style={{ position: 'absolute', inset: 0, background: '#efe6d2', clipPath: tear(1120, 800, 3, 14, 30) }}>
        <div style={{ position: 'absolute', left: 22, top: 22, right: 22, bottom: 22, overflow: 'hidden', clipPath: tear(1076, 756, 9, 8, 34) }}>
          <Img src={staticFile('assets/archival/fripp.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 50%', filter: 'grayscale(1) sepia(0.35) contrast(1.3) brightness(0.95)' }} />
        </div>
      </div>
    </div>
    {/* the eclipse of 22 January 1879 */}
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
      <circle cx={1700} cy={170} r={118} fill="#f0c04a" />
      <circle cx={1660} cy={160} r={112} fill="#120d06" />
    </svg>
    <div style={{ position: 'absolute', left: 70, top: 80, transform: 'rotate(-3deg)' }}>
      <div style={{ background: C.red, clipPath: tear(470, 104, 4, 8, 24), width: 470, height: 104, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 68, letterSpacing: 6, color: '#f6ecd4' }}>ZULU WAR</div>
    </div>
    <div style={{ position: 'absolute', left: 56, top: 220, fontFamily: HEAD, fontWeight: 700, fontSize: 270, lineHeight: 0.88, color: C.ink, WebkitTextStroke: '6px #efe6d2', paintOrder: 'stroke fill', textShadow: '0 12px 30px rgba(20,12,4,0.35)' }}>
      SPEARS<br /><span style={{ fontSize: 150, color: '#efe6d2', WebkitTextStroke: '0', background: C.ink, padding: '0 22px', display: 'inline-block', transform: 'rotate(-2deg)', margin: '-6px 0 0 8px' }}>VS</span><br /><span style={{ color: C.red }}>RIFLES</span>
    </div>
    <div style={{ position: 'absolute', right: 70, bottom: 60, fontFamily: TYPE, fontWeight: 700, fontSize: 56, color: C.ink, background: '#efe6d2', padding: '6px 22px', transform: 'rotate(-1deg)' }}>1879</div>
  </AbsoluteFill>
);
