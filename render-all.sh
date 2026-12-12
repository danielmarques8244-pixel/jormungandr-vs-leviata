#!/usr/bin/env bash
# Renderiza os 15 shots sem áudio em paralelo (local ou CI).
set -euo pipefail
cd "$(dirname "$0")"
node build-shots.mjs
node validate-scenes.mjs
mkdir -p out
ls shot*.scene.json | sed 's/\.scene\.json//' | xargs -P "${JOBS:-4}" -I{} node render-shot.mjs {} out/{}.mp4
echo "15 shots renderizados em out/"
