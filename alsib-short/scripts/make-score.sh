#!/usr/bin/env bash
# Music bed: an ORIGINAL war score composed in code by scripts/build-audio.py (score()), which writes
# public/assets/music/score.wav. "War Trailer" is no longer used: it drew a YouTube copyright claim.
# Here it is trimmed to the narration, gently compressed and normalised to -17 LUFS (ducked under the voice in Remotion).
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=public/assets/music/score.wav
DUR=$(python3 -c "import json,math;print(math.ceil(json.load(open('src/data/timeline.json'))['duration'])+1)")
ffmpeg -loglevel error -y -i $SRC -filter_complex \
 "[0]atrim=0:$DUR,asetpts=PTS-STARTPTS,highpass=f=40,equalizer=f=90:t=q:w=1:g=-5,equalizer=f=2200:t=q:w=1.2:g=5,treble=g=3:f=5000,acompressor=threshold=-18dB:ratio=2.5:attack=20:release=300,loudnorm=I=-17:TP=-1.5:LRA=11[o]" \
 -map "[o]" -ar 48000 -c:a libmp3lame -b:a 192k public/assets/music/score.mp3
ffprobe -v error -show_entries format=duration -of csv=p=0 public/assets/music/score.mp3
