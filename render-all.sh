#!/bin/bash
# Render local sequencial (fallback). O caminho oficial é o GitHub Actions.
set -e
cd "$(dirname "$0")"
mkdir -p renders
for s in shot00a shot00b shot00c shot01 shot02 shot03 shot04 shot05 shot06 shot07 shot08 shot09 shot10 shot11 shot12; do
  if [ ! -f renders/$s.mp4 ]; then
    echo "=== rendering $s $(date +%H:%M:%S) ==="
    toon video $s.scene.json -o renders/$s.mp4 --width 1080 --height 1920 --workers 2
  else echo "=== skip $s (exists) ==="; fi
done
echo "=== ALL RENDERED $(date +%H:%M:%S) ==="
