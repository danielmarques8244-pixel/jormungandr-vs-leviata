// Validação antes do render (padrão dos 22): compila as 15 cenas no
// animeStudio, confere total 74 s, cabeças dentro da margem segura nos
// shots de luta, nada de walkTo/clipes de cachorro, workflow sem cache:npm.
import { readFileSync, existsSync } from "node:fs";
import { compileScene, evaluateScene, frameToSVG } from "@anime-studio/core";
import { buildAll, SHOTS } from "./build-shots.mjs";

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

if (errors.length) { console.error("VALIDAÇÃO FALHOU:\n" + errors.join("\n")); process.exit(1); }
console.log(`OK: 15 cenas compilam, total ${total.toFixed(2)}s, cabeças na margem, sem walkTo, workflow sem cache:npm`);
