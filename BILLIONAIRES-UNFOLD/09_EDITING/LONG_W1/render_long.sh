#!/bin/bash
# Render the W1 long film in K chunks, J at a time, then join them and mux the mix.
# Resumable: a chunk is renamed to chunk_NN.mp4 only when it is complete, and finished chunks are skipped on a re-run.
# usage: bash render_long.sh WORKDIR [K=16] [J=4] [OUT.mp4]
set -e
WD=$(realpath "$1"); K=${2:-16}; J=${3:-4}; OUT=${4:-$WD/lamborghini_w1_v1.mp4}
PY=/root/.finance-studio/venv/bin/python; HERE=$(dirname "$(realpath "$0")")
END=$($PY -c "import json;print(json.load(open('$WD/beats.json'))[-1]['end']+3.0)")
mkdir -p "$WD/chunks"; rm -f "$WD"/chunks/*.part.mp4 "$WD/chunks/list.txt"
run() {
  i=$1; n=$(printf %02d $i)
  T0=$($PY -c "print(round($END*$i/$K, 3))"); T1=$($PY -c "print(round($END*($i+1)/$K, 3))")
  [ -s "$WD/chunks/chunk_$n.mp4" ] && return 0
  $PY "$HERE/long01.py" "$WD" $T0 $T1 "$WD/chunks/chunk_$n.part.mp4" > "$WD/chunks/chunk_$n.log" 2>&1 \
    && mv "$WD/chunks/chunk_$n.part.mp4" "$WD/chunks/chunk_$n.mp4"
}
export -f run; export WD K END PY HERE
seq 0 $((K - 1)) | xargs -P "$J" -I{} bash -c 'run {}'
for i in $(seq 0 $((K - 1))); do
  n=$(printf %02d $i); [ -s "$WD/chunks/chunk_$n.mp4" ] || { echo "chunk $n missing"; exit 1; }
  echo "file '$WD/chunks/chunk_$n.mp4'" >> "$WD/chunks/list.txt"
done
ffmpeg -v error -y -f concat -safe 0 -i "$WD/chunks/list.txt" -i "$WD/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$OUT"
echo "done $OUT"
