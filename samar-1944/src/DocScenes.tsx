import React from 'react';
import { DayStrip } from './parts';
import { doc, Stamp, Stat, type Cut } from './doc';
import * as I from './iz';
import { wf } from './theme';

/*
 * Documentary pass: every scene listed here replaces the illustrated version in Scenes.tsx with REAL images —
 * wartime photographs, the real Christmas letter (which reprinted the German demand and the reply), real U.S. Army
 * maps, and a few present-day photos of Bastogne, each tagged and credited. Timing is unchanged: cuts land on words.
 */

// The real McAuliffe Christmas letter. py = vertical position of the passage on the page (0 top, 1 bottom).
const L = (py: number, at?: string, z0 = 1.15, z1 = 1.4, px = 0.5): Cut => ({ id: 'letter', at, m: { py, px, z0, z1 }, kind: 'REAL DOCUMENT' });
const DEMAND = 0.47, ENCIRCLED = 0.53, ONLY = 0.64, HOURS = 0.67, GUNS = 0.74, NUTS = 0.96, MERRY = 0.09, COLD = 0.17;
const MAP = 'REAL MAP';

const DAYS: Record<number, string> = { 1: 'Saturday, 16 December 1944', 2: 'Sunday, 17 December 1944', 7: 'Friday, 22 December 1944', 9: 'Christmas Eve, 24 December 1944', 10: 'Christmas Day, 25 December 1944', 11: 'Tuesday, 26 December 1944' };
const day = (d: number, kicker: string) => (F: number) => <DayStrip at={0} out={F - 16} kicker={kicker} title={`DAY ${d}`} sub={DAYS[d]} />;

