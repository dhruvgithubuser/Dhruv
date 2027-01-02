#!/bin/bash
# bash scripts/inspect.sh out/x.mp4 -> checks the exported file itself (not the source): streams, black/frozen runs, loudness, full decode, contact sheets
F=$1; B=${F%.mp4}
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,pix_fmt,duration,nb_frames,bit_rate,sample_rate,channels:format=duration,size -of compact "$F"
( ffmpeg -hide_banner -xerror -i "$F" -map 0:v -vf "blackdetect=d=0.3:pix_th=0.06:pic_th=0.98,freezedetect=n=0.0008:d=0.4" -f null - 2>&1 | grep -E "black_start|freeze_(start|duration)|rror" | sed 's/.*\] //' ; echo "video decode done" ) > $B.v.txt &
( ffmpeg -hide_banner -i "$F" -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|LRA|Peak):" ) > $B.a.txt &
( for p in 0 1 2; do ffmpeg -v error -y -ss $((p*40)) -t 40 -i "$F" -vf "fps=1,scale=230:-1,tile=10x4:padding=4" -frames:v 1 -q:v 3 ${B}_sheet$p.jpg; done ) &
wait; cat $B.v.txt $B.a.txt; ffmpeg -v error -y -i "$F" -map 0:s $B.check.srt && grep -c -- '-->' $B.check.srt
