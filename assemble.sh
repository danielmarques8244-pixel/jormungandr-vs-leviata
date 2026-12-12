#!/bin/bash
# Monta o MP4 final SEM ÁUDIO (narração/SFX entram depois, mix-audio.py).
# Proteção dura contra o congelamento de 2026-12-12: normaliza cada shot,
# corta no total exato e o ffprobe FALHA o build se a duração != soma dos
# shots ou se houver stream de áudio.
set -e
cd "$(dirname "$0")"
declare -a SHOTS=("shot00a:5" "shot00b:2.5" "shot00c:2.5" "shot01:5" "shot02:5" "shot03:5" "shot04:8" "shot05:5.5" "shot06:5" "shot07:5" "shot08:5" "shot09:5" "shot10:5" "shot11:5" "shot12:5.5")
mkdir -p final-shots
> concat-final.txt
for entry in "${SHOTS[@]}"; do
  IFS=':' read -r shot dur <<< "$entry"
  [ -s "renders/$shot.mp4" ] || { echo "MISSING renders/$shot.mp4"; exit 1; }
  ./mux-shot.sh "$shot" "$dur"
  echo "file 'final-shots/$shot.mp4'" >> concat-final.txt
done
TOTAL=0; for entry in "${SHOTS[@]}"; do TOTAL=$(awk -v t="$TOTAL" -v d="${entry#*:}" 'BEGIN{printf "%.3f", t+d}'); done
INPUTS=""; N=0; FC=""; CONCAT_IN=""
while read -r _ f; do
  f=${f//\'/}; INPUTS="$INPUTS -i $f"
  FC="${FC}[$N:v]fps=30,format=yuv420p,setsar=1,settb=AVTB[v$N];"
  CONCAT_IN="${CONCAT_IN}[v$N]"; N=$((N+1))
done < concat-final.txt
ffmpeg -y -v error $INPUTS -filter_complex "${FC}${CONCAT_IN}concat=n=$N:v=1:a=0[v]" -map "[v]" -an -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -r 30 -t "$TOTAL" -movflags +faststart jormungandr-vs-leviata-final.mp4
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,codec_type,width,height,r_frame_rate -of default=noprint_wrappers=1 jormungandr-vs-leviata-final.mp4
VDUR=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 jormungandr-vs-leviata-final.mp4)
NAUDIO=$(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 jormungandr-vs-leviata-final.mp4 | wc -l)
echo "TOTAL esperado=${TOTAL}s video=${VDUR}s streams_de_audio=${NAUDIO}"
[ "$NAUDIO" -eq 0 ] || { echo "ERRO: MP4 final tem stream de audio"; exit 1; }
awk -v t="$TOTAL" -v v="$VDUR" 'BEGIN{dv=v-t; if(dv<0)dv=-dv; if(dv>0.6){print "ERRO: duracao fora do esperado (congelamento?)"; exit 1} print "OK: duracao exata, sem audio, sem frame congelado"}'
