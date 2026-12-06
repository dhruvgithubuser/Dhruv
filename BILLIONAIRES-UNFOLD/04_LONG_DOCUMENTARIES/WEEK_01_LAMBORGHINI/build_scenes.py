#!/usr/bin/env python3
"""Single source of truth for the W1 Lamborghini script and scene sheet.

Edit the SCENES list, then run:  python3 build_scenes.py
Outputs (same folder): script_hinglish.md, scene_sheet.csv, scene_sheet.md
Durations are estimated from word count (Hindi narration ~2.4 words/s, min 4 s);
re-time them to the real voiceover later.
"""
import csv, os, re

HERE = os.path.dirname(os.path.abspath(__file__))

PREFIX = ("2D hand-drawn illustrated business documentary animation, consistent character design, "
          "clean outlines, detailed illustrated environment, layered 2D composition, professional editorial illustration")
TAIL = ("semi-realistic illustrated characters, controlled dark-charcoal ink outlines of medium even weight, "
        "flat colour fills with two-step cel shading and soft painted gradients in the background only, "
        "muted editorial palette anchored on sky blue #4DA8DA, ice blue #EAF4FF, royal blue #2F6FED, "
        "crimson accent #E63946, cream #F5EBDD and charcoal #202124, warm consistent key light from the upper left, "
        "subtle paper grain texture")
NEG = ("3D render, CGI, photorealistic, photograph, live action, stock footage, anime, manga, chibi, stick figure, "
       "cartoon caricature, exaggerated proportions, plastic shading, lens flare, bokeh, depth-of-field blur, text, "
       "watermark, logo, signature, extra fingers, deformed hands")
ANIM = ("Animate the existing 2D illustration only. Keep the exact drawing style, outlines, colours and character "
        "design. No 3D conversion, no camera parallax that reveals new geometry, no photorealism.")
STORY = " Story-frame treatment: thin cream torn-paper border, saturation -20%."

# Character tokens (from 06_CHARACTER_BIBLES)
T = {
 'F_A1': "young Italian farm boy Ferruccio, about 14, thick short dark hair, square face, dark brows, rough cream cotton shirt with braces, scuffed boots, curious focused expression",
 'F_A2': "young Italian mechanic Ferruccio, early 20s, dark hair combed back, square face, thick dark brows, stocky build, charcoal work overalls with rolled sleeves, oil on hands",
 'F_A3': "Italian air-force vehicle mechanic Ferruccio, mid 20s, short dark military haircut, square face, thick dark brows, stocky, faded grey-green 1940s work uniform without insignia, sleeves rolled, holding a spanner",
 'F_A4': "Italian industrialist Ferruccio in his 30s, dark hair combed straight back with slightly rising hairline, square face, thick dark brows, stocky, cream work shirt with sleeves rolled, dark charcoal trousers, confident grin",
 'F_A5': "Italian industrialist Ferruccio Lamborghini in his late 40s, dark hair combed straight back with high receding hairline, broad square face, straight strong nose, thick dark brows, stocky solid build, charcoal 1960s suit with white shirt and dark tie, confident practical expression",
 'F_A6': "Italian industrialist Ferruccio in his late 50s, greying hair combed back, broad square face, thick brows now grey-flecked, stocky, charcoal suit with loosened tie, tired thoughtful expression",
 'F_A7': "elderly Italian winemaker Ferruccio in his 70s, white hair combed back, broad lined face, thick white brows, stocky, open-collar cream shirt and light jacket, calm content expression",
 'ENZO': "Italian motor-racing chief Enzo Ferrari in his early 60s, tall and upright, grey-white hair combed straight back, long face with strong large nose and heavy brows, dark tinted glasses, dark charcoal 1960s suit with white shirt and dark tie, reserved stern expression",
 'BIZ': "Italian engineer Giotto Bizzarrini in his mid 30s, dark hair, slim, white shirt with sleeves rolled, intense focused expression",
 'DAL': "young Italian chassis engineer Gian Paolo Dallara in his late 20s, short dark hair, slim, white shirt and thin dark tie, holding chassis blueprints",
 'STA': "young Italian engineer Paolo Stanzani in his late 20s, dark hair, slim, white shirt with rolled sleeves, sketching on a clipboard",
 'WAL': "New Zealand test driver Bob Wallace in his late 20s, lean, short light-brown hair, light short-sleeve shirt, driving gloves",
 'ANN': "Italian woman Annita Borgatti seen from behind, mid 20s, dark hair pinned up, 1940s cream blouse and dark skirt",
 'CLE': "silhouette of a young Italian woman in a 1940s dress, face not visible, soft back-light",
 'CARIOCA': "small 1940s Italian farm tractor improvised from war-surplus parts, exposed engine, large rear wheels with deep treads, single seat, faded olive and grey paint",
 'F250': "late-1950s Italian two-seat grand touring coupé, long bonnet, rounded fastback roof, oval front grille, wire wheels, deep red paint, no badge visible",
 'GTV': "1963 low Italian prototype coupé, sharp-nosed front with hidden headlamps, tapering fastback tail, six exhaust tips, metallic pale blue-grey paint, no badge visible",
 'MIURA': "1966 Italian mid-engine sports coupé, very low and curved, louvred rear window cover, eyelash headlamp surrounds, orange paint, no badge visible",
 'COUNTACH': "1974 Italian wedge-shaped sports car, sharp straight lines, scissor doors, side air ducts, lime-yellow paint, no badge visible",
 'SANTAGATA': "1960s Italian low industrial factory with long sawtooth roof, cream walls, big glass windows, poplar trees, flat Emilian farmland",
 'CENTO': "late-1940s small Italian workshop yard, brick walls, stacked army-surplus engines and wheels under a tin roof",
}

def tok(*keys):
    return '; '.join(T[k] for k in keys)

# Each scene: ch, narration, char, loc, year, visual, img (scene part of prompt), tokens, anim, cam, bg, trans, sfx, music, facts, story(bool)
S = []
def sc(ch, nar, char, loc, year, visual, img, toks, anim, cam, bg, trans, sfx, music, facts, story=False):
    S.append(dict(ch=ch, nar=nar, char=char, loc=loc, year=year, visual=visual, img=img, toks=toks,
                  anim=anim, cam=cam, bg=bg, trans=trans, sfx=sfx, music=music, facts=facts, story=story))

H, C1, C2, C3, C4, C5, C6, C7, END = 'Hook', 'Ch1 Beginning', 'Ch2 Struggle', 'Ch3 First Big Idea', 'Ch4 Turning Point', 'Ch5 Building the Empire', 'Ch6 Price of Success', 'Ch7 Legacy', 'Ending'

# ---------------- HOOK ----------------
sc(H, "1963, Turin motor show. Stage पर एक बिल्कुल नई sports car खड़ी है, पर उसका bonnet बंद है। और इसे बनाने वाला कोई car company वाला नहीं… एक ट्रैक्टर बनाने वाला है।",
   "none (crowd)", "Turin motor show hall", "1963",
   "A 1963 motor-show stand under spotlights; a pale blue-grey prototype coupé with its bonnet shut; well-dressed 1960s visitors leaning in",
   "Wide shot of a 1963 Italian motor show hall, a low pale blue-grey prototype coupé on a turntable stand under warm spotlights, bonnet firmly closed, curious 1960s visitors in suits and dresses gathered around, polished floor reflections, banners without text",
   ['GTV'], "Spotlights sweep slowly; visitors shift and point; turntable rotates 5°", "Slow push-in 100→110%",
   "L0 hall ceiling and banners · L1 other stands · L2 floor · L3 car + crowd · L5 light beams", "Cold open (fade from black)", "Crowd murmur, camera-flash pops", "Mysterious low pulse", "F19")
