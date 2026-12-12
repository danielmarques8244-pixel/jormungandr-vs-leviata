# 10 — Jörmungandr vs Leviatã (REFEITO, piloto da refação dos 22)

**LEVIATÃ VENCE.** Justificativa mitológica: o abismo é a casa dele. Os anéis
da serpente do mundo apertam em mar aberto, mas o Leviatã mergulha para a
profundidade onde nasceu, rompe o cerco e fecha a mandíbula blindada no
pescoço dela; o hálito que ferve o mar ainda evapora o veneno. Nórdica ×
bíblica, domínio contra domínio: abraçar o mundo × dormir no abismo.

## O que foi corrigido (auditoria 09–12)
- **Serpentes de verdade, sem patas**: rig segmentado por código
  (`serpents.mjs`, 22 segmentos + cabeça/mandíbula próprias). Nada de
  `animalCharacter` quadrúpede, nada de clipes `bark/howl/wag/paw`.
- **Menores e encarando-se**: cabeças sempre visíveis dentro da margem
  segura (validado em `validate-scenes.mjs`), corpos em "S" na água.
- **Mar de verdade**: tempestade, ondas, espuma, navios (escala e shot07),
  abismo com bolhas/raios de luz, água em primeiro plano.
- **Habilidades próprias sincronizadas com a fala**: mordida + veneno que
  escurece a água (verde), mandíbula de pesadelo, colisão + onda gigante,
  enrolar em anéis (arco de trás atrás do Leviatã, da frente na frente),
  hálito laranja que ferve o mar, aperto, mergulho/emergência, mordida
  final no escuro. Efeito na cor de cada um, saindo da boca/corpo.
- **Padrão dos 7 primeiros**: cartão VS animado (protetor verde em cima,
  caçador vermelho embaixo, diagonal, sunburst, slam, faixa), apresentação
  individual 00b/00c de verdade, medidor MARÉ 20→100% alinhado ao %,
  texto grande medido para caber, legenda só durante a fala, câmera com
  punch-in sem cortar legenda, shake no impacto, CTA
  "COMENTA A PRÓXIMA BATALHA!".
- **74 s exatos, 15 shots, 1080×1920, 30 fps, render SEM áudio** com
  montagem blindada (`assemble.sh` falha se houver áudio ou duração ≠ 74).
  Sem cauda congelada: o mix de áudio apara em 74 s, não clona frame.

## Renderizar
Local: `npm ci && ./render-all.sh && ./assemble.sh`
→ `jormungandr-vs-leviata-final.mp4` (sem áudio).
Frames de conferência: `node render-frames.mjs frames`
GitHub Actions: suba o conteúdo num repositório **público** e rode o
workflow `render` (15 shots em paralelo, sem `cache: npm`).
Áudio (opcional): gere `audio_eletrizante/s00a.mp3…s12.mp3` a partir de
`narration/roteiro.md`, rode `python3 synth-sfx.py && python3 mix-audio.py`.

Assets 100% por código (animeStudio core, MIT; SVG desenhado em `art.mjs`).
SFX sintetizados CC0 (`synth-sfx.py`).

## v3 qualidade (2026-12-12)
- Mar um pouco 3D: parallax fundo/meio/frente (fileiras de ondas senoidais
  distantes + chuva / cristas de espuma em primeiro plano) + perspectiva;
  navios maiores em três planos.
- Mais câmera: pan/zoom/shake sincronizados em todos os shots (zoom
  <=1,055, sem cortar legenda/medidor/cabeças).
- Efeitos ondulados: anel senoidal + anel na superfície + onda senoidal na
  cor da fera em cada impacto (mordida, colisão, hálito, aperto, mergulho);
  espiral nas apresentações.
