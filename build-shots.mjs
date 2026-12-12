// Gera as 15 cenas (1080x1920, 30fps, 74s) — padrão corrigido 2026-12-12:
// cartão de confronto animado primeiro, armas na mão via grab/fit (nada
// flutuando), efeito próprio por habilidade na cor do personagem, sem
// walkTo de costas na luta (desliza encarando), nunca face em caído sem
// getUp, legendas queimadas sincronizadas, render SEM áudio.
import { writeFileSync } from "node:fs";
import { arenaSVG, weaponSVG, orbSVG, flameSVG, boltSVG, smokeSVG, waveSVG, dustSVG,
  bigText, meter, vsCardBG, vsCardFG, locationCard, charCard, VS_PROP, bannerProp } from "./art.mjs";

const CFG = {
  "n": 10,
  "a": {
    "name": "Jörmungandr",
    "myth": "NÓRDICA",
    "color": "#12b5a5",
    "light": "#c2f2ec",
    "dark": "#064e46",
    "kind": "animal",
    "weapon": null,
    "fx": "splash",
    "ab": [
      "SERPENTE DO MUNDO",
      "VENENO",
      "MAR REVOLTO"
    ]
  },
  "b": {
    "name": "Leviatã",
    "myth": "BÍBLICA",
    "color": "#0e4d64",
    "light": "#bfe8e2",
    "dark": "#04222e",
    "kind": "animal",
    "weapon": null,
    "fx": "splash",
    "ab": [
      "FERA DO ABISMO",
      "ONDAS",
      "ESCAMAS DE FERRO"
    ]
  },
  "winner": "b",
  "winnerColor": "#0e4d64",
  "banner": "O MAR TEM MONSTROS",
  "location": [
    "ABISMO DO",
    "OCEANO ETERNO"
  ],
  "locationSub": "Onde nenhuma luz jamais chegou",
  "meter": "PROFUNDIDADE",
  "phrases": [
    "A SERPENTE DO MUNDO",
    "O TERROR DO ABISMO",
    "ONDAS COMO MONTANHAS",
    "VENENO NAS ÁGUAS",
    "UM SÓ REI DO ABISMO"
  ]
};
const W = 1080, H = 1920, FPS = 30, GROUND = 1640;
const A = CFG.a, B = CFG.b;
const WIN = CFG.winner === "a" ? A : B, LOSE = CFG.winner === "a" ? B : A;
const CHARS = { a: "a.toon.json", b: "b.toon.json" };
const actorA = (x = 310, extra = {}) => ({ id: "a", character: "a", x, y: GROUND, scale: A.kind === "animal" ? 1.5 : 1.35, ...extra });
const actorB = (x = 770, extra = {}) => ({ id: "b", character: "b", x, y: GROUND, scale: B.kind === "animal" ? 1.5 : 1.35, flip: true, ...extra });

function scene({ id, dur, actors, props = [], layers = [], script = [], camera = null, tracks = null }) {
  const s = { format: "toon-scene", version: 1, width: W, height: H, fps: FPS, duration: dur,
    background: "#14141c", characters: CHARS, actors, props, layers, script };
  if (camera) s.camera = camera;
  if (tracks) s.tracks = tracks;
  writeFileSync(`${id}.scene.json`, JSON.stringify(s, null, 2));
}
const arena = (cracked = false) => ({ id: "arena", art: arenaSVG(CFG, cracked) });
const txt = (id, svg) => ({ id, art: svg });
const play = (at, actor, clip, extra = {}) => ({ at, actor, action: "play", clip, ...extra });
const fx = (at, type, extra = {}) => ({ at, action: "fx", type, ...extra });
const cam = (at, extra) => ({ at, action: "camera", ...extra });
const face = (at, actor) => (actor === "a" ? A : B).kind === "animal" ? [] :
  [{ at, actor, action: "face", direction: actor === "a" ? "right" : "left" }];
