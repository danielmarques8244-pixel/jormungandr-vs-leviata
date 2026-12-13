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
      const diving = m.id === "shot09" && who === "lev" && t > 0.8 && t < 3.4;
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
  const rsvg = svgOf("shot00a", 4.3);
  for (const txt of ["QUEM VAI", "BATALHAR HOJE?", "TIME AMARELO", "TIME PRETO"])
    if (!rsvg.includes(txt)) errors.push(`shot00a: roleta sem "${txt}"`);
  if (!(docs.shot00a.script || []).some((s) => s.action === "particles" && s.preset === "confetti"))
    errors.push("shot00a: sem confetti na revelação");
  for (const id of ["shot00b", "shot00c"])
    if (!svgOf(id, 1.4).includes(id === "shot00b" ? "TIME AMARELO" : "TIME PRETO"))
      errors.push(`${id}: apresentação sem faixa do time`);
  const fsvg = svgOf("shot12", 1.2);
  for (const w of ["LEVIATÃ", "DO TIME", "PRETO", "VENCE!"])
    if (!fsvg.includes(w)) errors.push(`shot12: final sem "${w}"`);
  if (falas[0].fala !== "Quem vai batalhar hoje? Jörmungandr no time amarelo, Leviatã no time preto!")
    errors.push("fala shot00a fora do padrão v5");
  const cap00a = readFileSync("captions/shot00a.ass", "utf8");
  const capLines = cap00a.split("\n").filter((l) => l.startsWith("Dialogue:"));
  if (capLines.length !== 2 || !capLines[0].includes("Quem vai batalhar hoje?") || !capLines[1].includes("no time amarelo"))
    errors.push("legenda shot00a nao esta em 2 tempos (pergunta -> times)");
  const dmgA = ATTACK.reduce((a, x) => a + x.dmgA, 0), dmgB = ATTACK.reduce((a, x) => a + x.dmgB, 0);
  if (dmgA !== 100) errors.push(`dano total Jormungandr ${dmgA} != 100 (perdedor zera)`);
  if (dmgB >= 100) errors.push(`dano total Leviata ${dmgB} >= 100 (vencedor nao pode zerar)`);
}

if (errors.length) { console.error("VALIDAÇÃO FALHOU:\n" + errors.join("\n")); process.exit(1); }
console.log(`OK v5: 15 cenas, total ${total.toFixed(2)}s, roleta/times, câmera afastada+zoom estratégico, HUD de luta, fx/particles, cabeças na margem, workflow sem cache:npm`);
