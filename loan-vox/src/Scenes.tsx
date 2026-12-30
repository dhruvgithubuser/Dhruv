import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { BrandEnd } from './Brand';
import { Chip, Cutout, DocCard, FlatMap, Hi, Marker, NumBlock, Paper, RED, Timeline, ring } from './vox';
import { SCENES, sec, wf } from './theme';
import timeline from './data/timeline.json';

/*
 * "Britain Paid Off Its Last WW2 Loan in 2006" · VOX-STYLE EXPLAINER CUT (9:16).
 * Paper background, cut-out real photos, yellow highlighter on key words, marker strokes, a flat map, a deferral timeline.
 * Photos: IWM / Ministry of Information, NARA, U.S. OWI, IMF, National Archives UK (public domain), credited under each cut-out.
 * Keep the band y≈1180–1400 clear: the word-by-word captions sit there.
 */
const F = (n: number) => SCENES[n - 1].frames + 10;
const S: Record<number, React.FC> = {};

// 1 · HOOK - you won the war; you're broke; you borrow ~$4bn
S[1] = () => { const broke = wf(1, 'broke'), how = wf(1, 'how'); return (<AbsoluteFill>
  <Paper />
  <Hi text="You won the [war]." at={wf(1, 'won') - 4} x={70} y={170} w={940} size={92} out={broke - 2} />
  <Cutout id="l_piccadilly" at={2} x={60} y={330} w={960} h={640} rot={-2} />
  <Hi text="And you're [broke]." at={broke - 2} x={70} y={170} w={940} size={92} />
  <Cutout id="l_ration" at={broke} x={150} y={420} w={820} h={560} rot={3} />
  <NumBlock at={wf(1, 'borrow') + 2} to={4} prefix="~$" suffix="B" label="BORROWED" x={70} y={1460} out={how - 4} />
  <Hi text="How long to [pay it back]?" at={how - 2} x={70} y={1450} w={940} size={80} />
</AbsoluteFill>); };

// 2 · SETTING - August 1945: Lend-Lease ends
S[2] = () => { const ll = wf(2, 'lendlease'); return (<AbsoluteFill>
  <Paper />
  <Chip at={2} x={70} y={170} text="AUGUST 1945" size={44} />
  <Cutout id="l_truman" at={4} x={60} y={290} w={960} h={660} rot={-1.5} out={ll + 8} />
  <Cutout id="l_llfood" at={ll - 6} x={120} y={380} w={860} h={600} rot={2.5} />
  <Hi text="America ends [Lend-Lease]" at={ll - 4} x={70} y={1450} w={960} size={68} />
  <Marker d="M 90,1548 C 330,1572 640,1566 990,1544" at={ll + 14} color={RED} width={10} />
  <Hi text="the aid that kept Britain fighting" at={wf(2, 'kept') - 4} x={70} y={1620} w={940} size={44} weight={700} />
</AbsoluteFill>); };

// 3 · SETTING - out of money; Keynes; "a financial Dunkirk"
S[3] = () => { const k = wf(3, 'keynes'), fd = wf(3, 'financial'); return (<AbsoluteFill>
  <Paper />
  <Cutout id="l_rationbook" at={2} x={90} y={260} w={560} h={720} rot={-3} out={fd - 4} />
  <Hi text="Almost [out of money]" at={4} x={70} y={1450} w={940} size={84} out={fd - 4} />
  <Cutout id="l_keynes" at={k - 4} x={560} y={330} w={440} h={580} rot={4} pos="50% 25%" out={fd - 4} />
  <Chip at={k} x={560} y={960} text="JOHN MAYNARD KEYNES" size={34} out={fd - 4} />
  <DocCard at={fd - 4} x={90} y={420} w={900} head="KEYNES'S WARNING · AUGUST 1945" lines={['Britain faced', '“a financial Dunkirk”']} hl={1} src="PHRASE FROM KEYNES'S AUGUST 1945 MEMORANDUM, AS WIDELY QUOTED" />
  <Marker d={ring(470, 660, 420, 80)} at={fd + 20} color={RED} width={9} />
</AbsoluteFill>); };