const clip = (c, human, animal) => c.kind === "animal" ? animal : human;
// Arma agarrada na mão (grab/fit): cabo no anchor hand, mão grip por cima.
const grab = (at, side, angle = -72) => {
  const c = side === "a" ? A : B;
  if (c.kind === "animal" || !c.weapon) return [];
  return [{ at, actor: side, action: "grab", prop: "weapon" + side.toUpperCase(), anchor: "hand",
    fit: [{ point: [0, 60], anchor: "hand" }, { point: [0, -190], angle, fixed: true }] }];
};
const weapons = (xa = 310, xb = 770) => [
  ...(A.weapon && A.kind !== "animal" ? [{ id: "weaponA", art: weaponSVG(A.weapon, A.color, A.light), x: xa, y: GROUND, scale: 0.95, z: 5 }] : []),
  ...(B.weapon && B.kind !== "animal" ? [{ id: "weaponB", art: weaponSVG(B.weapon, B.color, B.light), x: xb, y: GROUND, scale: 0.95, z: 5 }] : []),
];
const orbs = () => [
  { id: "orbA", art: orbSVG(A.color, A.light), x: 430, y: 1180, scale: 0.2, opacity: 0, z: 6 },
  { id: "orbB", art: orbSVG(B.color, B.light), x: 650, y: 1180, scale: 0.2, opacity: 0, z: 6 },
  { id: "dust", art: dustSVG(), x: 540, y: 1620, scale: 1.2, opacity: 0, z: 4 },
];
const phrase = (i, pct, cracked = false) => [arena(cracked),
  txt("txt", bigText(CFG.phrases[i].split(" | "), { y: 540, size: CFG.phrases[i].length > 22 ? 84 : 100 })),
  txt("meter", meter(CFG.meter, pct, WIN.color))];
const fallDown = (at, side, dur = 2.6) => {
  const c = side === "a" ? A : B;
  if (c.kind === "animal") return [play(at, side, "lie", { duration: dur })];
  return [{ at, actor: side, action: "fall", side: "back", duration: 0.9 },
    play(at, side, "down", { duration: dur })];
};
const getUp = (at, side) => {
  const c = side === "a" ? A : B;
  if (c.kind === "animal") return [play(at, side, "idle"), ...face(at + 0.1, side)];
  return [{ at, actor: side, action: "getUp", duration: 0.9, clip: "rise" },
    ...face(at + 0.95, side), ...grab(at + 0.95, side)];
};

// ---- shot00a (5s): cartão VS animado, primeiro frame. A verde em cima,
// B vermelho embaixo, VS slam 1.4s, faixa 2.0s, chamas nas cores dos dois.
scene({ id: "shot00a", dur: 5.0,
  actors: [actorA(80, { y: 1040, scale: 1.55 }), actorB(980, { y: 1980, scale: 1.35 })],
  props: [
    { id: "vs", art: VS_PROP, x: 540, y: 900, scale: 0.2, z: 11 },
    { id: "banner", art: bannerProp(CFG.banner), x: 1300, y: 1185, scale: 1.0, z: 12 },
    { id: "flameA", art: flameSVG(A.color, A.light), x: 130, y: 700, scale: 1.0, opacity: 0, z: 13 },
    { id: "flameB", art: flameSVG(B.color, B.light), x: 950, y: 700, scale: 1.0, opacity: 0, z: 13 },
    { id: "boltW", art: boltSVG(WIN.color), x: 880, y: 600, scale: 0.9, opacity: 0, z: 13 },
    ...weapons(330, 700).map(p => ({ ...p, y: p.id === "weaponA" ? 1040 : 1980, scale: 0.8 })),
  ],
  layers: [{ id: "card-bg", art: vsCardBG(CFG), z: -10 }, { id: "card-fg", art: vsCardFG(), z: 10 }],
  tracks: {
    "props.vs.scale": [[0, 0.2], [1.4, 0.2], [1.7, 1.15], [2.0, 1.0], [3.0, 1.0], [3.5, 1.08], [4.0, 1.0], [4.5, 1.08], [5.0, 1.0]],
    "props.vs.opacity": [[0, 0], [1.4, 0], [1.5, 1], [5.0, 1]],
    "props.banner.x": [[0, 1300], [2.0, 1300], [2.5, 540], [5.0, 540]],
    "props.banner.opacity": [[0, 0], [2.0, 0], [2.1, 1], [5.0, 1]],
    "props.flameA.opacity": [[0, 0], [2.0, 0], [2.2, 1], [5.0, 1]],
    "props.flameB.opacity": [[0, 0], [2.0, 0], [2.2, 1], [5.0, 1]],
    "props.boltW.opacity": [[0, 0], [1.4, 0], [1.6, 1], [5.0, 1]],
  },
  script: [
    { at: 0, actor: "a", action: "walkTo", x: 330, y: 1040, duration: 0.7, clip: "walk" },
    { at: 0.7, actor: "b", action: "walkTo", x: 700, y: 1980, duration: 0.7, clip: "walk" },
    play(0, "a", clip(A, "stance", "idle")), play(0, "b", clip(B, "stance", "idle")),
    ...grab(0, "a"), ...grab(0, "b"),
    fx(1.4, "lightning", { x: 540, y: 900, duration: 0.6, scale: 0.88, color: WIN.dark, fill: WIN.color }),
    fx(1.5, "burst", { x: 540, y: 900, duration: 0.6, scale: 1.8, color: WIN.color, fill: WIN.light }),
    { at: 1.4, action: "shake", duration: 0.4, amount: 14 },
    fx(2.0, "fire", { x: 130, y: 700, duration: 3.0, scale: 0.6, color: A.color, fill: A.light }),
    fx(2.0, "fire", { x: 950, y: 700, duration: 3.0, scale: 0.6, color: B.color, fill: B.light }),
    play(2.6, "a", clip(A, "power", "howl")), play(2.6, "b", clip(B, "power", "howl")),
    cam(0, { zoom: 1.0, duration: 1.4 }), cam(1.4, { zoom: 1.12, duration: 0.5 }),
    cam(2.0, { zoom: 1.0, duration: 0.8 }), cam(2.8, { zoom: 1.06, duration: 2.2 }),
  ] });

