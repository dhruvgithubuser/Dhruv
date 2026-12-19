# Arnhem Short (Netflix style): competition, titles, script

Slot: **Sun 20 Dec 2026, 10:30 PM IST** · 9:16 · about 60 s · UK lane.
Facts come from the earlier research brief (`short-plan-arnhem-bridge-1944.md`; Wikipedia "Battle of Arnhem" citing Middlebrook, Ryan and Frost, plus "John Frost (British Army officer)").

## 1. What the competition looks like (yt-viral, 19 Dec 2026)

7 YouTube searches (Arnhem bridge, Battle of Arnhem, Market Garden, A Bridge Too Far, John Frost, plus Shorts searches) returned **310 on-topic videos**. Games, farming and "Arnhem Land" results were removed. Multiples are views ÷ that channel's own median.

### Long-form outliers

| Multiple | Views | Channel | Title |
|---|---|---|---|
| **10.6x** | 1.32M | TIKhistory | The REAL Operation Market Garden \| BATTLESTORM Documentary |
| **5.8x** | 1.06M | Imperial War Museums | Operation Market Garden \| What went wrong? |
| **4.9x** | 365K | War Stories | A Bridge Too Far: Why Operation Market Garden Failed |
| **4.3x** | 780K | Imperial War Museums | 10,000 men dropped on Arnhem. Only 2,000 returned, here's why |
| **4.1x** | 1.65M | Mark Felton | A German Bridge Too Far: The Nijmegen Counter Offensive |

**What they share:** they frame Arnhem as a **failure with a number contrast** ("what went wrong", "why it failed", "10,000 dropped, 2,000 returned"). That's a judgement from the titles, not proof of why they worked.

### Shorts: nearly empty

47 Arnhem Shorts in the results. The biggest is movie trivia ("A Bridge Too Far: The Wrong Camouflage", 81K). After that come a 1978 clip of Frost (42K), and then almost nothing above 6K.

**No documentary Short owns this story.** That's the opening.

### The "740 men" angle is saturated

About **30 videos** from small faceless channels already use "740 men held the bridge". Examples: "The 740 Men Who Held Arnhem Bridge for 4 Days", "740 Men. 4 Days. The Arnhem Betrayal", even "Market Garden: 740 Men Held the Bridge. The Tanks Never Came". **Almost all have under 400 views**, and the best has 7.5K (Reverse Slope).

So our planned title, "740 Men Held the Bridge at Arnhem", has no exact match but would sink into that pile. **Change the angle.**

## 2. Titles (scored with yt-package title.py; exact and near-match YouTube search: 0 hits)

| | Title | Chars | Score | Thumbnail text |
|---|---|---|---|---|
| ★ | **The Bridge Named After the Man Who Lost It (Arnhem, 1944)** | 57 | 98 | 4 DAYS. NO HELP. |
| 2 | Told to Hold It 2 Days. They Held It 4 (Arnhem, 1944) | 53 | 98 | NOBODY CAME |
| 3 | 22 Armored Cars Charged the Bridge. 12 Never Made It (1944) | 59 | 98 | (a teaser for a later cut) |

**Why ★:**
- It's the Netflix twist: you can't scroll past "named after the man who lost it" without needing the answer.
- It uses none of the saturated "740 men" wording.
- It's true: the position was overwhelmed and Frost was captured, and the road bridge is now the John Frost Bridge (John Frostbrug).

## 3. Hook (scored with yt-script hookscore.py)

- ★ "You hold this bridge for 4 days with 740 men. Then you lose it. So why is it named after you?" **72, STRONG.** It matches the title's twist.
- Backup: "You have 740 men and one bridge. If you lose it, the whole plan fails. Why would help never come?" **73, STRONG**, but it doesn't pay off the title.

## 4. Script: Netflix style (about 160 words, about 62 s)

