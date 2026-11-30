"""Photoreal cinematic 9:16 stills for "One Pilot, 30 Seconds of Ammo, a Carrier to Save" (Butch O'Hare, 1942), generated locally on CPU.

    python scripts/generate-stills.py <out_dir> [shot ...]

Model: Realistic Vision V5.1 (SD 1.5 fine-tune; CreativeML OpenRAIL-M, commercial use allowed) + sd-vae-ft-mse
+ LCM-LoRA (8 steps), 576x1024. Dramatized reconstructions (not archival): labelled as such in the film.
"""
import sys
from pathlib import Path

import torch
from diffusers import AutoencoderKL, LCMScheduler, StableDiffusionPipeline
from huggingface_hub import hf_hub_download

STYLE = ", cinematic film still, 1942 World War II Pacific war drama, 35mm film grain, dramatic lighting, photorealistic"
NEG = ("jet, missile, rocket, modern helmet, visor, flag patch, skirt, dress, woman, girl, text, letters, numbers, watermark, logo, woman, female, painting, oil painting, illustration, drawing, cartoon, anime, 3d render, cgi, "
       "modern jet, helicopter, modern clothing, smartphone, two moons, floating objects, deformed, disfigured, extra limbs, extra fingers, cropped body, cut off feet, blurry, lowres, gore, duplicate, two heads")
PILOT = "a young American navy fighter pilot in 1942, square jaw, short dark hair, khaki flight suit, brown leather flight jacket, yellow life vest, leather flying helmet with goggles pushed up"
SHOTS = {
    "o01_hero": ("full body shot, head to toe, " + PILOT + ", standing on a carrier flight deck in front of a 1942 Grumman F4F Wildcat propeller fighter plane with a big three-blade propeller and round radial engine cowling, navy blue-grey paint, white star insignia, looking up at the sky, dramatic sunset, determined", 9501),
    "o02_deck": ("a 1942 aircraft carrier wooden flight deck seen from the island, several WW2 propeller fighter planes with folded wings parked in rows, sailors in blue denim shirts and white caps walking between them, full figures, ocean horizon, morning light", 9502),
    "o03_bombers": ("a formation of nine large twin-engine propeller bombers flying in a V formation above white clouds, WW2 Japanese navy bombers, olive green paint with red circle roundels on the wings, seen from slightly above, afternoon sun", 9503),
    "o04_cockpit": ("a 1942 navy fighter pilot inside a cramped WW2 propeller fighter cockpit, brown leather flying helmet, round flying goggles, leather jacket, yellow life vest, gripping the control stick, side view, upper body and hands, the canopy frame around him, tracer fire and clouds outside", 9504),
    "o05_dogfight": ("a single blue-grey American F4F Wildcat fighter diving through a formation of twin-engine Japanese bombers, machine gun tracer fire, one bomber trailing fire and black smoke, clouds, Pacific ocean below, action", 9405),
    "o06_sailors": ("full body sailors in 1942 US Navy dungarees and white caps standing on the deck of an aircraft carrier, pointing up at the sky, black smoke trails and falling burning plane in the distance, ocean, tense", 9406),
    "o07_dress": ("full body, head to toe, a young American man, 1942 navy lieutenant in navy dress blue uniform jacket and trousers with gold buttons and white officer cap, square jaw, standing at attention beside an American flag in a wood-paneled office, proud, warm light", 9507),
    "o08_chicago": ("a rainy Chicago street at night in 1939, a lone man in a fedora hat and long overcoat walking toward a dark 1939 coupe car parked under a street lamp, full body, wet cobblestones reflecting light, film noir, ominous", 9408),
    "o10_cover": ("full body shot, head to toe, " + PILOT + ", standing on a carrier deck in front of a WW2 propeller fighter plane with a big propeller, looking straight at the camera, determined, epic orange sunset sky behind him with a V formation of twin-engine bombers and one bomber trailing fire and black smoke, orange tracer lines, movie poster composition", 9610),
    "o09_night": ("a single navy fighter plane silhouetted against a huge full moon over a dark Pacific ocean at night, clouds, lonely, haunting", 9409),
}

out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
names = sys.argv[2:] or list(SHOTS)
torch.set_num_threads(4)
ckpt = hf_hub_download("SG161222/Realistic_Vision_V5.1_noVAE", "Realistic_Vision_V5.1_fp16-no-ema.safetensors")
vae = AutoencoderKL.from_pretrained("stabilityai/sd-vae-ft-mse", torch_dtype=torch.float32)
pipe = StableDiffusionPipeline.from_single_file(ckpt, config=sys.argv[0].replace('scripts/generate-stills.py', '') + 'sd15-config', vae=vae, torch_dtype=torch.float32, safety_checker=None)
pipe.load_lora_weights("latent-consistency/lcm-lora-sdv1-5", weight_name="pytorch_lora_weights.safetensors")
pipe.fuse_lora()
pipe.scheduler = LCMScheduler.from_config(pipe.scheduler.config)
for n in names:
    if (out / f"{n}.png").exists():
        continue
    prompt, seed = SHOTS[n]
    img = pipe(prompt + STYLE, negative_prompt=NEG, width=576, height=1024, num_inference_steps=8, guidance_scale=1.5,
               generator=torch.Generator().manual_seed(seed)).images[0]
    img.save(out / f"{n}.png")
    print("saved", n, flush=True)