// 4 · STORY - to Washington; the terms; Canada
S[4] = () => { const f4 = F(4), dec = wf(4, 'december') - 4, ca = wf(4, 'canada'); return (<AbsoluteFill>
  <FlatMap cam={[[0, 1050, 0.55], [dec, 1110, 0.7]]} arrows={[{ from: 'london', to: 'washington', at: wf(4, 'heads') - 2, bend: 320 }]}
    pins={[{ p: 'london', at: 4, label: 'LONDON', side: 'l' }, { p: 'washington', at: wf(4, 'washington') - 2, label: 'WASHINGTON' }]} />
  <Sequence from={dec}>
    <Paper />
    <Cutout id="l_white" at={0} x={110} y={190} w={860} h={520} rot={-1.5} pos="50% 30%" />
    <DocCard at={8} x={110} y={765} w={860} head="THE TERMS · 6 DECEMBER 1945" lines={['Loan: $3,750,000,000', 'Interest: 2%', 'Repaid over: 50 years']} hl={0} src="SUMMARY OF THE ANGLO-AMERICAN FINANCIAL AGREEMENT · NOT THE ORIGINAL DOCUMENT" rot={-1} out={ca - dec - 4} />
    <Chip at={ca - dec} x={70} y={1480} text="+ CANADA: OVER $1 BILLION MORE" size={46} dark={false} />
  </Sequence>
</AbsoluteFill>); };

// 5 · STORY - repayments; six deferrals on a timeline
S[5] = () => { const six = wf(5, 'six'); return (<AbsoluteFill>
  <Paper />
  <Cutout id="l_attlee" at={2} x={70} y={200} w={420} h={560} rot={-3} pos="50% 25%" />
  <Hi text="The [repayments] begin" at={4} x={530} y={250} w={500} size={60} out={six - 4} />
  <Hi text="[Six] times, Britain put a payment off" at={six - 2} x={530} y={250} w={500} size={56} />
  <Timeline at={6} marks={[1956, 1957, 1964, 1965, 1968, 1976]} markAt={six + 4} />
  <Hi text="[1956 · 1957 · 1964 · 1965 · 1968 · 1976]" at={six + 30} x={70} y={1450} w={960} size={50} />
</AbsoluteFill>); };

// 6 · REVELATION - 61 years; 29 Dec 2006; the last payments
S[6] = () => { const f6 = F(6), d = wf(6, '29') - 4; return (<AbsoluteFill>
  <Paper />
  <Timeline at={-40} marks={[1956, 1957, 1964, 1965, 1968, 1976]} markAt={-40} endAt={wf(6, '61')} />
  <NumBlock at={wf(6, '61') - 2} to={61} label="YEARS AFTER THE WAR" x={70} y={330} />
  <Sequence from={d}>
    <FlatMap cam={[[0, 1100, 0.7], [f6 - d, 1110, 0.74]]} arrows={[{ from: 'london', to: 'washington', at: wf(6, 'america') - d - 10, color: RED, bend: 300 }, { from: 'london', to: 'ottawa', at: wf(6, 'canada') - d - 10, color: RED, bend: 360 }]}
      pins={[{ p: 'london', at: 0, label: 'LONDON', side: 'l' }, { p: 'washington', at: wf(6, 'america') - d, label: 'USA', sub: '$83 MILLION' }, { p: 'ottawa', at: wf(6, 'canada') - d, label: 'CANADA', sub: '~$23 MILLION' }]} />
    <Chip at={2} x={70} y={190} text="29 DECEMBER 2006 · THE LAST PAYMENTS" size={42} />
  </Sequence>
</AbsoluteFill>); };

// 7 · CONCLUSION + BRAND - paid in full
S[7] = () => { const brand = sec(timeline.duration + 1.2) - SCENES[6].from; return (<AbsoluteFill>
  <Paper />
  <Cutout id="l_timessq" at={0} x={90} y={300} w={900} h={640} rot={-2} />
  <Chip at={4} x={70} y={180} text="20 YEARS AGO THIS WEEK" size={44} />
  <Hi text="[Paid in full.]" at={wf(7, 'paid') - 4} x={70} y={1450} w={940} size={120} />
  <Marker d={ring(370, 1520, 330, 95)} at={wf(7, 'paid') + 14} color={RED} width={10} />
  <BrandEnd at={brand} />
</AbsoluteFill>); };

export const SCENE_COMPS = Array.from({ length: 7 }, (_, i) => S[i + 1]);
