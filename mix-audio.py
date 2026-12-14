#!/usr/bin/env python3
"""Mix opcional narração+SFX sobre o render SEM áudio (74 s).

SEM cauda congelada: nada de tpad/clone. O áudio é aparado/preenchido
para exatamente 74,000 s (apad+atrim) e o vídeo não é esticado.
Narração: audio_eletrizante/s00a.mp3 ... s12.mp3 (ver narration/falas.json).
SFX: rode synth-sfx.py antes. Saída: jormungandr-vs-leviata-com-audio.mp4
"""
import json, os, subprocess, sys

VIDEO = "jormungandr-vs-leviata-final.mp4"
OUT = "jormungandr-vs-leviata-com-audio.mp4"
# SFX cravados nos impactos (tempo absoluto, arquivo, volume)
SFX = [
    (1.45, "sfx/impact.wav", 0.9),   # slam do VS
    (12.7, "sfx/thunder.wav", 0.7),  # ondas colossais
    (16.72, "sfx/bite.wav", 1.0),    # mordida venenosa (shot02+1.72)
    (22.1, "sfx/bite.wav", 1.0),     # mandíbula (shot03+2.1)
    (27.2, "sfx/impact.wav", 1.0),   # colisão 1
    (29.7, "sfx/impact.wav", 1.0),   # colisão 2
    (35.85, "sfx/coil.wav", 0.9),    # anéis fecham (shot05+2.85)
    (40.0, "sfx/steam.wav", 0.9),    # hálito ferve (shot06+1.5)
    (45.9, "sfx/wave.wav", 0.9),     # onda dos navios
    (51.45, "sfx/coil.wav", 1.0),    # aperto (shot08+2.95)
    (57.45, "sfx/splash.wav", 1.0),  # emergência (shot09+3.95)
    (60.78, "sfx/bite.wav", 1.0),    # mordida final (shot10+2.28)
    (60.92, "sfx/impact.wav", 0.85), # v6.2 decapitacao: cabeca separa (shot10+2.42)
    (61.35, "sfx/splash.wav", 0.7),  # cabeca caindo na agua/abismo
    (64.7, "sfx/roar.wav", 0.9),     # Leviatã vence
    (5.6, "sfx/roar.wav", 0.6),     # noite: rugido apresentacao Jormungandr
    (8.1, "sfx/roar.wav", 0.6),     # noite: rugido apresentacao Leviata
    (21.8, "sfx/roar.wav", 0.7),    # noite: rugido mandibulas (shot03)
    (57.3, "sfx/roar.wav", 0.8),    # noite: emergencia rugindo (shot09)
    (59.6, "sfx/roar.wav", 0.7),    # noite: Jormungandr empina rugindo (shot10)
]
falas = json.load(open("narration/falas.json"))
missing = [f["arquivo"] for f in falas if not os.path.exists(f["arquivo"])]
if missing:
    sys.exit(f"Faltam narrações: {missing} (gere a partir de narration/roteiro.md)")
if not os.path.exists(VIDEO):
    sys.exit(f"Falta {VIDEO}: rode ./render-all.sh && ./assemble.sh")

inputs, filters, labels = ["-i", VIDEO], [], []
for i, f in enumerate(falas, 1):
    inputs += ["-i", f["arquivo"]]
    ms = int(f["offset_s"] * 1000)
    filters.append(f"[{i}:a]aresample=44100,adelay={ms}|{ms}[n{i}]")
    labels.append(f"[n{i}]")
base = len(falas)
for j, (at, path, vol) in enumerate(SFX, 1):
    if not os.path.exists(path):
        sys.exit(f"Falta {path}: rode python3 synth-sfx.py")
    inputs += ["-i", path]
    ms = int(at * 1000)
    filters.append(f"[{base + j}:a]aresample=44100,volume={vol},adelay={ms}|{ms}[s{j}]")
    labels.append(f"[s{j}]")
filters.append(
    "".join(labels)
    + f"amix=inputs={len(labels)}:normalize=0,alimiter=limit=0.95,"
      "apad,atrim=0:74,asetpts=N/SR/TB[aout]"
)
cmd = ["ffmpeg", "-v", "error", "-y", *inputs,
       "-filter_complex", ";".join(filters),
       "-map", "0:v", "-map", "[aout]", "-c:v", "copy",
       "-c:a", "aac", "-b:a", "160k", "-t", "74", OUT]
subprocess.run(cmd, check=True)
dur = subprocess.check_output(
    ["ffprobe", "-v", "error", "-show_entries", "format=duration",
     "-of", "csv=p=0", OUT]).decode().strip()
print(f"{OUT}: {dur}s (esperado 74)")
assert abs(float(dur) - 74.0) <= 0.05
