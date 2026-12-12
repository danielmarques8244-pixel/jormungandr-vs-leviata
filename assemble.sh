#!/usr/bin/env bash
# Montagem blindada: concat só de vídeo, normaliza fps/formato/timebase,
# corta em 74,000 s exatos e FALHA se houver áudio ou duração errada.
set -euo pipefail
cd "$(dirname "$0")"
OUT="${1:-jormungandr-vs-leviata-final.mp4}"
mkdir -p out
: > out/concat.txt
for f in shot00a shot00b shot00c shot01 shot02 shot03 shot04 shot05 shot06 shot07 shot08 shot09 shot10 shot11 shot12; do
  test -f "out/$f.mp4" || { echo "ERRO: falta out/$f.mp4"; exit 1; }
  echo "file '$f.mp4'" >> out/concat.txt
done
ffmpeg -v error -y -f concat -safe 0 -i out/concat.txt -an \
  -vf "fps=30,scale=1080:1920,format=yuv420p,settb=AVTB" \
  -c:v libx264 -preset medium -crf 18 -r 30 -t 74 "$OUT"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")
AUD=$(ffprobe -v error -select_streams a -show_entries stream=codec_type -of csv=p=0 "$OUT" | wc -l)
VID=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$OUT")
echo "duração=$DUR streams_audio=$AUD video=$VID"
python3 - "$DUR" "$AUD" <<'PY'
import sys
dur, aud = float(sys.argv[1]), int(sys.argv[2])
assert aud == 0, "ERRO: vídeo final tem stream de áudio"
assert abs(dur - 74.0) <= 0.05, f"ERRO: duração {dur} != 74s"
print("OK: 74s exatos, sem áudio")
PY
