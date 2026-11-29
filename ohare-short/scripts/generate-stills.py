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
NEG = ("text, letters, numbers, watermark, logo, woman, female, painting, oil painting, illustration, drawing, cartoon, anime, 3d render, cgi, "
       "modern jet, helicopter, modern clothing, smartphone, two moons, floating objects, deformed, disfigured, extra limbs, extra fingers, cropped body, cut off feet, blurry, lowres, gore, duplicate, two heads")
PILOT = "a young American navy fighter pilot in 1942, square jaw, short dark hair, khaki flight suit, brown leather flight jacket, yellow life vest, leather flying helmet with goggles pushed up"
SHOTS = {
    "o01_hero": ("full body shot, head to toe, " + PILOT + ", standing on an aircraft carrier flight deck beside a stubby blue-grey F4F Wildcat fighter plane, looking up at the sky, wind, dramatic sunset sky, determined", 9401),
    "o02_deck": ("the wooden flight deck of a 1942 aircraft carrier at sea, a row of stubby blue-grey F4F Wildcat fighter planes with propellers, deck crew in colored jerseys running, a pilot climbing into a cockpit, full figures, ocean horizon", 9402),
    "o03_bombers": ("a formation of nine twin-engine Japanese navy bombers with red circle insignia flying in a V formation above white clouds over the Pacific ocean, late afternoon sun", 9403),
    "o04_cockpit": (PILOT + ", seen from the side in the cockpit of a fighter plane, goggles down, gripping the control stick, upper body and hands visible, tracer fire streaking past the canopy, sky and clouds outside", 9404),
    "o05_dogfight": ("a single blue-grey American F4F Wildcat fighter diving through a formation of twin-engine Japanese bombers, machine gun tracer fire, one bomber trailing fire and black smoke, clouds, Pacific ocean below, action", 9405),
    "o06_sailors": ("full body sailors in 1942 US Navy dungarees and white caps standing on the deck of an aircraft carrier, pointing up at the sky, black smoke trails and falling burning plane in the distance, ocean, tense", 9406),
    "o07_dress": ("full body, head to toe, " + PILOT.replace("khaki flight suit, brown leather flight jacket, yellow life vest, leather flying helmet with goggles pushed up", "navy dress blue uniform with gold buttons and white officer cap") + ", standing at attention in a formal office with an American flag, proud, warm light", 9407),
    "o08_chicago": ("a rainy Chicago street at night in 1939, a lone man in a fedora hat and long overcoat walking toward a dark 1939 coupe car parked under a street lamp, full body, wet cobblestones reflecting light, film noir, ominous", 9408),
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