sc(H, "नाम: Ferruccio Lamborghini. उसने Ferrari को टक्कर देने वाली company खड़ी की… और सिर्फ़ ग्यारह साल बाद, उसमें उसका एक भी share नहीं बचा।",
   "Ferruccio A5 → A6", "Abstract timeline", "1963→1974",
   "Split: Ferruccio in 1963 proudly by his car (left) dissolves to Ferruccio 1974 alone in an empty office (right); a royal-blue timeline 1963→1974 with a crimson cross at 1974",
   "Two-panel illustration: left panel a confident man beside a new prototype coupé outside a factory in 1963; right panel the same man eleven years older sitting alone at an empty desk with packed boxes; clean ice-blue divider between panels",
   ['F_A5', 'F_A6', 'GTV'], "Left panel fades as right panel warms; boxes settle", "Static, then punch-in on '1974'",
   "L0 ice-blue · L2 two panels · L3 characters · L4 timeline bar (added in edit)", "Hard cut", "Clock tick, paper stamp on 1974", "Pulse builds", "F21")
sc(H, "ये कहानी है ट्रैक्टर, ग़ुस्से और एक बैल की… और एक ऐसे किस्से की, जिस पर आज तक शक है।",
   "none", "Montage", "1948–1966",
   "Three quick illustrated icons: a tractor wheel, a clenched hand on a red car's steering wheel, a black bull silhouette in a field; a question mark drawn in crimson ink",
   "Triptych composition on cream paper: an old tractor rear wheel in mud, a man's hand gripping the steering wheel of a red 1950s sports car, a black fighting bull silhouette standing in a dry field at sunset",
   [], "Each panel slides in from the right on the beat", "Lateral pan across triptych", "L0 cream paper · L2 three panels · L5 ink question mark", "Paper wipe to title card", "Tractor engine cough, engine rev, bull snort", "Title hit", "—")

# ---------------- CH1 ----------------
sc(C1, "अध्याय एक: किसान का बेटा। 28 अप्रैल 1916. उत्तर इटली के एक छोटे से गाँव Renazzo में, अंगूर की खेती करने वाले Antonio और Evelina Lamborghini के घर एक बेटा पैदा हुआ: Ferruccio.",
   "none", "Renazzo di Cento farmland", "1916",
   "Chapter card, then an isometric early-1900s farmhouse among vineyard rows in flat Emilian countryside at dawn",
   "Isometric view of an early twentieth-century northern Italian farmhouse with terracotta roof, rows of grapevines on wires, poplar trees, flat plain stretching to the horizon, morning mist, a cart by the barn",
   [], "Mist drifts; vine leaves sway; a light comes on in a window", "Slow pull-out 115→100%",
   "L0 sky · L1 poplars · L2 farmhouse + vines · L5 mist", "Paper wipe (chapter)", "Birdsong, distant rooster", "Warm acoustic, gentle", "F1")
sc(C1, "परिवार खेती करता था, पर Ferruccio का मन खेतों से ज़्यादा खेत की मशीनों में लगता था। मशीनें कैसे चलती हैं, ये समझना ही उसका सबसे बड़ा शौक़ था।",
   "Ferruccio A1", "Farm shed", "c.1930",
   "Teenage Ferruccio crouched beside old farm machinery in a barn, studying an engine while vines are visible through the open door",
   "Interior of a 1930s Italian farm barn, a teenage boy crouched beside an old farm engine with its cover off, tools laid on a cloth, sunlight through the open barn door showing vineyards outside",
   ['F_A1'], "Boy turns a spanner; dust motes float in the light shaft", "Slow push-in on hands",
   "L0 vineyard outside · L2 barn interior · L3 boy + engine · L4 hanging tools · L5 dust motes", "Hard cut", "Metal clink, wooden barn creak", "Acoustic continues", "F3")
sc(C1, "यही शौक़ उसे Bologna के पास एक technical school, Fratelli Taddia, तक ले गया। यहाँ उसने mechanics सीखी, वो हुनर जो आगे चलकर उसकी पूरी ज़िंदगी की नींव बना।",
   "Ferruccio A2", "Technical institute workshop, near Bologna", "mid-1930s",
   "Young Ferruccio in overalls at a workbench in a 1930s technical school workshop, other students at lathes, a teacher pointing at an engine diagram",
   "1930s Italian technical school workshop with rows of workbenches and belt-driven lathes, tall factory windows, a young man in charcoal overalls filing a metal part at a vice, other students working in the background",
   ['F_A2'], "Lathe belts spin; he lifts the part and checks it against the light", "Slow lateral pan left→right",
   "L0 windows · L1 lathes · L2 benches · L3 Ferruccio · L4 vice in foreground", "Hard cut", "Lathe hum, file scraping", "Acoustic + light strings", "F3")

# ---------------- CH2 ----------------
sc(C2, "अध्याय दो: युद्ध और नुक़सान। 1940 में दूसरा विश्व युद्ध इटली तक पहुँच गया। 24 साल के Ferruccio को Italian Air Force में भर्ती किया गया, और भेजा गया Aegean सागर के द्वीप Rhodes पर, जो उस वक़्त इटली के कब्ज़े में था।",
   "none", "Map: Italy → Rhodes", "1940",
   "Chapter card, then a cream illustrated map of the eastern Mediterranean; a royal-blue line draws from northern Italy to Rhodes",
   "Illustrated map of Italy, Greece and the Aegean Sea in a vintage cartographic style, cream land, sky-blue sea, charcoal coastlines, an island highlighted with a crimson dot, no text",
   [], "Route line draws on; small illustrated ship moves along it", "Map push-in to Rhodes",
   "L0 sea · L2 land · L4 route line + ship (edit)", "Paper wipe (chapter)", "Map paper rustle, distant ship horn", "Low strings, tense", "F6")
sc(C2, "वहाँ उसका काम था military गाड़ियों की मरम्मत। धीरे-धीरे वो vehicle maintenance unit का supervisor बन गया, और यहीं उसे अपने mechanical हुनर पर तरह-तरह के प्रयोग करने का मौक़ा मिला।",
   "Ferruccio A3", "Vehicle depot, Rhodes", "1941–1943",
   "Ferruccio in work uniform under the bonnet of a 1940s military truck in a sunlit stone-walled depot by the sea",
   "1940s military vehicle repair depot on a Mediterranean island, stone walls, a canvas-covered army truck with its bonnet open, a mechanic in faded work uniform leaning over the engine, harsh sunlight, sea visible beyond the wall",
   ['F_A3'], "He tightens a bolt, wipes his brow; truck canvas flutters", "Slow push-in 100→108%",
   "L0 sea + sky · L1 stone wall · L2 depot ground · L3 Ferruccio + truck · L5 heat haze", "Hard cut", "Wrench clicks, wind, gulls", "Strings continue", "F6")
sc(C2, "1943 में द्वीप पर लड़ाई हुई और हालात पूरी तरह बदल गए। युद्ध ख़त्म होने पर, 1945 में British सेना ने उसे पकड़ लिया। वो क़रीब एक साल कैदी रहा, और 1946 में घर लौटा।",
   "Ferruccio A3", "Rhodes → ship home", "1943–1946",
   "Quiet, non-violent: Ferruccio sitting on a crate with a small bag, then on the deck of a ship looking toward the Italian coast",
   "A tired young man in a faded work uniform sitting on the deck of a 1940s transport ship with a small canvas bag, looking toward a distant coastline at dusk, calm sea",
   ['F_A3'], "Ship rocks gently; coastline slides closer", "Slow pan toward coast",
   "L0 dusk sky · L1 coastline · L2 deck · L3 Ferruccio · L5 sea spray", "Dissolve", "Ship engine drone, waves", "Low strings resolve", "F7")
sc(C2, "घर लौटकर उसने Clelia Monti से शादी की, और Pieve di Cento में एक छोटा सा garage खोला। ज़िंदगी फिर से पटरी पर आती दिख रही थी।",
   "Ferruccio A4 (young) · Clelia (silhouette)", "Pieve di Cento", "1946",
   "A small 1946 village garage with an open wooden door, a hand-painted blank sign board, Ferruccio wiping his hands; a woman's silhouette in the doorway behind",
   "Small 1940s Italian village repair garage with a wooden double door open, a pre-war car inside, a young mechanic wiping his hands on a rag in the doorway, in the background the soft-lit silhouette of a young woman in a 1940s dress, face not visible",
   ['F_A4', 'CLE'], "He looks back toward her; light shifts warmer", "Static, slight push-in",
   "L0 street · L2 garage front · L3 Ferruccio · L3b silhouette · L4 bicycle in foreground", "Hard cut", "Village ambience, church bell far away", "Soft piano", "F4, F31")
