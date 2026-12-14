// Validação antes do render (padrão dos 22): compila as 15 cenas no
// animeStudio, confere total 74 s, cabeças dentro da margem segura nos
// shots de luta, nada de walkTo/clipes de cachorro, workflow sem cache:npm.
import { readFileSync, existsSync } from "node:fs";
import { compileScene, evaluateScene, frameToSVG } from "@anime-studio/core";
import { buildAll, SHOTS, ATTACK } from "./build-shots.mjs";

const { total, meta } = buildAll(".");
const errors = [];
if (Math.abs(total - 74) > 1e-9) errors.push(`total ${total} != 74s`);
if (SHOTS.length !== 15) errors.push(`shots ${SHOTS.length} != 15`);

for (const [id, dur] of SHOTS) {
  const raw = readFileSync(`${id}.scene.json`, "utf8");
  for (const banned of ["walkTo", "bark", "howl", "CARDÁPIO", "cache: npm"])
    if (raw.includes(banned)) errors.push(`${id}: contém "${banned}"`);
  const doc = JSON.parse(raw);
  if (doc.width !== 1080 || doc.height !== 1920 || doc.fps !== 30) errors.push(`${id}: formato errado`);
  if (Math.abs(doc.duration - dur) > 1e-9) errors.push(`${id}: duração ${doc.duration} != ${dur}`);
  const scene = compileScene(doc, { characters: {} });
  for (const t of [0.1, dur / 2, dur - 0.1]) {
    const svg = frameToSVG(evaluateScene(scene, t));
    if (svg.length < 5000) errors.push(`${id}@${t}: SVG suspeito (${svg.length} bytes)`);
  }
  if (!existsSync(`captions/${id}.ass`)) errors.push(`${id}: sem legenda .ass`);
}
// Cabeças dentro da tela nos shots de luta (exceto mergulho do 09 e
// entrada deslizante do cartão VS): nada de cabeça cortada/fora da tela.
for (const m of meta) {
  if (["shot00a", "shot00b", "shot00c"].includes(m.id)) continue;
  for (const [who, samples] of Object.entries(m.headSamples)) {
    for (const [t, x, y] of samples) {
      const diving = (m.id === "shot09" && who === "lev" && t > 0.8 && t < 3.4)
        || (["shot11", "shot12"].includes(m.id) && who === "jor"); // v6.2 corpo decapitado descendo pro abismo
      if (!diving && (x < 150 || x > 930 || y < 480 || y > 1280))
        errors.push(`${m.id} ${who}@${t}s cabeça fora da margem segura (${x},${y})`);
    }
  }
}
const wf = readFileSync(".github/workflows/render.yml", "utf8");
if (/cache:\s*npm/.test(wf)) errors.push("workflow com cache: npm (proibido)");
const falas = JSON.parse(readFileSync("narration/falas.json", "utf8"));
if (falas.length !== 15) errors.push("falas.json != 15 falas");
if (!falas[14].fala.includes("Comenta a próxima batalha")) errors.push("CTA ausente na última fala");


