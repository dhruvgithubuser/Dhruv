import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { BigNum, Letterbox, NameCard, Reel, TitleCard, TypeStamp } from './netflix';
import { Flash } from './fx2';
import { BrandEnd } from './Brand';
import { SatMap, type LL } from './SatMap';
import { SCENES, sec, wf } from './theme';
import timeline from './data/timeline.json';

/*
 * Buried Chronicles · "Cuba's Dictator Fled During a New Year's Party (1959)" · Fri 1 Jan 2027 (68th anniversary).
 * SHORT FORMULA v1: hook · who/where · stakes · the turn · proof · payoff · loop + brand.
 * Images: Harris & Ewing / Library of Congress, U.S. Department of State, Cuban photographs in the public domain, CC0/CC BY 2.0
 * (credited on screen). Map: Sentinel-2 imagery graded to parchment; the flight path is illustrative.
 */
const F = (n: number) => SCENES[n - 1].frames + 10;
const S: Record<number, React.FC> = {};
const RED = '#c0392b';
const L: Record<string, LL> = { havana: [23.11, -82.37], santaclara: [22.41, -79.96], sierra: [20.05, -76.9], trujillo: [18.47, -69.9] };
const NOTE = 'FLIGHT PATH ILLUSTRATIVE · PRESENT-DAY IMAGERY';