sc(C2, "पर 1947 में बेटा Tonino पैदा हुआ, और उसके कुछ ही समय बाद Clelia की मौत हो गई। Ferruccio की उम्र तब सिर्फ़ 31 साल थी।",
   "none", "Interior, home", "1947",
   "An empty wooden chair by a window with a shawl on it, a baby's cradle in soft light; no faces",
   "Quiet 1940s Italian home interior, an empty wooden chair by a window with a folded shawl on it, a wooden baby cradle beside it, soft grey morning light, still and respectful mood",
   [], "Curtain moves slightly; light dims a little", "Locked off, 7 s hold",
   "L0 window light · L2 room · L4 chair + cradle", "Slow fade", "Room tone, single piano note", "Piano, sombre", "F4")

# ---------------- CH3 ----------------
sc(C3, "अध्याय तीन: कबाड़ से ट्रैक्टर। युद्ध के बाद इटली के खेतों को फिर से चलना था, और ट्रैक्टरों की माँग तेज़ी से बढ़ रही थी।",
   "none", "Post-war Italian countryside", "1946–1947",
   "Chapter card, then a wide post-war landscape: fields being ploughed by oxen and by hand, a single old tractor in the distance",
   "Wide 1940s northern Italian farmland after the war, farmers ploughing with oxen and hand tools, a lone old tractor far away, cloudy sky clearing, a damaged farm building being repaired",
   [], "Clouds move; oxen plod; tractor puffs smoke", "Slow pan right",
   "L0 sky · L1 distant farms · L2 fields · L3 farmers/oxen · L5 smoke", "Paper wipe (chapter)", "Wind, ox bells, distant engine", "Hopeful strings begin", "F9")
sc(C3, "और Ferruccio के पास था एक idea. युद्ध के बाद सरकार सेना की बची हुई गाड़ियाँ और पुर्ज़े बेच रही थी। उन्हीं military trucks के इंजन और पुर्ज़ों से उसने ट्रैक्टर बनाने शुरू कर दिए।",
   "Ferruccio A4", "Surplus yard / Cento workshop", "1947",
   "Ferruccio walking through a yard of surplus army trucks and stacked engines, choosing parts; idea light-bulb moment shown by him stopping at one engine",
   "Late-1940s Italian army surplus depot yard with rows of old military trucks, stacked engines and wheels, a confident man in a cream work shirt walking between them inspecting an engine",
   ['F_A4', 'CENTO'], "He stops, taps the engine, smiles", "Tracking with walk (lateral), then push-in on face",
   "L0 sky · L1 truck rows · L2 yard · L3 Ferruccio · L4 stacked wheels foreground", "Whip pan", "Gravel footsteps, metal tap", "Strings + light percussion", "F9")
sc(C3, "पहले ट्रैक्टर का नाम था Carioca. इसमें British Morris का इंजन लगा था, और Ferruccio का अपना बनाया एक device, जिससे ट्रैक्टर petrol से start होता और फिर सस्ते ईंधन पर चलता।",
   "Ferruccio A4", "Cento workshop", "1948",
   "Cut-away 2D diagram of the Carioca tractor: engine highlighted, the atomiser glowing royal blue, fuel lines switching petrol → cheaper fuel",
   "Clean side-view technical illustration of a small 1940s improvised farm tractor with its engine exposed, cut-away style showing the engine and fuel system, on a cream blueprint-paper background",
   ['CARIOCA'], "Fuel line animates from one tank to another; engine parts pulse", "Static diagram with zoom to atomiser",
   "L0 cream blueprint · L2 tractor · L4 callout lines (edit)", "Match cut on wheel", "Engine start cough → steady chug", "Percussion builds", "F9")
sc(C3, "1948 में उसने company बनाई: Lamborghini Trattori. शुरुआत में हफ़्ते में एक ट्रैक्टर बनता था। कुछ ही सालों में ये गिनती पहुँच गई साल के क़रीब 200 ट्रैक्टरों तक।",
   "Ferruccio A4 + workers", "Cento tractor works", "1948–1951",
   "Isometric workshop growing over time: one tractor → a line of tractors; a counter graphic 1/week → ~200/year",
   "Isometric illustration of a small late-1940s Italian tractor workshop with workers assembling several small olive-grey tractors in a row, brick walls, tin roof, open yard",
   ['CENTO', 'CARIOCA', 'F_A4'], "Tractors multiply along the line; workers move", "Pull-out reveal 115→100%",
   "L0 sky · L1 roof · L2 workshop floor · L3 tractors + workers", "Hard cut", "Hammering, rivet gun, engine starts", "Upbeat strings", "F10, F11")
sc(C3, "1951 में आया L33, पहला ट्रैक्टर जिसका इंजन छोड़कर लगभग सब कुछ Lamborghini ने ख़ुद बनाया था। और 1952 में सरकार ने किसानों को इटली में बनी मशीनें ख़रीदने के लिए सस्ता loan देना शुरू किया।",
   "none", "Farm field", "1951–1952",
   "A farmer proudly driving a new tractor across a field; a cream document card shows a government loan (text added in edit)",
   "A 1950s Italian farmer driving a new compact farm tractor across a freshly ploughed field, family waving from a farmhouse, bright clear morning",
   [], "Tractor drives across frame; dust trail", "Pan with tractor",
   "L0 sky · L1 farmhouse · L2 field · L3 tractor · L5 dust", "Hard cut", "Tractor engine, birds", "Upbeat continues", "F11")
sc(C3, "इसी दौर में उनकी मुलाक़ात Annita Borgatti से हुई, जो अगले तीस साल से ज़्यादा उनके कारोबार में साथ रहीं।",
   "Annita (from behind) · Ferruccio A4", "Office in Cento", "1948+",
   "A small office: Annita seen from behind at a desk with ledgers; Ferruccio at the door with blueprints",
   "Small late-1940s Italian company office, a young woman seen from behind at a wooden desk with ledgers and an adding machine, a stocky man in a cream work shirt in the doorway holding rolled blueprints",
   ['ANN', 'F_A4'], "Pages turn; he steps in", "Static",
   "L0 window · L2 office · L3 characters", "Hard cut", "Adding-machine clicks, page turn", "Soft strings", "F5")
sc(C3, "मशीनों के साथ-साथ Ferruccio को रफ़्तार का भी शौक़ था। 1948 में उसने अपनी modified Fiat Topolino से मशहूर Mille Miglia race में हिस्सा लिया…",
   "Ferruccio A4", "Mille Miglia road", "1948",
   "A tiny modified 1930s Italian small car racing along a country road with spectators",
   "A tiny modified 1930s Italian small two-seat car racing along a poplar-lined country road in 1948, spectators at the roadside waving, dust behind the car, a stocky driver gripping the wheel, no race numbers or text",
   ['F_A4'], "Car speeds past; poplars streak", "Fast lateral pan with car",
   "L0 sky · L1 poplars · L2 road · L3 car · L4 spectators foreground · L5 dust", "Whip pan", "Small engine buzz, crowd cheer", "Playful percussion", "F8")
sc(C3, "…और क़रीब 1,100 किलोमीटर बाद, Fano शहर में, उसकी car सीधे एक restaurant की दीवार में जा घुसी।",
   "Ferruccio A4", "Fano street", "1948",
   "Comic-timed but not slapstick: the little car nosed into a restaurant wall, steam rising, diners staring through the window, Ferruccio climbing out unhurt",
   "A small 1930s Italian car with its nose crumpled against the wall of a seaside town restaurant, steam rising from the bonnet, surprised diners looking out of the window, the stocky driver climbing out dusting himself off",
   ['F_A4'], "Steam puffs; diners blink; he shrugs", "Punch-in on impact, then settle",
   "L0 sky · L1 building · L2 street · L3 car + Ferruccio · L5 steam", "Hard cut on crash", "Crash thud, glass tinkle, hiss", "Music stop (beat), then resume", "F8")
