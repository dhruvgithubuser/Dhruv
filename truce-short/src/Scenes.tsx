import React from 'react';
import { AbsoluteFill } from 'remotion';
import { BigNum, Letterbox, NameCard, Reel, Smoke, TitleCard, TypeStamp } from './netflix';
import { Candles, Flash, Frost } from './fx2';
import { SCENES, wf } from './theme';

/*
 * "100,000 Soldiers Stopped the War for Christmas (1914)" - Netflix-style 9:16 Short (War Legends #1).
 * Real images: IWM photographs of the truce itself (Q 50719, Q 50720), period trench photographs, the Illustrated
 * London News drawing of January 1915, and present-day memorials. Quotes: Capt. Robert Miles's Christmas Day letter
 * and Pte. Henry Williamson's Boxing Day letter, as given in the Wikipedia article "Christmas truce".
 */
const F = (n: number) => SCENES[n - 1].frames + 10;
type SC = React.FC;
const S: Record<number, SC> = {};

// 1 - cold open: Christmas Eve, the enemy trench
S[1] = () => (<AbsoluteFill>
  <Reel F={F(1)} shots={[
    { id: 't_ypres', at: 0, m: { z0: 1.0, z1: 1.25 }, punch: [wf(1, 'killing')] },
    { id: 't_gertrench', at: wf(1, 'singing') - 4, t: 'flash', m: { z0: 1.15, z1: 1.3 }, punch: [wf(1, 'singing')] },
  ]} />
  <Candles y={760} at={wf(1, 'singing') - 4} />
  <Frost n={40} o={0.5} />
  <Letterbox open={8} h={260} />
</AbsoluteFill>);
// 2 - the Western Front
S[2] = () => (<AbsoluteFill>
  <Reel F={F(2)} shots={[{ id: 't_swiss', at: 0, t: 'dip', m: { z0: 1.05, z1: 1.3, y0: 0.6, y1: 0.5 }, punch: [wf(2, 'swiss')] }]} />
  <TypeStamp at={4} out={F(2)} text="THE WESTERN FRONT" sub="NORTH SEA → SWITZERLAND · DEC 1914" />
</AbsoluteFill>);
// 3 - candles, trees, carols
S[3] = () => (<AbsoluteFill>
  <Reel F={F(3)} shots={[
    { id: 't_gertrench', at: 0, t: 'dip', m: { z0: 1.2, z1: 1.4 }, punch: [wf(3, 'candles')] },
    { id: 't_cheshire', at: wf(3, 'british') - 4, t: 'whip', m: { z0: 1.1, z1: 1.25 } },
  ]} />
  <Candles y={700} at={wf(3, 'candles') - 6} n={11} />
  <Frost n={50} o={0.55} />
  <TypeStamp at={wf(3, 'carols') - 4} out={wf(3, 'british') - 4} text="24 DECEMBER 1914" sub="THE CAROLS BEGIN" y={340} />
</AbsoluteFill>);
// 4 - Captain Miles hears them
S[4] = () => (<AbsoluteFill>
  <Reel F={F(4)} shots={[{ id: 't_nml', at: 0, t: 'flash', m: { z0: 1.22, z1: 1.22, x0: 0.15, x1: 0.45, y0: 0.38, y1: 0.38 } }]} />
  <Frost n={70} o={0.7} />
  <NameCard at={wf(4, 'captain') - 4} out={wf(4, 'merry') - 4} name="CAPT. ROBERT MILES" role="KING'S SHROPSHIRE L.I." />
  <TitleCard at={wf(4, 'merry') - 3} out={F(4)} kicker="ACROSS NO MAN'S LAND" title="“MERRY CHRISTMAS, ENGLISHMEN.”" y={600} size={84} />
</AbsoluteFill>);
// 5 - they climb out
S[5] = () => (<AbsoluteFill>
  <Reel F={F(5)} shots={[{ id: 't_iwm', at: 0, t: 'whip', m: { z0: 1.05, z1: 1.3 }, punch: [wf(5, 'unarmed')] }]} />
  <Frost n={30} o={0.4} />
</AbsoluteFill>);
// 6 - handshakes and swaps
S[6] = () => (<AbsoluteFill>
  <Reel F={F(6)} shots={[
    { id: 't_iln', at: 0, t: 'flash', m: { z0: 1.1, z1: 1.3, x0: 0.6, x1: 0.62 } },
    { id: 't_iln', at: wf(6, 'swap') - 3, t: 'cut', m: { z0: 1.5, z1: 1.7, x0: 0.35, x1: 0.33, y0: 0.5, y1: 0.5 }, punch: [wf(6, 'hats')] },
  ]} />
</AbsoluteFill>);
// 7 - the private's letter
S[7] = () => (<AbsoluteFill>
  <Reel F={F(7)} shots={[{ id: 't_lrb', at: 0, t: 'dip', m: { z0: 1.1, z1: 1.3 }, punch: [wf(7, 'german')] }]} />
  <TypeStamp at={wf(7, 'private') - 4} out={F(7)} text="PTE. HENRY WILLIAMSON, 19" sub="LONDON RIFLE BRIGADE · LETTER, 26 DEC 1914" y={300} />
</AbsoluteFill>);
// 8 - 100,000 men; burying the dead together; football
S[8] = () => {
  const n = wf(8, '100000');
  return (<AbsoluteFill>
    <Reel F={F(8)} shots={[
      { id: 't_iwm', at: 0, t: 'flash', m: { z0: 1.3, z1: 1.45, x0: 0.3, x1: 0.32 }, punch: [n] },
      { id: 't_burial', at: wf(8, 'bury') - 4, t: 'whip', m: { z0: 1.1, z1: 1.3 } },
    ]} />
    <BigNum at={n} out={wf(8, 'bury') - 4} to={100000} label="MEN STOPPED FIGHTING" y={470} />
  </AbsoluteFill>);
};
// 9 - "We can't shoot them in cold blood."
S[9] = () => (<AbsoluteFill>
  <Reel F={F(9)} shots={[{ id: 't_iwm', at: 0, t: 'dip', m: { z0: 1.5, z1: 1.65, x0: 0.6, x1: 0.58 } }]} />
  <TitleCard at={wf(9, 'we') - 3} out={F(9)} kicker="CAPT. ROBERT MILES · CHRISTMAS DAY" title="“WE CAN'T SHOOT THEM IN COLD BLOOD.”" y={560} size={80} />
</AbsoluteFill>);
// 10 - five days later
S[10] = () => (<AbsoluteFill>
  <Reel F={F(10)} shots={[{ id: 't_nml', at: 0, t: 'dip', m: { z0: 1.25, z1: 1.25, x0: 0.7, x1: 0.85, y0: 0.38, y1: 0.38 } }]} />
  <TypeStamp at={wf(10, 'killed') - 4} out={F(10)} text="30 DECEMBER 1914" sub="KILLED IN ACTION" y={420} />
  <Smoke o={0.25} />
</AbsoluteFill>);
// 11 - the war resumes; truces banned
S[11] = () => (<AbsoluteFill>
  <Reel F={F(11)} shake={[wf(11, 'banned')]} shots={[
    { id: 't_langemarck', at: 0, t: 'glitch', m: { z0: 1.1, z1: 1.3 }, punch: [wf(11, 'banned')] },
    { id: 't_lancs', at: wf(11, 'never') - 4, t: 'whip', m: { z0: 1.1, z1: 1.3 } },
  ]} />
  <Flash at={wf(11, 'banned')} color="255,150,70" />
</AbsoluteFill>);
// 12 - the guns went quiet (loops to the cold open)
S[12] = () => {
  const q = wf(12, 'quiet');
  return (<AbsoluteFill>
    <Reel F={F(12)} shots={[
      { id: 't_cross', at: 0, t: 'flash', m: { z0: 1.05, z1: 1.2 } },
      { id: 't_memorial', at: wf(12, '1914') - 4, t: 'whip', m: { z0: 1.05, z1: 1.2 }, punch: [q] },
    ]} />
    <Frost n={40} o={0.5} />
    <TitleCard at={q - 6} out={F(12) + 40} kicker="CHRISTMAS 1914" title="THE GUNS WENT QUIET" y={560} size={96} />
    <Letterbox open={-100} close={F(12) - 24} h={260} />
  </AbsoluteFill>);
};

export const SCENE_COMPS = Array.from({ length: 12 }, (_, i) => S[i + 1]);
