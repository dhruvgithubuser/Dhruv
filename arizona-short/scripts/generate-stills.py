"""Photoreal cinematic 9:16 stills for "Pearl Harbor Survivors Buried Inside the USS Arizona", generated locally on CPU.

    python scripts/generate-stills.py <out_dir> [shot ...]

Model: Realistic Vision V5.1 (SD 1.5 fine-tune; CreativeML OpenRAIL-M, commercial use allowed) + sd-vae-ft-mse
+ LCM-LoRA (8 steps), 576x1024. Dramatized reconstructions (not archival): labelled as such in the film.
"""
import sys
from pathlib import Path

import torch
from diffusers import AutoencoderKL, LCMScheduler, StableDiffusionPipeline
from huggingface_hub import hf_hub_download

STYLE = ", cinematic film still, 35mm film grain, photorealistic"
NEG = ("jet, missile, rocket, modern clothing, smartphone, text, letters, numbers, watermark, logo, signature, painting, illustration, drawing, cartoon, anime, 3d render, cgi, "
       "split screen, two panels, collage, frame, border, caption, deformed, disfigured, extra limbs, extra fingers, blurry, lowres, gore, blood, duplicate, two heads, face close-up, portrait, posing, coral reef")
SHOTS = {
    "a01_rope": ("silhouette of a sailor seen from behind, climbing hand over hand along a thick rope stretched across a gap between two burning grey battleships, thick black smoke and orange flames, 1941 naval disaster, face not visible, dramatic", 8201),
    "a02_diver": ("underwater, a scuba diver in murky green water beside the rusted steel hull of a sunken battleship, holding a small white urn toward a dark round opening in the rusty metal deck, shafts of light, solemn, no fish, no coral reef", 8202),
    "a03_veteran": ("an elderly American navy veteran in a blue garrison cap seen from behind, standing at a white railing looking out over a calm harbor at sunset, an American flag on a pole in the distance, golden light, solemn", 8103),
    "a04_harbor": ("a calm tropical harbor at dusk, a long white modern memorial structure floating on the water, an American flag on a tall pole beside it, faint oil sheen on the water surface, golden pink sky, wide shot", 8104),
    "a05_deckpov": ("first-person point of view from the wooden deck of a 1941 battleship, looking forward past a big gun turret, sailors in white uniforms running, huge black smoke and orange fire ahead, chaos, dramatic", 8605),
    "a06_ropepov": ("first-person point of view, a man's own hands gripping a thick rope stretched over water toward a grey repair ship, thick black smoke all around, fire glow, desperate, dramatic", 8606),
    "a08_oil": ("rainbow oil sheen drops spreading on calm blue-green harbor water above the dark shadow of a sunken ship, a single flower lei floating, sunlight, quiet", 8608),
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
