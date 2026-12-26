import React from 'react';
import { AbsoluteFill } from 'remotion';
import { BigNum, DayFlip, Letterbox, NameCard, Reel, Smoke, TitleCard, TypeStamp, type Move } from './netflix';
import { Flash } from './fx2';
import { SCENES, wf } from './theme';

/*
 * "2 Hours to Surrender. He Answered With 1 Word (1944)" - Netflix-style 9:16 Short.
 * Real images only: McAuliffe's own Christmas message of 24 Dec 1944 (which reprinted the German demand and the reply),
 * U.S. Army / NARA photographs, a U.S. Army CMH map, and a present-day photo of the McAuliffe monument.
 */
const F = (n: number) => SCENES[n - 1].frames + 10;
type SC = React.FC;
const S: Record<number, SC> = {};

// The real letter is shown full height in 9:16, so y = the passage's height on the page.
// zoom 1.35x tighter than given; near the page bottom keep z high enough that the page edge never shows (0.4 + z * (1 - y) >= 1)
const L = (y: number, z0 = 2.2, z1 = 2.5, x = 0.45): Move => { const lo = 0.62 / Math.max(0.05, 1 - y); return { z0: Math.max(lo, z0 * 1.35), z1: Math.max(lo, z1 * 1.35), x0: x, x1: x, y0: y, y1: y, to: [0.5, 0.4] }; };
const DEMAND = 0.485, ANNIHIL = 0.585, HOURS = 0.607, GUNS = 0.645, NUTS = 0.785, REPLY = 0.8;

