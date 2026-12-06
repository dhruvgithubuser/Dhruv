"""Generate cinematic reconstruction stills locally: Segmind SSD-1B (Apache-2.0) + LCM-LoRA (OpenRAIL++), CPU.
usage: python gen_scenes.py scenes.json [only_ids...]   -> media/ai/<id>.png (1344x768, upscaled later)"""
import os, sys, json, time, torch
os.environ.setdefault('HF_HUB_DISABLE_XET', '1')
from diffusers import StableDiffusionXLPipeline, LCMScheduler
torch.set_num_threads(os.cpu_count())
STYLE = ', cinematic film still, 35mm, warm golden light, shallow depth of field, film grain'
NEG = ('text, letters, words, logo, watermark, signature, cartoon, illustration, anime, 3d render, plastic skin, '
       'deformed hands, extra fingers, distorted face, blurry, low quality, oversaturated, frame, border')
spec = json.load(open(sys.argv[1])); only = set(sys.argv[2:])
pipe = StableDiffusionXLPipeline.from_pretrained('segmind/SSD-1B', torch_dtype=torch.float32, use_safetensors=True)
pipe.load_lora_weights('latent-consistency/lcm-lora-ssd-1b'); pipe.fuse_lora()
pipe.scheduler = LCMScheduler.from_config(pipe.scheduler.config)
pipe.set_progress_bar_config(disable=True)
out = os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), 'media', 'ai'); os.makedirs(out, exist_ok=True)
for sc in spec:
    if only and sc['id'] not in only: continue
    p = os.path.join(out, sc['id'] + '.png')
    if os.path.exists(p): continue
    t = time.time(); g = torch.Generator().manual_seed(sc.get('seed', 7))
    im = pipe(prompt=sc['prompt'] + STYLE, negative_prompt=NEG, num_inference_steps=sc.get('steps', 6), guidance_scale=1.8,
              width=sc.get('w', 1344), height=sc.get('h', 768), generator=g).images[0]
    im.save(p); print(f"{sc['id']}: {time.time() - t:.0f}s", flush=True)
