"""Prepare the documentary stills: copy downloaded Wikimedia images (public domain / CC, credited) and the archival set into
public/assets/doc as RGB JPEGs (max 2400 px), and write src/data/docphotos.json with on-screen credits.
   python3 scripts/prep-doc.py <raw_dir>"""
import json, os, sys, glob
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
raw = sys.argv[1]; out = 'public/assets/doc'; os.makedirs(out, exist_ok=True)
CREDITS = {
 'd_28bast': '28TH INFANTRY DIVISION MEN IN BASTOGNE, 20 DEC 1944 · U.S. ARMY',
 'd_ardmap15': 'THE ARDENNES FRONT, 15 DEC 1944 · U.S. ARMY CMH',
 'd_germg': 'GERMAN MACHINE GUNNER, ARDENNES, DEC 1944 · CAPTURED GERMAN PHOTO, U.S. NARA',
 'd_tigerpow': 'A KING TIGER PASSES CAPTURED AMERICANS, 16 DEC 1944 · CAPTURED GERMAN PHOTO',
 'd_pows22': 'AMERICAN PRISONERS, 22 DEC 1944 · BUNDESARCHIV BILD 183-J28589 / CC BY-SA 3.0 DE',
 'd_pz4': 'GERMAN PANZER IV IN THE ARDENNES, DEC 1944 · GERMAN NEWSREEL',
 'd_burntpanther': 'A BURNT-OUT PANTHER, BATTLE OF THE BULGE · U.S. ARMY',
 'd_krink17': 'A PANTHER BURNS AT KRINKELT, 17 DEC 1944 · U.S. ARMY',
 'd_cog': 'U.S. 2ND INFANTRY DIVISION, 16 DEC 1944 · U.S. ARMY',
 'd_elsgun': 'SPENT SHELL CASINGS AT A U.S. GUN POSITION, DEC 1944 · U.S. ARMY',
 'd_hole': 'A U.S. FOXHOLE ON THE LINE, ARDENNES, DEC 1944 · U.S. ARMY',
 'd_wirtz': 'U.S. ARMY VEHICLES ON THE MOVE, ARDENNES, DEC 1944 · U.S. ARMY',
 'd_m7': 'U.S. M7 SELF-PROPELLED HOWITZER, BELGIUM, DEC 1944 · U.S. ARMY',
 'd_atgun': 'U.S. ANTI-TANK GUN, VIELSALM, 23 DEC 1944 · U.S. ARMY',
 'd_shermans': 'U.S. SHERMANS IN DEFENSIVE POSITIONS NEAR ST. VITH, JAN 1945 · U.S. ARMY',
 'd_firefly': 'A BRITISH SHERMAN FIREFLY GUARDS THE MEUSE AT NAMUR, DEC 1944 · U.S. ARMY CMH',
 'd_model': 'MODEL, VON RUNDSTEDT AND KREBS PLAN THE OFFENSIVE, NOV 1944 · BUNDESARCHIV / CC BY-SA 3.0 DE',
 'd_middike': 'EISENHOWER AND MIDDLETON IN BELGIUM, 1944 · U.S. ARMY',
 'd_wiltzoff': 'U.S. COMMANDERS NEAR WILTZ, NOV 1944 · U.S. ARMY / NARA',
 'd_ottersbach': 'A 327TH GLIDER INFANTRYMAN NEAR FOY, BELGIUM, 11 JAN 1945 · U.S. ARMY',
 'd_101rcv': 'SUPPLIES PARACHUTE INTO BASTOGNE, 26 DEC 1944 · U.S. ARMY',
 'd_lemaire': 'RENÉE LEMAIRE (1914–1944) · FAMILY PHOTO, PUBLIC DOMAIN',
 'd_chiwy': 'AUGUSTA CHIWY, 2015 · U.S. EMBASSY BRUSSELS',
 'd_desobry': 'WILLIAM DESOBRY, LATER IN HIS CAREER · U.S. ARMY',
 'd_taylor': 'MAXWELL TAYLOR, PHOTOGRAPHED IN 1957 · U.S. ARMY',
 'd_patton': 'LT. GEN. GEORGE S. PATTON · U.S. ARMY',
 'd_c47s': 'C-47 SKYTRAINS, 1944 · U.S. AIR FORCE',
 'd_60th': 'U.S. INFANTRY ENTER A BELGIAN TOWN, SEPT 1944 · U.S. ARMY',
 'd_paris28': 'THE 28TH DIVISION MARCHES THROUGH PARIS, 29 AUG 1944 · U.S. ARMY',
 'd_erasebulge': 'THE ALLIED COUNTERATTACK · U.S. ARMY CMH MAP',
 'd_6thad': 'U.S. ARMOR IN THE BELGIAN SNOW, 1945 · U.S. ARMY',
 'd_foxholes': 'FOXHOLES IN THE BOIS JACQUES, BASTOGNE, 2016 · GEERTIVP / CC BY-SA 4.0',
 'd_mardasson': 'THE MARDASSON MEMORIAL, BASTOGNE · JEAN-POL GRANDMONT / CC BY 2.0',
 'd_mcmonument': 'THE McAULIFFE MONUMENT, BASTOGNE, 2023 · STEPHENCDICKSON / CC BY-SA 4.0',
 'd_bast2015a': 'BASTOGNE, 2015 · UWE BRODRECHT / CC BY-SA 2.0',
 'd_bast2015b': 'BASTOGNE, 2015 · UWE BRODRECHT / CC BY-SA 2.0',
 'd_mcaugl': 'McAULIFFE BRIEFS GLIDER PILOTS, SEPT 1944 · U.S. AIR FORCE',
 'd_shermanbwm': 'A SHERMAN AT THE BASTOGNE WAR MUSEUM · AD MESKENS / CC BY-SA 4.0',
 'd_paratroopc47': 'C-47s CARRY PARATROOPERS, MARCH 1945 · U.S. ARMY',
 'd_patton45': 'GEORGE S. PATTON, 1945 · CRANSTON / WARNECKE, CC0',
 'd_bep': 'BRADLEY, EISENHOWER AND PATTON IN BASTOGNE, JAN 1945 · U.S. ARMY',
 'd_pzmap': 'ARDENNES SECTOR MAP, 21–23 DEC 1944 · U.S. ARMY CMH',
 'd_dietrich': 'SEPP DIETRICH · BUNDESARCHIV', 'd_manteuffel': 'HASSO VON MANTEUFFEL · BUNDESARCHIV', 'd_brand': 'ERICH BRANDENBERGER · BUNDESARCHIV',
 # archival set (already in public/assets/archival)
 'letter': 'McAULIFFE’S CHRISTMAS MESSAGE TO HIS TROOPS, 24 DEC 1944 · U.S. ARMY',
 'mcauliffe': 'ANTHONY McAULIFFE, LATER IN HIS CAREER · U.S. ARMY',
 'cmhmap': 'BASTOGNE, 19–23 DECEMBER 1944 · U.S. ARMY CENTER OF MILITARY HISTORY',
 'eisenhower': 'GEN. DWIGHT D. EISENHOWER · U.S. ARMY',
 'bradley': 'GEN. OMAR BRADLEY · U.S. ARMY',
 'ww2_101': '101ST AIRBORNE TROOPS, 1944 · U.S. ARMY',
 'patton_mcauliffe': 'PATTON DECORATES McAULIFFE FOR THE DEFENSE OF BASTOGNE · U.S. ARMY',
 'counteroff': 'THE ALLIED COUNTER-OFFENSIVE · U.S. ARMY CMH MAP',
}
FOCUS = {'d_germg': (0.5, 0.22), 'd_lemaire': (0.5, 0.3), 'd_chiwy': (0.5, 0.3), 'd_taylor': (0.5, 0.25), 'd_patton': (0.5, 0.4), 'd_patton45': (0.5, 0.25), 'd_desobry': (0.5, 0.25), 'mcauliffe': (0.5, 0.25), 'eisenhower': (0.5, 0.25), 'bradley': (0.5, 0.25), 'd_28bast': (0.5, 0.4), 'd_ottersbach': (0.5, 0.35), 'd_model': (0.5, 0.4), 'd_pows22': (0.5, 0.35)}
COLOR = {'d_foxholes', 'd_mardasson', 'd_mcmonument', 'd_bast2015a', 'd_bast2015b', 'd_shermanbwm', 'd_chiwy', 'd_patton45'}
srcs = {os.path.splitext(os.path.basename(p))[0]: p for p in glob.glob(os.path.join(raw, '*'))}
for k in ['letter', 'mcauliffe', 'cmhmap', 'eisenhower', 'bradley', 'ww2_101', 'patton_mcauliffe', 'counteroff']:
    srcs[k] = f'public/assets/archival/{k}.jpg'
info = json.load(open('src/data/docphotos.json')) if os.path.exists('src/data/docphotos.json') else {}
for k, p in sorted(srcs.items()):
    if k not in CREDITS: continue
    dst = os.path.join(out, k + '.jpg')
    if not os.path.exists(dst):
        im = Image.open(p)
        if im.mode in ('RGBA', 'LA', 'P'): im = im.convert('RGBA'); bg = Image.new('RGB', im.size, (240, 236, 226)); bg.paste(im, mask=im.split()[-1]); im = bg
        im = im.convert('RGB')
        if im.width > 2400: im = im.resize((2400, round(im.height * 2400 / im.width)), Image.LANCZOS)
        im.save(dst, quality=90)
    e = info.get(k, {}); e.update({'file': k + '.jpg', 'credit': CREDITS[k]})
    if k in COLOR: e['color'] = True
    if k in FOCUS: e['fx'], e['fy'] = FOCUS[k]
    info[k] = e
json.dump(info, open('src/data/docphotos.json', 'w'), indent=1, ensure_ascii=False)
print(len(info), 'photos ready:', ' '.join(sorted(info)))
