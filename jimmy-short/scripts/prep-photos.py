"""Copy the downloaded Arnhem photos into public/assets/archival (RGB JPEG, max 2000 px) and write src/data/photos.json
with the on-screen credits. Sources: Wikimedia Commons via the Battle of Arnhem / Market Garden / John Frost Bridge
articles. Licences were checked with the imageinfo API (public domain, Bundesarchiv CC BY-SA 3.0 DE, CC BY-SA, CC0).
   python3 scripts/prep-photos.py <raw_dir>"""
import json, os, sys, glob
from PIL import Image
raw = sys.argv[1]; out = 'public/assets/archival'; os.makedirs(out, exist_ok=True)
CREDITS = {
 'a_aerial': ('THE ARNHEM ROAD BRIDGE FROM THE AIR, 19 SEP 1944 · RAF', 0.5, 0.5),
 'a_vital': ('ARNHEM BRIDGE AFTER THE FIGHTING, SEP 1944 · PUBLIC DOMAIN', 0.5, 0.5),
 'a_drop': ('ALLIED PARATROOPERS LAND IN HOLLAND, SEP 1944 · U.S. ARMY', 0.5, 0.4),
 'a_c47': ('BRITISH PARATROOPERS INSIDE A DAKOTA, 17 SEP 1944 · BRITISH ARMY', 0.5, 0.5),
 'a_gliders': ('GLIDERS ON THE LANDING ZONE, 17 SEP 1944 · RAF', 0.5, 0.5),
 'a_planarrows': ('THE MARKET GARDEN PLAN · MAP BY CHAOSDRUID, CC BY-SA 4.0', 0.5, 0.5),
 'a_map1': ('THE PLANNED BRITISH LANDINGS AT ARNHEM · MAP, CC BY-SA 3.0', 0.5, 0.5),
 'a_xxx': ('XXX CORPS TANKS CROSS THE NIJMEGEN BRIDGE, SEP 1944 · BRITISH ARMY', 0.5, 0.5),
 'a_halftrack': ('9TH SS PANZER DIVISION HALF-TRACK, ARNHEM, SEP 1944 · BUNDESARCHIV, CC BY-SA 3.0 DE', 0.5, 0.5),
 'a_flakpz': ('9TH SS PANZER DIVISION GUNS, ARNHEM, SEP 1944 · BUNDESARCHIV, CC BY-SA 3.0 DE', 0.5, 0.5),
 'a_dugin': ('BRITISH AIRBORNE TROOPERS DUG IN, 18 SEP 1944 · ARMY FILM & PHOTO UNIT', 0.5, 0.5),
 'a_school': ('GLIDER PILOTS SEARCH FOR SNIPERS, 20 SEP 1944 · ARMY FILM & PHOTO UNIT', 0.5, 0.5),
 'a_oost': ('BRITISH PARATROOPERS IN OOSTERBEEK, 23 SEP 1944 · ARMY FILM & PHOTO UNIT', 0.5, 0.5),
 'a_stug': ('GERMAN ASSAULT GUN AT ARNHEM, 19–20 SEP 1944 · CC BY-SA 4.0', 0.5, 0.5),
 'a_bikes': ('SS TROOPS ADVANCE AT ARNHEM, SEP 1944 · BUNDESARCHIV, CC BY-SA 3.0 DE', 0.5, 0.5),
 'a_ruins': ('ARNHEM IN RUINS, 1945 · ANEFO, CC0', 0.5, 0.5),
 'a_pows': ('BRITISH PRISONERS AT ARNHEM BRIDGE, SEP 1944 · BUNDESARCHIV, CC BY-SA 3.0 DE', 0.5, 0.45),
 'a_marched': ('CAPTURED BRITISH PARATROOPERS MARCHED AWAY, SEP 1944 · PUBLIC DOMAIN', 0.5, 0.5),
 'a_brug': ('THE JOHN FROST BRIDGE, ARNHEM, TODAY · CC BY-SA 3.0', 0.5, 0.5),
 'a_brugpano': ('THE JOHN FROST BRIDGE TODAY · MICHIELVERBEEK, CC BY-SA 4.0', 0.5, 0.5),
 'a_monument': ('THE JOHN FROST BRIDGE FROM THE AIRBORNE MONUMENT · CC BY-SA 4.0', 0.5, 0.5),
 'a_1stad': ('1ST AIRBORNE DIVISION AT ARNHEM, 18 SEP 1944 · ARMY FILM & PHOTO UNIT', 0.5, 0.5),
}
COLOR = {'a_brug', 'a_brugpano', 'a_monument', 'a_map1', 'a_planarrows'}
FOCUS = {'a_brugpano': (0.62, 0.4), 'a_brug': (0.55, 0.3), 'a_monument': (0.55, 0.4), 'a_vital': (0.35, 0.5), 'a_xxx': (0.45, 0.5),
         'a_drop': (0.45, 0.45), 'a_marched': (0.25, 0.5), 'a_halftrack': (0.55, 0.5), 'a_stug': (0.4, 0.5), 'a_school': (0.45, 0.5),
         'a_dugin': (0.5, 0.55), 'a_oost': (0.45, 0.45), 'a_bikes': (0.35, 0.5), 'a_pows': (0.55, 0.45)}
info = json.load(open('src/data/photos.json')) if os.path.exists('src/data/photos.json') else {}
for p in glob.glob(os.path.join(raw, '*')):
    k = os.path.splitext(os.path.basename(p))[0]
    if k not in CREDITS: continue
    dst = os.path.join(out, k + '.jpg')
    if not os.path.exists(dst):
        im = Image.open(p).convert('RGB')
        if max(im.size) > 2000: im.thumbnail((2000, 2000), Image.LANCZOS)
        im.save(dst, quality=90)
    c, fx, fy = CREDITS[k]
    fx, fy = FOCUS.get(k, (fx, fy))
    kind = 'MAP' if k in ('a_map1', 'a_planarrows') else 'PHOTO · TODAY' if k in ('a_brug', 'a_brugpano', 'a_monument') else 'REAL PHOTO'
    info[k] = {'file': k + '.jpg', 'credit': c, 'fx': fx, 'fy': fy, 'kind': kind, **({'color': True} if k in COLOR else {})}
json.dump(info, open('src/data/photos.json', 'w'), indent=1, ensure_ascii=False)
print(len(info), 'photos:', ' '.join(sorted(info)))
