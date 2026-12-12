#!/usr/bin/env python3
"""Mixa narração eletrizante (desde o cartão) + SFX no render sem áudio.
Espera: jormungandr-vs-leviata-final.mp4, audio_eletrizante/s00a.mp3..s12.mp3 (+s13-cta.mp3
opcional) e sfx/*.wav. Saída: jormungandr-vs-leviata-com-audio.mp4 (76,97s, final
estendido com CTA) e jormungandr-vs-leviata-leve.mp4 (~8-11 MB, faststart).
Trilha única 48kHz stereo, duração travada — nunca o congelamento de
2026-12-12 (áudio em rates misturados esticando o concat)."""
import subprocess, os, sys
PROJ = os.path.dirname(os.path.abspath(__file__))
VIDEO = os.path.join(PROJ, "jormungandr-vs-leviata-final.mp4")
NARR = os.path.join(PROJ, "audio_eletrizante")
SFX = os.path.join(PROJ, "sfx")
OUT = os.path.join(PROJ, "jormungandr-vs-leviata-com-audio.mp4")
LEVE = os.path.join(PROJ, "jormungandr-vs-leviata-leve.mp4")
TOTAL, EXT = 76.966667, 2.966667
offsets = {"s00a":0.3,"s00b":5.3,"s00c":7.8,"s01":10.3,"s02":15.3,"s03":20.3,"s04":25.3,"s05":33.3,"s06":38.8,"s07":43.8,"s08":48.8,"s09":53.8,"s10":58.8,"s11":63.8,"s12":68.8}
narr = [(k, v) for k, v in offsets.items() if os.path.exists(os.path.join(NARR, k + ".mp3"))]
if os.path.exists(os.path.join(NARR, "s13-cta.mp3")): narr.append(("s13-cta", 74.3))
if not narr: sys.exit("sem narração em audio_eletrizante/ — gere os MP3 a partir de narration/falas.json")
sfx = [("impact",1.4,0.55),("thunder",1.4,0.35),("whoosh",5.2,0.25),("chime",7.7,0.3),
 ("impact",11.9,0.5),("impact",16.9,0.55),("impact",21.9,0.55),("explosion",28.2,0.7),
 ("shockwave",31.6,0.5),("hum",33.6,0.3),("impact",41.1,0.55),("impact",44.5,0.65),
 ("explosion",50.0,0.7),("explosion",55.6,0.8),("thunder",62.1,0.35),("impact",65.0,0.65),
 ("chime",68.8,0.35),("impact",74.1,0.5),("chime",74.3,0.28)]
sfx = [(n,t,v) for n,t,v in sfx if os.path.exists(os.path.join(SFX, n + ".wav"))]
inputs = ["-i", VIDEO]
for name, _ in narr: inputs += ["-i", os.path.join(NARR, name + ".mp3")]
sfx_names = sorted(set(n for n, _, _ in sfx)); sfx_idx = {}
for name in sfx_names:
    sfx_idx[name] = len(inputs) // 2; inputs += ["-i", os.path.join(SFX, name + ".wav")]
fc = [f"[0:v]tpad=stop_mode=clone:stop_duration={EXT},fps=30,format=yuv420p[v]"]
labels = []
for i, (name, t) in enumerate(narr):
    ms = int(t * 1000)
    fc.append(f"[{i+1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms},volume=1.15[a{i}]")
    labels.append(f"[a{i}]")
for j, (name, t, v) in enumerate(sfx):
    ms = int(t * 1000)
    fc.append(f"[{sfx_idx[name]}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms},volume={v}[s{j}]")
    labels.append(f"[s{j}]")
fc.append("".join(labels) + f"amix=inputs={len(labels)}:duration=longest:normalize=0,alimiter=limit=0.95,atrim=0:{TOTAL}[a]")
subprocess.run(["ffmpeg","-y","-v","error",*inputs,"-filter_complex",";".join(fc),
  "-map","[v]","-map","[a]","-c:v","libx264","-preset","veryfast","-crf","18",
  "-c:a","aac","-b:a","160k","-ar","48000","-ac","2","-t",str(TOTAL),
  "-movflags","+faststart",OUT], check=True)
subprocess.run(["ffmpeg","-y","-v","error","-i",OUT,"-c:v","libx264","-preset","veryfast",
  "-crf","26","-maxrate","1200k","-bufsize","2400k","-c:a","aac","-b:a","128k",
  "-movflags","+faststart",LEVE], check=True)
print("OK", OUT, LEVE)
