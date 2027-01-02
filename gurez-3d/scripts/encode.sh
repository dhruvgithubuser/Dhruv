#!/bin/bash
# bash scripts/encode.sh -> out/gurez-3d.mp4 from out/frames + out/mix.wav + soft subtitles
set -e; n=$(ls out/frames/*.jpg | wc -l); [ "$n" = 3330 ] || { echo "only $n of 3330 frames"; exit 1; }
node scripts/srt.mjs out/gurez-3d.srt
ffmpeg -v error -y -framerate 30 -i out/frames/%05d.jpg -i out/mix.wav -i out/gurez-3d.srt -map 0:v -map 1:a -map 2:s -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -preset medium -crf 18 -maxrate 6500k -bufsize 13M -profile:v high -g 60 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 320k -c:s mov_text -metadata:s:s:0 language=eng -disposition:s:0 0 -metadata title="Gurez: The Mountain Moved (3D)" -t 111 -movflags +faststart out/gurez-3d.mp4
ls -l out/gurez-3d.mp4