// ---- shot00b (2.5s): cartão do local. ---- shot00c (2.5s): cartão do A.
scene({ id: "shot00b", dur: 2.5, actors: [], layers: [arena(), txt("card", locationCard(CFG))] });
scene({ id: "shot00c", dur: 2.5,
  actors: [actorA(260, { y: 720, scale: 0.95 })],
  props: weapons(260, 0).filter(p => p.id === "weaponA").map(p => ({ ...p, y: 720, scale: 0.7 })),
  layers: [txt("card", charCard(CFG))],
  script: [play(0, "a", clip(A, "stance", "idle")), ...grab(0, "a"),
    fx(0.3, "aura", { actor: "a", duration: 2.2, scale: 1.1, color: A.color, fill: A.light })] });

// ---- shot01 (5s): encontro, auras nas cores, nomes na tela.
scene({ id: "shot01", dur: 5, actors: [actorA(280), actorB(800)],
  props: [...weapons(280, 800), ...orbs()],
  layers: [arena(), txt("names", bigText([A.name.toUpperCase(), "VS", B.name.toUpperCase()], { y: 600, size: 112, gap: 142 })),
    txt("meter", meter(CFG.meter, 20, WIN.color))],
  tracks: { "actors.a.x": [[0, 200], [1.2, 310, "easeOut"], [5, 310]], "actors.b.x": [[0, 880], [1.2, 770, "easeOut"], [5, 770]] },
  script: [...face(0, "a"), ...face(0, "b"), ...grab(0, "a"), ...grab(0, "b"),
    play(0, "a", clip(A, "stance", "idle")), play(0, "b", clip(B, "stance", "idle")),
    fx(1.2, "aura", { actor: "a", duration: 3.4, scale: 1.25, color: A.color, fill: A.light }),
    fx(1.4, "aura", { actor: "b", duration: 3.2, scale: 1.25, color: B.color, fill: B.light }),
    play(2.2, "a", clip(A, "power", "bark")), play(2.8, "b", clip(B, "power", "bark")),
    fx(3.4, A.fx, { x: 540, y: 1180, duration: 0.7, scale: 1.1, color: A.color, fill: A.light }),
    fx(3.9, B.fx, { x: 540, y: 1180, duration: 0.7, scale: 1.1, color: B.color, fill: B.light }),
    { at: 3.9, action: "shake", duration: 0.3, amount: 8 }] });

// ---- shot02 (5s): habilidade 1 do A acerta; B cai e levanta (getUp).
scene({ id: "shot02", dur: 5, actors: [actorA(310), actorB(770)],
  props: [...weapons(), ...orbs()],
  layers: phrase(0, 20),
  tracks: {
    "props.orbA.opacity": [[0, 0], [0.7, 0], [0.9, 1], [1.9, 1], [2.1, 0]],
    "props.orbA.x": [[0.9, 430], [1.9, 720, "easeIn"]], "props.orbA.scale": [[0.9, 0.5], [1.9, 1.0]],
    "actors.b.x": [[0, 770], [1.9, 770], [2.5, 850, "easeOut"], [5, 820]],
    "props.dust.opacity": [[0, 0], [2.4, 0], [2.6, 1], [4.6, 0]], "props.dust.x": [[2.6, 850], [5, 820]],
  },
  script: [...face(0, "a"), ...face(0, "b"), ...grab(0, "a"), ...grab(0, "b"),
    play(0, "a", clip(A, "power", "rear")), play(0, "b", clip(B, "stance", "idle")),
    ...grab(0.5, "a", -18),
    fx(0.8, A.fx, { actor: "a", duration: 1.0, scale: 1.2, color: A.color, fill: A.light }),
    fx(1.9, "impact", { x: 770, y: 1250, duration: 0.6, scale: 1.4, color: A.color, fill: A.light }),
    { at: 1.9, action: "shake", duration: 0.35, amount: 12 },
    play(1.9, "b", clip(B, "knocked", "shake")), ...fallDown(2.2, "b", 1.4),
    fx(2.6, "dust", { x: 850, y: 1600, duration: 1.2, scale: 1.5 }),
    ...grab(2.4, "a"), play(2.6, "a", clip(A, "stance", "idle")),
    ...getUp(3.7, "b"), play(4.7, "b", clip(B, "stance", "idle"))] });

