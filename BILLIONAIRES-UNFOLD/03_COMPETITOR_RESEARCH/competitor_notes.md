# Competitor Research Notes (6 Dec 2026)

**Method:** YouTube public search via `yt-dlp --flat-playlist "ytsearch20:<query>"`. This reads only titles, channels, view counts and durations. Nothing was downloaded and nothing was logged in. There were 41 queries. Raw data: `raw/scan_2026-12-06.json`. Re-run with `python3 scan_youtube.py`.

**Limits:**
- View counts are lifetime totals, not search volume.
- The search is ranked for a logged-out viewer from the US.
- vidIQ (keyword volume, outlier scores) has 0 credits until 18 Dec 2026, so no volume or competition numbers are given anywhere. They will not be guessed.

## 1. Who we compete with (recurring channels in our topics)
| Channel | Language | Format | Seen on | Note |
|---|---|---|---|---|
| **Live Hindi** | Hindi | 4–10 min biographies, stock footage, "motivational" framing | Lamborghini (3.0M), McDonald's (704K), Adidas, KFC, Nokia, Honda, Disney | Most frequent Hindi competitor. Weak on visuals and sourcing |
| **Shivanshu Agrawal** | Hindi | 12–17 min story videos | Nike (**5.16M**), Honda (3.95M) | Dominates the Hindi Nike results |
| **MagnatesMedia** | English, plus Hindi audio tracks | 15–45 min documentaries | Lamborghini (1.39M), Nike (4.0M), Adidas (1.68M), IKEA (2.4M), McDonald's (2.9M) | Has Hindi-dubbed titles, so it competes directly in Hindi search |
| **Big Company** | English | Animated 2D documentaries, 20–28 min | Mercedes (**4.65M**), Ford (5.56M), Lamborghini (375K), Buffett (1.3M) | The closest format match to ours (2D animated founder stories), but in English |
| **Business Casual** | English | Animated, 10–12 min | Lamborghini "Never Insult a Tractor Tycoon" (**4.54M**) | Animated rivalry framing |
| **The Mystica Land** | Hindi | 11 min | Lamborghini "एक कैदी कैसे बन गया Lamborghini कंपनी का मालिक?" (**4.77M**) | Top Hindi Lamborghini video, using a "prisoner" hook |
| **GREAT IDEAS GREAT LIFE** | Hindi / English | 10–14 min | Mercedes (1.5M), Buffett (3.7M), Jobs (543K) | — |
| **Dr. Vivek Bindra / Think School / Zem TV** | Hindi / Urdu | Business case studies | McDonald's (2.5M), Nokia (13.2M), Honda (5.3M), KFC (4.35M) | Case-study style, not story-led |

## 2. Week-by-week reading
### W1 Lamborghini: demand is high and the angle is crowded, so the gap is honesty plus 2D
- Top Hindi: *एक कैदी कैसे बन गया Lamborghini कंपनी का मालिक?* (4.77M), *How Lamborghini Took Revenge To Ferrari* (Live Hindi, 3.0M), *How did a prisoner make…* (1.33M).
- Top English: *Never Insult a Tractor Tycoon* (4.54M), *The Prisoner Who Invented Lamborghini* (Hook, 4.18M), *How Ferrari Accidentally Created Lamborghini* (1.39M).
- The 2022 biopic *Lamborghini: The Man Behind the Legend* (trailer 4.7M) keeps searches alive.
- **Pattern:** every big video sells the "insult → revenge" legend as fact. The "prisoner" hook refers to his 1945 arrest on Rhodes (Wikipedia). It is real, but these titles inflate it.
- **Our gap:**
  1. Hindi plus a premium 2D illustrated look (no Hindi competitor does this).
  2. "Legend vs fact": the clutch story is Ferruccio's *own* later account, and Bob Wallace doubted it.
  3. The parts others skip: the tractors built from war surplus, the Bolivia order collapse, and selling the company by 1974.
- The planned title "एक ट्रैक्टर बनाने वाले ने Ferrari को कैसे चुनौती दी?" fits the proven rivalry pattern without claiming the legend as fact.

### W2 Mercedes: proven "poor boy" demand
- *How A Poor Boy Created Mercedes-Benz* (Big Company, 4.65M) and *How a Poor German Boy Built Mercedes-Benz?* (1.5M). Mercedes-Benz India's own Bertha video has 926K.
- Hindi long-form is thin: the best is *एक गरीब लड़के ने Mercedes-Benz कैसे बनाई?* (242K, 31 min).
- **Gap:** a Hindi 2D film around 13 min, with the Bertha drive as the centrepiece.

### W3 Nike: one dominant Hindi video
- Shivanshu Agrawal *How A Failed Athlete Built NIKE | Hindi* (5.16M). Everything else in Hindi is under 430K.
- The "car trunk" angle exists (RJ Kartik, 123K: "कार की डिक्की में बेचते थे जूते"), so our title is not unique. The differentiator has to be the supplier-war story (Onitsuka → Nike) told visually.

### W4 McDonald's: Hindi demand is mostly driven by explainers of the film *The Founder*
- Vivek Bindra case study (2.5M); several "The Founder explained" recaps (240K–928K).
- **Gap:** a sourced Hindi story of the brothers vs Kroc (1954 → 1961 buyout → the real-estate model) in 2D.

## 3. Shorts topics: what the scan says
| Topic | Signal | Action |
|---|---|---|
| KFC | Many Hindi videos repeat "1009 rejections" | Avoid that number unless it is sourced; say it's a popular claim |
| Adidas / Puma | Strong (Khabargaon 296K Hindi; MagnatesMedia Hindi track 1.68M) | Keep the business rivalry; mention the Nazi-era context only as documented |
| Nokia | Very strong in Hindi (13.2M case study) | "Paper mill" origin is a good fresh hook |
| Honda | Strong (3.95M Shivanshu, 5.3M Zem TV) | Keep |
| LEGO | Search taken over by LEGO build channels | Title must say "LEGO company story" or "LEGO की शुरुआत", not "LEGO history" |
| Apple garage | Query returned iPhone reviews | Use "Apple company kaise shuru hui" |
| Samsung | 0 results (a scan failure) | Re-run |
| Hershey | Hindi search dominated by the 2026 film trailer | Film interest is timely, but FTB already covered Hershey. Decide which channel owns it |

## 4. Packaging lessons
1. Hindi winners pair a Devanagari question with an English hook ("Real Story Behind Lamborghini"). Our `Hindi / English` format already does this.
2. Strong single-word hooks show up across topics: "कैदी" (prisoner), "Revenge", "Insult", "Poor Boy". We can use them only where they are true and sourced.
3. 2D animated English channels (Big Company, Business Casual) reach 4–5M on our exact topics, which is proof the visual format works. No Hindi channel owns it yet.
