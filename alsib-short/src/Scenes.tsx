import React from 'react';
import { AbsoluteFill } from 'remotion';
import { BigNum, Letterbox, Reel, TitleCard, TypeStamp } from './netflix';
import { Flash, Frost } from './fx2';
import { BrandEnd, ParchmentMap, US_FRAC, cityCam, type Cam } from './ParchmentMap';
import { SCENES, sec, timeline, wf } from './theme';

/*
 * Buried Chronicles · Episode 001 · "America Flew Nearly 8,000 Warplanes to Stalin Through Alaska" (ALSIB, 1942-45).
 * MASTER FORMAT: hook (0-8 s) · setting (8-19) · story (19-41) · revelation (41-49) · conclusion (49-58) · brand (58-60).
 * Real images: USAAF / Signal Corps / Library of Congress photographs, a 1946 U.S. State Department map, present-day
 * photos (labelled PHOTO · TODAY), and the signature parchment map with the real airfields of the route.
 */
const F = (n: number) => SCENES[n - 1].frames + 10;
type SC = React.FC;
const S: Record<number, SC> = {};
const WIDE: Cam = { x: 1500, y: 1250, z: 0.42 };

// 1 · HOOK - a Lend-Lease fighter at Nome, then Siberia
S[1] = () => (<AbsoluteFill>
  <Reel F={F(1)} shots={[
    { id: 'a_p39nome', at: 0, m: { z0: 1.0, z1: 1.22, x0: 0.45, x1: 0.42 }, punch: [wf(1, 'warplane')] },
    { id: 'a_oym', at: wf(1, 'fly') - 4, t: 'whip', m: { z0: 1.22, z1: 1.0 }, punch: [wf(1, 'siberia')] },
  ]} />
  <Frost n={45} o={0.55} />
  <Letterbox open={8} h={260} />
</AbsoluteFill>);
// 2 · SETTING - the Lend-Lease routes; the southern route via Iran
S[2] = () => (<AbsoluteFill>
  <Reel F={F(2)} shots={[
    { id: 'a_llmap', at: 0, t: 'dip', m: { z0: 1.0, z1: 1.35, x0: 0.55, x1: 0.62, y0: 0.5, y1: 0.55 } },
    { id: 'a_iran', at: wf(2, 'iran') - 6, t: 'whip', m: { z0: 1.1, z1: 1.25 }, punch: [wf(2, 'slow')] },
  ]} />
  <TypeStamp at={4} out={wf(2, 'iran') - 6} text="1942 · LEND-LEASE" sub="AMERICAN AIRCRAFT FOR THE SOVIET UNION" y={330} />
</AbsoluteFill>);
// 3 · SETTING - the new route on the parchment map: Montana -> Canada -> Fairbanks
S[3] = () => {
  const f3 = F(3);
  return (<ParchmentMap keys={[{ at: 0, cam: WIDE }, { at: Math.round(f3 * 0.45), cam: { x: 2300, y: 1550, z: 0.72 } }, { at: f3, cam: cityCam('Fairbanks', 0.85) }]}
    draw={[6, f3 - 6, 0, US_FRAC]} show={['Great Falls', 'Edmonton', 'Whitehorse', 'Fairbanks']}
    title={{ at: 4, out: f3, top: 'THE NORTHWEST STAGING ROUTE', sub: 'MONTANA → FAIRBANKS · 1942' }} />);
};
// 4 · STORY - Ladd Field; the hand-over; the first 12 bombers
S[4] = () => (<AbsoluteFill>
  <Reel F={F(4)} shots={[
    { id: 'a_ladd', at: 0, t: 'flash', m: { z0: 1.0, z1: 1.25 } },
    { id: 'a_machin', at: wf(4, 'soviet') - 4, t: 'cut', m: { z0: 1.05, z1: 1.18, x0: 0.7, x1: 0.68, y0: 0.4, y1: 0.4 }, punch: [wf(4, 'over')] },
    { id: 'a_nome', at: wf(4, 'first') - 4, t: 'whip', m: { z0: 1.15, z1: 1.35, x0: 0.4, x1: 0.35 }, punch: [wf(4, '12')] },
  ]} />
  <TypeStamp at={4} out={wf(4, 'first') - 4} text="FAIRBANKS, ALASKA" sub="LADD FIELD · 1942" y={330} />
  <TypeStamp at={wf(4, 'first') - 2} out={F(4)} text="3 SEPTEMBER 1942" sub="THE FIRST 12 A-20 BOMBERS ARRIVE" y={330} />
</AbsoluteFill>);
// 5 · STORY - the five Soviet regiments, relay by relay, to Krasnoyarsk
S[5] = () => {
  const f5 = F(5), cold = wf(5, 'coldest');
  return (<AbsoluteFill>
    <ParchmentMap keys={[{ at: 0, cam: cityCam('Fairbanks', 0.85) }, { at: Math.round(f5 * 0.35), cam: cityCam('Uelkal', 0.8) }, { at: cold, cam: cityCam('Oymyakon', 0.85) }, { at: f5, cam: { x: 900, y: 1300, z: 0.5 } }]}
      draw={[4, f5 - 8, US_FRAC, 1]} show={['Fairbanks', 'Nome', 'Uelkal', 'Seymchan', 'Oymyakon', 'Yakutsk', 'Kirensk', 'Krasnoyarsk']}
      title={{ at: 4, out: cold - 4, top: '5 SOVIET REGIMENTS', sub: 'FAIRBANKS → KRASNOYARSK, IN RELAYS' }} />
    {/* coldest: frost creeps in */}
    <AbsoluteFill style={{ opacity: 0 }} />
    <Frost n={cold > 0 ? 60 : 0} o={0.6} />
  </AbsoluteFill>);
};
// 6 · STORY - the numbers
S[6] = () => {
  const n = wf(6, '8000'), only = wf(6, 'only');
  return (<AbsoluteFill>
    <Reel F={F(6)} shots={[
      { id: 'a_a20line', at: 0, t: 'flash', m: { z0: 1.05, z1: 1.25 } },
      { id: 'a_p63', at: only - 4, t: 'whip', m: { z0: 1.1, z1: 1.3, x0: 0.45, x1: 0.42 }, punch: [wf(6, '133')] },
    ]} />
    <BigNum at={n - 2} out={only - 4} to={8000} prefix="~" label="AIRCRAFT DELIVERED · 1942–45" y={470} />
    <BigNum at={wf(6, '133') - 2} out={F(6)} to={133} label="LOST EN ROUTE · U.S. AIR FORCE FIGURE" y={470} color="#ff5a3c" />
  </AbsoluteFill>);
};
// 7 · REVELATION - more than planes
S[7] = () => {
  const s = wf(7, 'agents');
  return (<AbsoluteFill>
    <Reel F={F(7)} shake={[s]} shots={[
      { id: 'a_ladd', at: 0, t: 'glitch', m: { z0: 1.5, z1: 1.7, x0: 0.6, x1: 0.62 } },
      { id: 'a_machin', at: s - 4, t: 'flash', m: { z0: 1.5, z1: 1.7, x0: 0.75, x1: 0.73, y0: 0.4, y1: 0.4 } },
    ]} />
    <AbsoluteFill style={{ background: 'rgba(10,8,6,0.35)' }} />
    <TitleCard at={s - 2} out={F(7)} kicker="ACCORDING TO U.S. AIR FORCE HISTORIANS" title="AGENTS. SECRETS. SEALED BAGS." y={560} size={78} />
    <Flash at={s} color="255,90,60" />
  </AbsoluteFill>);
};
// 8 · CONCLUSION - September 1945; the Cold War
S[8] = () => {
  const f8 = F(8);
  return (<ParchmentMap keys={[{ at: 0, cam: cityCam('Fairbanks', 0.8) }, { at: f8, cam: { ...WIDE, z: 0.5 } }]} draw={[0, 1, 1, 1]} plane={false} dark={0.35}
    title={{ at: 4, out: f8, top: 'SEPTEMBER 1945', sub: 'THE SOVIETS LEAVE FAIRBANKS' }} />);
};
// 9 · CONCLUSION + BRAND - the airmen who never went home
S[9] = () => {
  const brand = sec(timeline.duration + 0.1) - SCENES[8].from;
  return (<AbsoluteFill>
    <Reel F={F(9)} shots={[{ id: 'a_memorial', at: 0, t: 'flash', m: { z0: 1.0, z1: 1.18, y0: 0.4, y1: 0.35 } }]} />
    <Frost n={40} o={0.5} />
    <TitleCard at={wf(9, 'thirteen') - 2} out={brand} kicker="BURIED IN ALASKA" title="13 SOVIET AIRMEN" y={560} size={100} />
    <BrandEnd at={brand} />
  </AbsoluteFill>);
};

export const SCENE_COMPS = Array.from({ length: 9 }, (_, i) => S[i + 1]);
