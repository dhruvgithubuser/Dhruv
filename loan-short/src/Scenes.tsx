import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { BigNum, Letterbox, NameCard, Reel, TitleCard, TypeStamp } from './netflix';
import { Flash } from './fx2';
import { BrandEnd } from './Brand';
import { SatMap, type LL } from './SatMap';
import { SCENES, sec, wf } from './theme';
import timeline from './data/timeline.json';

/*
 * Buried Chronicles · "Britain Paid Off Its Last WW2 Loan in 2006" · posted on the 20th anniversary (29 Dec 2026).
 * MASTER FORMAT: hook · setting · story · parchment map · revelation · conclusion · brand.
 * Images: UK Ministry of Information / IWM, U.S. Office of War Information, NARA, IMF, National Archives UK (public domain);
 * one CC BY-SA photo of the Bretton Woods conference (not used if not needed). Map: Sentinel-2 imagery graded to parchment.
 */
const F = (n: number) => SCENES[n - 1].frames + 10;
const S: Record<number, React.FC> = {};
const GOLD = '#c9962a', RED = '#c0392b';
const L: Record<string, LL> = { london: [51.5, -0.12], washington: [38.9, -77.04], ottawa: [45.42, -75.7] };
const NOTE = 'ROUTES ILLUSTRATIVE · PRESENT-DAY IMAGERY';

