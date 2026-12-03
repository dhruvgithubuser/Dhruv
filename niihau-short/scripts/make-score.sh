#!/usr/bin/env bash
# Music bed: the creator's own track ("War Trailer", Yevhen Astafiev), trimmed to the narration with a near-instant start and a 1 s tail (the Short loops), gently compressed and normalised to -20 LUFS (it is ducked under the voice in Remotion).
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=public/assets/music/source-war-trailer.mp3
DUR=$(python3 -c "import json,math;print(math.ceil(json.load(open('src/data/timeline.json'))['duration'])+1)")
ffmpeg -loglevel error -y -i $SRC -filter_complex \
 "[0]atrim=0:$DUR,afade=t=in:d=0.05,afade=t=out:st=$((DUR-1)):d=1,acompressor=threshold=-18dB:ratio=2.5:attack=20:release=300,loudnorm=I=-20:TP=-2:LRA=11[o]" \
 -map "[o]" -ar 48000 -c:a libmp3lame -b:a 192k public/assets/music/score.mp3
ffprobe -v error -show_entries format=duration -of csv=p=0 public/assets/music/score.mp3
