"""Prepare the documentary stills: copy downloaded Wikimedia images (public domain / CC, credited) and the archival set into
public/assets/doc as RGB JPEGs (max 2400 px), and write src/data/docphotos.json with on-screen credits.
   python3 scripts/prep-doc.py <raw_dir>"""
import json, os, sys, glob
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
raw = sys.argv[1]; out = 'public/assets/doc'; os.makedirs(out, exist_ok=True)
CREDITS = {
 'y_chikuma': 'YAMATO AND A HEAVY CRUISER OFF SAMAR, 25 OCT 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'y_fire': 'YAMATO FIRING ON WHITE PLAINS, 25 OCT 1944 · U.S. NAVY (PUBLIC DOMAIN)',
 'y_air': 'YAMATO UNDER AIR ATTACK OFF SAMAR, 25 OCT 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'y_trials': 'YAMATO ON TRIALS, 20 OCT 1941 · HASUYA HIROHATA / IJN (PUBLIC DOMAIN)',
 'y_truk': 'YAMATO AT TRUK, 1943 · IJN PHOTOGRAPHER (PUBLIC DOMAIN)',
 'y_bomb': 'YAMATO HIT BY A BOMB, SIBUYAN SEA, 24 OCT 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'y_brunei': 'MUSASHI AND YAMATO AT BRUNEI, 21 OCT 1944 · LT. TOBEI SHIRAISHI / IJN (PUBLIC DOMAIN)',
 'musashi_brunei': 'MUSASHI LEAVES BRUNEI, 22 OCT 1944 · LT. TOBEI SHIRAISHI / IJN (PUBLIC DOMAIN)',
 'musashi_attack': 'MUSASHI UNDER AIR ATTACK, SIBUYAN SEA, 24 OCT 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'musashi_sink': 'MUSASHI DOWN BY THE BOW, 24 OCT 1944 · LT. TOBEI SHIRAISHI / IJN (PUBLIC DOMAIN)',
 'gb_smoke': 'GAMBIER BAY AND ESCORTS MAKE SMOKE OFF SAMAR, 25 OCT 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'gb_straddle': 'GAMBIER BAY STRADDLED BY JAPANESE SHELLS, 25 OCT 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'dd_smoke': 'JOHNSTON AND HOEL MAKE SMOKE UNDER FIRE, 25 OCT 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'heermann_smoke': 'HEERMANN AND A DESTROYER ESCORT MAKE SMOKE, 25 OCT 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'kalinin_hit': 'KALININ BAY HIT BY A BATTLESHIP SHELL, 25 OCT 1944 · U.S. NAVY (PUBLIC DOMAIN)',
 'fanshaw_straddle': 'FANSHAW BAY SURROUNDED BY SHELL SPLASHES, 25 OCT 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'stlo_boom': 'ST. LO EXPLODES AFTER A KAMIKAZE HIT, 25 OCT 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'wp_kamikaze': 'A KAMIKAZE DIVES ON WHITE PLAINS, 25 OCT 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'chikuma_nowaki': 'CHIKUMA SINKING, DESTROYER NOWAKI ALONGSIDE, 25 OCT 1944 · U.S. NAVY (PUBLIC DOMAIN)',
 'chikuma_leyte': 'CHIKUMA UNDER AIR ATTACK, 25 OCT 1944 · U.S. NAVY (PUBLIC DOMAIN)',
 'kumano_bow': 'KUMANO WITHOUT HER BOW, 26 OCT 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'noshiro': 'A JAPANESE CRUISER UNDER AIR ATTACK, 24 OCT 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'halsey': 'ADM. WILLIAM F. HALSEY, 1943 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'nimitz_halsey': 'ADMIRALS NIMITZ AND HALSEY, 1943 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'zuikaku': "OZAWA'S CARRIERS UNDER ATTACK OFF CAPE ENGAÑO, 25 OCT 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)",
 'zuikaku_flag': 'THE FLAG LOWERED ON ZUIKAKU, 25 OCT 1944 · IJN (PUBLIC DOMAIN)',
 'princeton': 'USS PRINCETON BURNING, 24 OCT 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'johnston': 'USS JOHNSTON (DD-557), 27 OCT 1943 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'johnston_refuel': 'USS JOHNSTON, AUGUST 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'evans_comm': "LT. CDR. ERNEST E. EVANS AT JOHNSTON'S COMMISSIONING, 27 OCT 1943 · U.S. NAVY / NARA (PUBLIC DOMAIN)",
 'evans44': 'CDR. ERNEST E. EVANS, c. 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'jw_bow': 'THE WRECK OF USS JOHNSTON, 6,460 M DOWN, 2021 · VICTOR VESCOVO / CC BY-SA 4.0',
 'jw_gun': "USS JOHNSTON'S FORWARD GUN ON THE SEABED, 2021 · VICTOR VESCOVO / CC BY-SA 4.0",
 'sbr': 'USS SAMUEL B. ROBERTS, OCTOBER 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'sbr_wreck': 'HULL NUMBER 413: THE WRECK OF SAMUEL B. ROBERTS, 2022 · VICTOR VESCOVO / CC BY-SA 4.0',
 'hoel': 'USS HOEL (DD-533), AUGUST 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'copeland': 'LT. CDR. ROBERT W. COPELAND, c. 1944 · U.S. NAVY (PUBLIC DOMAIN)',
 'sprague': 'REAR ADM. CLIFTON SPRAGUE ON FANSHAW BAY, 1945 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'kurita': 'VICE ADM. TAKEO KURITA · IJN (PUBLIC DOMAIN)',
 'kurita49': 'TAKEO KURITA, 1949 · CARL MYDANS',
 'avenger': 'A TBF AVENGER TAKES OFF, 1943 · LT. CHARLES W. KERLEE, U.S. NAVY (PUBLIC DOMAIN)',
 'tbf_torp': 'A TBF AVENGER DROPS A TORPEDO · U.S. NAVY (PUBLIC DOMAIN)',
 'armada': 'THE INVASION FLEET APPROACHES LEYTE, OCT 1944 · U.S. NAVY (PUBLIC DOMAIN)',
 'leyte_beach': 'U.S. TROOPS MOVE INLAND ON LEYTE, 20 OCT 1944 · U.S. ARMY SIGNAL CORPS (PUBLIC DOMAIN)',
 'kinkaid': 'VICE ADM. THOMAS C. KINKAID · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'stlo': 'USS ST. LO (CVE-63) · U.S. NAVY (PUBLIC DOMAIN)',
 'gb': 'USS GAMBIER BAY (CVE-73) · U.S. NAVY (PUBLIC DOMAIN)',
 'nimitz_sign': 'FLEET ADM. CHESTER W. NIMITZ, 2 SEPT 1945 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
 'wv_firing': 'USS WEST VIRGINIA FIRING AT SURIGAO STRAIT, 25 OCT 1944 · U.S. NAVY / NARA (PUBLIC DOMAIN)',
}
FOCUS = {'evans_comm': (0.5, 0.3), 'evans44': (0.5, 0.28), 'copeland': (0.5, 0.3), 'kurita': (0.5, 0.3), 'sprague': (0.5, 0.3), 'halsey': (0.5, 0.3), 'kinkaid': (0.5, 0.3), 'd_germg': (0.5, 0.22), 'd_lemaire': (0.5, 0.3), 'd_chiwy': (0.5, 0.3), 'd_taylor': (0.5, 0.25), 'd_patton': (0.5, 0.4), 'd_patton45': (0.5, 0.25), 'd_desobry': (0.5, 0.25), 'mcauliffe': (0.5, 0.25), 'eisenhower': (0.5, 0.25), 'bradley': (0.5, 0.25), 'd_28bast': (0.5, 0.4), 'd_ottersbach': (0.5, 0.35), 'd_model': (0.5, 0.4), 'd_pows22': (0.5, 0.35)}
COLOR = {'jw_bow', 'jw_gun', 'sbr_wreck', 'd_foxholes', 'd_mardasson', 'd_mcmonument', 'd_bast2015a', 'd_bast2015b', 'd_shermanbwm', 'd_chiwy', 'd_patton45'}
srcs = {os.path.splitext(os.path.basename(p))[0]: p for p in glob.glob(os.path.join(raw, '*'))}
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