sc(C3, "1959 में उसने दूसरी company खोली, Lamborghini Bruciatori, जो oil burners बनाती थी, और बाद में air conditioning भी। ट्रैक्टर और heating के business से अब Ferruccio के पास ख़ूब पैसा था।",
   "Ferruccio A4/A5", "Factory office", "1959",
   "Ferruccio in a better suit now, in front of two isometric factories (tractors and burners); a royal-blue bar chart rising",
   "Two neat isometric 1950s Italian factory buildings side by side, one with tractors in the yard and one with industrial heating units on pallets, a confident well-dressed businessman standing between them",
   ['F_A5'], "Factory chimneys smoke; trucks leave the gates", "Pull-out reveal",
   "L0 sky · L1 factories · L2 yard · L3 Ferruccio · L4 chart (edit)", "Hard cut", "Factory hum, cash register ding", "Confident strings", "F10")
sc(C3, "उस पैसे से उसने अपना शौक़ पूरा किया: तेज़ cars. Alfa Romeo, Lancia, Mercedes 300SL, Maserati… एक वक़्त ऐसा था जब उसके पास इतनी cars थीं कि हफ़्ते के हर दिन वो अलग car चला सकता था।",
   "Ferruccio A5", "Private garage", "1950s",
   "A long private garage with seven different 1950s sports and touring cars in a row (no badges), Ferruccio walking past with keys; a 'Mon–Sun' row of day labels added in edit",
   "A long 1950s private garage with seven different elegant 1950s Italian and German sports and touring cars parked in a row, all without badges, a well-dressed stocky man walking past them twirling a set of keys",
   ['F_A5'], "He walks the row; car paint gleams pass by", "Tracking shot along the row",
   "L0 back wall · L2 floor · L3 cars + Ferruccio · L4 pillar foreground", "Hard cut", "Footsteps echo, key jingle", "Playful-confident", "F32")

# ---------------- CH4 ----------------
sc(C4, "अध्याय चार: एक clutch. 1958 में Ferruccio पहुँचे Maranello, Enzo Ferrari के शहर, और ख़रीदी एक Ferrari 250 GT. Enzo ख़ुद racing driver रह चुके थे, और उनकी cars racing में नाम कमा चुकी थीं।",
   "Ferruccio A5", "Maranello factory gate", "1958",
   "Chapter card; Ferruccio receiving the keys of a deep-red 250 GT outside a 1950s factory gate (no Ferrari logo, no prancing horse)",
   "Late-1950s Italian sports car factory gate with a plain yellow-cream wall, a deep red grand touring coupé parked in front, a stocky well-dressed man receiving the keys from a salesman, no logos or signs",
   ['F_A5', 'F250'], "Keys handed over; he runs a hand over the bonnet", "Slow push-in",
   "L0 sky · L1 factory wall · L2 forecourt · L3 car + people", "Paper wipe (chapter)", "Keys jingle, engine starting", "Tension motif begins", "F12, F13")
sc(C4, "पर उस Ferrari में एक दिक़्क़त थी: उसका clutch बार-बार ख़राब हो जाता। हर बार car को Maranello वापस ले जाना पड़ता, और mechanics उसे घंटों अंदर रखकर ठीक करते।",
   "Ferruccio A5", "Ferrari service bay / waiting area", "1958–1962",
   "Ferruccio waiting impatiently on a bench, checking his watch, while his red car sits on a lift behind a glass partition",
   "A 1950s Italian workshop waiting area, a stocky man in a suit sitting on a bench checking his wristwatch with an annoyed expression, behind a glass partition a deep red grand touring coupé raised on a lift with mechanics working underneath",
   ['F_A5', 'F250'], "Wall clock hands spin forward; he taps his foot", "Static, time-lapse clock",
   "L0 workshop back · L2 glass partition · L3 Ferruccio · L4 clock (edit)", "Hard cut", "Clock ticking speeds up, impact wrench", "Tension motif", "F13")
sc(C4, "Ferruccio ने अपनी शिकायत सीधे Enzo Ferrari तक पहुँचाई। और यहाँ से शुरू होती है वो कहानी, जो आपने शायद पहले भी सुनी होगी।",
   "Ferruccio A5 · Enzo", "Corridor to Enzo's office", "c.1962",
   "Ferruccio walking down a corridor toward a closed office door; the frame starts to get the cream torn-paper border",
   "A 1960s Italian factory office corridor with a closed wooden door at the end, a stocky man in a charcoal suit walking toward it with determined steps, low warm light",
   ['F_A5'], "Footsteps; the paper border creeps in at the edges", "Slow push-in toward door",
   "L0 corridor end · L2 walls · L3 Ferruccio · L4 border (edit)", "Hard cut", "Footsteps, door handle", "Music thins out", "F14", True)
sc(C4, "Ferruccio ने बरसों बाद ख़ुद बताया कि Enzo ने उनकी शिकायत को हवा में उड़ा दिया। कहानी जितनी बार सुनाई गई, Enzo के शब्द उतनी बार बदले। पर हर version का मतलब एक ही था: ट्रैक्टर बनाने वाला sports cars के बारे में क्या जानता है?",
   "Enzo · Ferruccio A5", "Enzo's office (reconstruction)", "c.1962 (disputed)",
   "Story frame: Enzo seated behind a desk in dark glasses, unmoved; Ferruccio standing, jaw set. No speech bubble",
   "A 1960s Italian office with a large desk and papers, a tall grey-haired man in dark tinted glasses seated and looking unimpressed, a stocky man in a charcoal suit standing across the desk with his jaw set, a window behind showing a factory yard",
   ['ENZO', 'F_A5'], "Enzo turns his head away slightly; Ferruccio's fist tightens", "Slow push-in on the two of them",
   "L0 window · L2 office · L3 both characters · L4 desk edge", "Hard cut", "Room tone, one chair creak", "Single low drone", "F14, L1, C5", True)
sc(C4, "कहानी के मुताबिक़, Ferruccio के mechanics ने Ferrari खोली, तो पता चला कि उसका clutch उसी तरह का पुर्ज़ा था जो उनके ट्रैक्टरों में लगता था। उन्होंने अपनी car ख़ुद ठीक कर ली।",
   "Ferruccio A5 + mechanic", "Ferruccio's own workshop", "c.1962 (story)",
   "Story frame: in Ferruccio's workshop, a clutch plate from the red car held next to an identical-looking tractor clutch plate",
   "Close-up in a 1960s Italian tractor workshop: two hands holding up two similar round clutch plates side by side, one taken from a red sports car on the lift behind, one from a tractor on the bench, a stocky man in shirt sleeves looking on",
   ['F_A5', 'F250'], "Plates rotate to align; tiny glint", "Macro push-in on the plates",
   "L0 workshop · L2 bench · L3 hands + plates · L4 tools foreground", "Match cut (round plate)", "Metal clink, satisfied exhale", "Drone + soft pluck", "F15", True)
sc(C4, "पर क्या ये सब सच में हुआ? Lamborghini के test driver Valentino Balboni कहते हैं, हाँ, उन्होंने ये कहानी ख़ुद Ferruccio से कई बार सुनी। लेकिन उनसे पहले के test driver Bob Wallace को इस पर शक था।",
   "none (two silhouettes)", "Evidence board", "—",
   "A cream evidence board: two driver silhouettes in helmets labelled 'Balboni: true' and 'Wallace: doubtful' (labels in edit), joined by a royal-blue string to a card 'Ferruccio's own account'",
   "Illustrated cork board with pinned cream paper cards and two helmeted racing-driver silhouettes in profile, connected by blue string, a magnifying glass resting at the bottom",
   [], "String draws between cards; magnifier slides in", "Pan across board",
   "L0 cork board · L2 cards · L4 magnifier", "Paper border drops away (back to normal)", "Pin taps, string twang", "Curious pizzicato", "L1")