// ---- shot03 (5s): habilidade 1 do B revida; A cai e levanta.
scene({ id: "shot03", dur: 5, actors: [actorA(310), actorB(770)],
  props: [...weapons(), ...orbs()],
  layers: phrase(1, 35),
  tracks: {
    "props.orbB.opacity": [[0, 0], [0.7, 0], [0.9, 1], [1.9, 1], [2.1, 0]],
    "props.orbB.x": [[0.9, 650], [1.9, 360, "easeIn"]], "props.orbB.scale": [[0.9, 0.5], [1.9, 1.0]],
    "actors.a.x": [[0, 310], [1.9, 310], [2.5, 225, "easeOut"], [5, 260]],
    "props.dust.opacity": [[0, 0], [2.4, 0], [2.6, 1], [4.6, 0]], "props.dust.x": [[2.6, 225], [5, 260]],
  },
  script: [...face(0, "a"), ...face(0, "b"), ...grab(0, "a"), ...grab(0, "b"),
    play(0, "b", clip(B, "power", "rear")), play(0, "a", clip(A, "stance", "idle")),
    ...grab(0.5, "b", -18),
    fx(0.8, B.fx, { actor: "b", duration: 1.0, scale: 1.2, color: B.color, fill: B.light }),
    fx(1.9, "impact", { x: 310, y: 1250, duration: 0.6, scale: 1.4, color: B.color, fill: B.light }),
    { at: 1.9, action: "shake", duration: 0.35, amount: 12 },
    play(1.9, "a", clip(A, "knocked", "shake")), ...fallDown(2.2, "a", 1.4),
    fx(2.6, "dust", { x: 225, y: 1600, duration: 1.2, scale: 1.5 }),
    ...grab(2.4, "b"), play(2.6, "b", clip(B, "laugh", "wag")),
    ...getUp(3.7, "a"), play(4.7, "a", clip(A, "stance", "idle"))] });