// 1 - cold open
S[1] = () => (<AbsoluteFill>
  <Reel F={F(1)} shots={[
    { id: 'letter', at: 0, m: L(ANNIHIL, 2.8, 2.4, 0.5), punch: [wf(1, 'annihilated')] },
    { id: 'd_28bast', at: wf(1, '22000') - 3, t: 'flash', m: { z0: 1.15, z1: 1.3 }, punch: [wf(1, '22000') + 2] },
    { id: 'd_mcaugl', at: wf(1, 'what') - 3, t: 'whip', m: { z0: 1.2, z1: 1.35, x0: 0.5, x1: 0.48 }, punch: [wf(1, 'write')] },
  ]} />
  <Letterbox open={8} h={260} />
</AbsoluteFill>);
// 2 - Bastogne, surrounded
S[2] = () => (<AbsoluteFill>
  <Reel F={F(2)} shake={[wf(2, 'surrounded')]} shots={[
    { id: 'cmhmap', at: 0, t: 'dip', m: { z0: 1.6, z1: 2.0, x0: 0.5, x1: 0.5, y0: 0.5, y1: 0.5 } },
    { id: 'd_hole', at: wf(2, 'americans') - 4, t: 'whip', m: { z0: 1.1, z1: 1.3 }, punch: [wf(2, 'surrounded')] },
  ]} />
  <TypeStamp at={4} out={wf(2, 'americans') - 4} text="22 DECEMBER 1944" sub="BASTOGNE, BELGIUM" />
</AbsoluteFill>);
// 3 - four Germans under a white flag
S[3] = () => (<AbsoluteFill>
  <Reel F={F(3)} shots={[{ id: 'd_germg', at: 0, t: 'flash', m: { z0: 1.0, z1: 1.2 } }]} />
  <TypeStamp at={wf(3, 'four') - 2} out={F(3)} text="A FLAG OF TRUCE" sub="A MAJOR, A LIEUTENANT, 2 SOLDIERS" y={360} />
</AbsoluteFill>);
// 4 - the typed letter
S[4] = () => (<AbsoluteFill>
  <Reel F={F(4)} shots={[
    { id: 'letter', at: 0, t: 'dip', m: L(DEMAND, 2.0, 2.3) },
    { id: 'letter', at: wf(4, 'one') - 3, t: 'glitch', m: L(ANNIHIL, 2.4, 2.7, 0.5), punch: [wf(4, 'annihilation'), wf(4, 'surrender')] },
  ]} />
</AbsoluteFill>);
// 5 - two hours, then the guns
S[5] = () => {
  const fire = wf(5, 'fire');
  return (<AbsoluteFill>
    <Reel F={F(5)} shake={[fire]} shots={[
      { id: 'letter', at: 0, t: 'flash', m: L(HOURS, 2.6, 2.9, 0.4) },
      { id: 'letter', at: wf(5, 'after') - 3, t: 'whip', m: L(GUNS, 2.4, 2.7, 0.45), punch: [fire] },
    ]} />
    <BigNum at={wf(5, 'two')} out={wf(5, 'after') - 3} to={2} label="HOURS TO DECIDE" y={420} color="#ff5a3c" />
    <Flash at={fire} color="255,150,70" /><Flash at={fire + 10} color="255,150,70" />
  </AbsoluteFill>);
};
// 6 - McAuliffe: "Aw, nuts."
S[6] = () => {
  const aw = wf(6, 'aw');
  return (<AbsoluteFill>
    <Reel F={F(6)} shots={[
      { id: 'd_mcaugl', at: 0, t: 'dip', m: { z0: 1.15, z1: 1.35, x0: 0.5, x1: 0.5 } },
      { id: 'mcauliffe', at: wf(6, 'crumpled') - 4, t: 'whip', m: { z0: 1.05, z1: 1.2 }, punch: [wf(6, 'nuts')] },
    ]} />
    <NameCard at={wf(6, 'brigadier') - 4} out={wf(6, 'crumpled') - 4} name="BRIG. GEN. ANTHONY McAULIFFE" role="ACTING COMMANDER, 101ST AIRBORNE" />
    <TitleCard at={aw - 2} out={F(6)} kicker="ACCORDING TO THOSE IN THE ROOM" title="“AW, NUTS.”" y={620} size={120} />
  </AbsoluteFill>);
};
// 7 - the staff
S[7] = () => (<AbsoluteFill>
  <Reel F={F(7)} shots={[{ id: 'xmasdinner', at: 0, t: 'flash', m: { z0: 1.1, z1: 1.3 }, punch: [wf(7, 'tough')] }]} />
  <TypeStamp at={wf(7, 'one') - 4} out={F(7)} text="LT. COL. HARRY KINNARD" sub="OF McAULIFFE'S STAFF" y={300} />
</AbsoluteFill>);
// 8 - the reply, typed
S[8] = () => {
  const n = wf(8, 'nuts');
  return (<AbsoluteFill>
    <Reel F={F(8)} shots={[
      { id: 'letter', at: 0, t: 'dip', m: L(REPLY - 0.02, 2.0, 2.3, 0.4) },
      { id: 'letter', at: n - 3, t: 'flash', m: L(NUTS, 3.0, 3.4, 0.43), punch: [n] },
    ]} />
    <TypeStamp at={4} out={n - 4} text="22 DECEMBER 1944" sub="THE OFFICIAL REPLY" y={300} />
  </AbsoluteFill>);
};
// 9 - Harper delivers it
S[9] = () => (<AbsoluteFill>
  <Reel F={F(9)} shots={[
    { id: 'd_ottersbach', at: 0, t: 'whip', m: { z0: 1.1, z1: 1.25 } },
    { id: 'letter', at: wf(9, 'german') - 4, t: 'cut', m: L(NUTS, 2.4, 2.8, 0.43), punch: [wf(9, 'confused')] },
  ]} />
  <TypeStamp at={wf(9, 'colonel') - 2} out={wf(9, 'german') - 4} text="COL. JOSEPH HARPER" sub="HIS REGIMENT: 327TH GLIDER INFANTRY" y={300} />
</AbsoluteFill>);
// 10 - "Go to hell."
S[10] = () => {
  const g = wf(10, 'go');
  return (<AbsoluteFill>
    <Reel F={F(10)} shake={[g]} shots={[{ id: 'd_hole', at: 0, t: 'flash', m: { z0: 1.3, z1: 1.45 }, punch: [g] }]} />
    <TitleCard at={g - 3} out={F(10)} kicker="IN PLAIN ENGLISH" title="GO TO HELL." y={620} size={140} />
  </AbsoluteFill>);
};
// 11 - the ring holds, the tanks arrive
S[11] = () => {
  const t = wf(11, 'tanks');
  return (<AbsoluteFill>
    <Reel F={F(11)} shots={[
      { id: 'tds', at: 0, t: 'dip', m: { z0: 1.1, z1: 1.25 } },
      { id: 'airdrop', at: wf(11, 'ring') - 4, t: 'whip', m: { z0: 1.1, z1: 1.3 } },
      { id: 'cobraking', at: t - 6, t: 'flash', m: { z0: 1.1, z1: 1.3, x0: 0.55, x1: 0.55 }, punch: [t] },
    ]} />
    <Smoke o={0.25} />
    <DayFlip at={wf(11, 'four') - 2} out={t - 6} day={4} month="DECEMBER 1944" title="+4 DAYS" strike="26 DEC · RELIEVED" />
  </AbsoluteFill>);
};
// 12 - the nickname (loops to the cold open)
S[12] = () => {
  const n = wf(12, 'nuts');
  return (<AbsoluteFill>
    <Reel F={F(12)} shots={[
      { id: 'patton_mcauliffe', at: 0, t: 'flash', m: { z0: 1.05, z1: 1.2 } },
      { id: 'd_mcmonument', at: wf(12, 'nickname') - 4, t: 'whip', m: { z0: 1.05, z1: 1.2 }, punch: [n] },
    ]} />
    <TitleCard at={n - 2} out={F(12) + 40} kicker="HIS NICKNAME, FOR LIFE" title="“NUTS”" y={560} size={150} />
    <Letterbox open={-100} close={F(12) - 24} h={260} />
  </AbsoluteFill>);
};

export const SCENE_COMPS = Array.from({ length: 12 }, (_, i) => S[i + 1]);
