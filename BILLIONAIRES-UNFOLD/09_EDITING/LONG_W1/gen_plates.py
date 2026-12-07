"""W1 long film (Lamborghini): 16:9 2D scene plates, generated locally (Segmind SSD-1B + LCM-LoRA, CPU).
Same style block as Short 01. The canonical prompts are in 04_LONG_DOCUMENTARIES/WEEK_01_LAMBORGHINI/scene_sheet.csv;
SDXL reads only ~77 tokens, so they are compressed here. Scenes drawn as vector graphics in the renderer
(maps, charts, timelines, evidence board, ownership chain, end card) have no plate.
usage: python gen_plates.py OUTDIR [ids...] [--var N]   -> OUTDIR/<id>_<var>.png (1344x768)"""
import os, sys, time, torch
os.environ.setdefault('HF_HUB_DISABLE_XET', '1')
from diffusers import StableDiffusionXLPipeline, LCMScheduler
torch.set_num_threads(os.cpu_count())
STYLE = 'flat 2D editorial illustration, clean ink outlines, cel shading, '
TAIL = ', muted sky blue, cream and crimson palette, paper texture'
NEG = ('photo, photograph, photorealistic, realistic skin, 3d render, cgi, octane, unreal engine, live action, '
       'anime, manga, chibi, caricature, text, letters, words, logo, badge, emblem, watermark, signature, '
       'deformed hands, extra fingers, distorted face, blurry, bokeh, lens flare, frame, border, beard, skyscraper, city skyline, backpack, modern car')