// ---- shot04 (8s): duelo de esferas — cada habilidade com animação própria.
scene({ id: "shot04", dur: 8, actors: [actorA(280), actorB(800)],
  props: [...weapons(280, 800), ...orbs(),
    { id: "waveA", art: waveSVG(A.color, A.light), x: 300, y: 1520, scale: 0.9, opacity: 0, z: 4 },
    { id: "waveB", art: waveSVG(B.color, B.light), x: 780, y: 1520, scale: -0.9, opacity: 0, z: 4 }],
  layers: phrase(2, 50),
  tracks: {
    "props.orbA.opacity": [[0, 0], [0.6, 1], [3.2, 1], [3.6, 0]],
    "props.orbA.scale": [[0.6, 0.4], [2.2, 1.25], [3.2, 1.0]],
    "props.orbA.x": [[0.6, 410], [2.2, 430], [3.2, 520, "easeIn"]],
    "props.orbB.opacity": [[0, 0], [0.9, 1], [3.2, 1], [3.6, 0]],
    "props.orbB.scale": [[0.9, 0.4], [2.5, 1.25], [3.2, 1.0]],
    "props.orbB.x": [[0.9, 670], [2.5, 650], [3.2, 560, "easeIn"]],
    "props.waveA.opacity": [[0, 0], [4.2, 0], [4.5, 1], [6.4, 1], [7.2, 0]],
    "props.waveA.x": [[4.5, 300], [6.4, 560, "easeInOut"]],
    "props.waveB.opacity": [[0, 0], [4.6, 0], [4.9, 1], [6.8, 1], [7.6, 0]],
    "props.waveB.x": [[4.9, 780], [6.8, 540, "easeInOut"]],
    "actors.a.x": [[0, 280], [3.2, 280], [3.8, 215, "easeOut"], [8, 250]],
    "actors.b.x": [[0, 800], [3.2, 800], [3.8, 865, "easeOut"], [8, 830]],
  },
  script: [...face(0, "a"), ...face(0, "b"), ...grab(0, "a"), ...grab(0, "b"),
    play(0, "a", clip(A, "power", "rear")), play(0.3, "b", clip(B, "power", "rear")),
    fx(0.6, A.fx, { x: 430, y: 1180, duration: 1.8, scale: 1.2, color: A.color, fill: A.light }),
    fx(0.9, B.fx, { x: 650, y: 1180, duration: 1.8, scale: 1.2, color: B.color, fill: B.light }),
    { at: 0.6, action: "particles", preset: "sparks", x: 430, y: 1180, duration: 2.4, rate: 36, color: A.color },
    { at: 0.9, action: "particles", preset: "sparks", x: 650, y: 1180, duration: 2.4, rate: 36, color: B.color },
    fx(3.2, "explosion", { x: 540, y: 1180, duration: 0.9, scale: 1.9, color: WIN.color, fill: WIN.light }),
    { at: 3.2, action: "shake", duration: 0.5, amount: 16 },
    play(3.3, "a", clip(A, "knocked", "shake")), play(3.3, "b", clip(B, "knocked", "shake")),
    play(4.3, "a", clip(A, "power", "paw")), fx(4.5, A.fx, { x: 420, y: 1450, duration: 1.6, scale: 1.3, color: A.color, fill: A.light }),
    play(4.7, "b", clip(B, "power", "paw")), fx(4.9, B.fx, { x: 660, y: 1450, duration: 1.6, scale: 1.3, color: B.color, fill: B.light }),
    fx(6.6, "shockwave", { x: 540, y: 1500, duration: 0.9, scale: 1.6, color: WIN.color, fill: WIN.light }),
    { at: 6.6, action: "shake", duration: 0.4, amount: 12 },
    play(7.2, "a", clip(A, "stance", "idle")), play(7.2, "b", clip(B, "stance", "idle"))] });

// ---- shot05 (5.5s): B carrega o golpe; A recua DE FRENTE em guarda.
scene({ id: "shot05", dur: 5.5, actors: [actorA(310), actorB(770)],
  props: [...weapons(), ...orbs()],
  layers: phrase(3, 50),
  tracks: {
    "actors.a.x": [[0, 310], [0.6, 310], [2.6, 215, "easeInOut"], [5.5, 215]],
    "props.orbB.opacity": [[0, 0], [0.5, 1], [5.0, 1], [5.5, 0.6]],
    "props.orbB.scale": [[0.5, 0.35], [2.6, 1.15], [4.6, 1.35]],
    "props.orbB.x": [[0.5, 680], [2.6, 660], [4.6, 640]],
  },
  script: [...face(0, "a"), ...face(0, "b"), ...grab(0, "a"), ...grab(0, "b"),
    play(0, "b", clip(B, "power", "rear")), play(0, "a", clip(A, "stance", "idle")),
    { at: 0.5, action: "particles", preset: "sparks", x: 660, y: 1180, duration: 4.6, rate: 42, color: B.color },
    fx(0.6, B.fx, { x: 660, y: 1180, duration: 4.4, scale: 1.25, color: B.color, fill: B.light }),
    fx(0.6, "aura", { actor: "b", duration: 4.4, scale: 1.35, color: B.color, fill: B.light }),
    play(4.0, "a", clip(A, "power", "bark")),
    fx(4.1, "aura", { actor: "a", duration: 1.4, scale: 1.25, color: A.color, fill: A.light }),
    fx(4.8, "burst", { x: 640, y: 1180, duration: 0.6, scale: 1.3, color: B.color, fill: B.light })] });

