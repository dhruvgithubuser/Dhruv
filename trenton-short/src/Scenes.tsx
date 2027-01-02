import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { BigNum, Letterbox, NameCard, Reel, TitleCard, TypeStamp } from './netflix';
import { Flash } from './fx2';
import { BrandEnd } from './Brand';
import { LightLeak, Note, PL, SatMap, Snow, type Path } from './SatMap';
import { SCENES, sec, wf } from './theme';
import timeline from './data/timeline.json';

/*
 * Buried Chronicles · "Washington's 3-Word Password on Christmas Night (1776)" · Trenton, 25-26 Dec 1776.
 * MASTER FORMAT: hook · setting (satellite parchment maps) · story · revelation · answer · brand.
 * Images: period and later paintings/engravings/portraits (public domain, labelled with artist and year),
 * U.S. Army / USMA maps, Sentinel-2 imagery graded to parchment. The note is an ILLUSTRATION.
 */
const F = (n: number) => SCENES[n - 1].frames + 10;
const S: Record<number, React.FC> = {};
const GOLD = '#c9962a', RED = '#b3261e';
const CROSS: Path = { pts: [PL.mckonkey, PL.johnson], color: GOLD, draw: [-2, -1], w: 16 };
const MARCH: Path = { pts: [PL.johnson, PL.birmingham], color: GOLD, draw: [-2, -1], w: 12 };

// 1 · HOOK - Leutze's painting, snow, the question
S[1] = () => (<AbsoluteFill>
  <Reel F={F(1)} shots={[
    { id: 't_leutze', at: 0, m: { z0: 1.0, z1: 1.14, x0: 0.42, x1: 0.38, y0: 0.5, y1: 0.45 } },
    { id: 't_leutze', at: wf(1, 'one') - 3, t: 'flash', m: { z0: 1.9, z1: 2.15, x0: 0.37, x1: 0.37, y0: 0.32, y1: 0.3 }, punch: [wf(1, 'password')] },
  ]} />
  <Snow n={70} />
  <TitleCard at={wf(1, 'password') - 2} out={F(1)} kicker="CHRISTMAS NIGHT · 1776" title="THE PASSWORD?" y={560} size={112} />
  <Letterbox open={8} h={250} />
</AbsoluteFill>);

// 2 · SETTING - the long retreat, New York to the Delaware
S[2] = () => {
  const f2 = F(2);
  return (<AbsoluteFill>
    <SatMap lv="10" keys={[{ at: 0, cam: { c: [40.42, -74.5], z: 0.78 } }, { at: f2, cam: { c: [40.27, -74.78], z: 1.0 } }]}
      paths={[{ pts: [PL.newyork, PL.newbrunswick, PL.princeton, PL.trenton, [40.205, -74.8]], color: RED, draw: [8, wf(2, 'jersey') + 12], w: 12, label: 'THE RETREAT' }]}
      marks={[{ at: PL.newyork, label: 'NEW YORK', sub: 'LOST', t: 6, kind: 'x' }, { at: PL.trenton, label: 'TRENTON', t: wf(2, 'jersey'), kind: 'dot', side: 'l' }, { at: PL.philadelphia, label: 'PHILADELPHIA', t: wf(2, 'jersey') + 8, kind: 'dot', side: 'l' }]}
      title={{ at: 4, out: wf(2, 'freezing') - 2, top: 'THE LONG RETREAT', sub: 'NEW YORK → THE DELAWARE · 1776' }} />
    <TypeStamp at={wf(2, 'enlistments') - 2} out={f2} text="ENLISTMENTS END 31 DECEMBER" sub="THE ARMY COULD MELT AWAY" y={330} />
    <LightLeak at={0} dur={20} />
  </AbsoluteFill>);
};

// 3 · SETTING - Trenton, the Hessian garrison
S[3] = () => {
  const f3 = F(3);
  return (<SatMap lv="12" keys={[{ at: 0, cam: { c: [40.25, -74.83], z: 0.5 } }, { at: f3, cam: { c: [40.225, -74.78], z: 1.0 } }]}
    marks={[{ at: PL.trenton, label: 'TRENTON', sub: '≈1,400 HESSIANS', t: wf(3, 'trenton'), kind: 'hq' }, { at: PL.camp, label: 'WASHINGTON', sub: 'PENNSYLVANIA SIDE', t: 10, kind: 'dot', side: 'l' }]}
    title={{ at: 4, out: f3, top: 'THE DELAWARE RIVER', sub: 'DECEMBER 1776' }} />);
};

// 4 · STORY - the crossing; then the storm
S[4] = () => {
  const f4 = F(4), rain = wf(4, 'rain') - 4;
  return (<AbsoluteFill>
    <SatMap lv="12" keys={[{ at: 0, cam: { c: PL.mckonkey, z: 1.5 } }, { at: rain, cam: { c: [40.28, -74.84], z: 1.05 } }]}
      paths={[{ ...CROSS, draw: [8, 34] }, { ...MARCH, draw: [34, rain] }]}
      marks={[{ at: PL.mckonkey, label: "McKONKEY'S FERRY", sub: 'NIGHT OF 25 DEC', t: 4, kind: 'dot', side: 'l' }, { at: PL.trenton, label: 'TRENTON', t: 0, kind: 'hq' }]}
      title={{ at: 4, out: wf(4, '2400') - 2, top: '9 MILES UPSTREAM', sub: 'CROSSING AT NIGHT' }} />
    <BigNum at={wf(4, '2400') - 2} out={rain} to={2400} label="MEN CROSS THE RIVER" y={430} />
    <Sequence from={rain}>
      <Reel F={f4 - rain} shots={[
        { id: 't_sully', at: 0, t: 'flash', m: { z0: 1.05, z1: 1.2, x0: 0.36, x1: 0.33, y0: 0.45, y1: 0.42 } },
        { id: 't_sully', at: wf(4, 'feet') - rain - 4, t: 'cut', m: { z0: 1.7, z1: 1.85, x0: 0.62, x1: 0.6, y0: 0.78, y1: 0.76 } },
      ]} />
      <Snow n={130} o={0.95} wind={2.2} />
      <TypeStamp at={4} out={f4 - rain} text="RAIN · SLEET · SNOW" sub="CHRISTMAS NIGHT, 1776" y={330} />
    </Sequence>
  </AbsoluteFill>);
};

