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
       "helicopter, sombrero, split screen, two panels, star, white star, american insignia, two planes, flying plane, black and white, monochrome, roundel, cockade, collage, frame, border, caption, two moons, floating objects, deformed, disfigured, extra limbs, extra fingers, cropped body, blurry, lowres, gore, blood, duplicate, two heads")
SHOTS = {
    "n01_crash": ("kodachrome color photograph, a single grey propeller fighter plane crash-landed on its belly in a golden dry grass field, bent propeller, thin smoke, three Hawaiian ranch men in straw hats standing near it, blue ocean, sunny afternoon", 7401),
    "n02_village": ("a few small wooden ranch houses with tin roofs on flat dry brown scrubland, dirt road, low thorny kiawe trees, wooden fence, blue ocean horizon, no mountains, hot afternoon, wide shot", 7202),
    "n03_papers": ("folded yellowed military papers and a hand-drawn map tied with string on a rough wooden table, a leather pistol holster beside them, warm window light, still life, close up", 7203),
    "n04_party": ("an outdoor evening gathering in a 1940s Hawaiian village, Native Hawaiian men and women sitting at a long wooden table with food and fruit, kerosene lanterns, a young Japanese man in a brown leather flight jacket sitting among them, warm golden lantern light, full figures, wide shot", 7104),
    "n05_radio": ("an old 1940s wooden cabinet radio with a round glowing dial on a table at night, kerosene lantern beside it, dark wooden room, faces in shadow listening, moody", 7205),
    "n06_fire": ("a World War II propeller fighter plane burning in a dark grassy field at night, tall orange flames and thick black smoke, sparks flying, silhouette of a man walking away from it, ominous wide shot", 7106),
    "n07_couple": ("single photo, a man and a woman in 1940s clothes walking away down a dirt path at dawn, seen from behind, dry grassland, low stone wall, misty, tense", 7207),
    "n08_wall": ("a long low wall of piled black lava rocks across a dry grassy field at dawn, misty morning, empty, ominous, wide shot", 7208),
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
