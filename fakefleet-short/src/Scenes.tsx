import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { BigNum, Letterbox, NameCard, Reel, TitleCard, TypeStamp } from './netflix';
import { Flash } from './fx2';
import { BrandEnd } from './Brand';
import { SatMap, type LL } from './SatMap';
import { SCENES, sec, wf } from './theme';
import timeline from './data/timeline.json';

/*
 * Buried Chronicles · "Churchill Built a Fleet of Fake Battleships (1914)" · Sat 2 Jan 2027 · Weird War Tech #1.
 * SHORT FORMULA v1: hook · who/where · stakes · the turn · proof · payoff · loop + brand.
 * Images: Royal Navy / IWM / Koninklijke Marine / public-domain postcards and photos (credited on screen). No photo of the dummy
 * ships themselves could be licensed here, so the liner Merion and the real HMS Tiger are shown as themselves; wood/canvas details
 * are text only. Map: Sentinel-2 imagery graded to parchment; routes illustrative.
 */
const F = (n: number) => SCENES[n - 1].frames + 10;
const S: Record<number, React.FC> = {};
const RED = '#c0392b', GOLD = '#c9962a';
const L: Record<string, LL> = { belfast: [54.6, -5.93], mudros: [39.87, 25.27], rosyth: [56.02, -3.4], gib: [36.14, -5.35] };
const NOTE = 'ROUTES ILLUSTRATIVE · PRESENT-DAY IMAGERY';
/** Darkens bright sea-and-sky photos so stamps and titles stay readable. */
const Shade: React.FC = () => <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.3) 28%, rgba(0,0,0,0.3) 62%, rgba(0,0,0,0.65) 100%)' }} />;

