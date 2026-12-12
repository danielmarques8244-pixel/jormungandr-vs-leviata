# Jörmungandr vs Leviatã — batalha 2D (74s, 1080x1920, 30fps)

**LEVIATÃ VENCE.** Domínio: profundidade. Mitologias: nórdica × bíblica.

Padrão corrigido 2026-12-12: cartão de confronto animado (protetor verde em
cima, caçador vermelho embaixo), armas na mão via grab/fit, efeito próprio
por habilidade na cor do personagem (Jörmungandr: #12b5a5 · Leviatã: #0e4d64),
sem voltar de costas, legendas queimadas sincronizadas, render SEM áudio
com verificação dura de duração (74s exatos, falha se houver áudio).
CTA final: "COMENTA A PRÓXIMA BATALHA!".

## Renderizar (GitHub Actions, repo público = grátis)
Suba o conteúdo num repositório público, aba Actions → Run workflow.
Artifact final: `jormungandr-vs-leviata-final` (sem áudio). Depois gere a narração
(`narration/roteiro.md`) e rode `python3 mix-audio.py` para a versão
com áudio (76,97s) e a leve.

## Local
`npm install && npm install -g @anime-studio/cli && node build-chars.mjs && node build-shots.mjs && node validate-scenes.mjs && ./render-all.sh && ./assemble.sh`

Assets 100% por código (animeStudio, https://github.com/denerFernandes/animeStudio, MIT). SFX sintetizados CC0 (synth-sfx.py).
