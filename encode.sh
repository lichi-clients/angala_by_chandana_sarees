#!/bin/bash
set -e
# usage: ./encode.sh /path/to/ffmpeg /path/to/Photos   (re-creates public/media/videos + frames)
FF="$1"
SRC="$2"
OUT="$(dirname "$0")/public/media"
declare -A MAP=( [223912]=kalamkari-elephant [223958]=jewel-checks [224117]=contrast-borders [224627]=soft-silk-drape )
for k in "${!MAP[@]}"; do
  f=$(ls "$SRC" | grep -F "$k"); s=${MAP[$k]}
  "$FF" -y -loglevel error -i "$SRC/$f" -vf "scale=540:-2" -c:v libx264 -crf 27 -preset medium -profile:v high -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart "$OUT/videos/$s.mp4"
  "$FF" -y -loglevel error -ss 1.5 -i "$SRC/$f" -frames:v 1 -vf "scale=720:-2" -q:v 3 "$OUT/videos/$s.jpg"
  for t in 5 10 15 20 25 30 35 40 45 50 55 60 70 80; do "$FF" -y -loglevel error -ss $t -i "$SRC/$f" -frames:v 1 -vf "scale=900:-2" -q:v 3 "$OUT/frames/$s-$t.jpg" 2>/dev/null || true; done
  echo "done $s"
done
V="$OUT/videos"
"$FF" -y -loglevel error \
 -ss 1 -t 3 -i $V/soft-silk-drape.mp4 -ss 11 -t 3 -i $V/kalamkari-elephant.mp4 -ss 31 -t 3 -i $V/contrast-borders.mp4 \
 -ss 26 -t 3 -i $V/jewel-checks.mp4 -ss 16 -t 3 -i $V/soft-silk-drape.mp4 -ss 41 -t 3 -i $V/kalamkari-elephant.mp4 -ss 51 -t 3 -i $V/contrast-borders.mp4 \
 -filter_complex "$(for i in 0 1 2 3 4 5 6; do printf "[$i:v]scale=540:960:force_original_aspect_ratio=increase,crop=540:960,fps=30,setsar=1,format=yuv420p[v$i];"; done)[v0][v1][v2][v3][v4][v5][v6]concat=n=7:v=1:a=0[out]" \
 -map "[out]" -an -c:v libx264 -crf 27 -preset slow -movflags +faststart "$V/hero.mp4"
"$FF" -y -loglevel error -ss 0.5 -i "$V/hero.mp4" -frames:v 1 -q:v 3 "$V/hero.jpg"
echo ALL DONE
