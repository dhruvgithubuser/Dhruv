# Snow Reel (Kashmir)

- `FLOW_PROMPTS.md`: prompts for the three Google Flow clips (swing, powder carve, follow shot).
- `edit.py`: rebuilds the reference edit from those clips (needs Python 3 with numpy + Pillow, and ffmpeg).

```
python3 edit.py --shot1 shot1.mp4 --shot2 shot2.mp4 --shot3 shot3.mp4 --handle @yourhandle [--music track.mp3]
```