sc(C4, "और Ferruccio को जानने वाले कहते हैं कि अच्छी कहानी सुनाते वक़्त वो इस बात की ज़्यादा परवाह नहीं करते थे कि वो पूरी तरह सच है या नहीं।",
   "Ferruccio A5", "Dinner table", "1960s",
   "Ferruccio telling a story at a dinner table with friends, hands in the air, everyone laughing",
   "A lively 1960s Italian dinner table on a terrace at night, a stocky man in a white shirt telling a story with expressive hand gestures, friends around him laughing, wine glasses and lanterns",
   ['F_A5'], "His hands gesture; friends laugh; lantern flicker", "Slow orbit-feel pan (2D lateral)",
   "L0 night sky · L1 lanterns · L2 table · L3 people", "Hard cut", "Laughter, glasses clink, crickets", "Warm light strings", "L1 (S21, verify wording)")
sc(C4, "जो बात पक्की है, वो ये: Ferruccio को लगता था कि वो एक बेहतर grand touring car बना सकते हैं। ऐसी car, जो तेज़ हो, आरामदायक हो, और बार-बार garage न जाए।",
   "Ferruccio A5", "Drawing office", "1962",
   "Ferruccio leaning over a drafting table with rough car sketches, circling 'fast', 'comfortable', 'reliable' (words added in edit)",
   "A 1960s drafting table covered with pencil sketches of a sleek grand touring car, a stocky man in shirt sleeves and loosened tie leaning over it with a pencil, a desk lamp throwing warm light",
   ['F_A5'], "Pencil circles three spots on the sketch", "Top-down to three-quarter tilt (2D)",
   "L0 office wall · L2 table · L3 Ferruccio · L4 lamp foreground", "Hard cut", "Pencil scratches", "Resolve: determined theme", "F28, L7")
sc(C4, "ये जोखिम छोटा नहीं था। 1963 में Ferruccio 47 साल के थे। Cars ठीक करने का अनुभव था, पर car company चलाने का कोई अनुभव नहीं था।",
   "Ferruccio A5", "Empty field at Sant'Agata", "1963",
   "Ferruccio standing alone in an empty flat field with poplars, a surveyor's stake at his feet",
   "A stocky man in a charcoal suit standing alone in a wide flat empty field in Emilia with a row of poplars on the horizon, a single wooden surveyor's stake beside him, overcast sky",
   ['F_A5'], "Wind moves the grass; he looks out", "Pull-out wide (small figure)",
   "L0 sky · L1 poplars · L2 field · L3 Ferruccio", "Hard cut", "Wind", "Quiet build", "F1, F10")

# ---------------- CH5 ----------------
sc(C5, "अध्याय पाँच: Ferrari का पड़ोसी। 1963 में Ferruccio ने Automobili Lamborghini की शुरुआत की। Factory बनी Sant'Agata Bolognese में, Ferrari के Maranello से ज़्यादा दूर नहीं।",
   "none", "Map + Sant'Agata factory", "1963",
   "Chapter card; cream map of Emilia with two crimson pins (Maranello, Sant'Agata), then an isometric new factory with a sawtooth roof",
   "Isometric illustration of a brand-new 1960s Italian car factory with a long sawtooth roof, cream walls and big windows, poplar trees, flat farmland around it, a few workers arriving on bicycles",
   ['SANTAGATA'], "Pins drop on map → whip to factory; bicycles roll in", "Map zoom then pull-out reveal",
   "L0 sky · L1 poplars · L2 factory · L3 workers · L5 morning haze", "Paper wipe (chapter)", "Map pin pops, birds, bicycle bells", "Main theme (confident)", "F10, C1")
sc(C5, "Engine के लिए उन्होंने बुलाया Giotto Bizzarrini को, वही engineer जिसने Ferrari की मशहूर 250 GTO पर काम किया था। Bizzarrini ने बनाया एक 3.5 litre V12 इंजन।",
   "Bizzarrini", "Engineering office", "1963",
   "Bizzarrini at a drafting table drawing a V12 engine section; the drawing comes alive into a 2D cut-away",
   "A 1960s engineering office, a slim dark-haired engineer at a drafting table drawing a detailed cross-section of a V12 engine, technical drawings pinned on the wall",
   ['BIZ'], "Pencil lines draw on; engine diagram pulses", "Push-in to drawing",
   "L0 wall drawings · L2 table · L3 Bizzarrini", "Hard cut", "Pencil, ruler slide", "Theme continues", "F17")
sc(C5, "इसी V12 परिवार के इंजन 2010 तक, यानी क़रीब आधी सदी, Lamborghini cars में लगते रहे।",
   "none", "Engine diagram", "1963→2010",
   "2D cut-away of a V12 rotating slowly on cream blueprint; a royal-blue timeline 1963 → 2010 underneath",
   "Clean technical illustration of a 1960s V12 car engine from a three-quarter angle on cream blueprint paper, every part outlined in charcoal, royal-blue highlights on the cylinders",
   [], "Pistons animate; timeline draws to 2010", "Static",
   "L0 blueprint · L2 engine · L4 timeline (edit)", "Hard cut", "V12 idle rumble", "Theme", "F17")
sc(C5, "फिर बनी एक young team: chief engineer Gian Paolo Dallara, अभी-अभी पढ़ाई पूरी करके आए Paolo Stanzani, और New Zealand से आए test driver Bob Wallace.",
   "Dallara · Stanzani · Wallace", "Factory floor", "1963",
   "The three young men side by side by a bare chassis in the new factory, each pops in with a name label (edit)",
   "Three young men in a new 1960s car factory beside a bare car chassis on stands: a slim engineer with blueprints, a younger engineer with a clipboard, and a lean test driver with driving gloves, bright windows behind",
   ['DAL', 'STA', 'WAL'], "Each turns to camera in sequence; light flares through windows (no lens flare, just light shaft)", "Lateral pan across the three",
   "L0 windows · L1 factory · L2 chassis · L3 three men", "Hard cut", "Three pops for name labels", "Theme + rhythm", "F18")
sc(C5, "कुछ ही महीनों में पहला prototype, 350 GTV, 1963 के Turin motor show के लिए तैयार हो गया।",
   "team + Ferruccio A5", "Coachbuilder's shop", "1963",
   "A pale blue-grey prototype body being hand-finished in a coachbuilder's shop; a calendar pages flying (edit)",
   "A 1960s Italian coachbuilding workshop, craftsmen hammering and finishing a low pale blue-grey prototype coupé body by hand, sparks, a stocky man in a suit watching with arms crossed",
   ['GTV', 'F_A5'], "Hammer strikes; calendar pages fly", "Push-in on car",
   "L0 workshop · L2 floor · L3 car + workers · L5 sparks", "Hard cut", "Hammering, panel beating", "Rhythm builds", "F19")
sc(C5, "याद है Turin का वो बंद bonnet? कहा जाता है कि show में इस car का bonnet बंद रखा गया, क्योंकि इंजन अभी उसके अंदर fit ही नहीं हुआ था। Lamborghini के किस्सों में ये बात बार-बार आती है, पर इसका कोई पक्का record नहीं है।",
   "none", "Turin show (story)", "1963",
   "Story frame: the same show stand as scene 1, now a 2D 'x-ray' reveals the empty engine bay with sandbags as ballast",
   "Same 1963 motor-show stand with the pale blue-grey prototype coupé, bonnet shut, drawn with a translucent cut-away showing sandbags inside the empty engine bay",
   ['GTV'], "X-ray wipe reveals the bay, then closes", "Static",
   "L0 hall · L2 stand · L3 car · L5 x-ray overlay", "Hard cut (callback)", "Muffled crowd, comic 'thunk'", "Light pizzicato", "L3", True)
sc(C5, "Car पर निशान के लिए Ferruccio ने चुना एक बैल। वो ख़ुद Taurus राशि के थे, और 1962 में Spain के Seville में fighting bulls पालने वाले Eduardo Miura के ranch पर इन बैलों को देखकर वो बहुत प्रभावित हुए थे।",
   "Ferruccio A5 · Eduardo Miura (distant)", "Miura ranch, Seville", "1962",
   "Dry Andalusian ranch, black bulls grazing; Ferruccio at the fence; a plain black bull silhouette forms in ink (NOT the logo)",
   "Dry sunlit Andalusian cattle ranch with black fighting bulls grazing behind a white fence, a stocky man in a suit leaning on the fence watching, a rancher in a wide-brimmed hat far away",
   ['F_A5'], "Bull lifts its head; ink silhouette draws over it", "Slow push-in on bull",
   "L0 sky · L1 hills · L2 pasture · L3 bulls + Ferruccio · L5 heat haze", "Whip pan (place jump)", "Bull snort, Spanish guitar strum", "Spanish guitar accent", "F16")
