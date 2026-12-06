#!/usr/bin/env python3
"""Shorts builder (Days 1-4: the Lamborghini week).

Edit SHORTS below and run:  python3 build_shorts.py
Writes 05_SHORTS/DAY_0X/short.md for each day plus 05_SHORTS/shorts_days01-04_scenes.csv.
Facts are IDs from 04_LONG_DOCUMENTARIES/WEEK_01_LAMBORGHINI/research_dossier.md.
Durations are estimates (~2.4 Hindi words/s); re-time to the real voiceover.
"""
import csv, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '07_VISUAL_ASSETS'))
from prompt_blocks import PREFIX, TAIL, NEG, ANIM, STORY, T, tok  # noqa: E402

VERTICAL = ("Vertical 9:16 portrait composition designed for a phone screen, main subject in the middle third, "
            "clear empty space in the top 15% and bottom 20% for captions")
LONG = "W1: एक ट्रैक्टर बनाने वाले ने Ferrari को कैसे चुनौती दी? / How a Tractor Maker Built Lamborghini (publishes Sat 19 Dec 2026, 19:00 IST)"

def scene(nar, visual, img, toks, anim, cam, sfx, facts, story=False, onscreen=''):
    return dict(nar=nar, visual=visual, img=img, toks=toks, anim=anim, cam=cam, sfx=sfx, facts=facts, story=story, onscreen=onscreen)

