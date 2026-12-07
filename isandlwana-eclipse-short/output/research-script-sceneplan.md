# The Battle Fought Under a Solar Eclipse (1879): research, script and scene plan (S1)

**Slot:** Tue 8 Dec 2026, 10:30 PM IST. The first of three Shorts building up to Saturday's long video, "The ENTIRE Anglo-Zulu War in 20 Minutes".
**Format:** 9:16, about 68 s, parchment documentary style (as in your Nevada Short). It opens with a POV hook, the last line loops back to the first, and there is no spoken call to action.

## 1. Research brief (every figure matches the long video's research)
| Fact | Used as | Source |
|---|---|---|
| 22 January 1879; the British camp below Isandlwana hill, Zululand | slate, map | [1][2] |
| Before dawn, Chelmsford marched south-east with about 2,800 men, hunting the Zulu army | "much of the army"; map label | [1][3] |
| The camp held around 1,800 men after Durnford arrived at about 10:30. No entrenchment, no wagon laager | counter, stamps | [1][2] |
| About 20,000 Zulus were hidden in the Ngwebeni Valley, about seven miles away | counter, map | [1][2] |
| Late in the morning (about 11–12), scouts under Lt Charles Raw found the army | note | [1][2] |
| The attack used the "horns of the buffalo": chest, two horns, loins | map | [1][2] |
| The firing line was long and thin, far from the camp; it fell back and collapsed | stamp | [1][2] |
| A solar eclipse reached its maximum over the battlefield at about 2:30 PM. **Over Isandlwana it was partial**: the sun dimmed but was never fully covered | clock stamp, drawn crescent, note | [1][4] |
| "The sun turned black in the middle of the battle": a Zulu warrior who fought there, remembering the battle | quote card (verbatim) | [1][2] |
| The horns closed and the camp was surrounded | map | [1][2] |
| Of around 1,800 men in the camp, more than 1,300 were killed | counter | [1][2][5] |
| Widely described as one of the worst defeats in British colonial history | strip | [1][5] |

**Fact fix made before recording.** The plan's hook ("the sun is going dark") and its cover text ("THE SUN WENT DARK") overstate a partial eclipse. The narration now says "something is eating the sun" and "a partial eclipse", and the drawn moon always leaves a crescent. "The sun turned black" appears only as the warrior's own words, in quotes.

**Sources**
1. Wikipedia, "Battle of Isandlwana", and the works it cites. https://en.wikipedia.org/wiki/Battle_of_Isandlwana
2. Ian Knight, *The Anglo-Zulu War* (Osprey, 2003).
3. Wikipedia, "Frederic Thesiger, 2nd Baron Chelmsford". https://en.wikipedia.org/wiki/Frederic_Thesiger,_2nd_Baron_Chelmsford
4. Wikipedia, "Solar eclipse of January 22, 1879". https://en.wikipedia.org/wiki/Solar_eclipse_of_January_22,_1879
5. National Army Museum (London), pages on the Zulu War and Isandlwana.

## 2. Hooks (scored with yt-script `hookscore.py`)
| Hook | Score | Notes |
|---|---|---|
| **POV: It's 2:30 PM, you're surrounded, and something is eating the sun.** ★ used | **49** | Best score of nine. Time, stakes ("surrounded") and an open question ("something"), all accurate |
| POV: It's 2:30, 20,000 warriors surround your camp, and the sun starts to vanish. | 46 | More specific, but "vanish" overstates a partial eclipse, and it runs long for 3 seconds |
| POV: It's 2:30 in the afternoon, and the sun is going dark. (plan) | 42 | Inaccurate: the eclipse was partial |
| POV: Mid-battle, something starts eating the sun. (first draft) | 33 | |

The scorer rates every history hook "weak" because its formulas are built for how-to videos. Use it to compare hooks against each other, not as a verdict. **Formula:** POV plus an open loop. The viewer is put in the camp, and "something is eating the sun" is only answered at 0:45, when the moon crosses it.

**Retention beats:** a counter at 0:17 (1,800) and 0:22 (20,000); the horns animation at 0:32; the music cuts out at the eclipse (0:43); the quote at 0:48; the ring closes at 0:53; and the last line ("…while something was eating the sun") loops straight back into the hook.

