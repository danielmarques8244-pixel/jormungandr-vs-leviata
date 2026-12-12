// Renderiza frames de conferência (PNG) via animeStudio (SVG) + resvg.
// Uso: node render-frames.mjs [dirSaida] [shot@tempo ...]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { compileScene, evaluateScene, frameToSVG } from "@anime-studio/core";
import { Resvg } from "@resvg/resvg-js";

export function loadScene(id) {
  return compileScene(JSON.parse(readFileSync(`${id}.scene.json`, "utf8")), { characters: {} });
}
export function svgAt(scene, t) { return frameToSVG(evaluateScene(scene, t)); }
export function pngAt(scene, t, width = 540) {
  const r = new Resvg(svgAt(scene, t), {
    fitTo: { mode: "width", value: width },
    font: existsSync("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
      ? { loadSystemFonts: false, fontFiles: ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"], defaultFontFamily: "DejaVu Sans" }
      : { loadSystemFonts: true, defaultFontFamily: "DejaVu Sans" },
  });
  return r.render().asPng();
}
const SAMPLES = [
  ["shot00a", 0.6], ["shot00a", 2.6], ["shot00b", 1.5], ["shot00c", 1.5],
  ["shot01", 2.5], ["shot02", 1.75], ["shot02", 2.6], ["shot03", 1.95],
  ["shot04", 2.3], ["shot05", 3.4], ["shot06", 2.4], ["shot07", 2.8],
  ["shot08", 3.4], ["shot09", 1.5], ["shot09", 4.2], ["shot10", 2.3],
  ["shot11", 2.0], ["shot12", 3.2],
];
if (import.meta.url === `file://${process.argv[1]}`) {
  const out = process.argv[2] || "frames";
  const args = process.argv.slice(3);
  const samples = args.length ? args.map((a) => { const [s, t] = a.split("@"); return [s, parseFloat(t)]; }) : SAMPLES;
  mkdirSync(out, { recursive: true });
  const cache = {};
  for (const [id, t] of samples) {
    cache[id] ??= loadScene(id);
    writeFileSync(`${out}/${id}-t${t}.png`, pngAt(cache[id], t));
    console.log(`${id} @ ${t}s -> ${out}/${id}-t${t}.png`);
  }
}