SHORTS = [
dict(day=1, date='Mon 14 Dec 2026', slug='man_who_challenged_ferrari',
  title='Ferrari को चुनौती देने वाला आदमी / The Man Who Challenged Ferrari',
  hook='एक ट्रैक्टर बनाने वाले ने Ferrari के पड़ोस में ही अपनी sports car factory खोल दी।',
  central='1963: a tractor industrialist starts a car company near Maranello',
  hard_fact='Every 350 GT built in 1964 (13 customers) was sold at a loss to keep the price competitive with Ferrari [F20]',
  turning='The 350 GT goes on sale in 1964',
  ending='By 1974 he owned none of it. Why? (answered in the long video)',
  music='Confident Italian-flavoured strings with light percussion, building; drops out on the last line',
  primary_kw='ferruccio lamborghini story', secondary_kw=['lamborghini history hindi', 'lamborghini ki kahani', 'lamborghini vs ferrari story', 'tractor maker lamborghini'],
  hashtags=['#Shorts', '#Lamborghini', '#Ferrari', '#BusinessHistory', '#BillionairesUnfold'],
  cover=['FERRARI का पड़ोसी', 'ट्रैक्टर वाला vs Ferrari'],
  description='1963 में ट्रैक्टर बनाने वाले Ferruccio Lamborghini ने Ferrari से ज़्यादा दूर नहीं, अपनी sports car factory खोल दी, और पहली cars घाटे में बेचीं। पर 11 साल बाद उनके पास इस company का एक भी share नहीं बचा। पूरी कहानी Saturday, 19 दिसंबर, शाम 7 बजे।\n\nSources: Wikipedia (Ferruccio Lamborghini, History of Lamborghini, Lamborghini 350 GT, Giotto Bizzarrini); Automotive Hall of Fame.\nIllustrations are 2D artwork, not photographs.',
  scenes=[
   scene('एक ट्रैक्टर बनाने वाले ने Ferrari के पड़ोस में ही अपनी sports car factory खोल दी।',
         'Ferruccio in his suit standing in front of his new sawtooth-roof factory, a red tractor on one side and a sleek coupé on the other',
         'A stocky man in a charcoal 1960s suit standing proudly in front of a brand-new Italian car factory, a small farm tractor parked to his left and a sleek pale blue-grey coupé to his right',
         ['F_A5', 'SANTAGATA', 'GTV'], 'Camera punch-in on his face; poplars sway', 'Punch-in +6% on "Ferrari"', 'Tractor putter → V12 rev (hard switch)', 'F10, F21'),
   scene("1963. Ferruccio Lamborghini ट्रैक्टरों से अमीर बन चुके थे, और ख़ुद कई Ferrari चला चुके थे।",
         'Ferruccio walking past his row of cars; a red grand tourer at the end',
         'A stocky well-dressed man walking along a row of elegant 1950s sports cars in a private garage, a deep red grand touring coupé at the end of the row, twirling keys',
         ['F_A5', 'F250'], 'He walks toward the red car; paint gleams', 'Tracking up the row', 'Footsteps, key jingle', 'F10, F13, F32'),
   scene("अब उन्हें ख़ुद एक बेहतर grand touring car बनानी थी। Factory बनी Sant'Agata में, Maranello से ज़्यादा दूर नहीं।",
         'Cream map of Emilia, two crimson pins (Maranello, Sant\'Agata) drop, then the factory pops up isometric',
         'Vertical illustrated map of the Emilia region of northern Italy in vintage cartographic style, cream land, sky-blue rivers, two crimson map pins close together, a small isometric factory rising beside one pin, no text',
         ['SANTAGATA'], 'Pins drop; factory grows from the map', 'Push-in between the pins', 'Map pin pops, construction clank', 'F10, C1', onscreen="Maranello · Sant'Agata"),
   scene("Engine के लिए बुलाया Giotto Bizzarrini को, वही engineer जिसने Ferrari की 250 GTO पर काम किया था।",
         'Bizzarrini drawing a V12 cross-section at a drafting table',
         'A slim dark-haired engineer at a drafting table drawing a detailed cross-section of a V12 engine, technical drawings pinned behind him',
         ['BIZ'], 'Pencil lines draw on; diagram pulses royal blue', 'Push-in to drawing', 'Pencil scratch, ruler slide', 'F17'),
   scene("1964 में पहली car आई, 350 GT. साल भर में 13 customers के लिए cars बनीं, और हर एक घाटे में बेची गई, ताकि क़ीमत Ferrari से टक्कर ले सके।",
         'A silver-grey 350 GT on a show stand; a cost bar towers over a price bar, the gap in crimson (chart in edit)',
         'A silver-grey 1964 Italian grand touring coupé on a motor-show stand seen from a low front three-quarter angle, visitors in coats around it',
         [], 'Turntable turns; cost bar rises over price bar', 'Pull-out to reveal chart', 'Coin drop on "घाटे"', 'F20', onscreen='13 cars · each sold at a loss'),
   scene('दो साल बाद आई Miura, और दुनिया ने ध्यान दिया।',
         'The orange Miura under spotlights with camera flashes',
         'A very low curved orange 1960s mid-engine sports coupé under bright show spotlights, photographers with flash cameras around it',
         ['MIURA'], 'Flashes pop; cover slides off', 'Pull-out reveal', 'Cloth whoosh, crowd gasp', 'F22'),
   scene('पर 1974 तक Ferruccio के पास इस company का एक भी share नहीं बचा। क्यों? पूरी कहानी इस Saturday.',
         'Ferruccio, older, alone in an empty office; an ownership pie empties to zero (edit)',
         'A greying stocky man in a charcoal suit with a loosened tie sitting alone at an empty desk with packed boxes, window light fading',
         ['F_A6'], 'Pie chart drains to zero; he looks up at camera', 'Slow push-in, hold', 'Clock tick, music cut', 'F21', onscreen='1974: 0%'),
  ]),
dict(day=2, date='Tue 15 Dec 2026', slug='before_lamborghini_tractors',
  title='Lamborghini से पहले ट्रैक्टर / Before Lamborghini, He Built Tractors',
  hook='Lamborghini की कहानी एक sports car से नहीं… सेना के बचे हुए पुर्ज़ों से शुरू होती है।',
  central='1947–48: tractors built from war-surplus military vehicle parts',
  hard_fact='The Carioca used a Morris engine with his own fuel atomiser: start on petrol, then run on cheaper fuel [F9]',
  turning='Lamborghini Trattori founded in 1948; output grows from 1 a week to ~200 a year [F10, F11]',
  ending='Lamborghini tractors are still made today, but by a different company from the cars [S4]',
  music='Warm acoustic guitar + light percussion; workshop rhythm (hammer hits on the beat)',
  primary_kw='lamborghini tractor story', secondary_kw=['tractor maker lamborghini', 'lamborghini ki kahani', 'ferruccio lamborghini story'],
  hashtags=['#Shorts', '#Lamborghini', '#Tractor', '#BusinessHistory', '#BillionairesUnfold'],
  cover=['पहले ट्रैक्टर, फिर Lamborghini', 'सेना के कबाड़ से'],
  description='Lamborghini की शुरुआत sports cars से नहीं, ट्रैक्टरों से हुई। युद्ध के बाद Ferruccio Lamborghini ने सेना की बची हुई गाड़ियों के पुर्ज़ों से ट्रैक्टर बनाए, और 1948 में Lamborghini Trattori शुरू की। पूरी कहानी Saturday, 19 दिसंबर, शाम 7 बजे।\n\nSources: Wikipedia (Lamborghini Trattori, Ferruccio Lamborghini); TopSpeed, "Everything you need to know about Lamborghini tractors".\nIllustrations are 2D artwork, not photographs.',
  scenes=[
   scene('Lamborghini की कहानी एक sports car से नहीं… सेना के बचे हुए पुर्ज़ों से शुरू होती है।',
         'Match cut: a gleaming sports-car wheel spins, then turns into a muddy tractor wheel in a pile of army surplus',
         'Close vertical view of a muddy 1940s tractor rear wheel half-buried among stacked army-surplus engines and truck wheels in a workshop yard',
         ['CENTO'], 'Wheel spins and stops; dust falls', 'Match cut on wheel', 'Engine rev → rusty clank', 'F9'),
   scene('युद्ध के दौरान Ferruccio Lamborghini, Rhodes द्वीप पर Air Force की गाड़ियों के mechanic थे।',
         'Ferruccio in work uniform under the bonnet of a military truck, sea behind',
         'A young mechanic in a faded grey-green 1940s work uniform leaning into the engine of a canvas-covered army truck in a sunlit stone-walled depot by the sea',
         ['F_A3'], 'He tightens a bolt; truck canvas flutters', 'Slow push-in', 'Wrench clicks, gulls', 'F6'),
   scene('युद्ध के बाद खेतों को ट्रैक्टर चाहिए थे, और सरकार सेना का बचा हुआ सामान बेच रही थी।',
         'Rows of surplus army trucks in a depot; farmers ploughing with oxen beyond the fence',
         'A late-1940s Italian army surplus depot with rows of old military trucks behind a fence, and beyond it farmers ploughing a field with oxen',
         [], 'Oxen plod; a trader chalks numbers on trucks (no readable text)', 'Tilt down from field to depot', 'Ox bells, wind', 'F9'),
   scene('Ferruccio ने उन्हीं military trucks के पुर्ज़ों से ट्रैक्टर जोड़ दिया: Carioca.',
         'Ferruccio bolting a truck engine onto a tractor frame in his workshop',
         'A stocky man in a cream work shirt bolting a salvaged truck engine onto a small tractor frame in a brick workshop, tools and parts around',
         ['F_A4', 'CARIOCA', 'CENTO'], 'Sparks; tractor assembles in 3 quick steps', 'Static, step-frame assembly', 'Hammer hits on the beat', 'F9', onscreen='Carioca, 1948'),
   scene('उसमें British Morris का इंजन था, और Ferruccio का अपना device, जिससे ट्रैक्टर petrol से start होकर सस्ते ईंधन पर चलता।',
         '2D cut-away of the Carioca engine; fuel flow animates from a petrol tank to a second tank',
         'Clean vertical technical cut-away illustration of a small 1940s tractor engine and fuel system on cream blueprint paper',
         ['CARIOCA'], 'Fuel line switches from one tank to the other', 'Push-in to atomiser', 'Engine cough → steady chug', 'F9, C6'),
   scene('1948 में बनी Lamborghini Trattori. पहले हफ़्ते में एक ट्रैक्टर, फिर साल के क़रीब 200.',
         'Isometric workshop: one tractor becomes a whole row; counter 1/week → ~200/year (edit)',
         'Isometric vertical illustration of a small Italian tractor workshop with a growing line of olive-grey tractors and workers assembling them',
         ['CENTO', 'CARIOCA'], 'Tractors multiply along the line', 'Pull-out reveal', 'Rivet gun, engines starting', 'F10, F11', onscreen='1/week → ~200/year'),
   scene('इसी पैसे से आगे Lamborghini cars बनीं। और मज़े की बात: Lamborghini ट्रैक्टर आज भी बनते हैं… पर car company से उनका कोई रिश्ता नहीं।',
         'Split frame: a modern tractor in a field (top) and a modern sports car (bottom), a crimson line between them',
         'Vertical split illustration: top half a modern farm tractor without badges working a green field, bottom half a modern angular sports car without badges on a road, separated by a thin line',
         [], 'Line draws between them and snaps', 'Static', 'Tractor engine + supercar rev, then snap', 'F23, S4'),
  ]),
dict(day=3, date='Wed 16 Dec 2026', slug='ferrari_lamborghini_rivalry',
  title='Ferrari vs Lamborghini की दुश्मनी / The Ferrari-Lamborghini Rivalry',
  hook='Ferrari vs Lamborghini की दुश्मनी… एक ख़राब clutch से शुरू हुई। कम से कम, कहानी यही कहती है।',
  central="Ferruccio's complaint about his Ferrari 250 GT clutch and Enzo's brush-off",
  hard_fact='He bought a Ferrari 250 GT in 1958 and its clutch needed repeated repairs at Maranello [F13]',
  turning='1963: he founds his own car company [F10]',
  ending='Balboni believed it; Bob Wallace doubted it. Which do you believe? (comment prompt)',
  music='Tense low strings + pizzicato; drops to a single note in the story-frame scenes',
  primary_kw='lamborghini vs ferrari story', secondary_kw=['ferrari lamborghini rivalry hindi', 'lamborghini tractor company ferrari insult true story', 'ferruccio lamborghini story'],
  hashtags=['#Shorts', '#Lamborghini', '#Ferrari', '#Rivalry', '#BillionairesUnfold'],
  cover=['सच या कहानी?', 'एक clutch की लड़ाई'],
  description='क्या Enzo Ferrari ने सच में Ferruccio Lamborghini का मज़ाक उड़ाया था? ये किस्सा Ferruccio ने बरसों बाद ख़ुद सुनाया। उनके test driver Valentino Balboni इसे सच मानते हैं, पर Bob Wallace को इस पर शक था। आप किसे सच मानते हैं? पूरी कहानी Saturday, 19 दिसंबर, शाम 7 बजे।\n\nSources: Wikipedia (Ferruccio Lamborghini); Car and Driver via Yahoo Autos; Discovery UK; MotorTrend (via Lambocars); Hagerty.\nScenes marked "कहानी के मुताबिक़" are illustrated reconstructions of a disputed story.',
  scenes=[
   scene('Ferrari vs Lamborghini की दुश्मनी… एक ख़राब clutch से शुरू हुई। कम से कम, कहानी यही कहती है।',
         'Extreme close-up of a worn clutch plate; a crimson crack line glows',
         'Extreme close-up of a worn round car clutch plate on a workbench, dramatic warm light from the upper left, a crack across it',
         [], 'Crack glows crimson; plate spins and stops', 'Punch-in on "clutch"', 'Metal grind, heavy thud', 'F13, L1'),
   scene('1958 में ट्रैक्टर बनाने वाले Ferruccio Lamborghini ने Ferrari 250 GT ख़रीदी। उसका clutch बार-बार ख़राब होता रहा।',
         'Ferruccio waiting on a bench checking his watch; the red car on a lift behind glass',
         'A stocky man in a suit on a waiting-room bench checking his wristwatch, annoyed, behind a glass partition a deep red grand touring coupé raised on a lift with mechanics under it',
         ['F_A5', 'F250'], 'Clock hands spin; he taps his foot', 'Static, time-lapse clock', 'Clock ticking faster', 'F13'),
   scene('उन्होंने शिकायत Enzo Ferrari तक पहुँचाई। Ferruccio ने बरसों बाद ख़ुद बताया कि Enzo ने बात हवा में उड़ा दी।',
         'Story frame: Enzo behind his desk in dark glasses, unmoved; Ferruccio standing, jaw set',
         'A 1960s Italian office, a tall grey-haired man in dark tinted glasses seated behind a large desk looking unimpressed, a stocky man in a charcoal suit standing across the desk with his jaw set',
         ['ENZO', 'F_A5'], 'Enzo turns his head away; Ferruccio\'s fist tightens', 'Slow push-in', 'Chair creak, single low drone', 'F14, L1, C5', story=True),
   scene('कहानी के मुताबिक़, वो clutch वैसा ही पुर्ज़ा था जैसा उनके ट्रैक्टरों में लगता था।',
         'Story frame: two similar clutch plates held side by side, one from the red car, one from a tractor',
         'Close-up of two hands holding up two similar round clutch plates side by side in a tractor workshop, a red sports car on a lift and a small tractor blurred in the background',
         ['F250', 'CARIOCA'], 'Plates rotate to align; glint', 'Macro push-in', 'Metal clink', 'F15', story=True),
   scene('1963 में Ferruccio ने अपनी car company खोल दी।',
         'Isometric new factory with a sawtooth roof; a bull silhouette shadow falls across it',
         'Isometric vertical illustration of a brand-new 1960s Italian car factory with a long sawtooth roof in flat farmland, morning light, the long shadow of a bull silhouette across the yard',
         ['SANTAGATA'], 'Shadow sweeps across; workers arrive', 'Pull-out reveal', 'Bull snort, factory siren', 'F10, F16'),
   scene('पर क्या ये सच है? Test driver Valentino Balboni ने ये किस्सा ख़ुद Ferruccio से कई बार सुना। उनसे पहले के test driver Bob Wallace को इस पर शक था।',
         'Evidence board: two helmeted driver silhouettes joined by blue string to a card "Ferruccio\'s own account" (labels in edit)',
         'Vertical illustrated cork board with pinned cream paper cards and two helmeted racing-driver silhouettes in profile, connected by blue string, a magnifying glass at the bottom',
         [], 'String draws; magnifier slides in', 'Tilt down the board', 'Pin taps, string twang', 'L1', onscreen='Balboni: सच · Wallace: शक'),
   scene('और Enzo के शब्द? उनके इतने versions हैं कि कोई पक्का नहीं जानता। आप किसे सच मानते हैं?',
         'A cream card with several crossed-out speech lines (unreadable scribbles), a crimson question mark',
         'A cream paper card covered in several crossed-out handwritten lines that are illegible scribbles, a large crimson ink question mark drawn over them',
         [], 'Lines cross out one by one; question mark draws', 'Static', 'Pen scratches, music stop', 'C5, L1', onscreen='आप किसे मानते हैं? 👇'),
  ]),
dict(day=4, date='Thu 17 Dec 2026', slug='first_lamborghini_supercar',
  title='पहली Lamborghini सुपरकार / The First Lamborghini Supercar',
  hook='Lamborghini की सबसे क्रांतिकारी car… उसके मालिक की मर्ज़ी के ख़िलाफ़ बनी थी।',
  central='The Miura: built by the young engineers in their spare time, against Ferruccio\'s preference',
  hard_fact='First high-performance production road car with a rear mid-engine layout; the fastest production car when released [F22]',
  turning='Ferruccio sees it and approves; Geneva, March 1966',
  ending='Engine-bay legend at Geneva + the name came from Spanish fighting bulls',
  music='Secretive night pulse → big reveal hit at Geneva → driving theme',
  primary_kw='lamborghini miura story', secondary_kw=['first lamborghini supercar', 'lamborghini history hindi', 'lamborghini kaise bani'],
  hashtags=['#Shorts', '#Lamborghini', '#Miura', '#CarHistory', '#BillionairesUnfold'],
  cover=['मालिक के ख़िलाफ़ बनी car', 'पहली Supercar'],
  description='Lamborghini की पहली car 350 GT (1964) एक शांत grand tourer थी। पर 1966 की Miura उसके young engineers ने अपने ख़ाली वक़्त में, Ferruccio की पसंद के ख़िलाफ़ बनाई थी, और वो अपने समय की सबसे तेज़ production car बन गई। पूरी कहानी Saturday, 19 दिसंबर, शाम 7 बजे।\n\nSources: Wikipedia (Lamborghini Miura, History of Lamborghini, Lamborghini 350 GT, Ferruccio Lamborghini).\nIllustrations are 2D artwork, not photographs.',
  scenes=[
   scene('Lamborghini की सबसे क्रांतिकारी car… उसके मालिक की मर्ज़ी के ख़िलाफ़ बनी थी।',
         'Night factory: under a single lamp, a low orange car body half-covered by a sheet',
         'Night inside a dark 1960s car factory, a single hanging lamp lighting a very low curved orange sports car half-covered by a dust sheet',
         ['MIURA'], 'Lamp sways; sheet edge flutters', 'Slow push-in', 'Lamp creak, low pulse', 'F22'),
   scene('Lamborghini की पहली car, 1964 की 350 GT, एक शांत, आरामदायक grand tourer थी। Ferruccio को यही पसंद था।',
         'Ferruccio cruising calmly in a silver-grey 350 GT on a poplar road',
         'A silver-grey 1960s grand touring coupé cruising calmly along a poplar-lined country road in golden light, a stocky man in a suit driving relaxed with one hand on the wheel',
         ['F_A5'], 'Car glides; poplars pass', 'Pan with car', 'Smooth engine hum', 'F20, F28', onscreen='350 GT · 1964'),
   scene('पर उनके young engineers Dallara, Stanzani और test driver Bob Wallace, ख़ाली वक़्त में कुछ और बना रहे थे।',
         'The three young men working late under a lamp, grinning at each other',
         'Three young men working late at night in a 1960s car factory under a single lamp: a slim engineer with blueprints, a younger engineer with a clipboard, a lean test driver with driving gloves',
         ['DAL', 'STA', 'WAL'], 'They exchange a grin; one holds a finger to his lips', 'Lateral pan across the three', 'Whispered work, wrench', 'F18, F22'),
   scene('एक race car जैसी road car, जिसका V12 इंजन driver के पीछे, बीच में, आड़ा लगा था।',
         '2D cut-away: chassis seen from above, the V12 mounted sideways behind the seats glows royal blue',
         'Vertical top-down technical cut-away illustration of a low 1960s sports car chassis with a V12 engine mounted transversely behind the two seats, on cream blueprint paper',
         [], 'Engine block glows; arrows show its sideways mounting', 'Static diagram, zoom to engine', 'V12 idle rumble', 'F22'),
   scene('Ferruccio ने देखा, और हाँ कर दी। 1966, Geneva motor show: Miura.',
         'Reveal at Geneva: the orange Miura under spotlights, crowd gasps',
         'A 1966 motor show stand with a very low curved orange mid-engine sports coupé under bright spotlights, a crowd gasping and pressing forward, photographers with flash cameras',
         ['MIURA', 'F_A5'], 'Cover pulls away; flashes', 'Pull-out reveal', 'Cloth whoosh, crowd gasp, flash pops', 'F22', onscreen='Geneva · 1966'),
   scene('ये बीच में इंजन वाली पहली high-performance production road car थी, और अपने समय की सबसे तेज़ production car.',
         'The Miura blasting along an Alpine road with illustrated motion lines',
         'A very low curved orange 1960s sports coupé speeding along an Alpine mountain road, illustrated motion lines, mountains and blue sky',
         ['MIURA'], 'Car rushes toward camera', 'Fast push with car', 'V12 roar past', 'F22'),
   scene("कहा जाता है, show तक किसी ने check ही नहीं किया कि इंजन fit होता है या नहीं, इसलिए bonnet बंद रहा। और 'Miura' नाम? Spain के fighting bulls से।",
         'Story frame: x-ray view of the engine bay with ballast, then a whip pan to black bulls on a Spanish ranch',
         'A dry sunlit Andalusian ranch with black fighting bulls grazing behind a white fence, one bull lifting its head toward the viewer',
         [], 'X-ray wipe on the car, then whip to the bull lifting its head', 'Whip pan', 'Comic thunk, then bull snort', 'L3, F16', story=True),
  ]),
]