// ---- shot06 (5s): A contra-ataca com a habilidade 2; B assustado.
scene({ id: "shot06", dur: 5, actors: [actorA(250), actorB(800)],
  props: [...weapons(250, 800), ...orbs(),
    { id: "waveA", art: waveSVG(A.color, A.light), x: 280, y: 1500, scale: 1.0, opacity: 0, z: 4 }],
  layers: phrase(4, 65),
  tracks: {
    "props.waveA.opacity": [[0, 0], [0.9, 0], [1.2, 1], [2.6, 1], [3.2, 0]],
    "props.waveA.x": [[1.2, 320], [2.6, 680, "easeIn"]],
    "actors.a.x": [[0, 250], [1.0, 250], [2.2, 360, "easeInOut"], [5, 330]],
    "actors.b.x": [[0, 800], [2.6, 800], [3.1, 875, "easeOut"], [5, 840]],
  },
  script: [...face(0, "a"), ...face(0, "b"), ...grab(0, "a"), ...grab(0, "b"),
    play(0, "a", clip(A, "power", "rear")), play(0, "b", clip(B, "stance", "idle")),
    ...grab(0.6, "a", -10),
    fx(1.0, A.fx, { x: 430, y: 1350, duration: 1.6, scale: 1.4, color: A.color, fill: A.light }),
    fx(2.6, "impact", { x: 790, y: 1300, duration: 0.6, scale: 1.5, color: A.color, fill: A.light }),
    { at: 2.6, action: "shake", duration: 0.35, amount: 12 },
    play(2.7, "b", clip(B, "scared", "shake")),
    ...grab(3.0, "a"), play(3.2, "a", clip(A, "stance", "idle")),
    play(4.0, "b", clip(B, "stance", "idle"))] });

// ---- shot07 (5s): choque no centro, CRASH!, os dois deslizam pra trás.
scene({ id: "shot07", dur: 5, actors: [actorA(360), actorB(720)],
  props: [...weapons(360, 720), ...orbs()],
  layers: [arena(), txt("txt", bigText(["CRASH!"], { y: 560, size: 160 })), txt("meter", meter(CFG.meter, 65, WIN.color))],
  tracks: {
    "actors.a.x": [[0, 360], [1.0, 455, "easeIn"], [1.5, 300, "easeOut"], [5, 320]],
    "actors.b.x": [[0, 720], [1.0, 625, "easeIn"], [1.5, 780, "easeOut"], [5, 760]],
    "props.dust.opacity": [[0, 0], [1.4, 0], [1.6, 1], [4.4, 0]],
  },
  script: [...face(0, "a"), ...face(0, "b"), ...grab(0, "a"), ...grab(0, "b"),
    play(0, "a", clip(A, "punch", "paw")), play(0, "b", clip(B, "punch", "paw")),
    ...grab(0.4, "a", -5), ...grab(0.4, "b", -5),
    fx(1.0, "impact", { x: 540, y: 1220, duration: 0.7, scale: 1.8, color: WIN.color, fill: WIN.light }),
    fx(1.0, A.fx, { x: 480, y: 1220, duration: 0.7, scale: 1.1, color: A.color, fill: A.light }),
    fx(1.0, B.fx, { x: 600, y: 1220, duration: 0.7, scale: 1.1, color: B.color, fill: B.light }),
    { at: 1.0, action: "shake", duration: 0.45, amount: 16 },
    play(1.2, "a", clip(A, "knocked", "shake")), play(1.2, "b", clip(B, "knocked", "shake")),
    ...grab(2.2, "a"), ...grab(2.2, "b"),
    play(2.8, "a", clip(A, "stance", "idle")), play(2.8, "b", clip(B, "stance", "idle")),
    fx(3.6, "aura", { actor: "a", duration: 1.2, scale: 1.1, color: A.color, fill: A.light }),
    fx(3.8, "aura", { actor: "b", duration: 1.2, scale: 1.1, color: B.color, fill: B.light })] });

// ---- shot08 (5s): supremo do perdedor — quase vence, vencedor cai e levanta.
const winSide = CFG.winner, loseSide = CFG.winner === "a" ? "b" : "a";
scene({ id: "shot08", dur: 5, actors: [actorA(310), actorB(770)],
  props: [...weapons(), ...orbs(),
    { id: "smokeL", art: smokeSVG(LOSE.color), x: loseSide === "a" ? 310 : 770, y: 1300, scale: 1.2, opacity: 0, z: 6 }],
  layers: phrase(0, 80, true),
  tracks: {
    [`props.orb${loseSide.toUpperCase()}.opacity`]: [[0, 0], [0.6, 1], [2.0, 1], [2.3, 0]],
    [`props.orb${loseSide.toUpperCase()}.x`]: loseSide === "a" ? [[0.6, 430], [2.0, 700, "easeIn"]] : [[0.6, 650], [2.0, 380, "easeIn"]],
    [`props.orb${loseSide.toUpperCase()}.scale`]: [[0.6, 0.6], [2.0, 1.5]],
    "props.smokeL.opacity": [[0, 0], [0.4, 0.85], [2.2, 0]],
    "props.dust.opacity": [[0, 0], [2.6, 0], [2.8, 1], [4.8, 0]],
    "props.dust.x": [[2.8, winSide === "a" ? 240 : 840], [5, winSide === "a" ? 270 : 810]],
  },
  script: [...face(0, "a"), ...face(0, "b"), ...grab(0, "a"), ...grab(0, "b"),
    play(0, loseSide, clip(LOSE, "power", "howl")), play(0, winSide, clip(WIN, "stance", "idle")),
    fx(0.6, LOSE.fx, { actor: loseSide, duration: 1.6, scale: 1.5, color: LOSE.color, fill: LOSE.light }),
    fx(2.0, "explosion", { x: winSide === "a" ? 320 : 760, y: 1220, duration: 0.8, scale: 1.7, color: LOSE.color, fill: LOSE.light }),
    { at: 2.0, action: "shake", duration: 0.45, amount: 15 },
    play(2.0, winSide, clip(WIN, "knocked", "shake")), ...fallDown(2.3, winSide, 1.2),
    fx(2.8, "dust", { x: winSide === "a" ? 240 : 840, y: 1600, duration: 1.1, scale: 1.5 }),
    ...getUp(3.6, winSide), play(4.6, winSide, clip(WIN, "power", "bark"))] });