## 3. Script and scene plan (as recorded; the voiceover sets the timing)
| # | Time | Narration (as recorded) | ON SCREEN |
|---|---|---|---|
| 1 | 0:00 | POV: It's 2:30 PM, you're surrounded, and something is eating the sun. | AI clip `i30_eclipse` (labelled); drawn sun with the moon's bite growing; torn-paper POV strip |
| 2 | 0:04 | January 22, 1879. A British camp in Zululand, below a hill called Isandlwana. | Typed slate 22 JANUARY 1879 · ZULULAND; real photo of the battlefield seen from Isandlwana today (white cairns over the British graves); stamp ISANDLWANA |
| 3 | 0:12 | Before dawn, Lord Chelmsford marches out with much of the army, hunting the Zulus. | Ink battle map (schematic): hill, camp, red dashed route south-east, CHELMSFORD · ~2,800 MEN; real portrait of Lord Chelmsford |
| 4 | 0:17 | The camp holds about 1,800 men. No trenches. No laager. | AI clip `i12_camp` (labelled); counter ~1,800 MEN IN CAMP; stamps NO TRENCHES, NO LAAGER; note LAAGER: A RING OF WAGONS |
| 5 | 0:21 | But the Zulu army isn't where he's looking. Around 20,000 warriors are hiding, just seven miles away. | Ink map: the Zulu army appears in the Ngwebeni Valley; counter ~20,000; dashed ≈ 7 MILES line to the camp |
| 6 | 0:28 | Late that morning, British scouts stumble right onto them. | AI clips `i19_patrol` → `i15_valley_hidden` (labelled); note LATE MORNING · THE SCOUTS FIND THEM |
| 7 | 0:32 | They attack in the horns of the buffalo. The chest charges in. The horns race around both sides. | Ink map: the chest drives at the camp, both horns swing round; strip THE HORNS OF THE BUFFALO |
| 8 | 0:38 | The British firing line is stretched thin. It falls back. And breaks. | AI clips `i23_firing_line` → `i29_chest_charge` (labelled); stamp THE LINE BREAKS; rifle volleys |
| 9 | 0:43 | Then, at about 2:30, the moon slides across the sun. A partial eclipse. | Darkening parchment; ink sun, the moon slides across but a crescent remains (partial); clock stamp 2:30 PM; note A PARTIAL ECLIPSE: THE SUN DIMS. The music drops out |
| 10 | 0:48 | One Zulu warrior remembered: "The sun turned black in the middle of the battle." | AI clip `i31_melee_tents` (labelled) in eclipse light; quote card, verbatim |
| 11 | 0:53 | In the half-light, the horns close. The camp is surrounded. | Ink map in half-light: the horns close into a ring round the camp; stamp SURROUNDED |
| 12 | 0:56 | Of about 1,800 men in the camp, more than 1,300 are killed. | Real painting: Isandlwana, C. E. Fripp, 1885; counter 1,300+ KILLED · OF ~1,800 IN THE CAMP |
| 13 | 1:01 | One of the worst defeats in British colonial history. | AI clip `i32_last_stand` (labelled); strip ONE OF BRITAIN'S WORST COLONIAL DEFEATS |
| 14 | 1:04 | And it was fought while something was eating the sun. | AI clip `i30_eclipse` (labelled); the bite returns to the sun, matching frame 0 (loop) |

_173 words; recorded length 67.6 s, inside your 60–70 s range for Shorts._

## 4. Assets
- **Real images:** the battlefield seen from Isandlwana today (Wikimedia Commons); Lord Chelmsford (photograph, public domain); C. E. Fripp's 1885 painting of Isandlwana (public domain).
- **AI reconstruction clips (all labelled DRAMATIZED RECONSTRUCTION, no real or identifiable people):** the same clips as Saturday's long video: `i30_eclipse`, `i12_camp`, `i19_patrol`, `i15_valley_hidden`, `i23_firing_line`, `i29_chest_charge`, `i31_melee_tents`, `i32_last_stand`.
- **Motion graphics:** the schematic battle map is drawn in code and labelled "SCHEMATIC · NOT TO SCALE"; the ink eclipse; counters, stamps and clock stamp.
- **Audio:** AI narration (Kokoro, the same voice as your Nevada Short); your "War Trailer" (Yevhen Astafiev) under the voice, cutting out during the eclipse; 46 SFX cues (wind, rifle volleys, rumble, paper, stamps).

**Ship it, or change it?**
