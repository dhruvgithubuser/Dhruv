#!/usr/bin/env bash
# Music bed: the creator's own track ("War Trailer", Yevhen Astafiev). v2 skips the quiet intro and starts in the full war section at 36 s, trimmed to the narration with a 1 s tail, compressed and normalised to -17 LUFS (ducked under the voice in Remotion).
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=public/assets/music/source-war-trailer.mp3
DUR=$(python3 -c "import json,math;print(math.ceil(json.load(open('src/data/timeline.json'))['duration'])+1)")
ffmpeg -loglevel error -y -i $SRC -filter_complex \
 "[0]atrim=36:$((36+DUR)),asetpts=PTS-STARTPTS,afade=t=in:d=0.05,afade=t=out:st=$((DUR-1)):d=1,acompressor=threshold=-18dB:ratio=2.5:attack=20:release=300,loudnorm=I=-17:TP=-1.5:LRA=11[o]" \
 -map "[o]" -ar 48000 -c:a libmp3lame -b:a 192k public/assets/music/score.mp3
ffprobe -v error -show_entries format=duration -of csv=p=0 public/assets/music/score.mp3