// ---- shot09 (5s): supremo do vencedor; perdedor cai.
scene({ id: "shot09", dur: 5, actors: [actorA(310), actorB(770)],
  props: [...weapons(), ...orbs()],
  layers: phrase(2, 90, true),
  tracks: {
    [`props.orb${winSide.toUpperCase()}.opacity`]: [[0, 0], [0.6, 1], [2.1, 1], [2.4, 0]],
    [`props.orb${winSide.toUpperCase()}.x`]: winSide === "a" ? [[0.6, 430], [2.1, 710, "easeIn"]] : [[0.6, 650], [2.1, 370, "easeIn"]],
    [`props.orb${winSide.toUpperCase()}.scale`]: [[0.6, 0.6], [2.1, 1.6]],
    "props.dust.opacity": [[0, 0], [2.7, 0], [2.9, 1], [4.9, 0]],
    "props.dust.x": [[2.9, loseSide === "a" ? 240 : 840], [5, loseSide === "a" ? 260 : 820]],
  },
  script: [...face(0, "a"), ...face(0, "b"), ...grab(0, "a"), ...grab(0, "b"),
    play(0, winSide, clip(WIN, "power", "howl")), play(0, loseSide, clip(LOSE, "stance", "idle")),
    ...grab(0.4, winSide, -8),
    fx(0.6, WIN.fx, { actor: winSide, duration: 1.7, scale: 1.6, color: WIN.color, fill: WIN.light }),
    fx(0.6, "aura", { actor: winSide, duration: 2.2, scale: 1.5, color: WIN.color, fill: WIN.light }),
    fx(2.1, "explosion", { x: loseSide === "a" ? 320 : 760, y: 1220, duration: 0.9, scale: 1.9, color: WIN.color, fill: WIN.light }),
    { at: 2.1, action: "shake", duration: 0.5, amount: 17 },
    play(2.1, loseSide, clip(LOSE, "knocked", "shake")), ...fallDown(2.4, loseSide, 1.6),
    fx(2.9, "dust", { x: loseSide === "a" ? 240 : 840, y: 1600, duration: 1.2, scale: 1.6 }),
    ...grab(2.8, winSide), play(3.2, winSide, clip(WIN, "stance", "idle"))] });

// ---- shot10 (5s): os dois de pé, última encarada, medidor no máximo.
scene({ id: "shot10", dur: 5, actors: [actorA(330), actorB(750)],
  props: [...weapons(330, 750), ...orbs()],
  layers: [arena(true), txt("txt", bigText(["OS DOIS", "DE PÉ!"], { y: 540, size: 110, gap: 130 })),
    txt("meter", meter(CFG.meter, 100, WIN.color))],
  tracks: { "actors.a.x": [[0, 330], [2.0, 400, "easeInOut"], [5, 390]], "actors.b.x": [[0, 750], [2.0, 680, "easeInOut"], [5, 690]] },
  script: [...face(0, "a"), ...face(0, "b"), ...grab(0, "a"), ...grab(0, "b"),
    play(0, "a", clip(A, "stance", "idle")), play(0, "b", clip(B, "stance", "idle")),
    fx(0.8, "aura", { actor: "a", duration: 3.6, scale: 1.3, color: A.color, fill: A.light }),
    fx(1.0, "aura", { actor: "b", duration: 3.4, scale: 1.3, color: B.color, fill: B.light }),
    play(2.4, "a", clip(A, "power", "bark")), play(2.9, "b", clip(B, "power", "bark")),
    fx(3.6, "burst", { x: 540, y: 1200, duration: 0.7, scale: 1.4, color: WIN.color, fill: WIN.light }),
    { at: 3.6, action: "shake", duration: 0.35, amount: 10 }] });