| Time | Narration | On screen (real images, B&W grade, letterbox bars, serif captions) |
|---|---|---|
| 0–5 s | **COLD OPEN.** "You hold this bridge for four days with 740 men. Then you lose it. So why is it named after you?" | Slow push into the RAF reconnaissance photo of the Arnhem road bridge with wrecked vehicles on the ramp (Sept 1944). Heartbeat pulse. |
| 5–9 s | "September 1944. Operation Market Garden. Allied paratroopers drop into the Netherlands to seize a chain of bridges." | Stakes card: **ARNHEM, THE NETHERLANDS · 17 SEPTEMBER 1944**. Parachute drop photo. |
| 9–13 s | "The last one is the prize: the road bridge over the Rhine at Arnhem." | Period map of the corridor, ending at Arnhem. |
| 13–18 s | "Only one force reaches it. Lieutenant Colonel John Frost, and about 740 lightly armed men." | Real photo of Frost (IWM, labelled). Counter **740**. |
| 18–22 s | "Their orders: hold it two, maybe three days, until British tanks arrive." | Typed card: "HOLD FOR 2–3 DAYS". |
| 22–28 s | "Next morning, SS armored cars charge across. Frost's men knock out twelve of twenty-two." | Aerial photo of the wrecked vehicles on the ramp. **12 / 22**. |
| 28–33 s | "Then they're surrounded. No supplies. No reinforcements. They hold anyway." | Ruined Arnhem streets (IWM). Red ring on the map. |
| 33–37 s | "Day two. Day three. Still no tanks." | Day counter ticking: **DAY 2 → DAY 3**. Silence under the VO. |
| 37–43 s | **THE TURN.** "Day four. Frost is hit by a mortar bomb. The buildings sheltering the wounded are on fire." | **DAY 4**. Smoke over a photo of the British wounded. Low drone. |
| 43–48 s | "Under a truce, the wounded, Frost among them, are taken prisoner. By dawn, the bridge is gone." | Cut to black. Typed: **05:00 · 21 SEP 1944**. |
| 48–55 s | "The tanks never reached them. But they held long enough for the Allies to take the bridge at Nijmegen." | Map: the Nijmegen bridge lights up. |
| 55–62 s | **LEGACY / LOOP.** "Told to hold for two days, they held for four. That's why this bridge carries his name." | Present-day photo of the bridge with the name card **JOHN FROST BRIDGE**. Hard cut back to the first frame. |

**Accuracy notes:**
- Say "about 740", which is the sourced figure; some channels use 500.
- Don't give a year for the renaming (sources say 1977 or 1978).
- Leave out "Out of ammunition. God save the King." It's only a later claim by a German commander.
- Leave out "A bridge too far" as a battle quote. It's the book and film title.

## 5. Thumbnail (ours)

- **Text:** **4 DAYS. NO HELP.** (3 words, so it reads at feed size and doesn't repeat the title).
- **Image:** the real 1944 aerial photo of the bridge, pushed in tight on the burnt-out vehicles. B&W with one red accent on "NO HELP". A small "1944" tag.
- **Option B:** a split image of the bridge in 1944 (B&W) against the bridge today (colour), with a thin red arrow to the name "JOHN FROST BRIDGE".

## 6. Competitor thumbnails (top 8, viewed 19 Dec 2026)

| What they do | How many of 8 |
|---|---|
| Big text is just a **label** ("OPERATION MARKET GARDEN", "ARNHEM", "MARKET GARDEN") | 6 |
| **Colour** or colourised imagery (olive and green, blue sky) | 7 |
| A **face**: a paratrooper, general or SS soldier, often a reenactor or illustration | 5 |
| Parachutes filling the sky | 3 |
| The bridge itself as the hero image | 1 (IWM) |
| A number, a question or a hook in the thumbnail text | **0** |

**How to stand out:**
- **Hook text, not a label:** "4 DAYS. NO HELP." Nobody uses a number or a promise.
- **Stark B&W with one red accent,** against a feed of green and blue colourised thumbnails.
- **The bridge and the wrecked vehicles as the hero,** with no reenactor faces. It's real and specific, and nobody else uses it.

**For Shorts:** the feed shows a frame from the video, so choose the cover frame in the YouTube app. Use the 48–55 s frame, with the bridge and the "JOHN FROST BRIDGE" card, or make the opening frame carry the thumbnail text.
