#!/usr/bin/env bash
# Builds the Bole apartment video tour (720p + 360p) from the property photos.
set -euo pipefail
cd "$(dirname "$0")/.."
DIR=public/properties/bole
FPS=30
D=135   # frames per clip (4.5s)

ffmpeg -y -hide_banner -loglevel error \
  -f lavfi -i "sine=f=110:d=23" -f lavfi -i "sine=f=220:d=23" -f lavfi -i "sine=f=277.18:d=23" -f lavfi -i "sine=f=329.63:d=23" \
  -filter_complex "[0]volume=0.55[a0];[1]volume=0.32[a1];[2]volume=0.22[a2];[3]volume=0.2[a3];[a0][a1][a2][a3]amix=inputs=4:normalize=0,tremolo=f=0.13:d=0.3,lowpass=f=1100,aecho=0.8:0.7:140|260:0.22|0.12,afade=t=in:st=0:d=2.5,afade=t=out:st=19.2:d=3.6,volume=0.35[out]" \
  -map "[out]" -ar 44100 -ac 2 /tmp/bole-ambient.wav

ffmpeg -y -hide_banner -loglevel error \
  -loop 1 -framerate $FPS -t 4.6 -i $DIR/living-room.webp \
  -loop 1 -framerate $FPS -t 4.6 -i $DIR/kitchen.webp \
  -loop 1 -framerate $FPS -t 4.6 -i $DIR/bedroom.webp \
  -loop 1 -framerate $FPS -t 4.6 -i $DIR/bathroom.webp \
  -loop 1 -framerate $FPS -t 4.6 -i $DIR/balcony.webp \
  -loop 1 -framerate $FPS -t 4.6 -i $DIR/exterior.webp \
  -i /tmp/bole-ambient.wav \
  -filter_complex "\
[0:v]scale=3840:2400:force_original_aspect_ratio=increase,crop=3840:2400,zoompan=z='min(1+0.00085*on,1.13)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=$D:s=1280x720:fps=$FPS,trim=duration=4.5,setpts=PTS-STARTPTS,fps=30,settb=AVTB,format=yuv420p[v0];\
[1:v]scale=3840:2400:force_original_aspect_ratio=increase,crop=3840:2400,zoompan=z='min(1.04+0.0008*on,1.16)':x='(iw-iw/zoom)*(on/$D)':y='ih/2-(ih/zoom/2)':d=$D:s=1280x720:fps=$FPS,trim=duration=4.5,setpts=PTS-STARTPTS,fps=30,settb=AVTB,format=yuv420p[v1];\
[2:v]scale=3840:2400:force_original_aspect_ratio=increase,crop=3840:2400,zoompan=z='max(1.14-0.00085*on,1.0)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=$D:s=1280x720:fps=$FPS,trim=duration=4.5,setpts=PTS-STARTPTS,fps=30,settb=AVTB,format=yuv420p[v2];\
[3:v]scale=3840:2400:force_original_aspect_ratio=increase,crop=3840:2400,zoompan=z='min(1+0.0008*on,1.12)':x='(iw-iw/zoom)*(1-on/$D)':y='ih/2-(ih/zoom/2)':d=$D:s=1280x720:fps=$FPS,trim=duration=4.5,setpts=PTS-STARTPTS,fps=30,settb=AVTB,format=yuv420p[v3];\
[4:v]scale=3840:2400:force_original_aspect_ratio=increase,crop=3840:2400,zoompan=z='min(1+0.0007*on,1.1)':x='iw/2-(iw/zoom/2)':y='(ih-ih/zoom)*(on/$D)':d=$D:s=1280x720:fps=$FPS,trim=duration=4.5,setpts=PTS-STARTPTS,fps=30,settb=AVTB,format=yuv420p[v4];\
[5:v]scale=3840:2400:force_original_aspect_ratio=increase,crop=3840:2400,zoompan=z='max(1.15-0.0009*on,1.0)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=$D:s=1280x720:fps=$FPS,trim=duration=4.5,setpts=PTS-STARTPTS,fps=30,settb=AVTB,format=yuv420p[v5];\
[v0][v1]xfade=transition=fade:duration=0.8:offset=3.7[x1];\
[x1][v2]xfade=transition=fade:duration=0.8:offset=7.4[x2];\
[x2][v3]xfade=transition=fade:duration=0.8:offset=11.1[x3];\
[x3][v4]xfade=transition=fade:duration=0.8:offset=14.8[x4];\
[x4][v5]xfade=transition=fade:duration=0.8:offset=18.5,fade=t=in:st=0:d=0.6,fade=t=out:st=22.1:d=0.9,format=yuv420p[vout]" \
  -map "[vout]" -map 6:a -t 23 \
  -c:v libx264 -preset slow -crf 23 -profile:v high -pix_fmt yuv420p -movflags +faststart \
  -c:a aac -b:a 96k -shortest $DIR/tour-720.mp4

ffmpeg -y -hide_banner -loglevel error -i $DIR/tour-720.mp4 \
  -vf "scale=640:360" -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart \
  -c:a aac -b:a 64k $DIR/tour-360.mp4

ffprobe -v error -show_entries format=duration,size -of default=nw=1 $DIR/tour-720.mp4
ffprobe -v error -show_entries format=duration,size -of default=nw=1 $DIR/tour-360.mp4
ls -la $DIR/*.mp4
