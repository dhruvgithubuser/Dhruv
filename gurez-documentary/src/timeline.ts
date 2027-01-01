// MASTER TIMELINE — seconds. Everything is keyed to spoken words, never to round numbers.
import vo from './vo-lines.json';
export const DURATION = 86;
export const LINE_START = [1.6, 7.6, 15.2, 19.7, 23.7, 30.5, 35.6, 41.2, 48.7, 53.7, 58.9, 65.7, 72.9, 76.4];
/** absolute time of word j in narration line i */
export const w = (i: number, j: number) => LINE_START[i] + ((vo as any)[i].words[j][1] as number);
export const lineEnd = (i: number) => LINE_START[i] + (vo as any)[i].dur;
export const SCENES = {
  himalaya: [0, 6.9], map: [6.0, 15.35], relief: [15.3, 20.0], village: [19.4, 30.4], face: [29.9, 39.9],
  wall: [39.7, 47.2], silence: [46.2, 53.7], signal: [53.3, 59.0], army: [58.6, 65.6], count: [65.3, 73.0], boy: [72.5, 76.6], end: [76.0, 86],
} as const;
export type SceneName = keyof typeof SCENES;
// Burned-in + soft subtitles: [line, first word, text]
const C: [number, number, string][] = [
  [0, 0, 'High in the Himalayas,'], [0, 4, 'winter does not knock.'], [0, 8, 'It closes the door.'],
  [1, 0, 'This is India.'], [1, 3, 'In the far north,'], [1, 7, 'Jammu and Kashmir.'], [1, 10, 'Bandipora district.'], [1, 12, 'The Gurez Valley.'], [1, 15, 'And deeper still… Tulail.'],
  [2, 0, 'Here lies one small village.'], [2, 5, 'Gund Gul Sheikh.'],
  [3, 0, 'Fifteen feet of snow.'], [3, 4, 'No road.'], [3, 6, 'No mobile network.'],
  [4, 0, 'A neighbour says families'], [4, 4, 'stayed awake all night,'], [4, 8, 'shoes on, ready to run.'], [4, 13, 'But there was nowhere to go.'],
  [5, 0, 'Sunday, twenty-seventh December.'], [5, 3, 'Around seven thirty in the morning…'], [6, 0, 'The mountain moved.'],
  [7, 0, 'House after house, buried.'], [7, 4, 'Seventy-one people inside,'], [7, 7, 'by one account.'],
  [8, 0, 'Then, silence.'], [8, 2, 'For four days,'], [8, 5, 'the outside world did not know.'],
  [9, 0, 'Until one man,'], [9, 3, 'Abdul Qayoom,'], [9, 5, 'trekked through the snow'], [9, 9, 'to find a signal.'],
  [10, 0, 'Bad weather grounded the helicopters.'], [10, 5, 'So the Army walked.'], [10, 9, 'Eight teams. Ten hours.'], [10, 13, 'Through the night.'],
  [11, 0, "The Army's initial count:"], [11, 4, 'one hundred and seven rescued.'], [11, 6, 'Thirty bodies recovered.'], [11, 9, 'Twenty-six still missing.'],
  [12, 0, 'Among the living,'], [12, 3, 'a six-year-old boy.'], [13, 0, 'The search goes on.'], [13, 4, 'And Gurez waits,'], [13, 7, 'for its missing.'],
];
export const CAPTIONS = C.map(([l, j, text], k) => { const a = w(l, j) - 0.04, n = C[k + 1]; const b = n && n[0] === l ? w(l, n[1]) - 0.05 : lineEnd(l) + 0.25; return { a, b, text }; });