// 1 · HOOK - you rule a country; New Year's Eve; by 3 a.m. you have to run
S[1] = () => (<AbsoluteFill>
  <Reel F={F(1)} shots={[
    { id: 'b_palace58', at: 0, m: { z0: 1.1, z1: 1.25, x0: 0.5, x1: 0.46 } },
    { id: 'capitolio33', at: wf(1, 'new') - 4, t: 'whip', m: { z0: 1.15, z1: 1.3 } },
    { id: 'camp1929', at: wf(1, 'run') - 6, t: 'flash', m: { z0: 1.2, z1: 1.4 }, punch: [wf(1, 'run')] },
  ]} />
  <TypeStamp at={wf(1, 'new') - 2} out={wf(1, 'run') - 6} text="31 DECEMBER 1958" sub="HAVANA, CUBA" y={330} />
  <TitleCard at={wf(1, 'why') - 2} out={F(1)} kicker="BY 3 A.M." title="WHY RUN?" y={560} size={120} />
  <Letterbox open={8} h={250} />
</AbsoluteFill>);
// 2 · WHO / WHERE - Fulgencio Batista; 1952 coup; Washington's friend
S[2] = () => (<AbsoluteFill>
  <Reel F={F(2)} shots={[
    { id: 'b_1938', at: 0, t: 'dip', m: { z0: 1.05, z1: 1.18, y0: 0.3, y1: 0.28 } },
    { id: 'b_welles', at: wf(2, 'washington') - 6, t: 'flash', m: { z0: 1.1, z1: 1.28 } },
  ]} />
  <NameCard at={4} out={wf(2, 'coup') - 2} name="FULGENCIO BATISTA" role="RULER OF CUBA" />
  <TypeStamp at={wf(2, 'coup') - 2} out={wf(2, 'washington') - 6} text="10 MARCH 1952" sub="BATISTA SEIZES POWER IN A COUP" y={330} />
  <TypeStamp at={wf(2, 'washington') - 2} out={F(2)} text="WASHINGTON'S FRIEND" sub="BATISTA WELCOMED IN WASHINGTON, 1938" y={330} />
</AbsoluteFill>);
// 3 · STAKES - rebels winning; arms stopped; Santa Clara falls
S[3] = () => (<AbsoluteFill>
  <Reel F={F(3)} shots={[
    { id: 'sierra', at: 0, t: 'whip', m: { z0: 1.1, z1: 1.25 } },
    { id: 'b_1957', at: wf(3, 'march') - 6, t: 'flash', m: { z0: 1.0, z1: 1.08, x0: 0.22, x1: 0.26 } },
    { id: 'che_sc', at: wf(3, 'che') - 6, t: 'whip', m: { z0: 1.05, z1: 1.2, y0: 0.3, y1: 0.28 }, punch: [wf(3, 'santa')] },
  ]} />
  <TypeStamp at={4} out={wf(3, 'march') - 6} text="THE SIERRA MAESTRA" sub="CASTRO'S REBELS" y={330} />
  <TypeStamp at={wf(3, 'rifles') - 4} out={wf(3, 'che') - 6} text="MARCH 1958" sub="THE U.S. SUSPENDS ARMS SHIPMENTS" y={330} />
  <TitleCard at={wf(3, 'santa') - 2} out={F(3)} kicker="31 DECEMBER 1958" title="SANTA CLARA FALLS" y={560} size={96} />
</AbsoluteFill>);
// 4 · THE TURN - the gathering at Camp Columbia; he resigns; walks to the planes
S[4] = () => (<AbsoluteFill>
  <Reel F={F(4)} shots={[
    { id: 'camp1929', at: 0, t: 'dip', m: { z0: 1.05, z1: 1.25 } },
    { id: 'b_dc', at: wf(4, 'resigning') - 8, t: 'flash', m: { z0: 1.15, z1: 1.3, x0: 0.4, x1: 0.42 }, punch: [wf(4, 'resigning')] },
  ]} />
  <TypeStamp at={wf(4, 'camp') - 4} out={wf(4, 'early') - 4} text="CAMP COLUMBIA" sub="ARMY HEADQUARTERS · HAVANA" y={330} />
  <TypeStamp at={wf(4, 'early') - 2} out={wf(4, 'walked') - 4} text="1 JANUARY 1959" sub="THE EARLY HOURS" y={330} />
  <TitleCard at={wf(4, 'walked') - 2} out={F(4)} kicker="HE TELLS HIS GENERALS" title="HE'S RESIGNING" y={560} size={96} />
</AbsoluteFill>);
// 5 · PROOF - ~3 a.m. flight to the Dominican Republic; the New York Times headline
S[5] = () => {
  const f5 = F(5), d = wf(5, 'next') - 4;
  return (<AbsoluteFill>
    <SatMap lv="7" keys={[{ at: 0, cam: { c: [21.3, -78.2], z: 0.78 } }, { at: d, cam: { c: [20.8, -76.4], z: 0.74 } }]} note={NOTE} snow={false}
      paths={[{ pts: [L.havana, [22.6, -78.5], [20.6, -74.0], L.trujillo], color: RED, draw: [6, d - 6], w: 14, label: '~3 A.M.' }]}
      marks={[{ at: L.havana, label: 'HAVANA', t: 2, kind: 'hq' }, { at: L.trujillo, label: 'CIUDAD TRUJILLO', sub: 'DOMINICAN REPUBLIC', t: wf(5, 'dominican') - 6, kind: 'dot', side: 'l' }]} />
    <Sequence from={d}>
      <Reel F={f5 - d} shots={[{ id: 'casino', at: 0, t: 'flash', m: { z0: 1.1, z1: 1.25 } }]} />
      <TitleCard at={6} out={f5 - d} kicker="THE NEW YORK TIMES · 2 JANUARY 1959" title="“BATISTA AND REGIME FLEE CUBA”" y={560} size={70} />
    </Sequence>
    <Flash at={d} />
  </AbsoluteFill>);
};
// 6 · PAYOFF - Havana wakes without a president; Castro enters a week later
S[6] = () => (<AbsoluteFill>
  <Reel F={F(6)} shots={[
    { id: 'casino', at: 0, m: { z0: 1.25, z1: 1.4, x0: 0.45, x1: 0.5 } },
    { id: 'entry', at: wf(6, 'one') - 6, t: 'whip', m: { z0: 1.05, z1: 1.2, y0: 0.38, y1: 0.35 } },
  ]} />
  <TypeStamp at={4} out={wf(6, 'one') - 6} text="1 JANUARY 1959" sub="RIOTERS BURN CASINO TABLES IN HAVANA" y={330} />
  <TitleCard at={wf(6, 'castro') - 4} out={F(6)} kicker="8 JANUARY 1959" title="CASTRO ENTERS HAVANA" y={560} size={90} />
</AbsoluteFill>);
// 7 · LOOP + BRAND - two years later: the Bay of Pigs
S[7] = () => {
  const brand = sec(timeline.duration + 1.2) - SCENES[6].from;
  return (<AbsoluteFill>
    <Reel F={F(7)} shots={[{ id: 'castro_dc', at: 0, t: 'dip', m: { z0: 1.0, z1: 1.14, y0: 0.35, y1: 0.33 } }]} />
    <TitleCard at={wf(7, 'bay') - 4} out={brand} kicker="1961 · FULL STORY SATURDAY 9 JAN" title="THE BAY OF PIGS" y={560} size={104} />
    <BrandEnd at={brand} />
  </AbsoluteFill>);
};

export const SCENE_COMPS = Array.from({ length: 7 }, (_, i) => S[i + 1]);