export const OVR: Record<number, React.FC> = {
  1: doc(1, [L(DEMAND, undefined, 1.3, 1.55)], () => <Stamp at={wf(1, 'surrender')} top="SURRENDER BASTOGNE" sub="22 DECEMBER 1944" />),
  2: doc(2, [{ id: 'p_krinkelt' }, { id: 'd_hole', at: 'short' }]),
  3: doc(3, [{ id: 'p_tds' }]),
  5: doc(5, [{ id: 'd_mcaugl', m: { z0: 1.05, z1: 1.25 } }, L(NUTS, 'written', 1.6, 1.9, 0.42)]),
  7: doc(7, [{ id: 'd_mcmonument', kind: 'PHOTO · 2023' }]),
  10: doc(10, [{ id: 'd_model' }]),
  12: doc(12, [{ id: 'd_germg' }, { id: 'd_pz4', at: 'fourteen' }], () => <>
    <Stat at={wf(12, 'four') - 4} to={410000} label="MEN" prefix="" top={170} out={wf(12, 'fourteen') + 2} />
    <Stat at={wf(12, 'fourteen') - 2} to={1400} label="TANKS & ARMORED VEHICLES" top={170} /></>),
  15: doc(15, [{ id: 'd_tigerpow' }]),
  17: doc(17, [{ id: 'd_28bast' }], () => <Stamp at={2} top="BASTOGNE" sub="BELGIUM · POP. ABOUT 4,000" />),
  18: doc(18, [{ id: 'd_ardmap15', kind: MAP, m: { z0: 1.0, z1: 1.15, px: 0.5, py: 0.5 } }]),
  19: doc(19, [{ id: 'd_cog' }], day(1, 'PART 2 · THE STORM')),
  20: doc(20, [{ id: 'd_germg', m: { z0: 1.2, z1: 1.05 } }], () => <><I.Flash at={wf(20, 'artillery')} /><I.Flash at={wf(20, 'artillery') + 14} /><Stamp at={2} top="05:30" sub="16 DECEMBER 1944" /></>),
  23: doc(23, [{ id: 'd_tigerpow', m: { z0: 1.25, z1: 1.05 } }]),
  25: doc(25, [{ id: 'd_wiltzoff' }], () => <I.Chips items={[{ at: wf(25, 'nine') - 4, t: '2 BATTALIONS · 9 MILES' }, { at: wf(25, 'three') - 4, t: 'VS 3 GERMAN DIVISIONS' }]} />),
  26: doc(26, [{ id: 'd_pows22', m: { z0: 1.0, z1: 1.12 } }]),
  27: doc(27, [{ id: 'p_wiltz' }], () => <Stamp at={wf(27, 'wiltz') - 4} top="WILTZ" sub="LUXEMBOURG" />),
  28: doc(28, [{ id: 'd_wirtz' }]),
  29: doc(29, [{ id: 'eisenhower' }], day(2, 'PART 3 · THE RACE')),
  32: doc(32, [{ id: 'd_ottersbach' }]),
  33: doc(33, [{ id: 'd_taylor' }]),
  38: doc(38, [{ id: 'd_shermans' }, { id: 'd_burntpanther', at: 'germans' }]),
  39: doc(39, [{ id: 'p_infantry' }], () => <Stat at={wf(39, 'two') - 4} to={200} prefix="" suffix="+" label="OF 600 MEN LOST" />),
  40: doc(40, [{ id: 'p_inftanks' }]),
  43: doc(43, [{ id: 'cmhmap', kind: MAP, m: { z0: 1.0, z1: 1.12 } }]),
  46: doc(46, [{ id: 'd_hole' }, { id: 'd_foxholes', at: 'perimeter', kind: 'PHOTO · TODAY' }]),
  47: doc(47, [{ id: 'p_krinkelt' }, { id: 'd_ottersbach', at: 'freezing', m: { z0: 1.2, z1: 1.35 } }]),
  48: doc(48, [{ id: 'p_germans' }], () => <I.Chips items={[{ at: wf(48, 'medical') - 4, t: 'MEDICAL COMPANY LOST' }]} />),
  49: doc(49, [{ id: 'd_m7' }, { id: 'd_elsgun', at: 'ammunition' }]),
  50: doc(50, [{ id: 'd_28bast', m: { z0: 1.1, z1: 1.3 } }], () => <Stat at={wf(50, 'six') - 4} to={600} suffix="+" label="STRAGGLERS GATHERED" />),
  51: doc(51, [{ id: 'd_28bast', m: { z0: 1.3, z1: 1.4 } }], () => <I.Verdict at={4} text="TEAM SNAFU" x={960} y={460} size={110} />),
  52: doc(52, [{ id: 'd_atgun' }, { id: 'd_shermans', at: 'tanks' }]),
  53: doc(53, [{ id: 'p_tds', m: { z0: 1.15, z1: 1.25 } }]),
  54: doc(54, [{ id: 'd_6thad' }]),
  55: doc(55, [{ id: 'p_stvith' }]),
  56: doc(56, [{ id: 'cmhmap', kind: MAP }], day(7, 'PART 5 · THE DEMAND')),
  57: doc(57, [{ id: 'p_germans' }]),
  58: doc(58, [L(DEMAND, undefined, 1.2, 1.45)]),
  59: doc(59, [L(ENCIRCLED)]),
  60: doc(60, [L(ONLY, undefined, 1.3, 1.6)]),
  61: doc(61, [L(HOURS, undefined, 1.4, 1.8)], () => <Stamp at={2} top="2 HOURS" sub="TO ANSWER" />),
  62: doc(62, [L(GUNS, undefined, 1.25, 1.5)]),
  63: doc(63, [{ id: 'p_xmas', }]),
  64: doc(64, [{ id: 'mcauliffe' }], () => <Stamp at={wf(64, 'nuts') - 4} top="“AW, NUTS.”" sub="ACCORDING TO THOSE IN THE ROOM" />),
  65: doc(65, [L(NUTS, undefined, 1.0, 1.15)]),
  66: doc(66, [L(NUTS, undefined, 1.15, 1.35, 0.45)]),
  67: doc(67, [L(NUTS, undefined, 1.6, 2.1, 0.42)]),
  68: doc(68, [{ id: 'd_ottersbach', m: { z0: 1.05, z1: 1.2 } }], () => <Stamp at={wf(68, 'harper') - 4} top="COL. JOSEPH HARPER" sub="327TH GLIDER INFANTRY" />),
  69: doc(69, [{ id: 'd_ottersbach', m: { z0: 1.2, z1: 1.32 } }], () => <I.Verdict at={wf(69, 'plain') - 2} text="IN PLAIN ENGLISH: GO TO HELL." x={960} y={500} size={86} rot={-4} />),
  70: doc(70, [{ id: 'd_atgun', m: { z0: 1.15, z1: 1.3 } }]),
  71: doc(71, [{ id: 'p_airdrop_men' }], () => <DayStrip at={0} out={70} kicker="PART 6" title="THE SKY OPENS" sub="Saturday, 23 December 1944" />),
  72: doc(72, [{ id: 'p_airdrop_sky' }]),
  74: doc(74, [{ id: 'd_101rcv' }]),
  76: doc(76, [{ id: 'd_burntpanther' }, { id: 'p_panther', at: 'tanks' }]),
  77: doc(77, [{ id: 'd_c47s' }]),
  78: doc(78, [{ id: 'd_6thad', m: { z0: 1.2, z1: 1.3 } }], day(9, 'PART 7 · CHRISTMAS')),
  79: doc(79, [{ id: 'd_atgun', m: { z0: 1.3, z1: 1.45 } }], () => <><I.Flash at={wf(79, 'bombers')} /><I.Flash at={wf(79, 'bombers') + 20} /></>),
  80: doc(80, [{ id: 'd_elsgun', m: { z0: 1.05, z1: 1.2 } }], () => <Stat at={wf(80, 'twentyone') - 4} to={21} label="KILLED IN THE AID STATION" />),
  81: I.mk(81, () => (<><I.PhotoBg src="assets/doc/d_lemaire.jpg" /><I.Print src="assets/doc/d_lemaire.jpg" at={0} x={1000} y={120} w={620} h={700} rot={2} pos="50% 30%" label="Renée Lemaire, 1914–1944" />
    <Stamp at={wf(81, 'rene') - 2} top="RENÉE LEMAIRE" sub="BELGIAN VOLUNTEER NURSE" /></>)),
  82: I.mk(82, () => (<><I.PhotoBg src="assets/doc/d_lemaire.jpg" /><I.Print src="assets/doc/d_lemaire.jpg" at={-30} x={650} y={110} w={620} h={700} rot={-1.5} pos="50% 30%" label="Renée Lemaire, 1914–1944" /></>)),
  83: doc(83, [{ id: 'd_chiwy', kind: 'PHOTO · 2015' }], () => <Stamp at={wf(83, 'augusta') - 2} top="AUGUSTA CHIWY" sub="VOLUNTEER NURSE · HONORED BY THE U.S. IN 2011" />),
  84: doc(84, [{ id: 'd_germg', m: { z0: 1.1, z1: 1.25 } }], day(10, 'PART 7 · CHRISTMAS')),
  85: doc(85, [{ id: 'd_pz4', m: { z0: 1.2, z1: 1.35 } }]),
  86: doc(86, [{ id: 'd_ottersbach' }, { id: 'd_burntpanther', at: 'panzers' }]),
  87: doc(87, [{ id: 'p_inftanks' }]),
  96: doc(96, [{ id: 'd_patton', m: { z0: 1.0, z1: 1.08 } }], () => <>
    <Stat at={wf(96, 'two') - 4} to={2} label="DIVISIONS" left top={200} />
    <Stat at={wf(96, 'fortyeight') - 4} to={48} label="HOURS" top={200} color="#e05a4a" /></>),
  97: doc(97, [{ id: 'counteroff', kind: MAP, m: { z0: 1.0, z1: 1.12 } }]),
  98: doc(98, [{ id: 'd_6thad' }, { id: 'd_shermans', at: 'village' }], () => <Stamp at={4} top="4TH ARMORED DIVISION" sub="DRIVING NORTH" />),
  99: doc(99, [{ id: 'p_cobraking', m: {} }], day(11, 'THE RELIEF')),
  102: doc(102, [{ id: 'patton_mcauliffe' }]),
  104: doc(104, [{ id: 'd_bep' }, { id: 'p_infantry', at: 'men' }]),
  105: doc(105, [{ id: 'd_hole', m: { z0: 1.15, z1: 1.3 } }, { id: 'p_inftanks', at: 'tanks' }]),
  108: doc(108, [{ id: 'p_krinkelt' }]),
  109: doc(109, [{ id: 'd_mardasson', kind: 'PHOTO · MARDASSON MEMORIAL' }], () => <>
    <Stat at={wf(109, 'three') - 4} to={341} label="KILLED" left top={150} color="#e05a4a" />
    <Stat at={wf(109, 'sixteen') - 4} to={1691} label="WOUNDED" top={150} />
    <Stat at={wf(109, 'five') - 4} to={516} label="MISSING" left top={520} /></>),
  110: doc(110, [{ id: 'd_firefly' }], () => <Stamp at={2} top="THE MEUSE" sub="NEVER CROSSED" />),
  113: doc(113, [{ id: 'd_shermanbwm', kind: 'PHOTO · TODAY' }, { id: 'd_mcmonument', at: 'square', nth: 1, kind: 'PHOTO · 2023' }]),
  114: doc(114, [L(DEMAND, undefined, 1.1, 1.25)]),
  115: doc(115, [L(NUTS, undefined, 1.5, 2.2, 0.42)]),
};
void MERRY; void COLD;
