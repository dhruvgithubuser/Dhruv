#!/bin/bash
# Render the W1 long film in N parallel segments, join them and mux the mix.
# usage: bash render_long.sh WORKDIR [N] [OUT.mp4]
set -e
WD=$(realpath "$1"); N=${2:-4}; OUT=${3:-$WD/lamborghini_w1_v1.mp4}
PY=/root/.finance-studio/venv/bin/python; HERE=$(dirname "$(realpath "$0")")
END=$($PY -c "import json;print(json.load(open('$WD/beats.json'))[-1]['end']+3.0)")
rm -f "$WD"/seg_*.mp4 "$WD"/segs.txt
for i in $(seq 0 $((N - 1))); do
  T0=$($PY -c "print(round($END*$i/$N, 3))"); T1=$($PY -c "print(round($END*($i+1)/$N, 3))")
  $PY "$HERE/long01.py" "$WD" $T0 $T1 "$WD/seg_$i.mp4" > "$WD/seg_$i.log" 2>&1 &
  echo "file '$WD/seg_$i.mp4'" >> "$WD/segs.txt"
done
wait
ffmpeg -v error -y -f concat -safe 0 -i "$WD/segs.txt" -i "$WD/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$OUT"
echo "done $OUT"