// ---- v5: roleta/times/câmera/HUD/fx
{
  const docs = Object.fromEntries(SHOTS.map(([id]) => [id, JSON.parse(readFileSync(`${id}.scene.json`, "utf8"))]));
  const svgOf = (id, t) => frameToSVG(evaluateScene(compileScene(docs[id], { characters: {} }), t));
  const zooms = (doc) => (doc.script || []).filter((s) => s.action === "camera").map((s) => s.zoom);
  for (const [id] of SHOTS) if (Math.max(...zooms(docs[id])) > 1.05) errors.push(`${id}: zoom > 1.05`);
  for (let n = 1; n <= 12; n++) {
    const id = "shot" + String(n).padStart(2, "0"), doc = docs[id], zs = zooms(doc);
    if (Math.min(...zs) > 0.78) errors.push(`${id}: sem câmera afastada (min ${Math.min(...zs)})`);
    if (Math.max(...zs) < 0.95) errors.push(`${id}: sem zoom estratégico (max ${Math.max(...zs)})`);
    const fxTypes = new Set((doc.script || []).filter((s) => s.action === "fx").map((s) => s.type));
    if (fxTypes.size < 3) errors.push(`${id}: poucos fx nativos (${[...fxTypes]})`);
    if (!(doc.script || []).some((s) => s.action === "particles")) errors.push(`${id}: sem particles`);
    const ids = (doc.props || []).map((p) => p.id);
    if (ids.includes("thematic")) errors.push(`${id}: medidor tematico duplicado (auditoria 1/4)`);
    for (const need of ["lifea", "lifeb", "speciala", "specialb"])
      if (!ids.includes(need)) errors.push(`${id}: HUD sem ${need}`);
    const info = ATTACK[n - 1];
    if (info?.hit && !ids.includes("hurtflash")) errors.push(`${id}: acerto sem hurtflash`);
    if (info && !info.hit && ids.includes("hurtflash")) errors.push(`${id}: hurtflash sem acerto na fala`);
    for (const gen of ["taga", "tagb"]) if (ids.includes(gen)) errors.push(`${id}: etiqueta flutuante ${gen}`);
  }
  const rsvg = svgOf("shot00a", 3.5); // roleta dupla visivel (cartao entra 4,05)
  const csvg = svgOf("shot00a", 4.6);
  for (const txt of ["JÖRMUNGANDR", "LEVIATÃ", "TIME AMARELO", "TIME PRETO"])
    if (!csvg.includes(txt)) errors.push(`shot00a: cartao diagonal sem "${txt}"`);
  for (const txt of ["QUEM VAI", "BATALHAR HOJE?", "TIME AMARELO", "TIME PRETO"])
    if (!rsvg.includes(txt)) errors.push(`shot00a: roleta sem "${txt}"`);
  // v6.1 roleta dupla: duas rodas com varios nomes + caveira/ankh + base do mar
  const ids00a = (docs.shot00a.props || []).map((p) => p.id);
  for (const need of ["wheelA", "wheelB", "wheelACenter", "wheelBCenter", "caption3"])
    if (!ids00a.includes(need)) errors.push(`shot00a: roleta dupla sem ${need}`);
  const wheelNames = new Set(["ZEUS", "ODIN", "ANÚBIS", "THOR", "HADES", "ATENA", "LOKI", "FÊNIX", "HIDRA", "CÉRBERO"]
    .filter((n) => rsvg.includes(n)));
  if (wheelNames.size < 6) errors.push(`shot00a: poucos nomes nas roletas (${wheelNames.size})`);
  for (let n = 1; n <= 12; n++) {
    const id = "shot" + String(n).padStart(2, "0");
    const pids = (docs[id].props || []).map((p) => p.id);
    if (!pids.includes("seabase") || !pids.includes("seafoamfront"))
      errors.push(`${id}: sem base do mar v6.1 (seabase/seafoamfront)`);
  }
  if (!(docs.shot00a.script || []).some((s) => s.action === "particles" && s.preset === "confetti"))
    errors.push("shot00a: sem confetti na revelação");
  for (const id of ["shot00b", "shot00c"])
    if (!svgOf(id, 1.4).includes(id === "shot00b" ? "TIME AMARELO" : "TIME PRETO"))
      errors.push(`${id}: apresentação sem faixa do time`);
  const fsvg = svgOf("shot12", 1.2);
  for (const w of ["LEVIATÃ", "DO TIME", "PRETO", "VENCE!"])
    if (!fsvg.includes(w)) errors.push(`shot12: final sem "${w}"`);
  if (falas[0].fala !== "Quem vai batalhar hoje? No time amarelo vai ter Jörmungandr! Time preto vai ter Leviatã!")
    errors.push("fala shot00a fora do padrão v5");
  const cap00a = readFileSync("captions/shot00a.ass", "utf8");
  const capLines = cap00a.split("\n").filter((l) => l.startsWith("Dialogue:"));
  if (capLines.length !== 3 || !capLines[0].includes("Quem vai batalhar hoje?")
      || !capLines[1].includes("No time amarelo vai ter Jörmungandr")
      || !capLines[2].includes("Time preto vai ter Leviatã"))
    errors.push("legenda shot00a nao esta em 3 tempos (pergunta -> amarelo -> preto)");
  const dmgA = ATTACK.reduce((a, x) => a + x.dmgA, 0), dmgB = ATTACK.reduce((a, x) => a + x.dmgB, 0);
  if (dmgA !== 100) errors.push(`dano total Jormungandr ${dmgA} != 100 (perdedor zera)`);
  if (dmgB >= 100) errors.push(`dano total Leviata ${dmgB} >= 100 (vencedor nao pode zerar)`);
}