def words(t): return len(re.findall(r'\S+', t))
def dur(t): return round(max(3.0, words(t) / 2.4) * 2) / 2
def fmt(t):
    m, s = divmod(int(round(t)), 60); return f'{m}:{s:02d}'

def img_prompt(s):
    body = s['img']
    if s['toks']:
        body += '. Characters/assets: ' + tok(*s['toks'])
    p = f'{PREFIX}. {body}. {VERTICAL}. {TAIL}'
    return p + ('.' + STORY if s['story'] else '')

csv_rows = []
report = []
for sh in SHORTS:
    d = os.path.join(HERE, f"DAY_{sh['day']:02d}")
    os.makedirs(d, exist_ok=True)
    narr = ' '.join(s['nar'] for s in sh['scenes'])
    wc = words(narr)
    t = 0.0
    rows = []
    for i, s in enumerate(sh['scenes'], 1):
        du = dur(s['nar'])
        rows.append((i, fmt(t), du, s)); t += du
        csv_rows.append(dict(day=sh['day'], scene=i, start=fmt(t - du), duration_s=du, narration=s['nar'],
                             onscreen_text=s['onscreen'], visual=s['visual'], image_prompt_2d=img_prompt(s),
                             negative_prompt=NEG, animation_prompt_2d=f"{ANIM} {s['anim']}.", camera=s['cam'],
                             sfx=s['sfx'], fact_ids=s['facts'], story_frame='yes' if s['story'] else 'no', status='draft'))
    chars = sorted({k for s in sh['scenes'] for k in s['toks']})
    md = [f"# Short Day {sh['day']:02d}: {sh['title']}", '',
          f"**Publish (proposed):** {sh['date']}, 18:30 IST · **Format:** 1080×1920, 9:16, 30 fps · **Status:** v1 draft for G3/G4",
          f"**Words:** {wc} · **Estimated length:** {fmt(t)} (target 35–60 s, 90–130 words) · **Linked long video:** {LONG}",
          '', '## Story check', '| Part | Content |', '|---|---|',
          f"| Hook (first 2 s) | {sh['hook']} |", f"| Central event | {sh['central']} |", f"| Hard fact | {sh['hard_fact']} |",
          f"| Turning point | {sh['turning']} |", f"| Curiosity ending | {sh['ending']} |",
          '', '## Full narration', '', '> ' + narr, '',
          '## Scene breakdown', '| # | Start | Sec | Narration | On-screen text (edit) | Visual | Camera | SFX | Facts |', '|---|---|---|---|---|---|---|---|---|']
    for i, st, du, s in rows:
        md.append(f"| {i}{' 📜' if s['story'] else ''} | {st} | {du} | {s['nar']} | {s['onscreen'] or '—'} | {s['visual']} | {s['cam']} | {s['sfx']} | {s['facts']} |")
    md += ['', '📜 = story-frame scene (disputed or legend): torn-paper border + label *कहानी के मुताबिक़ / As the story goes*.', '',
           '## 2D character prompts', 'Generate each scene with the approved reference sheet of these characters as the image reference (see `06_CHARACTER_BIBLES/character_system.md` §5).', '']
    for k in chars:
        md.append(f"- **{k}**: {T[k]}")
    if not chars:
        md.append('- No recurring characters.')
    md += ['', '## 2D image and animation prompts', '**Negative prompt (all scenes):**', '```', NEG, '```', '']
    for i, st, du, s in rows:
        md += [f"**Scene {i}: image**", '```', img_prompt(s), '```', f"**Scene {i}: animation**", '```', f"{ANIM} {s['anim']}.", '```', '']
    md += ['## Sound design', f"- **Music:** {sh['music']}. Duck under the voice by about −12 dB.",
           '- **SFX per scene:** see the scene table.', '- **Voice:** calm documentary narrator; the hook line slightly faster, the final question slower.',
           '- **Loudness:** −14 LUFS integrated, true peak −1 dBTP.', '',
           '## SEO package (Short)', '| # | Item | Content |', '|---|---|---|',
           f"| 1 | Title | {sh['title']} |", f"| 2 | Primary keyword | {sh['primary_kw']} |",
           f"| 3 | Secondary keywords | {', '.join(sh['secondary_kw'])} |",
           f"| 4 | Description | see below |", f"| 5 | Hashtags | {' '.join(sh['hashtags'])} |",
           f"| 6 | One-sentence hook | {sh['hook']} |", f"| 7 | Related long video | {LONG}. Add the link in the description and as the Short's related video once it is live. |",
           '', 'Keyword volumes and competition: **UNAVAILABLE** (vidIQ 0 credits until 18 Dec 2026). Keywords come from `02_KEYWORD_RESEARCH/keyword_database.csv` and the YouTube scan.', '',
           '**Description (paste):**', '```', sh['description'] + '\n\n' + ' '.join(sh['hashtags']), '```', '',
           '## Cover text', f"- Option A (recommended): **{sh['cover'][0]}**", f"- Option B: **{sh['cover'][1]}**",
           '- Layout: 1080×1920, text inside the centre 1080×1350, Mukta ExtraBold, charcoal on cream with a royal-blue highlight bar; crimson only for one word.',
           '', '## QC before publishing', '- [ ] Every fact ID matches the W1 dossier', '- [ ] Story-frame label on disputed scenes', '- [ ] Strictly 2D; characters match the sheets',
           '- [ ] No logos or badges drawn', '- [ ] Captions readable; Hindi spelling checked', '- [ ] "Altered or synthetic content" set in Studio if AI images or a synthetic voice are used',
           '- [ ] Watched in full by a human (G5)', '']
    open(os.path.join(d, 'short.md'), 'w', encoding='utf-8').write('\n'.join(md))
    report.append((sh['day'], wc, fmt(t), len(rows)))

with open(os.path.join(HERE, 'shorts_days01-04_scenes.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=list(csv_rows[0].keys())); w.writeheader(); w.writerows(csv_rows)

for day, wc, ln, n in report:
    flag = '' if 90 <= wc <= 130 else '  <-- outside 90-130 words'
    print(f'Day {day}: {wc} words, ~{ln}, {n} scenes{flag}')
