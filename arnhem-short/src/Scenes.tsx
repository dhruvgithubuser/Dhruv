import React from 'react';
import { AbsoluteFill } from 'remotion';
import { BigNum, DayFlip, Letterbox, NameCard, Reel, Smoke, TitleCard, TypeStamp } from './netflix';
import { Flash } from './fx2';
import { SCENES, wf } from './theme';

/*
 * "The Bridge Named After the Man Who Lost It (Arnhem, 1944)" - Netflix-style 9:16 Short.
 * Real photos only: Army Film & Photographic Unit / RAF (Crown copyright expired, public domain), Bundesarchiv
 * (CC BY-SA 3.0 DE), present-day John Frost Bridge (CC BY-SA). No portrait of Frost is used (none is freely licensed):
 * his line gets a name card over real 1st Airborne photographs.
 */
const F = (n: number) => SCENES[n - 1].frames + 10;
type SC = React.FC;
const S: Record<number, SC> = {};

// 1 - cold open: the bridge from the air, the wreckage, the bridge today
S[1] = () => {
  const lose = wf(1, 'lose'), named = wf(1, 'named');
  return (<AbsoluteFill>
    <Reel F={F(1)} shots={[
      { id: 'a_aerial', at: 0, m: { z0: 1.0, z1: 1.4, x0: 0.5, x1: 0.42, y0: 0.5, y1: 0.55 }, punch: [wf(1, '740')] },
      { id: 'a_vital', at: lose - 3, t: 'glitch', m: { z0: 1.15, z1: 1.3 }, punch: [lose + 2] },
      { id: 'a_brugpano', at: named - 3, t: 'whip', m: { z0: 1.05, z1: 1.2 }, punch: [wf(1, 'you', 2)] },
    ]} />
    <Letterbox open={8} h={260} />
    <Flash at={lose - 3} />
  </AbsoluteFill>);
};
// 2 - Market Garden
S[2] = () => (<AbsoluteFill>
  <Reel F={F(2)} shots={[
    { id: 'a_c47', at: 0, t: 'dip', m: { z0: 1.15, z1: 1.3 } },
    { id: 'a_drop', at: wf(2, 'paratroopers') - 3, t: 'flash', m: { z0: 1.05, z1: 1.25, y0: 0.3, y1: 0.45 }, punch: [wf(2, 'drop')] },
    { id: 'a_gliders', at: wf(2, 'chain') - 4, t: 'whip', m: { z0: 1.1, z1: 1.25 } },
  ]} />
  <TypeStamp at={6} out={wf(2, 'paratroopers') + 30} text="17 SEPTEMBER 1944" sub="OPERATION MARKET GARDEN" />
</AbsoluteFill>);
// 3 - the last bridge
S[3] = () => (<AbsoluteFill>
  <Reel F={F(3)} shots={[
    { id: 'a_planarrows', at: 0, m: { z0: 1.45, z1: 1.75, x0: 0.72, x1: 0.74, y0: 0.3, y1: 0.16 } },
    { id: 'a_aerial', at: wf(3, 'arnhem') - 3, t: 'whip', m: { z0: 1.25, z1: 1.45, x0: 0.45, x1: 0.5 }, punch: [wf(3, 'arnhem') + 2] },
  ]} />
  <TitleCard at={wf(3, 'prize') - 4} out={wf(3, 'arnhem') - 3} kicker="THE PRIZE" title="THE LAST BRIDGE" y={700} size={104} />
</AbsoluteFill>);
// 4 - Frost and his 740
S[4] = () => {
  const n = wf(4, '740');
  return (<AbsoluteFill>
    <Reel F={F(4)} shots={[
      { id: 'a_1stad', at: 0, t: 'flash', m: { z0: 1.1, z1: 1.25 } },
      { id: 'a_oost', at: n - 4, t: 'whip', m: { z0: 1.1, z1: 1.25 }, punch: [n] },
    ]} />
    <NameCard at={wf(4, 'john') - 6} out={n - 4} name="LT. COL. JOHN FROST" role="2ND PARACHUTE BATTALION" />
    <BigNum at={n} out={F(4)} to={740} label="LIGHTLY ARMED MEN" y={480} />
  </AbsoluteFill>);
};
// 5 - the orders
S[5] = () => (<AbsoluteFill>
  <Reel F={F(5)} shots={[{ id: 'a_map1', at: 0, t: 'dip', m: { z0: 1.0, z1: 1.3, x0: 0.6, x1: 0.68, y0: 0.4, y1: 0.35 }, punch: [wf(5, 'two')] }]} />
  <TypeStamp at={wf(5, 'hold') - 2} out={F(5)} text="ORDERS: HOLD 2–3 DAYS" sub="UNTIL XXX CORPS ARRIVES" y={360} />
</AbsoluteFill>);
// 6 - the SS armoured cars
S[6] = () => {
  const ss = wf(6, 'ss'), tw = wf(6, '12');
  return (<AbsoluteFill>
    <Reel F={F(6)} shake={[ss + 2, tw]} shots={[
      { id: 'a_halftrack', at: 0, t: 'glitch', m: { z0: 1.12, z1: 1.3 }, punch: [ss + 2] },
      { id: 'a_aerial', at: tw - 4, t: 'flash', m: { z0: 1.5, z1: 1.7, x0: 0.6, x1: 0.62, y0: 0.3, y1: 0.27 } },
    ]} />
    <BigNum at={tw} out={F(6)} to={12} suffix=" / 22" label="ARMORED VEHICLES KNOCKED OUT" y={460} color="#ff5a3c" />
  </AbsoluteFill>);
};
// 7 - surrounded
S[7] = () => (<AbsoluteFill>
  <Reel F={F(7)} shots={[
    { id: 'a_bikes', at: 0, t: 'whip', m: { z0: 1.1, z1: 1.25 } },
    { id: 'a_school', at: wf(7, 'supplies') - 3, t: 'cut', m: { z0: 1.15, z1: 1.3 }, punch: [wf(7, 'supplies')] },
    { id: 'a_dugin', at: wf(7, 'hold') - 4, t: 'flash', m: { z0: 1.15, z1: 1.35 }, punch: [wf(7, 'anyway')] },
  ]} />
</AbsoluteFill>);
// 8 - day two, day three
S[8] = () => {
  const d3 = wf(8, 'three');
  return (<AbsoluteFill>
    <Reel F={F(8)} shots={[{ id: 'a_stug', at: 0, t: 'dip', m: { z0: 1.1, z1: 1.3 } }]} />
    <DayFlip at={2} out={d3 - 2} day={2} />
    <DayFlip at={d3 - 2} out={F(8)} day={3} strike="NO TANKS" />
  </AbsoluteFill>);
};
// 9 - day four: Frost hit, the buildings burn
S[9] = () => {
  const m = wf(9, 'mortar');
  return (<AbsoluteFill>
    <Reel F={F(9)} shake={[m + 4]} shots={[
      { id: 'a_ruins', at: 0, t: 'flash', m: { z0: 1.1, z1: 1.3 }, punch: [m + 4] },
      { id: 'a_vital', at: wf(9, 'buildings') - 4, t: 'whip', m: { z0: 1.2, z1: 1.35 } },
    ]} />
    <Smoke o={0.55} />
    <DayFlip at={0} out={m - 2} day={4} />
    <Flash at={m + 4} color="255,150,70" />
  </AbsoluteFill>);
};
// 10 - the truce, prisoners, dawn
S[10] = () => (<AbsoluteFill>
  <Reel F={F(10)} shots={[
    { id: 'a_pows', at: 0, t: 'dip', m: { z0: 1.05, z1: 1.2 } },
    { id: 'a_marched', at: wf(10, 'dawn') - 4, t: 'cut', m: { z0: 1.15, z1: 1.3 }, punch: [wf(10, 'gone')] },
  ]} />
  <TypeStamp at={wf(10, 'dawn') - 2} out={F(10)} text="05:00 · 21 SEP 1944" sub="THE BRIDGE IS LOST" y={360} />
</AbsoluteFill>);
// 11 - Nijmegen
S[11] = () => (<AbsoluteFill>
  <Reel F={F(11)} shots={[
    { id: 'a_flakpz', at: 0, t: 'dip', m: { z0: 1.05, z1: 1.2 } },
    { id: 'a_xxx', at: wf(11, 'nijmegen') - 6, t: 'whip', m: { z0: 1.1, z1: 1.3 }, punch: [wf(11, 'nijmegen')] },
  ]} />
</AbsoluteFill>);
// 12 - the bridge today (loops to the cold open)
S[12] = () => {
  const nm = wf(12, 'name');
  return (<AbsoluteFill>
    <Reel F={F(12)} shots={[
      { id: 'a_oost', at: 0, t: 'flash', m: { z0: 1.2, z1: 1.35 } },
      { id: 'a_brug', at: wf(12, 'thats') - 4, t: 'whip', m: { z0: 1.05, z1: 1.25 }, punch: [nm] },
    ]} />
    <TitleCard at={wf(12, 'thats') + 4} out={F(12) + 40} kicker="ARNHEM · TODAY" title="JOHN FROST BRIDGE" y={560} size={92} />
    <Letterbox open={-100} close={F(12) - 26} h={260} />
  </AbsoluteFill>);
};

export const SCENE_COMPS = Array.from({ length: 12 }, (_, i) => S[i + 1]);
