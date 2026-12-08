"""Photoreal cinematic 9:16 stills for "Napoleon's Heir Was Killed by Zulus?" (1 June 1879), generated locally on CPU.

    python scripts/generate-stills.py <out_dir> [shot ...]

Model: Realistic Vision V5.1 (SD 1.5 fine-tune; CreativeML OpenRAIL-M, commercial use allowed) + sd-vae-ft-mse
+ LCM-LoRA (8 steps), 576x1024. Dramatized reconstructions (not archival): labelled as such in the film. No shot shows
the prince or any real person.
"""
import sys
from pathlib import Path

import torch
from diffusers import AutoencoderKL, LCMScheduler, StableDiffusionPipeline
from huggingface_hub import hf_hub_download

STYLE = ", cinematic film still, 35mm film grain, photorealistic"
NEG = ("car, jet, modern building, modern clothing, smartphone, text, letters, numbers, watermark, logo, signature, painting, illustration, drawing, cartoon, anime, 3d render, cgi, "
       "split screen, two panels, collage, frame, border, caption, deformed, disfigured, extra limbs, extra fingers, blurry, lowres, gore, blood, duplicate, two heads, face close-up, portrait, posing, coral reef")
SHOTS = {
    "p03_academy": ("victorian military cadets in dark blue uniforms marching in formation on a parade ground in front of a grand red brick academy building in england, 1870s, misty grey morning, seen from a distance, wide shot", 9301),
    "p05_homestead": ("a traditional zulu kraal village of round domed thatched grass huts with small dark doorways, arranged in a circle around a central cattle enclosure of wooden poles, on a green hillside in kwazulu-natal, empty, no people, bright midday sun, wide shot", 9312),
    "p07_horse": ("a single riderless brown horse wearing an empty leather saddle with loose stirrups galloping across dusty grassland, side view, dust kicked up, motion blur, dramatic", 9313),
    "p08_revolver": ("close-up of an antique six-shot revolver with a wooden grip and a long steel barrel lying on dry grass and dirt, gun smoke rising, cinematic, shallow depth of field", 9314),
    "p07b_horse": ("wide landscape shot of vast empty dry grassland in south africa, far away in the middle distance one lone riderless horse with an empty saddle galloping away, dust trail, hills on the horizon, dramatic sky", 9323),
    "p07c_horse": ("vast empty golden grassland under a stormy sky, one small lone riderless saddled horse running away in the distance, dust, wide shot", 9333),
    "p12_cross": ("a single tall white stone cross memorial standing alone on an empty grassy hilltop at sunset, wild open veld, no buildings, no town, golden light, long shadows, wide shot", 9315),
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
