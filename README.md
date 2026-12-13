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

## v5 (nova direção Daniel, 2026-12-13)
- **Roleta inicial** no shot00a (5s), estilo @roletadofolcloreofc, sem
  história, só batalha: roda amarelo/preto com JÖRMUNGANDR/LEVIATÃ
  repetidos, ponteiro no topo, texto "QUEM VAI BATALHAR HOJE?" (grafia
  corrigida), para ~3,2s e revela "JÖRMUNGANDR NO TIME AMARELO" /
  "LEVIATÃ NO TIME PRETO" com as serpentes enroladas dos lados.
- **Times**: Jörmungandr = TIME AMARELO #ffd23f, Leviatã = TIME PRETO
  #16161c contorno branco; faixa/selo nas apresentações, etiqueta sobre
  as serpentes, final "LEVIATÃ DO TIME PRETO VENCE!" + CTA
  "COMENTA A PRÓXIMA BATALHA!".
- **Câmera bem afastada + cenário maior** (mar/fundo/meio expandidos,
  serpentes menores com margem), zoom base 0,72–0,78 na luta e
  zoom-in estratégico 0,95–1,02 na revelação, apresentação, impacto,
  queda e vencedor, voltando ao afastado.
- **Estilo detalhado mantido**: serpentes segmentadas próprias nadando/
  ondulando (sem patas/quadrúpede); do core só fx nativos
  (splash/shockwave/explosion/impact/burst/fire/smoke/magicCircle) +
  particles (bubbles/sparks/smoke/debris/confetti).
- **HUD de jogo de luta**: barras de vida em cima (amarelo esq., preto
  dir., nome+time) drenando com flash + trecho vermelho atrasado e
  Jörmungandr zerando no final; status sob a barra (ENVENENADO,
  ATORDOADO, PRESO, FERVENDO, SANGRANDO) pulsando e expirando; barra
  de especial embaixo tipo Marvel vs Capcom (segmentos/Lv, enche
  batendo/apanhando, gasta com flash no especial); dano com
  recuo/tremida/flash no corpo sincronizado à drenagem. HUD parallax 0.
- 1080x1920, 30fps, 74,00s, 15 shots, legendas sincronizadas, workflow
  sem cache:npm, assemble sem áudio.

## Auditoria rodada 1/4 (2026-12-13)
Frames dos 15 shots (2 por shot + sequências nadar/mergulhar/cortes)
conferidos e corrigidos: corpo contínuo (cápsula alongada, sem o X de botão —
22 círculos liam como colar de contas); nomes da roleta radiais e legíveis
(JÖRMUNGANDR não trunca mais); rótulos do HUD medidos p/ caber (não colidem
no centro); barra do Leviatã drena do centro p/ fora, com drenagem parcial
(vida e especial); sem medidor MARÉ duplicando vida/especial e sobrepondo o
CTA; especial enche devagar, gasta no especial e não salta no corte 11→12;
ícones de status por nome (ENVENENADO/FERVENDO/PRESO/SANGRANDO não são mais
todos estrela); etiqueta de time segue a cabeça e some no mergulho; flash de
vida translúcido; fx nativos/anéis menores; parede de onda legível contra o
mar; navios afundam de verdade; apresentação sem sobreposição subtítulo×faixa;
corte 11→12 contínuo; legenda mais opaca e fade curto. Rebuild + validate OK
(74,00s, 15 shots).

## Auditoria rodada 2/4 (2026-12-13)
Resíduos r1 corrigidos com frames antes/depois: cone do hálito pontudo
(sem oval); especial maior/mais brilhante (moldura 64px, rótulo 33px,
v5.mjs compartilhado com o surtur, slash sem beam duplicado); legenda de
shot longo (>=5s) fica até 0,55s antes do corte, queimada e .ass iguais.
Rebuild + validate OK (74,00s, 15 shots).

## Auditoria rodada 3/4 (2026-12-13)
Frames de todos os 15 shots (28 tempos) lidos antes/depois, referência visual Anúbis vs Hades do Estoque. HP por fala (Jörmungandr 100 sofrido e zera com K.O.!, Leviatã 62; ondas/navios/vitória/CTA sem dano/flash); barra B sem zebra; sem etiquetas sobre as cabeças nem fita senoidal genérica; serpentes maiores e corpo contínuo (não contas); ondas colossais em duas paredes, veneno menor, navios menores afundando; apresentação sem círculo/splash-coroa; roleta centro VS fixo + legenda 2 tempos; CTA acima do especial e limpo. Validador atualizado (flash só com acerto, sem etiquetas, dano total, legenda 2 tempos). Rebuild + validate OK (74,00s, 15 shots). Sheet: `../../auditoria-r3/jormungandr-vs-leviata-depois-r3.png`.

## Auditoria rodada 4/4 FINAL (2026-12-13)
Frames de todos os 15 shots (28 tempos) lidos antes (r3)/depois, referência Anúbis vs Hades. Corrigido: flash translúcido; nuvens/vapor menores e translúcidos (ovais brancos não tampam as serpentes). Rebuild + validate OK (74,00s, 15 shots). Sheet: `../../auditoria-r4/jormungandr-vs-leviata-depois-r4.png`.