// v6 ORBIT + GANCHO
{
  const docs2 = Object.fromEntries(SHOTS.map(([id]) => [id, JSON.parse(readFileSync(`${id}.scene.json`, "utf8"))]));
  for (const id of ["shot01", "shot04", "shot08", "shot12"])
    if (!(docs2[id].script || []).some((e) => e.action === "camera" && Math.abs(e.rotation || 0) >= 1.5))
      errors.push(`${id}: sem orbit (camera rotation)`);
  if (!(docs2.shot00a.script || []).some((e) => e.action === "fx" && e.at <= 0.5))
    errors.push("shot00a: sem gancho fx <=0.5s");
  const headScale = Object.keys(docs2.shot02.tracks || {}).filter((k) => k.endsWith("head.scale"));
  if (headScale.length < 2) errors.push("serpentes sem cabeca virando pra camera (head.scale)");
}

// ---- v6.2: profundidade parallax, continuidade entre shots, decapitacao
{
  const docs3 = Object.fromEntries(SHOTS.map(([id]) => [id, JSON.parse(readFileSync(`${id}.scene.json`, "utf8"))]));
  for (let n = 1; n <= 12; n++) {
    const id = "shot" + String(n).padStart(2, "0");
    const pids = (docs3[id].props || []).map((p) => p.id);
    for (const need of ["farislands", "seaplane", "rockstacks", "lightrays", "planktonfar", "planktonnear", "forerocks"])
      if (!pids.includes(need)) errors.push(`${id}: sem camada de profundidade ${need} (v6.2)`);
    if (pids.includes("hd2dLightPool")) errors.push(`${id}: poca de luz = chao flutuando (v6.2)`);
  }
  // continuidade de camera: ultimo alvo do shot = primeiro alvo do proximo
  const camEvents = (id) => (docs3[id].script || []).filter((e) => e.action === "camera").sort((a, b) => a.at - b.at);
  const seq = ["shot00c", "shot01", "shot02", "shot03", "shot04", "shot05", "shot06",
    "shot07", "shot08", "shot09", "shot10", "shot11", "shot12"];
  for (let i = 0; i + 1 < seq.length; i++) {
    const a = camEvents(seq[i]).at(-1), b = camEvents(seq[i + 1])[0];
    if (!a || !b) { errors.push(`${seq[i]}->${seq[i + 1]}: sem eventos de camera`); continue; }
    if (Math.abs(a.x - b.x) > 3 || Math.abs(a.y - b.y) > 16 || Math.abs(a.zoom - b.zoom) > 0.011
        || Math.abs((a.rotation || 0) - (b.rotation || 0)) > 0.15)
      errors.push(`camera salta ${seq[i]}->${seq[i + 1]}: (${a.x},${a.y},${a.zoom},${a.rotation || 0}) -> (${b.x},${b.y},${b.zoom},${b.rotation || 0})`);
  }
  // decapitacao: props nos 10/11/12, cabeca desce e encolhe, corpo desce
  const trackAt = (doc, key, t) => {
    const keys = doc.tracks[key] || [];
    let v = keys.length ? keys[0][1] : null;
    for (const [kt, kv] of keys) { if (kt <= t) v = kv; else break; }
    return v;
  };
  for (const id of ["shot10", "shot11", "shot12"]) {
    const pids = (docs3[id].props || []).map((p) => p.id);
    for (const need of ["decaphead", "decapjaw", "deadeye", "stumpcap", "bloodcloud", "abyssfg"])
      if (!pids.includes(need)) errors.push(`${id}: decapitacao sem ${need} (v6.2)`);
  }
  const headY = [trackAt(docs3.shot10, "props.decaphead.y", 2.6), trackAt(docs3.shot10, "props.decaphead.y", 5),
    trackAt(docs3.shot11, "props.decaphead.y", 5), trackAt(docs3.shot12, "props.decaphead.y", 5.5)];
  if (!(headY[0] < headY[1] && headY[1] < headY[2] && headY[2] < headY[3] && headY[3] > 1500))
    errors.push(`cabeca decapitada nao cai pro fundo: y=${headY}`);
  const headScaleEnd = trackAt(docs3.shot12, "props.decaphead.scale", 5.5);
  if (!(headScaleEnd < 0.75)) errors.push(`cabeca no fundo sem encolher (scale ${headScaleEnd})`);
  const stumpY = [trackAt(docs3.shot10, "props.stumpcap.y", 5), trackAt(docs3.shot11, "props.stumpcap.y", 5),
    trackAt(docs3.shot12, "props.stumpcap.y", 5.5)];
  if (!(stumpY[0] < stumpY[1] && stumpY[1] < stumpY[2]))
    errors.push(`corpo decapitado nao desce devagar: y=${stumpY}`);
  // continuidade da cabeca cortada nos cortes 10->11 e 11->12
  for (const [a, ta, b, tb] of [["shot10", 5, "shot11", 0], ["shot11", 5, "shot12", 0]]) {
    for (const prop of ["decaphead", "stumpcap"]) {
      const dx = Math.abs(trackAt(docs3[a], `props.${prop}.x`, ta) - trackAt(docs3[b], `props.${prop}.x`, tb));
      const dy = Math.abs(trackAt(docs3[a], `props.${prop}.y`, ta) - trackAt(docs3[b], `props.${prop}.y`, tb));
      if (dx > 2 || dy > 2) errors.push(`${prop} salta ${a}->${b}: dx=${dx} dy=${dy}`);
    }
  }
  const svg10 = frameToSVG(evaluateScene(compileScene(docs3.shot10, { characters: {} }), 3.2));
  if (!svg10.includes("DECAPITOU!")) errors.push("shot10: sem texto DECAPITOU!");
}

