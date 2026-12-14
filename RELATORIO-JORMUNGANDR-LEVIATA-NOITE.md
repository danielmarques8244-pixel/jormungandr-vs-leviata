# 10 Jörmungandr vs Leviatã — auditoria noite (piloto referência)

Base: `zips-22-v6/10-jormungandr-vs-leviata-codigo.zip` (v6.3). Um a um, sem deploy/Infinall.

## Auditoria (padrão noite)
- Ataques contínuos: OK — brecham, botes com antecipação/knockback, colisões, anéis apertando, hálito, corrida cruzada, emergência, decapitação; validador exige ≥650px de caminho da cabeça/shot de luta.
- Efeitos próprios: OK — veneno, hálito que ferve, anéis/coil, ondas/navios; sem explosão (barrada no validador).
- Cenário 3D: OK — mar em camadas parallax, ilhas/pilares/plâncton/espuma frontal, órbita global contínua.
- Separados: OK — cabeças na margem validadas; contato só mordida/enrolar (é o golpe).
- Rugidos: ABAIXO — só 1 rugido no mix (vitória 64,7s), apesar de emergência/empinada rugindo nos shots 09–10.

## Correção (só áudio, cena intacta)
- +5 rugidos em `mix-audio.py`: 5,6s apresentação Jörmungandr, 8,1s Leviatã, 21,8s mandíbulas, 57,3s emergência, 59,6s empinada antes da mordida final (total 6).
- `validate-scenes.mjs` barra <5 rugidos. Scene.json byte-idênticos à base.

## Build limpo
`node build-shots.mjs && node validate-scenes.mjs` OK: 15 cenas, 74,00s. (Deps 0.6.2 por symlink; /tmp cheio impediu npm ci local — lockfile intacto.)
