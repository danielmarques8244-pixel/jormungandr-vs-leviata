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

## v6 (2026-12-13, supersede v5)
- Personagens no estilo do kit animeStudio: `cartoonCharacter` (flat) em `chars.mjs` -> `a.toon.json`/`b.toon.json`, acessorios simples em todas as views; armas com grab na mao. Serpentes segmentadas cartoon (sem patas/quadrúpede), cabeca chega pra camera no inicio/fim, mergulho/halito/veneno mantidos.
- Retencao: gancho nos primeiros 3s (punch-in, burst <=0,5s, lutadores ja na tela flanqueando a roleta, sem tela morta).
- Camera RODANDO em volta (orbit: arco + rotacao + parallax contrario forte, cenario 3D fake), personagem vira pra camera (view front) no inicio/vencedor e encara o oponente (profile) na acao.
- Mantidos: roleta QUEM VAI BATALHAR HOJE, times amarelo/preto, HUD vida/status/especial, camera afastada + zooms, 1080x1920 30fps 74,00s 15 shots, CTA "Comenta a proxima batalha!", workflow sem cache:npm, sem walkTo de costas.
- Auditoria brutal por frames lidos em 2 rodadas (z-order, arma invertida, escudo/egide fora, clones fora da tela, queda fora da tela corrigidos); `node validate-scenes.mjs` confere atores kit/orbit/gancho/view front.

## Asset único + cartão diagonal + billboard (batalhas-assets v1)

- Personagens vêm da biblioteca única `batalhas-assets/personagens/` (jormungandr.mjs + leviata.mjs), copiados byte-idênticos para `assets/` pelo `sincronizar.mjs`. Não editar a cópia: editar na biblioteca e sincronizar. chars/art/rigs são gerados de `batalhas-assets/templates/jormungandr-vs-leviata/`.
- Cartão de confronto quebrado no meio na diagonal (estilo @roletadofolcloreofc) no fim da roleta (shot00a, 3,35–5 s): tela dividida na diagonal rasgada, JÖRMUNGANDR (time amarelo) de um lado, LEVIATÃ (time preto) do outro, os dois em pose de ataque encarando, VS gigante no meio. Roleta inicial e 74 s/15 shots mantidos.
- Billboard (billboarding): sprite 2D sempre virado para a câmera enquanto a câmera orbita o cenário 3D — scaleX/skew/rotação por ângulo, sem virar de costas (`vs-card.mjs`: `billboard(theta)`, aplicado em todos os shots).
- HD-2D: boneco 2D em pé no cenário 3D, sombra de contato no chão e escala por profundidade (y), aplicado à luta (`vs-card.mjs`).

## v6.1 (2026-12-13, padrão ouro — quase sem alteração)
- Daniel aprovou este piloto como padrão forte: SEM explosão/especial
  conjunto no shot04 (colisão original mantida), luta/HUD/câmera/falas
  intactos. Só duas coisas:
- **Base do mar um pouco melhor** (`art.mjs`, idêntico no template
  `batalhas-assets/templates/jormungandr-vs-leviata/art.mjs`): horizonte
  legível (linha de luz + espuma distante), reflexo da lua, faixas de
  profundidade, cristas de espuma nas fileiras, traços de superfície em
  perspectiva (sem linhas convergindo no centro), plano de superfície
  atrás dos corpos com sombra de contato + reflexo na cor de cada
  serpente + espuma onde emerge (`seaSurfaceArt`) e faixa de espuma em
  primeiro plano na base dos corpos (`seaFoamFrontArt`).
