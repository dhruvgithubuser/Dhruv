"""Photoreal cinematic 9:16 stills for "America Bought an Empire for $20 Million" (1898), generated locally on CPU.

    python scripts/generate-stills.py <out_dir> [shot ...]

Model: Realistic Vision V5.1 (SD 1.5 fine-tune; CreativeML OpenRAIL-M, commercial use allowed) + sd-vae-ft-mse
+ LCM-LoRA (8 steps), 576x1024. Dramatized reconstructions (not archival): labelled as such in the film.
"""
import sys
from pathlib import Path

import torch
from diffusers import AutoencoderKL, LCMScheduler, StableDiffusionPipeline
from huggingface_hub import hf_hub_download

STYLE = ", cinematic film still, 1898 historical period drama, 35mm lens, muted sepia bronze charcoal and dark olive palette, dramatic sunlight and deep shadows, subtle film grain, photorealistic"
NEG = ("text, letters, words, numbers, writing, signature, watermark, logo, flag, modern clothing, modern building, modern weapon, car, airplane, jet, "
       "painting, illustration, cartoon, anime, 3d render, cgi, woman, deformed, disfigured, extra limbs, extra fingers, cropped body, blurry, lowres, gore, duplicate, two heads")
SHOTS = {
    "e02_fleet": ("1898 American navy steel cruisers with tall smokestacks firing their guns across Manila Bay at dawn, thick white gunsmoke over the water, burning Spanish warships in the distance, tropical coastline, wide shot", 9701),
    "e03_paris": ("an elegant 1898 Paris diplomatic salon lit by candles and a chandelier, a long table covered with papers and inkwells, older gentlemen with beards in black frock coats and white collars seated around it, dark wood panels, serious mood, wide shot", 9702),
    "e04_quill": ("close-up of an old gentleman's hand with a white shirt cuff dipping a feather quill pen into a brass inkwell beside a completely blank cream parchment sheet with a large red wax seal, candlelight on a dark wooden desk, shallow depth of field, empty page, nothing written", 9803),
    "e05_rebels": ("full body, a line of Filipino revolutionary soldiers in 1898 wearing striped blue and white cotton uniforms and wide straw hats, holding rifles, standing at the edge of a tropical forest beside bamboo huts, proud and determined, golden sunlight", 9704),
    "e06_chair": ("an empty wooden chair at the end of a long negotiation table in a candlelit 1898 Paris salon, papers and inkwells on the table, gentlemen in black frock coats out of focus at the far end, symbolic, dramatic light", 9705),
    "e07_manila": ("full body, American soldiers in 1899 wearing blue flannel shirts, khaki trousers and brown campaign hats, holding rifles, standing guard on a dusty street in old Manila with Spanish colonial stone buildings and a church tower, tense dusk light", 9706),
    "e08_battle": ("Filipino soldiers in striped uniforms and straw hats firing rifles from a trench behind bamboo barricades, gunsmoke drifting, palm trees, 1899 Philippine war, dramatic action, no blood", 9707),
    "e09_dawn": ("sunrise over Manila Bay in 1898, old sailing ships and steamships at anchor, a distant Spanish colonial city skyline with church domes, golden light through morning haze, calm and hopeful", 9708),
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
