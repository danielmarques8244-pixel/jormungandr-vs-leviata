import { readFileSync, readdirSync } from "node:fs";
import { parseScene, compileScene, parseToon } from "@anime-studio/core";
const assets = { characters: {
  a: parseToon(JSON.parse(readFileSync("a.toon.json", "utf8"))),
  b: parseToon(JSON.parse(readFileSync("b.toon.json", "utf8"))),
}};
let ok = 0;
for (const f of readdirSync(".").filter(x => x.endsWith(".scene.json")).sort()) {
  const doc = parseScene(JSON.parse(readFileSync(f, "utf8")), assets);
  const compiled = compileScene(doc, assets);
  console.log(f, "OK", compiled.warnings?.length ? "warnings=" + JSON.stringify(compiled.warnings) : "");
  ok++;
}
if (ok !== 15) { console.error("ERRO: esperadas 15 cenas, achei " + ok); process.exit(1); }
console.log("compiled " + ok + " scenes OK");
