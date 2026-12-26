# Short plan: Sat 12 Dec 2026, 10:30 PM IST (12:00 PM ET / 5:00 PM UK)

**Topic:** the USS Panay incident, 12 December 1937. The Short goes out on the 89th anniversary, to the day.
**Lane:** US wars and US empire. It is US first, and British gunboats appear in the rescue.
**Why this one:**
- It's the exact anniversary.
- Pearl Harbor is your strongest topic. The Pearl Harbor radar Short got 1.2K views.
- It's proven: Extra History's "Mystery of the Panay" has 584K views.
- No YouTube Short tells it with the Pearl Harbor payoff.
**Related video (link it):** Pearl Harbor Attack: 5 Warnings America Ignored. Ambassador Grew is in both videos.

## Titles (checked on YouTube by exact-phrase search: 0 matches for each)

| # | Title | Chars | Cover text |
|---|---|---|---|
| ★ 1 | Japan Bombed a US Ship 4 Years Before Pearl Harbor (1937) | 57 | THE FLAGS WERE PAINTED ON |
| 2 | Japan Said It Didn't See the Flags. The Cameras Did (1937) | 58 | 4 YEARS BEFORE PEARL HARBOR |
| 3 | The Flags Were Painted On. Japan Bombed It Anyway (1937) | 56 | FILMED AS IT SANK |

The linter scores each title 80/100. The title and the cover text never repeat each other.

## Hook (scored with hookscore.py)
- ★ "You're a US sailor in China, 1937. Your flag is painted on the deck. Why are Japanese planes bombing you?" Score 59, WORKABLE (The Question).
- Backup: "Japan said its pilots never saw your flags. But the newsreel cameras on your deck saw everything." Score 51 (The Impossible Claim).

## Script (about 150 words, about 62 s)

| # | Voice | On screen |
|---|---|---|
| 1 | You're a US sailor in China, 1937. Your flag is painted on the deck. Why are Japanese planes bombing you? | Japanese plane attacking USS Panay (NH 50830, real photo); the counter "1937" |
| 2 | December 12th, 1937. The gunboat USS Panay has just taken Americans out of Nanjing, as the Japanese army closes in. | Panay underway, 1928 (US Navy, PD); map of the Yangtze with Nanjing and the Panay 28 miles upstream |
| 3 | Japan and America are not at war. Large American flags are painted on the ship's awnings. | Flag graphic over the ship; stamp "NOT AT WAR" |
| 4 | Japanese bombers attack anyway. Then fighters strafe the ship, and the lifeboats. | Attack photo, zoom; bomb-hit flashes |
| 5 | On board are two newsreel cameramen. They keep filming. | Note card "UNIVERSAL NEWSREEL · FOX MOVIETONE"; film-strip frame |
| 6 | At 3:54 that afternoon, Panay sinks. Two sailors and two civilians die. British gunboats help pick up the survivors. | Panay sinking (Uss panay.png, check licence); "3:54 PM"; tag "HMS LADYBIRD · HMS BEE" |
| 7 | Japan says its pilots never saw the flags. It apologises, and pays over 2.2 million dollars. | Counter $2,214,007; Grew portrait (already in the repo) |
| 8 | But the film shows planes flying so low, you can see the pilots' faces. | Attack photo, push-in; note "THE FOOTAGE" |
| 9 | And one of the officers leading that raid, Shigeharu Murata, will lead the torpedo bombers at Pearl Harbor. | Kate torpedo bomber (in the repo), then Pearl Harbor |
| 10 | America took the apology. Four years later, the same navy came back. | USS Arizona (in the repo); "DEC 7, 1941" |

## Fact check (Wikipedia: "USS Panay incident" and "USS Panay (PR-5)", both citing NHHC)

| Claim | Source line |
|---|---|
| 12 Dec 1937, Yangtze near Nanjing, not at war | "Japan and the United States were not at war at the time" |
| Took Americans out of Nanjing on 11 Dec | "evacuated some of the last remaining Americans from the city" |
| Flags painted on the awnings | "two large American flags painted on its canvas awnings" |
| Bombers, then fighters; lifeboats strafed | 3 B4Y bombers, 9 A4N fighters; "lifeboats were machine-gunned" |
| Two newsreel cameramen filmed it | Norman Alley (Universal), Eric Mayell (Fox Movietone) |
| Sank at 3:54 pm | "At 3:54 pm, Panay sank" |
| 2 sailors and 2 civilians died | Ensminger and Hulsebus (sailors); Carlson (tanker captain) and Sandri (Italian reporter) |
| British gunboats took survivors aboard | "taken aboard the American vessel Oahu and the British gunboats HMS Ladybird and Bee" |
| Japan said it didn't see the flags; apology; $2,214,007.36 | "Japanese claimed that they did not see the large U.S. flags"; indemnity paid 22 April 1938 |
| Footage showed the pilots' faces | "flying so low near Panay that the pilots' faces were visible" |
| Murata led the raid and later the Pearl Harbor torpedo bombers | "led by Lieutenant Okumiya Masatake and Lieutenant Shigeharu Murata (who would lead torpedo bombers at the Attack on Pearl Harbor four years later)" |

What the script does NOT claim:
- That the attack was ordered from Tokyo.
- That it was deliberate. The script reports Japan's claim and the footage, and the viewer decides.
- That Panay caused Pearl Harbor.

## Images
- **Real, public domain:**
  - Japanese plane attacking USS Panay (NH 50830, US Navy).
  - Panay underway, 1928 (US Navy).
  - Uss panay.png (the licence is checked at build time).
- **Already in the repo:** grew.jpg, kate.jpg, arizona.jpg, jpview.jpg.
- **No AI images of real people.** Murata appears as a name card unless a photo with a clear public-domain licence turns up.

## Build
- Template: eic-short (parallax real images, original score composed in code, gold-word captions).
- Music: an original score in a Pacific War mood (low drone, then taiko-style drums under the attack, then a brass rise at Pearl Harbor). No licensed tracks.
- Time: about 3 hours, then a 20-minute render.