// ---- v6.3: movimento nivel Thor (viagem grande, continuidade de cabecas)
{
  const docs4 = Object.fromEntries(SHOTS.map(([id]) => [id, JSON.parse(readFileSync(`${id}.scene.json`, "utf8"))]));
  // sem explosao de especial conjunto em nenhum shot (duelo forte)
  for (const [id] of SHOTS)
    if ((docs4[id].script || []).some((e) => e.action === "fx" && e.type === "explosion"))
      errors.push(`${id}: fx explosion proibido (v6.3 duelo forte)`);
  // caminho da cabeca por shot de luta: viagem real, nao drift pequeno
  const pathLen = (samples) => samples.reduce((acc, p, i) => i
    ? acc + Math.hypot(p[1] - samples[i - 1][1], p[2] - samples[i - 1][2]) : acc, 0);
  const byId = Object.fromEntries(meta.map((m) => [m.id, m]));
  for (let n = 1; n <= 10; n++) {
    const id = "shot" + String(n).padStart(2, "0");
    for (const who of ["jor", "lev"]) {
      const L = pathLen(byId[id].headSamples[who] || []);
      if (L < 650) errors.push(`${id} ${who}: movimento pequeno demais (caminho ${Math.round(L)}px < 650, v6.3)`);
    }
  }
  for (const id of ["shot11", "shot12"]) {
    const L = pathLen(byId[id].headSamples.lev || []);
    if (L < 380) errors.push(`${id} lev vencedor: movimento pequeno (${Math.round(L)}px < 380, v6.3)`);
  }
  // continuidade de cabecas: ultimo frame = primeiro do proximo (sem travada)
  const chain = ["shot01", "shot02", "shot03", "shot04", "shot05", "shot06",
    "shot07", "shot08", "shot09", "shot10", "shot11", "shot12"];
  for (let i = 0; i + 1 < chain.length; i++) {
    for (const who of ["jor", "lev"]) {
      if (who === "jor" && chain[i] === "shot10") continue; // decapitada: trajetoria absoluta ja conferida
      const a = byId[chain[i]].headSamples[who]?.at(-1), b = byId[chain[i + 1]].headSamples[who]?.[0];
      if (!a || !b) continue;
      const d = Math.hypot(a[1] - b[1], a[2] - b[2]);
      if (d > 5) errors.push(`cabeca ${who} salta ${chain[i]}->${chain[i + 1]}: ${Math.round(d)}px (v6.3 continuidade)`);
    }
  }
  // orbita continua: rotacao da camera varre de verdade nos shots de luta
  for (let n = 1; n <= 12; n++) {
    const id = "shot" + String(n).padStart(2, "0");
    const rots = (docs4[id].script || []).filter((e) => e.action === "camera").map((e) => e.rotation || 0);
    if (Math.max(...rots) - Math.min(...rots) < 1.2)
      errors.push(`${id}: orbita de camera fraca (varredura ${(Math.max(...rots) - Math.min(...rots)).toFixed(1)} graus, v6.3)`);
  }
}