// ---- shot11 (5s): golpe final do vencedor; perdedor não levanta.
scene({ id: "shot11", dur: 5, actors: [actorA(390), actorB(690)],
  props: [...weapons(390, 690), ...orbs()],
  layers: [arena(true), txt("txt", bigText(["NÃO SOBREVIVEU"], { y: 540, size: CFG.phrases[0].length > 30 ? 92 : 104 })),
    txt("meter", meter(CFG.meter, 100, WIN.color))],
  tracks: {
    [`actors.${winSide}.x`]: winSide === "a" ? [[0, 390], [1.0, 500, "easeIn"], [5, 470]] : [[0, 690], [1.0, 580, "easeIn"], [5, 610]],
    [`actors.${loseSide}.x`]: loseSide === "a" ? [[0, 390], [1.5, 390], [2.1, 260, "easeOut"], [5, 260]] : [[0, 690], [1.5, 690], [2.1, 820, "easeOut"], [5, 820]],
    "props.dust.opacity": [[0, 0], [2.0, 0], [2.2, 1], [4.8, 0]],
    "props.dust.x": [[2.2, loseSide === "a" ? 260 : 820], [5, loseSide === "a" ? 260 : 820]],
  },
  script: [...face(0, "a"), ...face(0, "b"), ...grab(0, "a"), ...grab(0, "b"),
    play(0, winSide, clip(WIN, "punch", "paw")), play(0, loseSide, clip(LOSE, "stance", "idle")),
    ...grab(0.4, winSide, 8),
    fx(1.0, WIN.fx, { x: 540, y: 1220, duration: 0.8, scale: 1.5, color: WIN.color, fill: WIN.light }),
    fx(1.5, "impact", { x: loseSide === "a" ? 390 : 690, y: 1220, duration: 0.7, scale: 1.8, color: WIN.color, fill: WIN.light }),
    { at: 1.5, action: "shake", duration: 0.5, amount: 17 },
    play(1.5, loseSide, clip(LOSE, "knocked", "shake")), ...fallDown(1.8, loseSide, 3.2),
    fx(2.2, "dust", { x: loseSide === "a" ? 260 : 820, y: 1600, duration: 1.4, scale: 1.7 }),
    ...grab(2.6, winSide), play(3.0, winSide, clip(WIN, "power", "howl")),
    fx(3.2, "aura", { actor: winSide, duration: 1.7, scale: 1.4, color: WIN.color, fill: WIN.light })] });

// ---- shot12 (5.5s): vencedor comemora, CTA na tela.
scene({ id: "shot12", dur: 5.5,
  actors: [actorA(winSide === "a" ? 470 : 260), actorB(winSide === "b" ? 610 : 820)],
  props: [...weapons(winSide === "a" ? 470 : 260, winSide === "b" ? 610 : 820),
    { id: "flameW", art: flameSVG(WIN.color, WIN.light), x: winSide === "a" ? 300 : 780, y: 900, scale: 1.1, z: 6 }],
  layers: [arena(true),
    txt("win", bigText([WIN.name.toUpperCase() + " VENCE!"], { y: 420, size: WIN.name.length > 9 ? 96 : 118 })),
    txt("cta", bigText(["COMENTA A PRÓXIMA BATALHA!"], { y: 650, size: 47, fill: "#ffffff", sw: 8 })),
    txt("meter", meter(CFG.meter, 100, WIN.color))],
  script: [...face(0, winSide), ...grab(0, "a"), ...grab(0, "b"),
    ...fallDown(0, loseSide, 5.5),
    play(0.3, winSide, clip(WIN, "cheer", "howl")),
    fx(0.6, "stars", { actor: winSide, duration: 3.4, scale: 1.3, color: WIN.color, fill: WIN.light }),
    fx(1.2, WIN.fx, { actor: winSide, duration: 2.6, scale: 1.2, color: WIN.color, fill: WIN.light }),
    play(2.8, winSide, clip(WIN, "power", "jump")),
    fx(3.6, "burst", { x: winSide === "a" ? 470 : 610, y: 1100, duration: 0.8, scale: 1.5, color: WIN.color, fill: WIN.light }),
    cam(0, { zoom: 1.0, duration: 1.0 }), cam(1.0, { zoom: 1.08, duration: 2.0 })] });

console.log("15 cenas geradas:", CFG.a.name, "vs", CFG.b.name, "— vence", WIN.name);
