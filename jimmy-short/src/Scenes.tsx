import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { BigNum, Letterbox, Reel, TitleCard, TypeStamp } from './netflix';
import { Flash } from './fx2';
import { BrandEnd } from './Brand';
import { SatMap, type LL } from './SatMap';
import { SCENES, sec, wf } from './theme';
import timeline from './data/timeline.json';

/*
 * Buried Chronicles · Celebrity Soldiers #1 · "The Oscar Winner Who Bombed Berlin (WW2)" · Jimmy Stewart, 1941–1945.
 * MASTER FORMAT: hook · setting · story · parchment map · revelation · conclusion · brand.
 * Images: U.S. Army Air Forces / U.S. Air Force photographs and public-domain film stills, each tagged and credited.
 */
const F = (n: number) => SCENES[n - 1].frames + 10;
const S: Record<number, React.FC> = {};
const GOLD = '#c9962a', RED = '#c0392b';
const T: Record<string, LL> = { tibenham: [52.45, 1.15], bremen: [53.08, 8.8], frankfurt: [50.11, 8.68], berlin: [52.52, 13.4], london: [51.5, -0.12] };

// 1 · HOOK - one bad day over Germany
S[1] = () => (<AbsoluteFill>
  <Reel F={F(1)} shake={[wf(1, 'dead')]} shots={[
    { id: 'j_destroyed', at: 0, m: { z0: 1.05, z1: 1.2, x0: 0.64, x1: 0.34, y0: 0.58, y1: 0.42 }, punch: [wf(1, 'dead')] },
    { id: 'j_publicity', at: wf(1, 'would') - 4, t: 'flash', m: { z0: 1.0, z1: 1.15, y0: 0.32, y1: 0.3 } },
  ]} />
  <TypeStamp at={wf(1, 'one') - 2} out={wf(1, 'would') - 4} text="ONE BAD DAY OVER GERMANY" sub="DEAD, OR A PRISONER" y={330} />
  <TitleCard at={wf(1, 'volunteer') - 4} out={F(1)} kicker="AN OSCAR WINNER" title="WOULD YOU FLY?" y={560} size={110} />
  <Flash at={wf(1, 'dead')} color="255,200,150" />
  <Letterbox open={8} h={250} />
</AbsoluteFill>);
// 2 · SETTING - Best Actor; too skinny; enlists
S[2] = () => (<AbsoluteFill>
  <Reel F={F(2)} shots={[
    { id: 'j_philly', at: 0, t: 'dip', m: { z0: 1.1, z1: 1.3, x0: 0.62, x1: 0.6 } },
    { id: 'j_publicity', at: wf(2, 'weighs') - 4, t: 'whip', m: { z0: 1.15, z1: 1.3, y0: 0.32, y1: 0.3 } },
  ]} />
  <TypeStamp at={wf(2, 'best') - 2} out={wf(2, 'weighs') - 4} text="BEST ACTOR · 1941" sub="THE PHILADELPHIA STORY" y={330} />
  <TypeStamp at={wf(2, 'skinny') - 2} out={wf(2, 'enlists') - 2} text="REJECTED: UNDERWEIGHT" sub="SO HE PUT ON WEIGHT" y={330} />
  <TypeStamp at={wf(2, 'enlists') - 2} out={F(2)} text="ENLISTED · MARCH 1941" sub="AS A PRIVATE" y={330} />
</AbsoluteFill>);
// 3 · STORY - kept at home, training pilots; asks for combat
S[3] = () => (<AbsoluteFill>
  <Reel F={F(3)} shots={[
    { id: 'j_publicity', at: 0, m: { z0: 1.25, z1: 1.38, y0: 0.3, y1: 0.28 } },
    { id: 'j_cockpit', at: wf(3, 'training') - 6, t: 'flash', m: { z0: 1.1, z1: 1.28 } },
  ]} />
  <TypeStamp at={4} out={wf(3, 'training') - 6} text="THE FIRST MAJOR HOLLYWOOD STAR" sub="IN UNIFORM" y={330} />
  <TitleCard at={wf(3, 'combat') - 6} out={F(3)} kicker="HIS REQUEST, AGAIN AND AGAIN" title="COMBAT." y={560} size={120} />
</AbsoluteFill>);
// 4 · STORY - England, November 1943: the parchment map
S[4] = () => {
  const f4 = F(4);
  return (<SatMap lv="5" keys={[{ at: 0, cam: { c: [50.5, 4.0], z: 0.55 } }, { at: f4, cam: { c: [52.2, 3.0], z: 1.15 } }]} note="ROUTES APPROXIMATE · PRESENT-DAY IMAGERY" snow={false}
    marks={[{ at: T.tibenham, label: 'TIBENHAM', sub: '445TH BOMB GROUP · 703RD SQUADRON', t: wf(4, 'england') - 4, kind: 'hq' }, { at: T.london, label: 'LONDON', t: 10, kind: 'dot', side: 'l' }]}
    title={{ at: 4, out: f4, top: 'NOVEMBER 1943', sub: 'SQUADRON COMMANDER · B-24 LIBERATORS' }} />);
};
// 5 · REVELATION - Bremen, Frankfurt, Berlin; 20 missions
S[5] = () => {
  const f5 = F(5), cut = wf(5, 'jimmy') - 4;
  return (<AbsoluteFill>
    <SatMap lv="5" keys={[{ at: 0, cam: { c: [52.2, 4.5], z: 1.5 } }, { at: cut, cam: { c: [52.0, 7.4], z: 1.75 } }]} note="ROUTES APPROXIMATE · PRESENT-DAY IMAGERY" snow={false}
      paths={[{ pts: [T.tibenham, T.bremen], color: RED, draw: [wf(5, 'bremen') - 6, wf(5, 'bremen') + 14], w: 12 }, { pts: [T.tibenham, T.frankfurt], color: RED, draw: [wf(5, 'frankfurt') - 6, wf(5, 'frankfurt') + 14], w: 12 }, { pts: [T.tibenham, T.berlin], color: RED, draw: [wf(5, 'berlin') - 6, wf(5, 'berlin') + 16], w: 14 }]}
      marks={[{ at: T.tibenham, label: 'TIBENHAM', t: 0, kind: 'hq', side: 'l' }, { at: T.bremen, label: 'BREMEN', t: wf(5, 'bremen'), kind: 'x', side: 'l' }, { at: T.frankfurt, label: 'FRANKFURT', t: wf(5, 'frankfurt'), kind: 'x' }, { at: T.berlin, label: 'BERLIN', t: wf(5, 'berlin'), kind: 'x' }]} />
    <Sequence from={cut}>
      <Reel F={f5 - cut} shots={[{ id: 'j_701', at: 0, t: 'flash', m: { z0: 1.1, z1: 1.3, x0: 0.5, x1: 0.46 } }]} />
      <BigNum at={wf(5, '20') - cut - 2} out={f5 - cut} to={20} label="COMBAT MISSIONS OVER GERMANY" y={430} color="#ffd27a" />
    </Sequence>
  </AbsoluteFill>);
};
// 6 · REVELATION - medals; private to colonel
S[6] = () => (<AbsoluteFill>
  <Reel F={F(6)} shots={[{ id: 'j_medal', at: 0, t: 'flash', m: { z0: 1.05, z1: 1.25, y0: 0.35, y1: 0.32 } }]} />
  <TypeStamp at={2} out={wf(6, 'croix') - 2} text="2 × DISTINGUISHED FLYING CROSS" sub="U.S. ARMY AIR FORCES" y={330} />
  <TypeStamp at={wf(6, 'croix') - 2} out={wf(6, 'private') - 2} text="CROIX DE GUERRE" sub="FRANCE · 1944" y={330} />
  <TitleCard at={wf(6, 'private') - 2} out={F(6)} kicker="IN FOUR YEARS" title="PRIVATE → COLONEL" y={560} size={96} />
</AbsoluteFill>);
// 7 · CONCLUSION - brigadier general, 1959
S[7] = () => (<AbsoluteFill>
  <Reel F={F(7)} shots={[{ id: 'j_brig', at: 0, t: 'dip', m: { z0: 1.0, z1: 1.14, y0: 0.3, y1: 0.28 } }]} />
  <TypeStamp at={wf(7, '1959') - 4} out={F(7)} text="BRIGADIER GENERAL · 1959" sub="U.S. AIR FORCE RESERVE" y={330} />
</AbsoluteFill>);
// 8 · ENDING + BRAND - It's a Wonderful Life
S[8] = () => {
  const brand = sec(timeline.duration + 1.2) - SCENES[7].from;
  return (<AbsoluteFill>
    <Reel F={F(8)} shots={[{ id: 'j_iawl', at: 0, t: 'flash', m: { z0: 1.05, z1: 1.22, x0: 0.42, x1: 0.4 } }, { id: 'j_poster', at: wf(8, 'wonderful') - 8, t: 'flash', m: { z0: 1.0, z1: 1.1, y0: 0.35, y1: 0.33 } }]} />
    <TitleCard at={wf(8, 'wonderful') - 4} out={brand} kicker="HIS FIRST FILM AFTER THE WAR · 1946" title="IT'S A WONDERFUL LIFE" y={560} size={86} />
    <BrandEnd at={brand} />
  </AbsoluteFill>);
};

export const SCENE_COMPS = Array.from({ length: 8 }, (_, i) => S[i + 1]);
