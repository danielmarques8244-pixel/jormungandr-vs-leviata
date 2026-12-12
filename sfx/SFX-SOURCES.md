# Efeitos sonoros — Hades vs Loki

Todos os efeitos foram **sintetizados do zero** com Python (numpy + scipy),
pelo script `synth-sfx.py` neste diretório. Nenhum sample de terceiros foi
baixado ou usado. São obras originais, livres para usar (CC0 — domínio público).

| Arquivo | Duração | O que é | Usado em |
|---|---|---|---|
| `zap.wav` | 0.40 s | Estalo de raio (ruído filtrado + crepitações) | S05, S07, cartões |
| `thunder.wav` | 3.00 s | Trovão grave (ruído marrom, passa-baixa) | cartões, S01, S09–S12 |
| `explosion.wav` | 2.00 s | Explosão forte (ruído + subgrave 55 Hz) | S09 (choque bidente × adaga) |
| `dagger.wav` | 0.60 s | Corte de adaga: swoosh + lâmina metálica | S02 (adaga de Loki) |
| `fire.wav` | 1.50 s | Fogo verde crepitando (ruído filtrado + estouros) | S05, S06 (fogo verde) |
| `shimmer.wav` | 1.00 s | Ilusão: arpejo ascendente + brilhos | S04 (ilusões), S08 (serpente) |
| `whoosh.wav` | 0.50 s | Dash encarando: rajada de ar | S01, S02, S06, S08, S12 |
| `chime.wav` | 1.20 s | Almas/correntes: sinos suaves descendentes | S07, S11, S12 |
| `hum.wav` | 2.50 s | Carga mágica crescendo (120 Hz + harmônicos) | S05 (esfera de fogo verde) |
| `impact.wav` | 0.45 s | Impacto CRASH! (grave 90 Hz + estalo) | S02, S03, S07, S09, S11 |

## Mix

`mux-shot.sh` mistura, por shot: narração v2 (loudnorm −16 LUFS, volume 1.3 —
sempre por cima) + efeitos (volume 0.3–0.9; só a explosão do S09 vai a 1.0).
Narração começa 0.3 s dentro de cada shot.
