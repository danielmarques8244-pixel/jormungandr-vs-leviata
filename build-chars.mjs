import { writeFileSync } from "node:fs";
import { cartoonCharacter, animalCharacter } from "@anime-studio/kit";

// Personagens 100% por código (animeStudio). Cores/efeitos por personagem.
const a = animalCharacter({ name: "Jörmungandr", species: "dragon",
  color: "#12b5a5", color2: "#c2f2ec",
  markings: ["belly", "stripes"], ears: "fin",
  tail: "spade", mane: "#12b5a5",
  hoof: "#e8dcc0", horns: "#e8dcc0", wings: false,
  size: 3.2, build: "chunky", legs: 0.6, muzzle: 1.2, eyes: 1.15, whiskers: false });
const b = animalCharacter({ name: "Leviatã", species: "dragon",
  color: "#0e4d64", color2: "#bfe8e2",
  markings: ["belly", "stripes"], ears: "fin",
  tail: "spade", mane: "#0e4d64",
  hoof: "#e8dcc0", horns: "#e8dcc0", wings: false,
  size: 3.2, build: "chunky", legs: 0.6, muzzle: 1.2, eyes: 1.15, whiskers: false });
writeFileSync("a.toon.json", JSON.stringify(a, null, 2));
writeFileSync("b.toon.json", JSON.stringify(b, null, 2));
console.log("a clips:", Object.keys(a.clips).length, "b clips:", Object.keys(b.clips).length);