// 1 · HOOK - you torpedo a British battlecruiser; it was never real
S[1] = () => (<AbsoluteFill>
  <Reel F={F(1)} shots={[
    { id: 'dard', at: 0, m: { z0: 1.2, z1: 1.35, x0: 0.5, x1: 0.46 } },
    { id: 'tiger_1914', at: wf(1, 'torpedo') - 4, t: 'whip', m: { z0: 1.15, z1: 1.3 }, punch: [wf(1, 'battlecruiser')] },
    { id: 'merion', at: wf(1, 'never') - 4, t: 'flash', m: { z0: 1.0, z1: 1.08 } },
  ]} /><Shade />
  <TypeStamp at={4} out={wf(1, 'torpedo') - 4} text="1915 · THE AEGEAN SEA" sub="A GERMAN U-BOAT HUNTS" y={330} />
  <TitleCard at={wf(1, 'why') - 2} out={F(1)} kicker="IT WAS NEVER REAL" title="WHY?" y={560} size={130} />
  <Letterbox open={8} h={250} />
</AbsoluteFill>);
// 2 · WHO / WHERE - late 1914, Churchill, a fleet of fakes
S[2] = () => (<AbsoluteFill>
  <Reel F={F(2)} shots={[
    { id: 'churchill1904', at: 0, t: 'dip', m: { z0: 1.05, z1: 1.18, y0: 0.3, y1: 0.28 } },
    { id: 'grandfleet', at: wf(2, 'fleet') - 6, t: 'flash', m: { z0: 1.15, z1: 1.3 } },
  ]} /><Shade />
  <NameCard at={wf(2, 'winston') - 2} out={wf(2, 'idea') - 2} name="WINSTON CHURCHILL" role="FIRST LORD OF THE ADMIRALTY, 1911–1915" />
  <TypeStamp at={2} out={wf(2, 'winston') - 2} text="LATE 1914" sub="THE FIRST WORLD WAR" y={330} />
  <TitleCard at={wf(2, 'fake') - 2} out={F(2)} kicker="CHURCHILL'S IDEA" title="A FAKE FLEET" y={560} size={110} />
</AbsoluteFill>);
// 3 · STAKES - not enough battleships; ~a dozen merchant ships to Belfast
S[3] = () => (<AbsoluteFill>
  <Reel F={F(3)} shots={[
    { id: 'bs2', at: 0, t: 'whip', m: { z0: 1.2, z1: 1.35 } },
    { id: 'forth', at: wf(3, 'dozen') - 6, t: 'flash', m: { z0: 1.15, z1: 1.3 } },
  ]} /><Shade />
  <TypeStamp at={4} out={wf(3, 'dozen') - 6} text="TOO FEW BATTLESHIPS" sub="AND TOO MANY SEAS TO WATCH" y={330} />
  <BigNum at={wf(3, 'dozen') - 2} out={wf(3, 'belfast') - 2} to={12} prefix="~" label="MERCHANT SHIPS (SOURCES SAY 10–14)" y={430} color="#ffd27a" />
  <TitleCard at={wf(3, 'belfast') - 2} out={F(3)} kicker="SENT TO" title="BELFAST" y={560} size={120} />
</AbsoluteFill>);
// 4 · THE TURN - wooden turrets, canvas guns, ballast; Captain Haddock
S[4] = () => (<AbsoluteFill>
  <Reel F={F(4)} shots={[
    { id: 'merion', at: 0, t: 'dip', m: { z0: 1.0, z1: 1.08, x0: 0.45, x1: 0.55 } },
    { id: 'haddock', at: wf(4, 'commander') - 6, t: 'flash', m: { z0: 1.05, z1: 1.2, x0: 0.3, x1: 0.32, y0: 0.35, y1: 0.33 } },
  ]} /><Shade />
  <TypeStamp at={wf(4, 'wooden') - 2} out={wf(4, 'canvas') - 2} text="WOODEN TURRETS" sub="A DISGUISE, NOT A WARSHIP" y={330} />
  <TypeStamp at={wf(4, 'canvas') - 2} out={wf(4, 'tons') - 2} text="CANVAS GUNS" sub="PAINTED NAVY GREY" y={330} />
  <TypeStamp at={wf(4, 'tons') - 2} out={wf(4, 'commander') - 6} text="TONS OF BALLAST" sub="TO SIT LOW, LIKE A REAL BATTLESHIP" y={330} />
  <NameCard at={wf(4, 'captain') - 2} out={F(4)} name="CAPT. HERBERT HADDOCK" role="COMMANDER, THE DUMMY FLEET" />
</AbsoluteFill>);
// 5 · PROOF - Merion as "HMS Tiger", torpedoed by UB-8 in the Aegean, May 1915
S[5] = () => {
  const f5 = F(5), d = wf(5, 'aegean') - 4;
  return (<AbsoluteFill>
    <SatMap lv="5" keys={[{ at: 0, cam: { c: [47, 7], z: 0.62 } }, { at: d, cam: { c: [44, 12], z: 0.66 } }]} note={NOTE} snow={false}
      paths={[{ pts: [L.belfast, [48, -9], L.gib, [37.5, 12], [38.6, 22], L.mudros], color: GOLD, draw: [6, d - 4], w: 12, label: 'DISGUISED AS "HMS TIGER"' }]}
      marks={[{ at: L.belfast, label: 'BELFAST', t: 2, kind: 'hq' }, { at: L.mudros, label: 'THE AEGEAN', sub: 'MAY 1915', t: d - 20, kind: 'x', side: 'l' }]} />
    <Sequence from={d}>
      <Reel F={f5 - d} shots={[{ id: 'mudros', at: 0, t: 'flash', m: { z0: 1.1, z1: 1.25 } }, { id: 'ub8gun', at: wf(5, 'torpedoed') - d - 6, t: 'whip', m: { z0: 1.05, z1: 1.2 }, punch: [wf(5, 'torpedoed') - d] }]} /><Shade />
      <TitleCard at={wf(5, 'torpedoed') - d - 2} out={f5 - d} kicker="GERMAN SUBMARINE UB-8" title="TORPEDOED" y={560} size={110} />
    </Sequence>
    <Flash at={d} />
  </AbsoluteFill>);
};
// 6 · PAYOFF - they sank a battlecruiser that didn't exist; the real Tiger was in the North Sea
S[6] = () => (<AbsoluteFill>
  <Reel F={F(6)} shots={[
    { id: 'merion', at: 0, m: { z0: 1.0, z1: 1.08, x0: 0.5, x1: 0.55 } },
    { id: 'tiger_anchor', at: wf(6, 'real') - 6, t: 'whip', m: { z0: 1.1, z1: 1.25 } },
  ]} /><Shade />
  <TitleCard at={wf(6, 'didnt') - 4} out={wf(6, 'real') - 6} kicker="THE GERMANS SANK" title="A SHIP THAT DIDN'T EXIST" y={560} size={80} />
  <TypeStamp at={wf(6, 'real') - 2} out={F(6)} text="THE REAL HMS TIGER" sub="FAR AWAY · IN THE NORTH SEA" y={330} />
</AbsoluteFill>);
// 7 · LOOP + BRAND - 1939: Churchill builds another fake fleet
S[7] = () => {
  const brand = sec(timeline.duration + 1.2) - SCENES[6].from;
  return (<AbsoluteFill>
    <Reel F={F(7)} shots={[{ id: 'a9982', at: 0, t: 'dip', m: { z0: 1.1, z1: 1.25 } }]} /><Shade />
    <TitleCard at={wf(7, '1939') - 2} out={brand} kicker="1939 · CHURCHILL, AGAIN" title="ANOTHER FAKE FLEET" y={560} size={90} />
    <BrandEnd at={brand} />
  </AbsoluteFill>);
};

export const SCENE_COMPS = Array.from({ length: 7 }, (_, i) => S[i + 1]);