- **Roleta DUPLA** no shot00a (arte/pool genéricos de
  `batalhas-assets/comum/vs-card.mjs`, copiado p/ o projeto; cena
  adaptada ao rig de serpentes): cima AMARELA com CAVEIRA, baixo PRETA
  com ANKH (símbolo da vida, sem suástica), 10 nomes de vários
  deuses/criaturas em cada roda. Para PRIMEIRO a de cima (1,55 s, "No
  time amarelo vai ter Jörmungandr!"), depois a de baixo parando DEVAGAR
  (3,15 s, "Time preto vai ter Leviatã!"), serpentes fantasma acendem na
  parada da sua roda, cartão diagonal em 4,05 s (`cardAt`). Legenda em
  3 tempos + falas/roteiro atualizados (áudio depois). 74 s/15 shots.

## v6.2 (2026-12-13, feedback Daniel — só este piloto)
- **Cenário 3D/profundidade atrás** (`build-shots.mjs`, arte local do piloto;
  assets únicos de `batalhas-assets/personagens/` intactos): mar em camadas
  parallax com velocidades distintas — ilhas no horizonte, plano do mar em
  perspectiva até o horizonte, feixes de luz, pilares de rocha laterais,
  plâncton em duas profundidades, espuma frontal e rochas em primeiro plano.
  Superfície v6.1 mais larga/translúcida fundida no plano; removida a poça
  de luz do HD-2D genérico e sombra de contato suavizada (sem chão flutuando).
- **Mais câmera, mesmo padrão**: arco de órbita 165→205px, zoom 0,74–0,98/1,02,
  rotação contida p/ não cortar HUD (margem do HUD ajustada). Mordidas,
  efeitos, roleta dupla, cartão diagonal e HUD preservados.
- **Personagens viajando pelo cenário**: drift conjunto (±36px, contato da
  mordida preservado), ondulação/mandíbula/cabeça-pra-câmera exageradas,
  habilidades maiores com partículas de impacto sincronizadas na fala.
  **Sem explosão** (colisão/mordida final sem fx explosion).
- **Continuidade sem travada**: câmera de cada shot começa no ângulo/zoom em
  que o anterior terminou; poses inicial/final alinhadas (incl. enrolar do
  shot08 viajando, sem teleporte); fase de ondulação/navios/espuma em tempo
  absoluto. Validador confere salto de câmera entre shots.
- **Morte DECAPITADA (principal)**: mordida final fecha 2,28s no pescoço do
  shot10, cabeça separa em 2,42s ("DECAPITOU!"), tomba com olho X e cai pro
  fundo do abismo (encolhendo/escurecendo, atrás das camadas de água) até o
  shot12; corpo sem cabeça (toco sangrando) recua e desce devagar ao lado,
  sincronizado com "Leviatã vence e o abismo volta a dormir!" (shot11) e o
  CTA (shot12). Trajetórias em tempo absoluto = sem salto nos cortes 10→11→12.
- 74s/15 shots mantidos. Leve narrado v6.2: áudio reaproveitado da v6.1
  (falas/tempos idênticos) + SFX do corte (impacto/respingo em ~60,9s).

## v6.3 (2026-12-13, feedback Daniel — mais movimento que nem o Thor v6.2)
Daniel aprovou o Thor vs Zeus v6.2 e pediu o mesmo nível de movimento aqui
(o padrão deixou de ser este piloto). Falas, vencedor (Leviatã), tempos de
impacto, roleta dupla, cartão diagonal, HUD, 74,00s/15 shots intactos;
sem explosão de especial conjunto. Assets canônicos intactos (byte-idênticos).
- **Rig (`serpents.mjs`)**: ondulação viajando maior pelo corpo inteiro,
  follow-through (corpo atrasa atrás da cabeça = chicote no avanço/overshoot
  no knockback), squash de antecipação (comprime/engrossa) e esticada do
  golpe, bulge viajando nos segmentos, mandíbula mais exagerada e
  cabeça-pra-câmera no rugido/mordida além do início/fim do shot.
- **Viagem real pelo cenário, ação diferente por shot**: brecham em arco um
  pro outro (01); antecipação recuo+squash+lean → bote atravessando →
  knockback grande, mergulho viajando por baixo e reemergência (02);
  bote do Leviatã + desvio mergulhando + segunda mordida (03); cargas dos
  cantos opostos, knockbacks, circulação por cima/por baixo, 2ª carga (04);
  cabeça viajando ao redor do Leviatã enquanto os anéis fecham com pulso de
  aperto (05); inalar subindo → sopro varrendo, Jörmungandr soprada pra
  longe e voltando por baixo (06); corrida cruzada pelo cenário inteiro
  cruzando no centro no rastro dos navios (07); aperto muito maior com
  Leviatã se debatendo de lado a lado (08); mergulho viajando por baixo pro
  abismo (silhueta no fundo) e emergência em diagonal rugindo (09);
  Jörmungandr empina rugindo, antecipação grande do Leviatã, bote e
  sacudida na decapitação mantida (10); vencedor viaja em arco rugindo e
  pousa no anel (11), arco de vitória (12). Apresentações com cabeça em
  arco/anel girando; fantasmas da roleta avançam quando a roda para.
- **Câmera órbita contínua em tempo global** (padrão Thor): arco + rotação
  ±3,6° + dolly afastado no meio do shot + punch-in exato no impacto
  focando o golpe; estado = função do tempo global e pose inicial do shot
  (`camera` base) = fim do anterior. `camAt` replica o engine p/ HUD não
  derivar; margem do HUD ajustada.
- **Continuidade sem travada**: endpoints de cabeça encadeados shot a shot
  (validador confere salto ≤5px, câmera, decapitação) e amplitude mínima de
  caminho da cabeça por shot de luta (≥650px; vencedor ≥380px) no
  `validate-scenes.mjs`, além de proibir fx `explosion`.
- Leve narrado v6.3: vídeo 540x960 15fps novo + faixa de áudio reaproveitada
  da v6.2 (falas/tempos de impacto idênticos, SFX sincronizados).

## REFEITO 2026-12-14 (habilidades proprias + cenario vivo)

- **10 habilidades PROPRIAS por personagem** em `habilidades.json`, cada uma com arte/efeito unico em `habilidades.mjs` (modulo canonico identico nos 4 projetos: a mesma habilidade tem o mesmo efeito em qualquer video; nada generico recolorido), rotulo com o nome na tela e fx do core no impacto.
- **Ataque a todo momento**: habilidades disparam a cada ~1,9s nos shots de luta (descanso maximo ~2s, conferido no `validate-scenes.mjs`).
- Cenario: mar 3D com chuva, espuma e bolhas em 3 profundidades sempre se movendo (ambienteFundo/Meio/Frente) + particulas; camera orbitando continua mantida.
- Mantidos: 1080x1920, 30fps, 74s exatos, 15 shots, roleta dupla amarela-caveira/preta-ankh, cartao diagonal, HUD vida/status/especial, sem audio, CTA 'COMENTA A PROXIMA BATALHA!'.

### JÖRMUNGANDR (nórdica) — 10 habilidades
1. **Onda Colossal** (agua): Ergue o oceano inteiro numa parede de agua. Efeito: Parede de onda em arco com tres cristas de espuma e navios minusculos na crista, avancando e quebrando sobre o rival.
2. **Mordida Venenosa** (veneno): Presas que injetam o veneno que mata deuses. Efeito: Par de presas curvas pingando gotas verdes que explodem numa nuvem toxica ao fechar.
3. **Escamas Navalha** (corte): Escamas gigantes girando como laminas. Efeito: Leque de sete escamas afiadas em arco girando em trajetorias separadas ate o rival.
4. **Aneis do Mundo** (aperto): Os aneis que abracam o mundo apertam. Efeito: Tres aneis concentricos de corpo de serpente com escamas fechando em espiral ao redor do rival.
5. **Aperto Sem Piedade** (aperto): Enrola o corpo e esmaga sem soltar. Efeito: Espiral constritora grossa com a ponta da cauda chicoteando no centro do cerco.
6. **Veneno que Escurece o Mar** (veneno): O veneno tinge o oceano de preto. Efeito: Mancha escura expansiva com bolhas verdes subindo e tentaculos de tinta se espalhando na agua.
7. **Rabada Sismica** (impacto): A cauda bate e o mar racha. Efeito: Cauda gigante em chicote descendo em arco com rachadura luminosa e espuma na superficie.
8. **Redemoinho do Abismo** (agua): Um vortice que suga tudo pro fundo. Efeito: Funil de agua em espiral descendente com destrocos e bolhas orbitando a borda.
9. **Halito de Veneno** (veneno): Bafo toxico da serpente do mundo. Efeito: Cone de nevoa verde com gotas e caveirinhas de vapor saindo da boca em ondas.
10. **Abraco Final do Mundo** (especial): O circulo do mundo se fecha de uma vez. Efeito: Anel gigante dourado-verde do corpo inteiro fechando como eclipse sobre o rival, com a cabeca no topo.

### LEVIATÃ (bíblica) — 10 habilidades
1. **Rugido das Profundezas** (som): O rugido que faz o abismo tremer. Efeito: Aneis sonoros grossos saindo da boca com bolhas estourando em sequencia.
2. **Escamas Blindadas** (defesa): Escamas que nenhuma arma perfura. Efeito: Escudo hexagonal de escamas sobrepostas com brilho de aco e rebites, erguido na frente do corpo.
3. **Mandibula de Pesadelo** (mordida): Mandibulas de pesadelo se fecham. Efeito: Mandibula superior e inferior gigantes cheias de dentes triangulares fechando sobre o rival.
4. **Cauda que Agita o Mar** (agua): A cauda levanta o mar inteiro. Efeito: Leque de onda em forma de cauda de baleia com espuma nas pontas varrendo a superficie.
5. **Cerco de Correnteza** (agua): Correntezas prendem a presa no abismo. Efeito: Quatro correntes de agua em espiral inversa enrolando o rival com espuma nas voltas.
6. **Halito que Ferve o Mar** (fogo): O halito acende carvoes e ferve a agua. Efeito: Cone laranja de vapor superaquecido com brasas e bolhas fervendo na base.
7. **Mergulho do Abismo** (mergulho): Some na profundidade onde nasceu. Efeito: Coluna de escuridao e bolhas subindo do fundo com olhos brilhando dentro dela.
8. **Fervura do Mar** (fogo): A agua ao redor entra em ebulicao. Efeito: Campo de bolhas fervendo com vapor subindo em colunas ao redor do rival.
9. **Olhos do Abismo** (terror): Dois olhos acendem na escuridao total. Efeito: Par de olhos amarelos gigantes surgindo de uma mancha de escuridao que cobre metade da tela.
10. **Mordida Final** (especial): A mordida que rasga a escuridao. Efeito: Mandibula colossal fechando com a escuridao do abismo se fechando junto, dentes como estalactites.