sc(C5, "1964 में पहली production car, 350 GT, Geneva में पेश हुई। साल के अंत तक 13 customers के लिए cars बनीं… और हर car घाटे में बेची गई, ताकि उसकी क़ीमत Ferrari के मुक़ाबले में रहे।",
   "none", "Geneva show → price chart", "1964",
   "A silver-grey production coupé on a stand; a royal-blue 'cost' bar higher than a 'price' bar, the gap marked crimson (chart in edit)",
   "A 1964 motor show stand in Geneva with an elegant silver-grey production grand touring coupé, visitors in coats, mountains visible through tall windows",
   [], "Visitors walk around; car turntable", "Pull-out to reveal chart side panel",
   "L0 windows + Alps · L2 stand · L3 car + people · L4 chart (edit)", "Hard cut", "Crowd, coin drop (loss beat)", "Theme", "F20")
sc(C5, "यानी शुरुआत में हर बिकी car, company को नुक़सान दे रही थी। पर Ferruccio को market में जगह चाहिए थी।",
   "Ferruccio A5", "Factory office", "1964",
   "Ferruccio at his desk reviewing a ledger with red figures, calm; through the window a car leaves the factory gate",
   "A 1960s Italian factory office, a stocky man in a suit at a desk reviewing an accounts ledger, calm and determined, through the window a new coupé drives out of the factory gate",
   ['F_A5', 'SANTAGATA'], "He closes the ledger; car drives off", "Static",
   "L0 outside · L2 office · L3 Ferruccio", "Hard cut", "Ledger thump, car departing", "Theme low", "F20")
sc(C5, "Ferruccio को शांत, आरामदायक GT cars पसंद थीं। वो कहते थे कि उन्हें बिना किसी कमी वाली, सीधी-सादी पर perfect cars बनानी हैं, कोई 'technical bomb' नहीं।",
   "Ferruccio A5", "Country road", "1965",
   "Ferruccio cruising calmly in a grand tourer along a poplar-lined road, one hand on the wheel",
   "A silver-grey 1960s grand touring coupé cruising calmly along a poplar-lined country road in golden afternoon light, a stocky man in a suit driving relaxed with one hand on the wheel",
   ['F_A5'], "Car glides; poplars pass", "Pan with car (slow)",
   "L0 sky · L1 poplars · L2 road · L3 car", "Hard cut", "Smooth engine hum, wind", "Calm theme", "F28")
sc(C5, "पर उनके young engineers के दिमाग़ में कुछ और चल रहा था। अपने ख़ाली वक़्त में, Ferruccio की पसंद के ख़िलाफ़, वो एक race car जैसी road car बना रहे थे, जिसका इंजन driver के पीछे, बीच में लगा था।",
   "Dallara · Stanzani · Wallace", "Factory at night", "1965",
   "Night in the factory: the three engineers working under a single lamp on a low chassis with the engine mounted behind the seats",
   "Night inside a 1960s car factory, three young engineers working under a single hanging lamp on a low bare car chassis with a V12 engine mounted transversely behind the seats, blueprints on the floor, dark empty factory around",
   ['DAL', 'STA', 'WAL'], "Lamp sways; they exchange a grin", "Slow push-in",
   "L0 dark factory · L2 floor · L3 engineers + chassis · L5 lamp glow", "Hard cut", "Night ambience, wrench, whispered work", "Secretive pulse", "F22")
sc(C5, "जब Ferruccio ने इसे देखा, तो उन्होंने हाँ कर दी। 1966 के Geneva motor show में ये car आई: Lamborghini Miura. नाम उन्हीं बैलों के नाम पर।",
   "Ferruccio A5", "Geneva show", "1966",
   "Reveal: an orange, very low, curved Miura under spotlights; crowd gasps; bull silhouette echo in the background",
   "1966 motor show stand with a very low curved orange mid-engine sports coupé under bright spotlights, a crowd of visitors gasping and pressing forward, photographers with flash cameras",
   ['MIURA', 'F_A5'], "Cover pulls away; flashes", "Pull-out reveal",
   "L0 hall · L2 stand · L3 car + crowd · L5 flashes", "White flash (big reveal #1)", "Cloth whoosh, crowd gasp, flash pops", "Theme peak", "F22, F16")
sc(C5, "Miura ने show में तहलका मचा दिया। अपने समय की ये दुनिया की सबसे तेज़ production car थी, और इसके बाद mid-engine layout ही बड़ी performance cars का standard बन गया।",
   "none", "Open road", "1966–1967",
   "The orange Miura blasting along a mountain road; a 2D cut-away overlay shows the engine behind the seats",
   "A very low curved orange 1960s mid-engine sports coupé speeding along an Alpine mountain road, motion lines in illustrated style, mountains and blue sky",
   ['MIURA'], "Car speeds through; overlay draws engine position", "Fast pan with car",
   "L0 sky · L1 mountains · L2 road · L3 car · L5 motion lines", "Hard cut", "V12 roar past", "Theme peak continues", "F22")
sc(C5, "तीन साल पहले जो company एक ट्रैक्टर बनाने वाले का शौक़ लगती थी, उसकी car की चर्चा अब पूरी दुनिया के motoring press में थी।",
   "Ferruccio A5", "Sant'Agata office", "1967",
   "Ferruccio reading a magazine with the Miura on the cover (no real magazine names), a stack of foreign magazines beside him",
   "A 1960s office desk with a stack of motoring magazines whose covers show an orange sports car (no readable text), a stocky man in a suit reading one with a quiet proud smile",
   ['F_A5', 'MIURA'], "Pages flip; he smiles", "Push-in on face",
   "L0 office · L2 desk · L3 Ferruccio", "Hard cut", "Page flips, typewriter in distance", "Theme resolve", "F22")

# ---------------- CH6 ----------------
sc(C6, "अध्याय छह: सब कुछ बिक गया। पर Ferruccio का सबसे बड़ा business अब भी ट्रैक्टर था। और 1971 में मुसीबत वहीं से शुरू हुई।",
   "none", "Tractor factory", "1971",
   "Chapter card (crimson years); the tractor factory yard under grey clouds",
   "Isometric 1970s Italian tractor factory yard full of parked new tractors under heavy grey clouds, few workers, a quiet uneasy mood",
   [], "Clouds roll in; light dims", "Slow push-in",
   "L0 clouds · L1 factory · L2 yard · L3 tractors", "Paper wipe (chapter)", "Thunder far away, wind", "Dark low strings", "F23")
sc(C6, "Lamborghini Trattori अपने लगभग आधे ट्रैक्टर विदेश बेचती थी। 1971 में South Africa के importer ने अपने सारे orders cancel कर दिए।",
   "none", "World map", "1971",
   "Cream world map: export lines from Italy; the line to South Africa snaps and turns crimson",
   "Illustrated cream world map in vintage style with sky-blue oceans and royal-blue trade lines radiating from northern Italy, no text",
   [], "One line breaks with a crimson snap", "Push-in to Africa",
   "L0 ocean · L2 continents · L4 lines (edit)", "Hard cut", "Rope snap, paper tear", "Dark strings", "F23")
sc(C6, "उसी समय Bolivia में सेना ने तख़्तापलट करके सत्ता ले ली, और नई सरकार ने ट्रैक्टरों का एक बहुत बड़ा order cancel कर दिया। उस order के ट्रैक्टर Genoa port पर ship होने के लिए तैयार हो रहे थे।",
   "none", "Genoa port", "1971",
   "Rows of tractors waiting on a Genoa quay beside a cargo ship; a crimson 'CANCELLED' stamp (edit) hits a shipping document",
   "A 1970s Italian harbour quay with long rows of new tractors waiting beside an empty cargo ship, cranes idle, grey sky, a dock worker holding papers looking at the rows",
   [], "Cranes stop; stamp hits", "Pull-out over rows of tractors",
   "L0 sky · L1 cranes + ship · L2 quay · L3 tractors", "Hard cut", "Gulls, ship horn, stamp thud", "Dark strings hit", "F23, C4")
