#!/bin/bash
# mux-shot.sh <shot-id> <duration> — queima a legenda sincronizada e
# normaliza o shot, SEM áudio (-an).
set -e
cd "$(dirname "$0")"
ID="$1"; DUR="$2"
[ -n "$ID" ] && [ -n "$DUR" ] || { echo "usage: $0 <shot-id> <duration>"; exit 1; }
[ -f "renders/$ID.mp4" ] || { echo "renders/$ID.mp4 not found"; exit 1; }
mkdir -p final-shots
VF="fps=30,format=yuv420p,setsar=1"
if [ -f "captions/$ID.ass" ]; then VF="$VF,subtitles=captions/$ID.ass"; fi
ffmpeg -y -v error -i "renders/$ID.mp4" -vf "$VF" -an -c:v libx264 -preset veryfast -crf 18 -r 30 -t "$DUR" "final-shots/$ID.mp4"
echo "wrote final-shots/$ID.mp4 (sem audio, com legenda se houver)"