F5 = 'a stocky Italian businessman in his late 40s, slicked-back dark hair, receding hairline, charcoal grey suit'
F4 = 'a stocky Italian man in his 30s, slicked-back dark hair, rolled-up work shirt'
P = {
 'p01': 'a 1963 motor show stand under spotlights, one low sleek two-door pale silver-blue sports coupe, short and wide, well-dressed 1960s visitors',
 'p04': 'an old farmhouse among vineyard rows in flat north Italian countryside at dawn, early 1900s, warm sepia cream tones',
 'p05': 'a teenage Italian farm boy in 1930s work clothes crouching beside old farm machinery in a barn, studying an engine, vines through the open door',
 'p06': 'a young Italian man in blue overalls at a workbench in a 1930s technical school workshop, students at lathes, engine diagram on the wall',
 'p08': 'a young Italian mechanic in 1940s overalls repairing the engine of an old 1940s olive army lorry, stone-walled depot by the sea',
 'p09': 'a young man in a 1940s jacket and cap sitting alone at the rail of an old 1946 steamship, looking at a distant coastline, calm sea',
 'p10': 'a small 1946 Italian village garage with an open wooden door and a blank sign board, ' + F4 + ' wiping his hands, a woman silhouette in the doorway',
 'p11': 'an empty wooden chair by a window with a shawl draped on it, a baby cradle in soft light, quiet 1940s room, no people',
 'p12': 'a wide post-war Italian countryside, fields ploughed by oxen and farmers by hand, a single old tractor in the distance',
 'p13': F4 + ' walking through a yard of old surplus army trucks and stacked engines, choosing parts',
 'p14': 'a small boxy 1948 farm tractor with big rear wheels, small front wheels and an exposed engine, side view, in a simple stone workshop, tools on the wall',
 'p15': 'a 1950s tractor workshop with a long line of new red tractors, workers hammering and assembling',
 'p16': 'a proud farmer driving a new red 1950s tractor across a ploughed field, sunny day, poplar trees',
 'p17': 'a small 1950s office, a woman seen from behind at a desk with ledgers, ' + F4 + ' at the door holding blueprints',
 'p18': 'a tiny 1930s Italian small two-seat car racing along a country road, spectators waving at the roadside',
 'p19': 'a tiny round 1930s two-seat car crashed nose-first through the front window of a small village restaurant, broken glass, steam, startled diners',
 'p20': F5 + ' standing confidently in front of two low 1950s factory buildings in flat Italian countryside, no skyscrapers',
 'p21': 'a long private garage with seven different 1950s sports cars in a row, ' + F5 + ' walking past with keys',
 'p22': F5 + ' receiving car keys beside a deep red 1950s grand touring coupe outside a factory gate',
 'p23': F5 + ' sitting on a bench checking his wristwatch in a 1950s car workshop, a red 1950s coupe on a lift behind him',
 'p24': 'a long quiet 1960s office corridor leading to a closed wooden door, a man in a charcoal suit walking toward it, seen from behind',
 'p25': 'a 1960s office, an older Italian man in dark glasses sitting behind a large desk, unmoved, a stocky man in a charcoal suit standing opposite',
 'p26': 'two round metal clutch plates side by side on a workbench in a mechanic workshop, close-up, tools around',
 'p28': F5 + ' telling a story at a dinner table with friends, hands raised, everyone laughing, 1960s trattoria',
 'p29': F5 + ' leaning over a drafting table covered with rough sports car sketches, pencil in hand',
 'p30': 'a lone man in a charcoal suit standing in an empty flat field with poplar trees, a surveyor stake at his feet, wide shot, small figure',
 'p32': 'a slim Italian engineer, dark hair, white shirt with rolled sleeves, drawing a V12 engine at a drafting table, 1960s design office',
 'p34': 'exactly three young Italian engineers in 1960s white shirts standing beside a bare car chassis in an empty new factory hall',
 'p35': 'two craftsmen hand-finishing a short pale silver-blue two-door 1960s sports coupe with four wheels in a coachbuilder workshop',
 'p37': 'a dry Andalusian ranch with black fighting bulls grazing, a man in a suit leaning on a wooden fence, hot afternoon',
 'p38': 'a silver grey 1960s Italian two-door grand tourer coupe with four wheels on a motor show stand under spotlights, visitors around',
 'p39': F5 + ' at his desk reviewing a ledger, calm, a small Italian factory yard through the window, low buildings',
 'p40': 'a man calmly driving a silver 1960s grand tourer coupe along a poplar-lined country road, side view',
 'p41': 'night in a car factory, three young engineers working under a single lamp on a low sports car chassis with the engine behind the seats',
 'p42': 'one very low curved orange 1966 mid-engine sports car revealed under spotlights at a motor show, crowd gasping',
 'p43': 'a low curved orange 1960s sports car speeding along a winding mountain road, side view, motion lines',
 'p44': F5 + ' reading a car magazine at his desk, a stack of magazines beside him, 1960s office',
 'p45': 'a 1970s tractor factory yard under heavy grey clouds, rows of red tractors, gloomy mood',
 'p47': 'rows of red tractors waiting on a harbour quay beside a large cargo ship, 1971, gulls, overcast',
 'p48': 'close-up of two hands signing a contract on a wooden desk with a fountain pen, 1970s',
 'p49': 'a 1970s factory gate with a blank sign board being painted over by a worker on a ladder',
 'p50': 'a 1970s petrol station with a long queue of cars, people waiting, oil crisis, overcast',
 'p51': 'one lone clean-shaven older Italian man, grey hair, charcoal suit, walking alone away from us through an empty car factory floor',
 'p52': 'a low yellow wedge-shaped 1970s sports car with four wheels and doors raised upward, rolling out of a factory gate',
 'p53': 'an elderly clean-shaven Italian man with white hair in a cardigan walking between vine rows above a calm lake, warm afternoon',
 'p54': 'a vineyard at dusk, an empty wooden bench facing a calm lake, warm evening light, no people',
 'p56': 'a modern clean car factory exterior with glass facade, crisp sky blue day, no signs',
 'p58': 'a black bull standing in a golden field, side view silhouette against a pale sky',
}
_FIRST = [k for k in P if k not in ('p21', 'p32')]          # seeds of the first batch, kept stable
SEEDS = {k: 100 + i * 7 for i, k in enumerate(_FIRST)}; SEEDS.update(p21=901, p32=907)
args = [a for a in sys.argv[2:] if not a.startswith('--')]
var = int(sys.argv[sys.argv.index('--var') + 1]) if '--var' in sys.argv else 0
args = [a for a in args if a != str(var)] if '--var' in sys.argv else args
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
pipe = StableDiffusionXLPipeline.from_pretrained('segmind/SSD-1B', torch_dtype=torch.float32, use_safetensors=True)
pipe.load_lora_weights('latent-consistency/lcm-lora-ssd-1b'); pipe.fuse_lora()
pipe.scheduler = LCMScheduler.from_config(pipe.scheduler.config)
pipe.set_progress_bar_config(disable=True)
for k, subj in P.items():
    if args and k not in args: continue
    p = os.path.join(out, f'{k}_{var}.png')
    if os.path.exists(p): continue
    t = time.time(); g = torch.Generator().manual_seed(SEEDS[k] + var * 1000)
    im = pipe(prompt=STYLE + subj + TAIL, negative_prompt=NEG, num_inference_steps=6, guidance_scale=1.8,
              width=1344, height=768, generator=g).images[0]
    im.save(p); print(f'{k}_{var}: {time.time() - t:.0f}s', flush=True)
print('DONE', flush=True)