// 1 · HOOK - victory, and broke
S[1] = () => (<AbsoluteFill>
  <Reel F={F(1)} shots={[
    { id: 'l_piccadilly', at: 0, m: { z0: 1.05, z1: 1.22, x0: 0.5, x1: 0.46 } },
    { id: 'l_ration', at: wf(1, 'broke') - 4, t: 'whip', m: { z0: 1.1, z1: 1.25, y0: 0.4, y1: 0.36 }, punch: [wf(1, 'broke')] },
  ]} />
  <TypeStamp at={wf(1, 'won') - 4} out={wf(1, 'broke') - 4} text="1945 · VICTORY" sub="LONDON CELEBRATES" y={330} />
  <BigNum at={wf(1, 'borrow') + 4} out={wf(1, 'how') - 2} to={4} prefix="~$" suffix=" BILLION" label="BORROWED" y={430} color="#ffd27a" />
  <TitleCard at={wf(1, 'how') - 2} out={F(1)} kicker="ONE LOAN" title="HOW LONG TO PAY IT BACK?" y={560} size={90} />
  <Letterbox open={8} h={250} />
</AbsoluteFill>);
// 2 · SETTING - Japan surrenders; Lend-Lease ends
S[2] = () => (<AbsoluteFill>
  <Reel F={F(2)} shots={[
    { id: 'l_truman', at: 0, t: 'dip', m: { z0: 1.05, z1: 1.22, x0: 0.5, x1: 0.47 } },
    { id: 'l_llfood', at: wf(2, 'lendlease') - 6, t: 'flash', m: { z0: 1.1, z1: 1.28 } },
  ]} />
  <TypeStamp at={4} out={wf(2, 'lendlease') - 6} text="14 AUGUST 1945" sub="TRUMAN ANNOUNCES JAPAN'S SURRENDER" y={330} />
  <TypeStamp at={wf(2, 'lendlease') - 2} out={F(2)} text="LEND-LEASE: ENDED" sub="THE AID THAT KEPT BRITAIN FIGHTING" y={330} />
</AbsoluteFill>);
// 3 · SETTING - out of money; Keynes warns
S[3] = () => (<AbsoluteFill>
  <Reel F={F(3)} shots={[
    { id: 'l_rationbook', at: 0, t: 'whip', m: { z0: 1.05, z1: 1.2, y0: 0.4, y1: 0.36 } },
    { id: 'l_keynes', at: wf(3, 'keynes') - 6, t: 'flash', m: { z0: 1.0, z1: 1.14, y0: 0.3, y1: 0.28 } },
  ]} />
  <TypeStamp at={4} out={wf(3, 'keynes') - 6} text="BRITAIN IS ALMOST BROKE" sub="RATIONING CONTINUES" y={330} />
  <NameCard at={wf(3, 'keynes') - 2} out={wf(3, 'financial') - 4} name="JOHN MAYNARD KEYNES" role="ECONOMIST" />
  <TitleCard at={wf(3, 'financial') - 4} out={F(3)} kicker="KEYNES WARNS OF" title="A FINANCIAL DUNKIRK" y={560} size={96} />
</AbsoluteFill>);
// 4 · STORY - to Washington; the loan; Canada
S[4] = () => {
  const f4 = F(4), cut = wf(4, 'december') - 4;
  return (<AbsoluteFill>
    <SatMap lv="4" keys={[{ at: 0, cam: { c: [46, -37], z: 0.8 } }, { at: cut, cam: { c: [45, -38.5], z: 0.86 } }]} note={NOTE} snow={false}
      paths={[{ pts: [L.london, [53, -30], [45, -60], L.washington], color: GOLD, draw: [6, cut - 4], w: 14, label: 'TO WASHINGTON' }]}
      marks={[{ at: L.london, label: 'LONDON', t: 2, kind: 'hq', side: 'l' }, { at: L.washington, label: 'WASHINGTON', t: cut - 20, kind: 'dot' }]} />
    <Sequence from={cut}>
      <Reel F={f4 - cut} shots={[{ id: 'l_white', at: 0, t: 'flash', m: { z0: 1.0, z1: 1.15, y0: 0.3, y1: 0.28 } }]} />
      <TitleCard at={6} out={wf(4, 'canada') - cut - 4} kicker="DECEMBER 1945 · 2% · 50 YEARS" title="$3.75 BILLION" y={560} size={110} />
      <TypeStamp at={wf(4, 'canada') - cut - 2} out={f4 - cut} text="CANADA: OVER $1 BILLION MORE" sub="KEYNES (RIGHT) WITH U.S. NEGOTIATOR HARRY DEXTER WHITE, 1946" y={330} />
    </Sequence>
  </AbsoluteFill>);
};
// 5 · STORY - repayments; six deferrals
S[5] = () => (<AbsoluteFill>
  <Reel F={F(5)} shots={[
    { id: 'l_attlee', at: 0, t: 'dip', m: { z0: 1.05, z1: 1.18, y0: 0.32, y1: 0.3 } },
    { id: 'l_ration', at: wf(5, 'six') - 6, t: 'whip', m: { z0: 1.3, z1: 1.45, y0: 0.45, y1: 0.4 } },
  ]} />
  <TypeStamp at={4} out={wf(5, 'six') - 6} text="THE REPAYMENTS BEGIN" sub="ONE PAYMENT A YEAR" y={330} />
  <TitleCard at={wf(5, 'six') - 2} out={F(5)} kicker="PAYMENTS PUT OFF" title="1956 · 1957 · 1964 · 1965 · 1968 · 1976" y={560} size={62} />
</AbsoluteFill>);
// 6 · REVELATION - 61 years; 29 December 2006; the last payments
S[6] = () => {
  const f6 = F(6), d = wf(6, '29') - 4;
  return (<AbsoluteFill>
    <Reel F={d + 10} shots={[{ id: 'l_piccadilly', at: 0, t: 'flash', m: { z0: 1.3, z1: 1.45, x0: 0.5, x1: 0.5 } }]} />
    <BigNum at={wf(6, '61') - 2} out={d} to={61} label="YEARS AFTER THE WAR" y={430} color="#ffd27a" />
    <Sequence from={d}>
      <SatMap lv="4" keys={[{ at: 0, cam: { c: [45, -37], z: 0.8 } }, { at: f6 - d, cam: { c: [45, -38.5], z: 0.86 } }]} note={NOTE} snow={false}
        paths={[{ pts: [L.london, [52, -30], [44, -60], L.washington], color: RED, draw: [wf(6, 'america') - d - 8, wf(6, 'america') - d + 16], w: 14 }, { pts: [L.london, [54, -30], [49, -60], L.ottawa], color: RED, draw: [wf(6, 'canada') - d - 8, wf(6, 'canada') - d + 16], w: 12 }]}
        marks={[{ at: L.london, label: 'LONDON', t: 0, kind: 'hq', side: 'l' }, { at: L.washington, label: 'WASHINGTON', sub: '$83 MILLION', t: wf(6, 'america') - d, kind: 'dot' }, { at: L.ottawa, label: 'OTTAWA', sub: '~$23 MILLION', t: wf(6, 'canada') - d, kind: 'dot' }]}
        title={{ at: 4, out: f6 - d, top: '29 DECEMBER 2006', sub: 'THE LAST PAYMENTS' }} />
    </Sequence>
    <Flash at={d} />
  </AbsoluteFill>);
};
// 7 · CONCLUSION + BRAND - twenty years ago today
S[7] = () => {
  const brand = sec(timeline.duration + 1.2) - SCENES[6].from;
  return (<AbsoluteFill>
    <Reel F={F(7)} shots={[{ id: 'l_timessq', at: 0, t: 'dip', m: { z0: 1.0, z1: 1.12, y0: 0.4, y1: 0.38 } }]} />
    <TitleCard at={wf(7, 'paid') - 4} out={brand} kicker="29 DECEMBER 2006 · 20 YEARS AGO TODAY" title="PAID IN FULL" y={560} size={120} />
    <BrandEnd at={brand} />
  </AbsoluteFill>);
};

export const SCENE_COMPS = Array.from({ length: 7 }, (_, i) => S[i + 1]);
