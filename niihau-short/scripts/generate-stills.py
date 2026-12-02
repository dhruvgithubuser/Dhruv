"""Photoreal cinematic 9:16 stills for "The Niihau Incident" (Hawaii, December 1941), generated locally on CPU.

    python scripts/generate-stills.py <out_dir> [shot ...]

Model: Realistic Vision V5.1 (SD 1.5 fine-tune; CreativeML OpenRAIL-M, commercial use allowed) + sd-vae-ft-mse
+ LCM-LoRA (8 steps), 576x1024. Dramatized reconstructions (not archival): labelled as such in the film.
"""
import sys
from pathlib import Path

import torch
from diffusers import AutoencoderKL, LCMScheduler, StableDiffusionPipeline
from huggingface_hub import hf_hub_download

STYLE = ", cinematic film still, 1941 Hawaii World War II drama, 35mm film grain, natural light, photorealistic"
NEG = ("jet, missile, rocket, modern helmet, modern clothing, car, truck, power lines, smartphone, text, letters, numbers, watermark, logo, signature, painting, oil painting, illustration, drawing, cartoon, anime, 3d render, cgi, "
       "helicopter, sombrero, two moons, floating objects, deformed, disfigured, extra limbs, extra fingers, cropped body, blurry, lowres, gore, blood, duplicate, two heads")
SHOTS = {
    "n01_crash": ("a crashed World War II Japanese Zero fighter plane lying nose-down in a dry grassy field on a remote Hawaiian island, bent three-blade propeller, light grey paint, red circle roundel on the wing, thin smoke rising, three Native Hawaiian ranch men in 1940s work clothes and straw hats standing at a distance looking at it, wide shot, low dry hills, blue Pacific ocean behind, early afternoon light", 7101),
    "n02_village": ("a tiny remote 1940s Hawaiian ranch village, a few simple wooden houses with corrugated tin roofs, dirt track, kiawe trees, two horses tied to a wooden fence, dry hills, blue ocean in the distance, quiet afternoon, wide shot", 7102),
    "n03_papers": ("close-up of an old 1940s black pistol and a stack of folded yellowed military papers lying on a rough wooden table, warm window light, shallow depth of field, still life", 7103),
    "n04_party": ("an outdoor evening gathering in a 1940s Hawaiian village, Native Hawaiian men and women sitting at a long wooden table with food and fruit, kerosene lanterns, a young Japanese man in a brown leather flight jacket sitting among them, warm golden lantern light, full figures, wide shot", 7104),
    "n05_radio": ("a 1940s wooden battery radio on a wooden table lit by a single kerosene lamp at night, dark wooden room, dim silhouettes of people listening in the shadows, moody, tense", 7105),
    "n06_fire": ("a World War II propeller fighter plane burning in a dark grassy field at night, tall orange flames and thick black smoke, sparks flying, silhouette of a man walking away from it, ominous wide shot", 7106),
    "n07_couple": ("a Native Hawaiian man and woman in 1940s clothes walking along a dirt path at dawn, seen from behind, full figures, dry grassland and a low stone wall, ocean in the distance, tense, misty morning", 7107),
    "n08_wall": ("dawn on a remote Hawaiian island, a low dry-stacked lava stone wall in a grassy field, an old double-barreled shotgun lying in the grass beside it, morning mist, empty, ominous", 7108),
    "n09_dusk": ("a remote Hawaiian island coastline at sunset, dry cliffs and a lonely beach, a small wooden rowboat pulled up on the sand, golden light, calm ocean, wide shot", 7109),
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
