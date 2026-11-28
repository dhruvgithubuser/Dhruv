#!/usr/bin/env bash
# usage: render_parallel.sh <timeline.py> <out.mp4> <total_seconds> [chunks]
set -euo pipefail
TL=$1; OUT=$2; TOTAL=$3; N=${4:-4}
cd "$(dirname "$0")"
TMP=$(mktemp -d)
STEP=$(python3 -c "import math;print(math.ceil($TOTAL/$N))")
for i in $(seq 0 $((N-1))); do
  A=$((i*STEP)); B=$(((i+1)*STEP))
  FPS=${FPS:-24} PRESET=veryfast CRF=20 python3 render.py "$TL" "$TMP/part$i.mp4" --range $A $B > "$TMP/log$i.txt" 2>&1 &
done
wait
for i in $(seq 0 $((N-1))); do echo "file '$TMP/part$i.mp4'"; done > "$TMP/list.txt"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$TMP/list.txt" -c copy "$OUT"
ffmpeg -loglevel error -y -i "$OUT" -vf scale=1280:720 -c:v libx264 -preset slow -crf 27 -movflags +faststart "${OUT%.mp4}_720p.mp4"
ffprobe -v error -show_entries format=duration -of default=nw=1 "$OUT"
rm -rf "$TMP"
echo DONE
