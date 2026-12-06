"""Short 01: generate the 2D scene plates locally (Segmind SSD-1B + LCM-LoRA, CPU).
SDXL reads only ~77 tokens, so the canonical prompts in 05_SHORTS/shorts_scenes.csv are compressed
here: BU style words first, then subject, then palette. The BU negative block is extended to push
away from photoreal/3D (the base model defaults to photoreal).
usage: python gen_images.py OUTDIR [ids...]"""
import os, sys, time, torch
os.environ.setdefault('HF_HUB_DISABLE_XET', '1')
from diffusers import StableDiffusionXLPipeline, LCMScheduler
torch.set_num_threads(os.cpu_count())
STYLE = 'flat 2D editorial illustration, clean ink outlines, cel shading, '
TAIL = ', muted sky blue, cream and crimson palette, paper texture'
NEG = ('photo, photograph, photorealistic, realistic skin, 3d render, cgi, octane, unreal engine, live action, '
       'anime, manga, chibi, caricature, text, letters, words, logo, badge, emblem, watermark, signature, '
       'deformed hands, extra fingers, distorted face, blurry, bokeh, lens flare, frame, border, teal suit, beard')
SCENES = {
 's0': ('a small red 1950s Italian farm tractor ploughing a flat field, poplar trees, morning light, side view', 5),
 's1': ('a stocky heavy-set middle-aged Italian man, slicked-back dark hair, receding hairline, charcoal grey suit, '
        'standing proudly in front of a long cream factory with sawtooth roof, poplar trees, low angle', 11),
 's2': ('a stocky middle-aged man in a charcoal grey suit walking past a row of 1950s sports cars in a garage, '
        'a red 1950s grand touring coupe at the end, side view', 21),
 's4': ('a slim Italian engineer, dark hair, white shirt with rolled sleeves, drawing a V12 engine blueprint '
        'at a drafting table, desk lamp, 1960s design office', 31),
 's5': ('a silver grey 1960s Italian grand tourer coupe on a round display stand at a 1964 motor show, '
        'spotlights, three-quarter front view', 41),
 's6': ('one single low curved orange 1966 Italian mid-engine sports coupe, retro 1960s styling, round headlamps, '
        'side view on a motor show stand under spotlights, dark blue background', 57),
 's7': ('a clean-shaven Italian businessman in his late 50s, no beard, greying dark hair combed back, stocky, charcoal suit, '
        'loosened tie, standing alone by a factory window at dusk, tired face', 67),
}
out = sys.argv[1]; only = set(sys.argv[2:]); os.makedirs(out, exist_ok=True)
pipe = StableDiffusionXLPipeline.from_pretrained('segmind/SSD-1B', torch_dtype=torch.float32, use_safetensors=True)
pipe.load_lora_weights('latent-consistency/lcm-lora-ssd-1b'); pipe.fuse_lora()
pipe.scheduler = LCMScheduler.from_config(pipe.scheduler.config)
pipe.set_progress_bar_config(disable=True)
for k, (subj, seed) in SCENES.items():
    if only and k not in only: continue
    for v in (0, 1):
        p = os.path.join(out, f'{k}_{v}.png')
        if os.path.exists(p): continue
        t = time.time(); g = torch.Generator().manual_seed(seed + v * 100)
        im = pipe(prompt=STYLE + subj + TAIL, negative_prompt=NEG, num_inference_steps=6, guidance_scale=1.8,
                  width=768, height=1344, generator=g).images[0]
        im.save(p); print(f'{k}_{v}: {time.time() - t:.0f}s', flush=True)