// 5 · STORY - two columns fail; Washington marches on (Greene / Sullivan)
S[5] = () => {
  const f5 = F(5), c = wf(5, 'columns'), mz = wf(5, 'marches');
  return (<SatMap lv="12" keys={[{ at: 0, cam: { c: [40.13, -74.82], z: 0.62 } }, { at: mz, cam: { c: [40.14, -74.82], z: 0.64 } }, { at: f5, cam: { c: [40.245, -74.8], z: 1.0 } }]}
    paths={[CROSS, MARCH, { pts: [PL.birmingham, PL.penn, PL.trenton], color: GOLD, draw: [mz, f5 - 4], w: 11, label: 'GREENE' }, { pts: [PL.birmingham, PL.river, PL.trenton], color: '#e8c060', draw: [mz + 4, f5 - 2], w: 11, label: 'SULLIVAN' }]}
    marks={[{ at: PL.tferry, label: 'EWING', sub: 'COULD NOT CROSS', t: c - 2, kind: 'x', side: 'l' }, { at: PL.bristol, label: 'CADWALADER', sub: 'COULD NOT CROSS', t: c + 6, kind: 'x', side: 'l' }, { at: PL.trenton, label: 'TRENTON', t: 0, kind: 'hq' }]}
    title={{ at: 2, out: mz, top: '2 OF 3 COLUMNS FAIL', sub: 'ICE ON THE RIVER' }} />);
};

// 6 · REVELATION - the attack, Rall, 896 captured
S[6] = () => {
  const hit = wf(6, 'trenton'), rall = wf(6, 'colonel'), n = wf(6, '896');
  return (<AbsoluteFill>
    <Reel F={F(6)} shake={[hit]} shots={[
      { id: 't_mcbarron', at: 0, t: 'flash', m: { z0: 1.05, z1: 1.28, x0: 0.55, x1: 0.62 }, punch: [hit] },
      { id: 't_rall', at: rall - 4, t: 'whip', m: { z0: 1.05, z1: 1.2, y0: 0.42, y1: 0.4 } },
      { id: 't_trumbull', at: n - 6, t: 'flash', m: { z0: 1.05, z1: 1.25, x0: 0.45, x1: 0.5 }, punch: [n] },
    ]} />
    <Snow n={50} o={0.6} />
    <TypeStamp at={4} out={rall - 4} text="TRENTON · 26 DECEMBER 1776" sub="JUST AFTER DAWN" y={330} />
    <TypeStamp at={rall} out={n - 6} text="COL. JOHANN RALL" sub="MORTALLY WOUNDED" y={330} />
    <BigNum at={n - 2} out={F(6)} to={896} label="HESSIANS CAPTURED" y={440} color="#ffd27a" />
    <Flash at={hit} color="255,230,200" />
  </AbsoluteFill>);
};

// 7 · REVELATION - two dead; a future president wounded
S[7] = () => {
  const mon = wf(7, 'monroe'), pres = wf(7, 'president');
  return (<AbsoluteFill>
    <Reel F={F(7)} shots={[
      { id: 't_illman', at: 0, t: 'dip', m: { z0: 1.05, z1: 1.22, x0: 0.45, x1: 0.5 } },
      { id: 't_monroe', at: mon - 8, t: 'flash', m: { z0: 1.0, z1: 1.16, y0: 0.4, y1: 0.36 }, punch: [pres] },
    ]} />
    <BigNum at={wf(7, 'two') - 2} out={mon - 8} to={2} label="AMERICAN DEATHS · ON THE MARCH" y={440} />
    <NameCard at={mon - 2} out={pres - 2} name="JAMES MONROE" role="LIEUTENANT · SHOT AT TRENTON" />
    <TitleCard at={pres - 2} out={F(7)} kicker="1817 – 1825" title="5TH U.S. PRESIDENT" y={600} size={92} />
    <LightLeak at={pres - 4} dur={22} />
  </AbsoluteFill>);
};

// 8 · ANSWER + BRAND - Rush saw the note: Victory or Death
S[8] = () => {
  const note = wf(8, 'note') - 2;
  const brand = sec(timeline.duration + 1.2) - SCENES[7].from;
  return (<AbsoluteFill>
    <Reel F={F(8)} shots={[{ id: 't_rush', at: 0, t: 'flash', m: { z0: 1.0, z1: 1.14, y0: 0.42, y1: 0.38 } }]} />
    <NameCard at={wf(8, 'benjamin') - 2} out={note} name="DR. BENJAMIN RUSH" role="SIGNER OF THE DECLARATION" />
    <Note at={note} words={['Victory', 'or', 'Death']} wordAt={[wf(8, 'victory') - 2, wf(8, 'or') - 1, wf(8, 'death') - 2]} />
    <Flash at={wf(8, 'death')} color="255,240,210" dur={9} />
    <BrandEnd at={brand} />
  </AbsoluteFill>);
};

export const SCENE_COMPS = Array.from({ length: 8 }, (_, i) => S[i + 1]);