// ---- REFEITO 2026-12-14: habilidades proprias + ambiente continuo ----
{
  const cat = JSON.parse(readFileSync("habilidades.json", "utf8"));
  const { ARTE_HABILIDADE } = await import("./habilidades.mjs");
  const todosIds = [];
  for (const [slug, pers] of Object.entries(cat.personagens)) {
    if (pers.habilidades.length !== 10)
      errors.push(`habilidades: ${slug} tem ${pers.habilidades.length} != 10`);
    const efeitos = new Set(pers.habilidades.map((h) => h.efeito));
    if (efeitos.size !== 10) errors.push(`habilidades: ${slug} com efeito repetido (generico)`);
    for (const h of pers.habilidades) {
      todosIds.push(h.id);
      if (!ARTE_HABILIDADE[h.id]) errors.push(`habilidades: sem arte propria p/ ${h.id}`);
    }
  }
  const usados = new Set(Object.values(cat.usoPorShot).flatMap((u) => [u.a, u.b]).filter(Boolean));
  for (const id of todosIds) if (!usados.has(id)) errors.push(`habilidades: ${id} nunca usada`);
  for (const [id, dur] of SHOTS) {
    if (!/^shot(0[1-9]|1[0-2])$/.test(id)) continue;
    const doc = JSON.parse(readFileSync(`${id}.scene.json`, "utf8"));
    const pids = (doc.props || []).map((p) => p.id);
    for (const pid of ["ambienteFundo", "ambienteMeio", "ambienteFrente"])
      if (!pids.includes(pid)) errors.push(`${id}: sem ${pid} (cenario vivo 3D)`);
    const uso = cat.usoPorShot[id];
    if (uso) for (const habId of [uso.a, uso.b].filter(Boolean))
      if (!pids.some((p) => p.startsWith(`hab-${habId}-`)))
        errors.push(`${id}: habilidade ${habId} nao disparou`);
    if (uso) { // cadencia: ataque a cada ~1,9s, descanso maximo ~2s
      const starts = pids.filter((p) => p.startsWith("hab-") && !p.startsWith("habLabel-"))
        .map((pid) => (doc.tracks[`props.${pid}.opacity`] || []).find(([, v]) => v > 0.05)?.[0] ?? 99)
        .sort((a, b) => a - b);
      const pontos = [0, ...starts, dur];
      for (let i = 1; i < pontos.length; i++)
        if (pontos[i] - pontos[i - 1] > 2.15)
          errors.push(`${id}: descanso de ${(pontos[i] - pontos[i - 1]).toFixed(2)}s sem ataque (>2s)`);
    }
  }
}

if (errors.length) { console.error("VALIDAÇÃO FALHOU:\n" + errors.join("\n")); process.exit(1); }
console.log(`OK v6.3 movimento nivel Thor (viagem/antecipacao/knockback/orbita global/continuidade cabecas, sem explosao) + v6.2: profundidade parallax, continuidade camera/decapitacao, 15 cenas, total ${total.toFixed(2)}s, roleta/times, câmera afastada+zoom estratégico, HUD de luta, fx/particles, cabeças na margem, workflow sem cache:npm + REFEITO 2026-12-14 (10 habilidades proprias/personagem, ambiente continuo, ataque a cada ~1,9s)`);