sc(C6, "पैसे का दबाव बढ़ा, और Ferruccio ने बेचना शुरू किया। 1972 में Automobili Lamborghini का 51% हिस्सा Swiss businessman Georges-Henri Rossetti को बिका, 6 लाख अमेरिकी डॉलर में।",
   "Rossetti (hands only) · Ferruccio A6", "Office, contract", "1972",
   "Hands signing a contract; an ownership pie chart: 51% slice slides away from Ferruccio (chart in edit)",
   "Close-up of a 1970s office desk, two pairs of hands over a contract, one man in a grey suit signing with a fountain pen, a stocky man's hands resting still on the desk, ashtray and coffee cup",
   ['F_A6'], "Pen signs; the pie chart slice slides", "Static macro",
   "L0 desk · L3 hands · L4 pie chart (edit)", "Hard cut", "Pen scratch, paper slide", "Low heartbeat pulse", "F21")
sc(C6, "उसी दौर में ट्रैक्टर company भी एक दूसरी tractor company, SAME, को बेच दी गई।",
   "none", "Tractor factory gate", "early 1970s",
   "The tractor factory gate; the name sign is painted over (blank boards, no real logos)",
   "A 1970s Italian tractor factory gate with a large blank sign board being painted over by a worker on a ladder, tractors behind the fence",
   [], "Paint roller covers the board", "Static",
   "L0 sky · L1 factory · L2 gate · L3 painter", "Hard cut", "Paint roller, ladder creak", "Pulse", "F23, C2")
sc(C6, "फिर 1973 में दुनिया भर में तेल का संकट आया। पेट्रोल महँगा हुआ, और महँगी, ज़्यादा पेट्रोल पीने वाली sports cars की बिक्री गिर गई।",
   "none", "Petrol station", "1973",
   "A 1970s petrol station with a long queue and a price board going up; a royal-blue sales line drops and turns crimson (chart in edit)",
   "A 1970s European petrol station with a long queue of small cars, a lone expensive sports car stuck in the line, grey sky, an attendant shrugging",
   [], "Queue inches forward; line chart drops", "Lateral pan along queue",
   "L0 sky · L1 station · L2 forecourt · L3 cars · L4 chart (edit)", "Hard cut", "Idling engines, cash register", "Dark strings", "F33")
sc(C6, "1974 में Ferruccio ने बाक़ी 49% भी René Leimer को बेच दिया। Ferrari को टक्कर देने के लिए बनाई गई company में अब उनका कुछ नहीं बचा था।",
   "Ferruccio A6", "Empty factory floor", "1974",
   "Ferruccio walking alone through the quiet factory floor, hand trailing over a car body; the last pie slice leaves",
   "A quiet 1970s car factory floor at dusk, a greying stocky man in a suit with a loosened tie walking alone between half-built car bodies, hand trailing along a fender, long shadows",
   ['F_A6', 'SANTAGATA'], "He stops at the door, looks back", "Slow tracking, then hold 7 s",
   "L0 windows dusk · L1 factory · L2 floor · L3 Ferruccio", "Hard cut", "Footsteps echo, door close", "Piano, sombre", "F21")
sc(C6, "और उसी साल, 1974 में, company ने customers को Countach देनी शुरू की, वो wedge जैसी तेज़ धार वाली car जिसका prototype 1971 में ही दुनिया को चौंका चुका था।",
   "none", "Factory gate", "1974",
   "A lime-yellow wedge-shaped car with doors raised rolls out of the factory gate as Ferruccio's car drives the other way (seen small, from behind)",
   "A lime-yellow sharp wedge-shaped 1970s sports car with scissor doors raised driving out of a factory gate toward the viewer, while in the far background a modest saloon car drives away down the road",
   ['COUNTACH', 'SANTAGATA'], "Doors lower; cars pass in opposite directions", "Static wide, then push-in on Countach",
   "L0 sky · L1 factory · L2 road · L3 two cars", "Hard cut", "V12 start-up, distant modest engine", "Bittersweet theme", "F27")

# ---------------- CH7 ----------------
sc(C7, "अध्याय सात: बैल आज भी दौड़ता है। Ferruccio लौट गए ज़मीन की तरफ़। Umbria में Lake Trasimeno के किनारे एक estate पर उन्होंने अंगूर उगाए और wine बनाई। उनका heating और air conditioning business भी चलता रहा।",
   "Ferruccio A7", "Vineyard, Lake Trasimeno", "1974–1990",
   "Chapter card; elderly Ferruccio among vine rows above a lake, a small tractor between the vines",
   "Golden-hour vineyard on gentle hills above a wide calm lake in Umbria, an elderly white-haired stocky man in a cream shirt inspecting grapes, a small tractor parked between the vine rows",
   ['F_A7'], "He tastes a grape; tractor puttering; lake shimmer", "Slow pull-out",
   "L0 sky · L1 lake · L2 vine rows · L3 Ferruccio + tractor", "Paper wipe (chapter)", "Birds, soft tractor putter, breeze", "Warm acoustic (callback to Ch1)", "F24, F30")
sc(C7, "20 फ़रवरी 1993 को, 76 साल की उम्र में, Perugia में उनका निधन हुआ। उनकी wine estate आज उनकी बेटी Patrizia चलाती हैं।",
   "none", "Vineyard at dusk", "1993",
   "The vineyard at dusk, an empty bench facing the lake; a cream card with dates (edit)",
   "An empty wooden bench on a hill overlooking a vineyard and a calm lake at dusk, soft purple and cream sky, still mood",
   [], "Sun sinks; light fades", "Locked off, 7 s hold",
   "L0 sky · L1 lake · L2 vines · L4 bench", "Slow fade", "Evening crickets", "Acoustic, quiet", "F2, F24")
sc(C7, "उनकी बनाई car company की कहानी आसान नहीं रही। 1978 में वो दिवालिया हुई। फिर एक के बाद एक मालिक आए: Mimran भाई, फिर Chrysler, फिर Indonesia और Malaysia के investors, और 1998 में Audi, यानी Volkswagen Group.",
   "none", "Ownership chain graphic", "1978–1998",
   "A 2D key passing hand to hand along a royal-blue chain of five cards (names added in edit, no company logos)",
   "Illustrated sequence of five different hands in different period suit sleeves passing a single old car key from one to the next along a horizontal line, cream background",
   [], "Key passes hand to hand on beat", "Lateral pan along the chain",
   "L0 cream · L3 hands · L4 cards (edit)", "Hard cut", "Key jingle on each pass", "Rhythmic, neutral", "F34, F25")
sc(C7, "और 2025 में Lamborghini ने 10,747 cars deliver कीं, company के इतिहास में सबसे ज़्यादा। Revenue रहा क़रीब 3.2 अरब euro.",
   "none", "Modern Sant'Agata", "2025",
   "Modern factory exterior in crisp sky blue; a counter rolls up to 10,747; a revenue bar (edit, with source line)",
   "Modern 2020s car factory campus in flat Italian farmland, clean architecture with glass and steel, a row of modern angular sports cars without badges in front, crisp blue sky",
   [], "Counter rolls; cars roll out", "Pull-out reveal",
   "L0 sky · L1 factory · L2 forecourt · L3 cars · L4 counter (edit)", "White flash (big reveal #2)", "Counter ticks, modern engine", "Theme, modern", "F26")
