#!/bin/bash
cd /root/FinanceStudio/benz_long
while pgrep -f "gen_scenes.py" >/dev/null; do sleep 10; done
echo "gen done: $(tail -1 genfix.log)"
PY=/root/.finance-studio/venv/bin/python; K=4
for n in $(seq 0 $((K-1))); do $PY benz.py seg $n $K > seg_$n.log 2>&1 & done
wait
for n in $(seq 0 $((K-1))); do grep -q Traceback seg_$n.log && { echo "SEG $n FAILED"; tail -5 seg_$n.log; exit 1; }; done
rm -f segs.txt; for n in $(seq 0 $((K-1))); do echo "file 'seg_$n.mp4'" >> segs.txt; done
ffmpeg -v error -y -f concat -safe 0 -i segs.txt -c copy video.mp4
ffmpeg -v error -y -i video.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart benz_mercedes_hi.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 benz_mercedes_hi.mp4
echo RENDER_DONE
