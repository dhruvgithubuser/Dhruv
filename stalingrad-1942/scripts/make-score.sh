#!/usr/bin/env bash
# Music bed: the creator's own track ("War Trailer", Yevhen Astafiev), looped with 4 s crossfades to cover the whole
# narration plus the end screen, faded in/out, gently compressed and normalised to -20 LUFS (ducked under the voice in Remotion).
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=public/assets/music/source-war-trailer.mp3
DUR=$(python3 -c "import json,math;print(math.ceil(json.load(open('src/data/timeline.json'))['duration'])+13)")
LEN=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $SRC)
N=$(python3 -c "import math;print(math.ceil($DUR/($LEN-4))+1)")
FG=$(python3 -c "
n=$N; s='[0][1]acrossfade=d=4:c1=tri:c2=tri[x1];'
for i in range(2,n): s+=f'[x{i-1}][{i}]acrossfade=d=4:c1=tri:c2=tri[x{i}];'
print(s+f'[x{n-1}]atrim=0:$DUR,afade=t=in:d=1.5,afade=t=out:st={$DUR-6}:d=6,acompressor=threshold=-18dB:ratio=2.5:attack=20:release=300,loudnorm=I=-20:TP=-2:LRA=11[o]')")
INS=(); for ((i=0;i<N;i++)); do INS+=(-i $SRC); done
ffmpeg -loglevel error -y "${INS[@]}" -filter_complex "$FG" -map "[o]" -ar 48000 -c:a libmp3lame -b:a 192k public/assets/music/score.mp3
ffprobe -v error -show_entries format=duration -of csv=p=0 public/assets/music/score.mp3