sc(C7, "Ferruccio Lamborghini की कहानी एक बात साफ़ दिखाती है। उनका नाम एक sports car पर अमर हो गया, पर उनकी दौलत ट्रैक्टरों से बनी थी। और जब ट्रैक्टरों का business लड़खड़ाया, तो वो अपनी car company भी नहीं बचा सके।",
   "Ferruccio A5 → A7", "Match-cut montage", "1948→1974",
   "Match cut: a tractor rear wheel turns into a sports-car wheel, then back; Ferruccio young and old side by side in silhouette",
   "Split composition on cream paper: left a muddy 1940s tractor rear wheel, right a polished 1960s sports car wheel, the two wheels aligned at the same height",
   [], "Wheels spin in sync then the tractor wheel stops", "Static",
   "L0 cream · L2 two wheels", "Match cut on wheel", "Engine fade-out", "Theme, reflective", "F23, F21")
sc(C7, "एक brand अपने founder से बड़ा हो सकता है… और कभी-कभी, founder के बिना ही आगे बढ़ता है। आज भी हर Lamborghini पर एक बैल दौड़ता है, उस ट्रैक्टर बनाने वाले की याद में, जिसने Ferrari को चुनौती दी थी।",
   "none", "Bull silhouette", "today",
   "A plain black bull silhouette (not the logo) charges across an ice-blue background and fades into dust",
   "A plain black charging bull silhouette in illustrated ink style crossing an ice-blue background, dust swirling behind it, no shield, no text",
   [], "Bull charges across frame", "Static",
   "L0 ice blue · L3 bull · L5 dust", "Hard cut", "Hooves, low boom", "Theme final hit", "F16")

# ---------------- ENDING ----------------
sc(END, "Ferrari वाले किस्से में आप किस पर भरोसा करते हैं: Balboni पर या Bob Wallace पर? Comment में बताइए। अगले हफ़्ते की कहानी उस आदमी की है जिसने दुनिया को पहली car दी: Karl Benz. Billionaires Unfold. Before the billions, there was a story.",
   "none", "End screen", "—",
   "End card: ice-blue background, two vote cards (Balboni / Wallace), next-week teaser silhouette of an 1880s three-wheeled motor car, subscribe area",
   "Ice-blue end screen background with a small illustrated silhouette of an 1880s three-wheeled motor carriage at the right, two blank cream cards on the left, generous empty space for end-screen elements",
   [], "Cards pop; carriage silhouette rolls in", "Static",
   "L0 ice blue · L2 cards · L3 carriage", "Fade to end screen", "UI pops", "Outro sting", "—")


def words(t):
    return len(re.findall(r"\S+", t))

def dur(t):
    d = max(4.0, words(t) / 2.4)
    return round(d * 2) / 2

def img_prompt(s):
    body = s['img']
    if s['toks']:
        body += ". Characters/assets: " + tok(*s['toks'])
    p = f"{PREFIX}. {body}. {TAIL}"
    if s['story']:
        p += "." + STORY
    return p

def anim_prompt(s):
    return f"{ANIM} {s['anim']}."

def fmt(t):
    m, sec = divmod(int(round(t)), 60)
    return f"{m}:{sec:02d}"

rows = []
t = 0.0
for i, s in enumerate(S, 1):
    d = dur(s['nar'])
    rows.append(dict(
        scene=i, chapter=s['ch'], start=fmt(t), duration_s=d, words=words(s['nar']),
        narration=s['nar'], characters=s['char'], location=s['loc'], year=s['year'],
        visual_description=s['visual'], image_prompt_2d=img_prompt(s), negative_prompt=NEG,
        animation_prompt_2d=anim_prompt(s), camera=s['cam'], background_layers=s['bg'],
        transition=s['trans'], sfx=s['sfx'], music_mood=s['music'],
        fact_ids=s['facts'], story_frame='yes' if s['story'] else 'no', status='draft'))
    t += d

with open(os.path.join(HERE, 'scene_sheet.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
    w.writeheader(); w.writerows(rows)

total_words = sum(r['words'] for r in rows)

# Script markdown
out = ["# Script (Hindi-first Hinglish): W1 Lamborghini", "",
       "**Title:** एक ट्रैक्टर बनाने वाले ने Ferrari को कैसे चुनौती दी? / How a Tractor Maker Built Lamborghini",
       f"**Version:** v1 draft for gate G3 · **Words:** {total_words} · **Estimated length:** {fmt(t)} (at ~2.4 words/s; re-time to the real voiceover)",
       "**Sources:** every line is tied to fact IDs in `research_dossier.md`. Lines in *italics* below the narration mark disputed or legend material and how it is labelled.",
       "**Voice:** calm, curious documentary narrator. No shouting, no motivational tone. Pause briefly after each chapter title.", ""]
cur = None
for r, s in zip(rows, S):
    if r['chapter'] != cur:
        cur = r['chapter']
        out += ["", f"## {cur}", ""]
    out.append(f"**[{r['scene']:02d} · {r['start']}]** {r['narration']}")
    if s['story']:
        out.append(f"*↳ Story-frame visuals. Facts: {r['fact_ids']}*")
    out.append("")
out += ["", "---", "### Pronunciation notes for the voice", "",
        "| Word | Say |", "|---|---|",
        "| Ferruccio | फ़ेरूच्चो |", "| Lamborghini | लैम्बोर्गीनी (Italian: लाम्बोर्गीनी) |",
        "| Renazzo | रेनात्सो |", "| Maranello | मारानेल्लो |", "| Sant'Agata Bolognese | सांत-आगाता बोलोनेज़े |",
        "| Bizzarrini | बिट्सारीनी |", "| Dallara | डालारा |", "| Stanzani | स्तान्ज़ानी |",
        "| Miura | मियूरा |", "| Countach | कून्ताश |", "| Trasimeno | त्राज़ीमेनो |", "| Perugia | पेरूजा |",
        "| Carioca | कारियोका |", "| Trattori | त्रात्तोरी |", "| Bruciatori | ब्रुचातोरी |", "| Annita Borgatti | आन्निता बोर्गात्ती |",
        "| Clelia Monti | क्लेलिया मोन्ती |", "| Rossetti | रोसेत्ती |", "| René Leimer | रेने लाइमर |", ""]
open(os.path.join(HERE, 'script_hinglish.md'), 'w', encoding='utf-8').write('\n'.join(out))

# Scene sheet markdown
md = ["# Scene Sheet (2D production prompts): W1 Lamborghini", "",
      f"**Scenes:** {len(rows)} · **Estimated runtime:** {fmt(t)} · **Generated by** `build_scenes.py` (edit there, not here).", "",
      "Every image prompt starts with the mandatory prefix and ends with the locked style tail (`07_VISUAL_ASSETS/visual_style_guide.md`). Use the negative prompt below with every image. Every animation prompt starts with the locked animation rule.", "",
      "**Negative prompt (all scenes):**", "```", NEG, "```", "",
      "Story-frame scenes (disputed or legend material) get the torn-paper border and the on-screen label *कहानी के मुताबिक़ / As the story goes* in the edit.", ""]
for r in rows:
    md += [f"## Scene {r['scene']:02d} · {r['chapter']} · {r['start']} · {r['duration_s']} s" + (" · 📜 story frame" if r['story_frame'] == 'yes' else ""), "",
           f"**Narration:** {r['narration']}", "",
           "| Field | Value |", "|---|---|",
           f"| Character | {r['characters']} |", f"| Location | {r['location']} |", f"| Year | {r['year']} |",
           f"| Visual | {r['visual_description']} |", f"| Camera | {r['camera']} |", f"| Layers | {r['background_layers']} |",
           f"| Transition | {r['transition']} |", f"| SFX | {r['sfx']} |", f"| Music | {r['music_mood']} |", f"| Facts | {r['fact_ids']} |", "",
           "**2D image prompt:**", "```", r['image_prompt_2d'], "```",
           "**2D animation prompt:**", "```", r['animation_prompt_2d'], "```", ""]
open(os.path.join(HERE, 'scene_sheet.md'), 'w', encoding='utf-8').write('\n'.join(md))

print(f"scenes={len(rows)} words={total_words} runtime={fmt(t)}")
for ch in dict.fromkeys(r['chapter'] for r in rows):
    sel = [r for r in rows if r['chapter'] == ch]
    print(f"  {ch:26s} scenes={len(sel):2d} start={sel[0]['start']} dur={sum(r['duration_s'] for r in sel):.0f}s")
