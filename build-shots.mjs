// batalhas-assets: cartão diagonal + billboard (gerado, não editar)
import { injectShot } from "./habilidades.mjs";
import { applyVsCardBillboard, doubleWheelArt, rouletteSegments, skullArt, ankhArt } from "./vs-card.mjs";
import * as assetA from "./assets/jormungandr.mjs";
import * as assetB from "./assets/leviata.mjs";
const VS_CARD_CFG = { cardAt: 4.05, a: { slug: "jormungandr", name: "JÖRMUNGANDR", asset: assetA, toonFile: "a.toon.json" }, b: { slug: "leviata", name: "LEVIATÃ", asset: assetB, toonFile: "b.toon.json" } };
// Constrói as 15 cenas (74 s exatos) + legendas .ass + narration/falas.json.
// Cada fala = uma ação visível no mesmo shot (mordida, enrolar, veneno,
// mergulho/emergência, onda gigante, navios, hálito que ferve, aperto).
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import {
  JOR, LEV, seaBG, waterFG, bigTextArt, captionArt, meterArt, shipArt,
  foamArt, waveWallArt, cloudArt, steamConeArt, ringArt, darkWaterArt,
  vsCardBG, vsNameArt, vsBadgeArt, bannerArt, pillArt, presentationBG,
  powerBarsArt, ctaArt, waveRingArt, sineWaveArt, spiralWaveArt,
  surfaceRingArt, midSeaArt, fgSeaArt, seaSurfaceArt, seaFoamFrontArt,
  headArt, jawArt,
} from "./art.mjs";
import { TEAM, pointerArt, rouletteBG, rouletteTitleArt, teamBannerArt,
  captionLongArt, lifeFrameArt, lifeBlockArt, lifeFlashArt,
  statusTagArt, specialFrameArt, specialBlockArt, hurtFlashArt } from "./v5.mjs";
import { makeSerpent, swimPoints, coilPoints, blendPoints, headKeys, ramp, pulse, lerp, osc, clamp } from "./serpents.mjs";


// ================= v6.3 (feedback Daniel: MAIS MOVIMENTO QUE NEM O THOR v6.2)
// Deslocamento real e grande pelo cenario (avancos/recuos/mergulhos
// viajando), antecipacao recuo+squash+lean antes de cada golpe, knockbacks
// grandes, mandibula/ondulacao/cabeca-pra-camera exagerados, camera orbita
// continua em tempo global + punch-in no impacto, continuidade ultimo
// frame = primeiro do proximo. Tempos de impacto/falas/vencedor intactos.
// ================= v6.2 (feedback Daniel 2026-12-13) =================
// Cenario 3D/sensacao de profundidade em camadas parallax (nao PNG colado,
// sem chao flutuando), camera com mais movimento mantendo o padrao ouro,
// personagens viajando pelo cenario, continuidade ultimo frame -> proximo
// shot (camera/poses/fase da ondulacao em tempo absoluto T0) e morte da
// Jormungandr DECAPITADA: cabeca cai pro fundo do abismo, corpo desce
// devagar, sincronizado com a mordida final (shot10) e o vencedor (11/12).
let T0 = 0; // inicio absoluto do shot em construcao (fase continua)
const absT = (t) => t + T0;
// v6.3 CAMERA ORBITANDO CONTINUA em tempo GLOBAL (padrao Thor v6.2 aprovado):
// arco + rotacao + dolly sem parar no corte; punch-in no impacto focando o
// ponto do golpe e volta pra orbita. Estado = f(tempo global) -> ultimo
// frame de um shot = primeiro do proximo (punch ~0 nas bordas).
function orbitState(g, t, imps, focusX = 540, punchZoom = 1.0, dur = 5) {
  const th = 0.9 * Math.sin(g * 0.5);
  const punch = Math.max(...[].concat(imps).map((i) => Math.exp(-Math.pow((t - i) / 0.45, 2))));
  // dolly afastado no meio do shot (envelope zero nas bordas) + punch-in
  // exato no impacto: zoom varre afastado->estrategico em todo shot.
  const base = 0.785 + 0.04 * Math.cos(g * 0.42) - 0.05 * Math.sin(Math.PI * clamp(t / dur, 0, 1));
  const zoom = base + (punchZoom - base) * punch;
  return { x: Math.round(540 + Math.sin(th) * 190 + (focusX - 540) * 0.45 * punch),
    y: Math.round(968 - Math.cos(th) * 24 - 38 * punch),
    zoom: Math.round(zoom * 1000) / 1000,
    rotation: Math.round(Math.sin(th) * 36) / 10 };
}
// --- camadas de profundidade (arte local do piloto; assets unicos intactos)
function farIslandsArt() { // silhueta distante no horizonte (parallax lento)
  return `<g fill="#0d2f47" opacity="0.78">
    <path d="M-760 26 L-560 -64 L-430 -18 L-300 -96 L-170 -30 L-40 -58 L90 -14 L230 -84 L360 -26 L500 -66 L640 -20 L760 10 L760 40 L-760 40 Z"/>
    <path d="M-300 -96 L-262 -40 L-338 -40 Z M230 -84 L264 -34 L196 -34 Z" fill="#dff6ff" opacity="0.35"/></g>`;
}
function seaPlaneArt() { // plano do mar em perspectiva ate o horizonte
  let lines = "", bands = "";
  for (let i = -5; i <= 5; i++)
    lines += `<path d="M0 -235 L${i * 168} 760" stroke="#bfe8ff" stroke-width="3" opacity="0.12"/>`;
  for (let i = 0; i < 8; i++) {
    const y = -205 + i * i * 15 + i * 42, w = 452 + (y + 235) * 0.36;
    bands += `<path d="M${-w} ${y} Q0 ${y - 16 - i * 3} ${w} ${y}" fill="none" stroke="#dff6ff" stroke-width="${3 + i}" stroke-dasharray="${52 + i * 16} ${34 + i * 10}" opacity="${0.1 + i * 0.018}"/>`;
  }
  return `<g><polygon points="-452,-235 452,-235 812,760 -812,760" fill="#0a4a68" opacity="0.3"/>${lines}${bands}</g>`;
}
function rockStacksArt() { // pilares de rocha nas laterais (meio-termo)
  const pillar = (x, flip) => `<g transform="translate(${x} 0) scale(${flip} 1)">
    <path d="M-72 560 L-58 -40 L-30 -196 L26 -238 L62 -120 L74 560 Z" fill="#14374d" opacity="0.92"/>
    <path d="M-30 -196 L26 -238 L40 -90 L-6 -30 L-44 120 L-52 560 L-72 560 L-58 -40 Z" fill="#1d4e68" opacity="0.85"/>
    <path d="M-58 -40 L-6 -30 L-44 120 M26 -238 L40 -90 L62 -120" fill="none" stroke="#7fd4f2" stroke-width="5" opacity="0.4"/>
    ${[150, 205, 275].map((y, i) => `<ellipse cx="0" cy="${y}" rx="${86 + i * 22}" ry="${13 + i * 4}" fill="none" stroke="#eafcff" stroke-width="6" opacity="${0.5 - i * 0.12}"/>`).join("")}</g>`;
  return `<g>${pillar(-468, 1)}${pillar(468, -1)}</g>`;
}
function raysArt() { // feixes de luz atravessando a agua
  return `<g fill="#bfe8ff">${[-420, -150, 140, 430].map((x, i) =>
    `<polygon points="${x},-700 ${x + 120},-700 ${x + 330},760 ${x + 90},760" opacity="${0.05 + (i % 2) * 0.03}"/>`).join("")}</g>`;
}
function planktonArt(near = false) { // particulas em profundidades distintas
  let dots = "";
  for (let i = 0; i < (near ? 26 : 40); i++) {
    const x = -680 + ((i * 211) % 1360), y = (near ? -60 : -170) + ((i * 173) % 760);
    dots += `<circle cx="${x}" cy="${y}" r="${near ? 4 + (i % 4) * 2.4 : 2.5 + (i % 3) * 1.6}" fill="#dff6ff" opacity="${near ? 0.28 : 0.3}"/>`;
  }
  return `<g>${dots}</g>`;
}
function foreRocksArt() { // primeiro plano: rochas/onda na base (parallax rapido)
  return `<g>
    <path d="M-760 960 L-760 700 Q-620 612 -500 668 Q-410 706 -392 800 L-380 960 Z" fill="#041c2c" opacity="0.94"/>
    <path d="M760 960 L760 716 Q640 624 520 676 Q428 714 408 812 L398 960 Z" fill="#041c2c" opacity="0.94"/>
    <path d="M-760 700 Q-620 612 -500 668 Q-410 706 -392 800 M760 716 Q640 624 520 676 Q428 714 408 812" fill="none" stroke="#eafcff" stroke-width="9" stroke-linecap="round" opacity="0.5"/>
    ${Array.from({ length: 16 }, (_, i) => `<circle cx="${i < 8 ? -700 + i * 44 : 420 + (i - 8) * 44}" cy="${660 + (i % 4) * 30}" r="${7 + (i % 3) * 5}" fill="#eafcff" opacity="0.65"/>`).join("")}</g>`;
}
function abyssFgArt() { // escuridao do abismo subindo da base (fundo)
  return `<g><defs><linearGradient id="abyssGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#01060d" stop-opacity="0"/>
    <stop offset="0.45" stop-color="#01060d" stop-opacity="0.26"/>
    <stop offset="1" stop-color="#01060d" stop-opacity="0.55"/></linearGradient></defs>
    <rect x="-620" y="240" width="1240" height="760" fill="url(#abyssGrad)"/></g>`;
}
function stumpCapArt() { // toco do pescoco decapitado (sangue + borda)
  return `<g><ellipse rx="58" ry="44" fill="#7d1420" stroke="#06463f" stroke-width="10"/>
    <ellipse rx="34" ry="24" fill="#c62f3b"/><ellipse cx="-8" cy="-4" rx="15" ry="10" fill="#ff8a8a"/>
    ${[-34, -10, 16, 38].map((x, i) => `<path d="M${x} 34 Q${x + 5} ${58 + i * 9} ${x - 3} ${76 + i * 11}" fill="none" stroke="#c62f3b" stroke-width="7" stroke-linecap="round" opacity="0.85"/>`).join("")}</g>`;
}
const deadEyeArt = () => `<g transform="translate(52 -52)"><path d="M-17 -17 L17 17 M17 -17 L-17 17" stroke="#0b1020" stroke-width="10" stroke-linecap="round"/></g>`;
// Trajetorias em tempo ABSOLUTO: continuidade garantida entre 10->11->12.
const DECAP_KEYS = [ // [tAbs, x, y, rotacao, mandibula frouxa]
  [60.92, 330, 860, 0, 0.45], [61.2, 318, 816, -16, 0.62], [61.9, 322, 950, -38, 0.55],
  [62.7, 328, 1100, -62, 0.5], [63.5, 332, 1240, -84, 0.48], [65.0, 326, 1345, -108, 0.45],
  [66.5, 320, 1415, -128, 0.42], [68.5, 314, 1460, -146, 0.4], [71.0, 308, 1520, -162, 0.38],
  [74.0, 302, 1580, -176, 0.36]];
const STUMP_KEYS = [ // ancora do corpo sem cabeca (desce devagar)
  [60.78, 330, 860, 0, 0], [61.2, 312, 918, -14, 0], [62.0, 308, 1015, -20, 0],
  [63.5, 306, 1150, -24, 0], [65.5, 302, 1235, -26, 0], [68.5, 298, 1295, -27, 0],
  [71.0, 294, 1355, -28, 0], [74.0, 290, 1410, -29, 0]];
const decapAt = (abs) => headKeys(DECAP_KEYS)(abs);
const stumpAt = (abs) => headKeys(STUMP_KEYS)(abs);
const decapHeadAlpha = (abs) => 1 - 0.1 * ramp(abs, 61.9, 63.5) - 0.18 * ramp(abs, 63.5, 68.5) - 0.14 * ramp(abs, 68.5, 74);
const decapHeadScale = (abs) => 1.0 - 0.08 * ramp(abs, 61.9, 63.5) - 0.14 * ramp(abs, 63.5, 68.5) - 0.08 * ramp(abs, 68.5, 74);
const bodyAlphaAt = (abs) => 1 - 0.22 * ramp(abs, 61.0, 64.0) - 0.18 * ramp(abs, 68.5, 74.0);
// Cabeca cortada + mandibula + olho X + toco + sangue + abismo (shots 10-12).
// z abaixo da agua em primeiro plano: submerge atras das camadas = profundidade.
function addDecapitation(sc, t0) {
  const A = (fn) => (t) => fn(t + t0);
  sc.prop("abyssfg", abyssFgArt(), { x: 540, y: 960, z: 57, anim: {
    opacity: A((abs) => 0.25 + 0.5 * ramp(abs, 60.9, 63.5)) } });
  sc.prop("decapjaw", jawArt("jor", 1), { x: 330, y: 860, z: 45, opacity: 0, anim: {
    x: A((abs) => decapAt(abs)[0]), y: A((abs) => decapAt(abs)[1]),
    rotation: A((abs) => decapAt(abs)[2] + decapAt(abs)[3] * 42),
    scale: A(decapHeadScale),
    opacity: A((abs) => ramp(abs, 60.9, 60.98) * decapHeadAlpha(abs)) } });
  sc.prop("decaphead", headArt("jor", 1), { x: 330, y: 860, z: 46, opacity: 0, anim: {
    x: A((abs) => decapAt(abs)[0]), y: A((abs) => decapAt(abs)[1]),
    rotation: A((abs) => decapAt(abs)[2]), scale: A(decapHeadScale),
    opacity: A((abs) => ramp(abs, 60.9, 60.98) * decapHeadAlpha(abs)) } });
  sc.prop("deadeye", deadEyeArt(), { x: 330, y: 860, z: 47, opacity: 0, anim: {
    x: A((abs) => decapAt(abs)[0]), y: A((abs) => decapAt(abs)[1]),
    rotation: A((abs) => decapAt(abs)[2]), scale: A(decapHeadScale),
    opacity: A((abs) => ramp(abs, 61.15, 61.45) * decapHeadAlpha(abs)) } });
  sc.prop("stumpcap", stumpCapArt(), { x: 306, y: 918, z: 48, opacity: 0, anim: {
    x: A((abs) => stumpAt(abs)[0] - 26), y: A((abs) => stumpAt(abs)[1] + 26),
    rotation: A((abs) => stumpAt(abs)[2] - 12), scale: A((abs) => 0.8 - 0.1 * ramp(abs, 63.5, 74)),
    opacity: A((abs) => ramp(abs, 60.9, 61.05) * bodyAlphaAt(abs)) } });
  sc.prop("bloodcloud", cloudArt("#c62f3b", 0.55), { x: 312, y: 930, z: 44, opacity: 0, anim: {
    x: A((abs) => stumpAt(abs)[0] - 14), y: A((abs) => stumpAt(abs)[1] + 66 + 60 * ramp(abs, 61, 64)),
    scale: A((abs) => 0.28 + 0.34 * ramp(abs, 60.92, 63.5)),
    opacity: A((abs) => 0.6 * pulse(abs, 60.92, 61.25, 64.5, 68.5) + 0.25 * pulse(abs, 68.5, 69.2, 72.5, 74)) } });
  return sc;
}

const r1 = (v) => Math.round(v * 10) / 10;
export const SHOTS = [
  ["shot00a", 5.0, "Quem vai batalhar hoje? No time amarelo vai ter Jörmungandr! Time preto vai ter Leviatã!"],
  ["shot00b", 2.5, "Jörmungandr, a serpente que abraça o mundo!"],
  ["shot00c", 2.5, "Leviatã, o terror que dorme no abismo!"],
  ["shot01", 5.0, "O oceano inteiro se ergue em ondas colossais!"],
  ["shot02", 5.0, "A serpente morde e o veneno escurece o mar!"],
  ["shot03", 5.0, "Leviatã responde com mandíbulas de pesadelo!"],
  ["shot04", 8.0, "Escamas gigantes colidem como continentes!"],
  ["shot05", 5.5, "Jörmungandr enrola o corpo ao redor da fera!"],
  ["shot06", 5.0, "Leviatã ferve o mar com o próprio hálito!"],
  ["shot07", 5.0, "Navios somem só com o rastro dos dois!"],
  ["shot08", 5.0, "A serpente do mundo aperta sem piedade!"],
  ["shot09", 5.0, "Mas o abismo é a casa do Leviatã!"],
  ["shot10", 5.0, "Uma mordida final rasga a escuridão!"],
  ["shot11", 5.0, "Leviatã vence e o abismo volta a dormir!"],
  ["shot12", 5.5, "Quem nada nesse mar? Comenta a próxima batalha!"],
];
const falaDur = (f) => clamp(f.length / 13.5, 1.7, 3.7);
// r3: mapa atacante/vitima/dano por fala (idx 0=shot01 .. 11=shot12).
export const ATTACK = [
  { atk: "a", hit: 0, dmgA: 0, dmgB: 0 },
  { atk: "a", hit: 1, dmgA: 0, dmgB: 16 },
  { atk: "b", hit: 1, dmgA: 18, dmgB: 0 },
  { atk: "a", hit: 1, dmgA: 10, dmgB: 10 },
  { atk: "a", hit: 1, dmgA: 0, dmgB: 16 },
  { atk: "b", hit: 1, dmgA: 18, dmgB: 0 },
  { atk: "b", hit: 0, dmgA: 0, dmgB: 0 },
  { atk: "a", hit: 1, dmgA: 0, dmgB: 20 },
  { atk: "b", hit: 1, dmgA: 16, dmgB: 0 },
  { atk: "b", hit: 1, dmgA: 38, dmgB: 0 },
  { atk: "b", hit: 0, dmgA: 0, dmgB: 0 },
  { atk: "b", hit: 0, dmgA: 0, dmgB: 0 },
];
const hpStart = (who, idx) => 100 - ATTACK.slice(0, idx).reduce((acc, a) => acc + (who === "a" ? a.dmgA : a.dmgB), 0);

// ---------- utilidades de cena
function sampleKeys(duration, fn) {
  const keys = [];
  for (let t = 0; t <= duration + 1e-6; t += 0.1) keys.push([r1(Math.min(t, duration)), r1(fn(Math.min(t, duration)))]);
  return keys;
}
class Scene {
  constructor(duration, bg) {
    this.duration = duration; this.props = []; this.tracks = {}; this.script = [];
    this.layers = [{ id: "bg", art: bg, z: 0 }];
    this.headSamples = {}; this.camKeys = []; this._anim = {};
  }
  layer(id, art, z) { this.layers.push({ id, art, z }); return this; }
  prop(id, art, { x = 540, y = 960, z = 50, scale = 1, opacity = 1, rotation = 0, anim = {} } = {}) {
    this.props.push({ id, art, x, y, z, scale, opacity, rotation });
    if (Object.keys(anim).length) this._anim[id] = anim;
    return this;
  }
  serpent(cfg) {
    const s = makeSerpent({ duration: this.duration, phase0: T0, ...cfg });
    this.props.push(...s.props); Object.assign(this.tracks, s.tracks);
    this.headSamples[cfg.id] = s.headSamples;
    return this;
  }
  fx(at, type, x, y, color, fill, scale = 1.4, duration = 0.7, extra = {}) {
    this.script.push({ at, action: "fx", type, x, y, duration, scale: scale * 0.68, color, fill, ...extra }); return this;
  }
  particles(at, preset, x, y, color, duration = 2, rate = 26, extra = {}) {
    this.script.push({ at, action: "particles", preset, x, y, duration, rate,
      color: Array.isArray(color) ? color : [color, "#ffffff"], ...extra }); return this;
  }
  camAt(t) {
    // v6.3 replica exata do engine (segmentos move: from = pose no inicio
    // do segmento, ease do evento, zoom log) p/ HUD nao derivar/cortar.
    let cur = this.baseCamera ? { ...this.baseCamera } : { x: 540, y: 960, zoom: 1 };
    for (const k of this.camKeys) {
      if (t < k.at) break;
      const from = { ...cur };
      const u = clamp((t - k.at) / Math.max(0.01, k.duration), 0, 1);
      const e = k.ease === "linear" ? u : -(Math.cos(Math.PI * u) - 1) / 2;
      cur = { x: lerp(from.x, k.x, e), y: lerp(from.y, k.y, e),
        zoom: Math.exp(lerp(Math.log(from.zoom), Math.log(k.zoom), e)) };
      if (u < 1) break;
    }
    return cur;
  }
  hud(id, art, sx, sy, anim = {}, z = 94) {
    const A = { x: (t) => { const c = this.camAt(t); return c.x + (sx - 540) / c.zoom; },
                y: (t) => { const c = this.camAt(t); return c.y + (sy - 960) / c.zoom; },
                scale: (t) => (anim.scale ? anim.scale(t) : 1) / this.camAt(t).zoom };
    if (anim.opacity) A.opacity = anim.opacity;
    if (anim.rotation) A.rotation = anim.rotation;
    return this.prop(id, art, { x: sx, y: sy, z, opacity: anim.opacity ? 0 : 1, anim: A });
  }
  // HUD de jogo de luta: vida c/ trecho vermelho atrasado + flash, status,
  // especial embaixo (segmentos/Lv), etiquetas de time sobre as serpentes.
  hudGame(idx, imp, atk, hx = null, hy = 860) {
    const st = STATUS[idx], info = ATTACK[idx] || { atk, hit: 0, dmgA: 0, dmgB: 0 };
    for (const who of ["a", "b"]) {
      const name = who === "a" ? "JÖRMUNGANDR" : "LEVIATÃ", cx = who === "a" ? 282 : 798; // v6.2 margem p/ rotacao da camera
      this.hud("life" + who, lifeFrameArt(who, name), cx, 116);
      for (let i = 0; i < 10; i++) {
        const bx = who === "a" ? cx - 212 + i * 47 : cx + 212 - i * 47;
        const from = hpStart(who, idx), to = from - (who === "a" ? info.dmgA : info.dmgB);
        const hp = (delayed) => (t) => from + (to - from) * ramp(t, delayed ? imp + 0.55 : imp, delayed ? imp + 1.35 : imp + 0.38);
        this.hud(`lifed${who}${i}`, lifeBlockArt(who, true), bx, 116,
          { opacity: (t) => clamp((hp(true)(t) - i * 10) / 10, 0, 1) });
        this.hud(`lifeb${who}${i}`, lifeBlockArt(who), bx, 116,
          { opacity: (t) => clamp((hp(false)(t) - i * 10) / 10, 0, 1) });
      }
      const victim = info.hit && (who === "a" ? info.dmgA > 0 : info.dmgB > 0);
      this.hud("lifeflash" + who, lifeFlashArt(), cx, 116,
        { opacity: (t) => (victim ? 0.85 * pulse(t, imp, imp + 0.08, imp + 0.3, imp + 0.65) : 0) });
      this.hud("special" + who, specialFrameArt(who, name), cx, 1648, { opacity: () => 1 });
      for (let i = 0; i < 3; i++)
        this.hud(`specb${who}${i}`, specialBlockArt(who), who === "a" ? cx - 157 + i * 157 : cx + 157 - i * 157, 1648, { opacity: (t) => {
          let lv = Math.min(2.2, 0.35 + idx * 0.16) + 0.3 * ramp(t, 0.3, imp);
          if (atk === who && [3, 7, 10].includes(idx)) lv -= ramp(t, imp - 0.15, imp + 0.15);
          if (idx >= 11) lv = who === "b" ? 2.3 : 0.8;
          return clamp(lv - i, 0, 1); } });
      // r3: sem etiqueta flutuante sobre a cabeca (time na barra de vida)
    }
    if (idx === 9) this.hud("ko", statusTagArt("K.O.!", "#c62f3b", "stun"), 282, 190,
      { opacity: (t) => ramp(t, imp + 0.3, imp + 0.6) });
    // (auditoria 1/4) sem medidor MARÉ: vida+status+especial bastam
    if (st && info.hit) this.hud("status", statusTagArt(st.text, st.color, st.icon),
      st.who === "a" ? 282 : 798, 190, { opacity: (t) => pulse(t, imp, imp + 0.15, imp + 1.9, imp + 2.4),
      scale: (t) => 1 + 0.06 * Math.sin(t * 10) });
    if (info.hit) {
      const vx = hx ?? (atk === "a" ? 760 : 320), vc = atk === "a" ? "#7fd4f2" : "#ffd23f";
      this.prop("hurtflash", hurtFlashArt(), { x: vx, y: hy, z: 57, scale: 0.55, opacity: 0, anim: {
        opacity: (t) => 0.5 * pulse(t, imp, imp + 0.07, imp + 0.28, imp + 0.6),
        x: (t) => vx + Math.sin(t * 34) * 16 * pulse(t, imp, imp + 0.1, imp + 0.45, imp + 0.8) } });
    }
    return this;
  }
  camSeq(imp, focusX = 540, punchZoom = 1.0) {
    // v6.3: orbita continua amostrada a cada 0,4s (Thor v6.2); ancora inicial
    // exata = estado global no inicio do shot (= fim do anterior).
    const d = this.duration, t0 = T0;
    const push = (at, st, dur) => {
      this.script.push({ at: Math.round(at * 100) / 100, action: "camera", ...st, duration: dur, ease: "linear", dolly: 0.1 });
      this.camKeys.push({ at: Math.round(at * 100) / 100, zoom: st.zoom, duration: dur, x: st.x, y: st.y, ease: "linear" });
    };
    this.baseCamera = orbitState(t0, 0, imp, focusX, punchZoom, d); // pose inicial = fim do shot anterior
    push(0, this.baseCamera, 0.05);
    for (let t = 0; t < d - 1e-6; t += 0.4) {
      const seg = Math.min(0.4, d - t);
      push(t, orbitState(t0 + t + seg, t + seg, imp, focusX, punchZoom, d), seg);
    }
    return this;
  }
  shake(at, amount = 16, duration = 0.45) { this.script.push({ at, action: "shake", duration, amount }); return this; }
  camera(at, zoom, duration, x = 540, y = 960, rotation = 0) {
    this.script.push({ at, action: "camera", x, y, zoom, duration, rotation });
    this.camKeys.push({ at, zoom, duration, x, y }); return this; }
  caption2(text1, text2) {
    this.hud("caption", captionArt(text1), 540, 1796,
      { opacity: (t) => pulse(t, 0.22, 0.34, 3.05, 3.3) }, 96);
    this.hud("caption2", captionLongArt(text2), 540, 1796,
      { opacity: (t) => pulse(t, 3.25, 3.5, 4.72, 4.95) }, 96);
    return this;
  }
  caption(text) {
    const end = Math.max(0.3 + falaDur(text), this.duration >= 5 ? this.duration - 0.55 : 0); // r2 legenda shot longo
    this.hud("caption", text.length > 58 ? captionLongArt(text) : captionArt(text), 540, 1796,
      { opacity: (t) => pulse(t, 0.22, 0.34, end, end + 0.16) }, 96);
    return this;
  }
  big(text, color = "#ffd23f", y = 268) {
    const out = Math.min(this.duration - 0.3, 3.4);
    this.hud("big", bigTextArt(text, color), 540, y,
      { opacity: (t) => pulse(t, 0.35, 0.6, out, out + 0.4),
        scale: (t) => 0.82 + 0.18 * ramp(t, 0.35, 0.75) }, 92);
    return this;
  }

  parallaxSea(variant = "storm") {
    // v6.2: mar em camadas parallax de verdade (longe->perto, cada uma numa
    // velocidade): ilhas/horizonte, plano em perspectiva, feixes, pilares,
    // plancton, espuma frontal e rochas em primeiro plano. sweep=0 nas duas
    // bordas do shot -> posicao identica no corte (continuidade).
    const d = this.duration, sweep = (t) => Math.sin(Math.PI * clamp(t / d, 0, 1));
    this.layers = [];
    this.prop("bgpar", seaBG(variant), { x: -335, y: -595, z: 0, scale: 1.62, anim: {
      x: (t) => -335 - 72 * sweep(t), y: (t) => -595 - 10 * Math.sin(absT(t) * 0.9) } });
    this.prop("farislands", farIslandsArt(), { x: 540, y: 668, z: 2, scale: 1.35, anim: {
      x: (t) => 540 - 48 * sweep(t), y: (t) => 668 + 5 * Math.sin(absT(t) * 0.8) } });
    this.prop("seaplane", seaPlaneArt(), { x: 540, y: 960, z: 5, scale: 1.35, anim: {
      x: (t) => 540 - 92 * sweep(t), y: (t) => 960 + 7 * Math.sin(absT(t) * 1.05) } });
    this.prop("midpar", midSeaArt(), { x: 540, y: 960, z: 6, scale: 1.44, anim: {
      x: (t) => 540 - 140 * sweep(t), y: (t) => 960 - 15 * Math.sin(absT(t) * 1.15 + 1) } });
    this.prop("lightrays", raysArt(), { x: 540, y: 960, z: 9, anim: {
      x: (t) => 540 - 76 * sweep(t) + 18 * Math.sin(absT(t) * 0.6),
      opacity: (t) => 0.75 + 0.25 * Math.sin(absT(t) * 0.9) } });
    this.prop("rockstacks", rockStacksArt(), { x: 540, y: 960, z: 10, anim: {
      x: (t) => 540 - 122 * sweep(t), y: (t) => 960 + 9 * Math.sin(absT(t) * 1.25 + 2) } });
    this.prop("planktonfar", planktonArt(false), { x: 540, y: 960, z: 11, anim: {
      x: (t) => 540 - 158 * sweep(t), y: (t) => 960 - 26 * Math.sin(absT(t) * 0.7) } });
    this.prop("fgpar", fgSeaArt(), { x: 540, y: 960, z: 58, scale: 1.5, anim: {
      x: (t) => 540 - 224 * sweep(t), y: (t) => 960 + 13 * Math.sin(absT(t) * 1.7) } });
    this.prop("planktonnear", planktonArt(true), { x: 540, y: 960, z: 59, anim: {
      x: (t) => 540 - 262 * sweep(t), y: (t) => 960 + 34 * Math.sin(absT(t) * 0.95 + 1) } });
    this.prop("forerocks", foreRocksArt(), { x: 540, y: 960, z: 60, anim: {
      x: (t) => 540 - 258 * sweep(t), y: (t) => 960 + 10 * Math.sin(absT(t) * 1.5) } });
    return this;
  }
  // Ondas do impacto: anel senoidal na cor da fera + anel na superficie
  impactWaves(at, x, y, color, dir = 1) { const tag = Math.round(at * 10);
    this.prop("wavering" + tag, waveRingArt(color), { x, y, z: 52, scale: 0.4, opacity: 0, anim: {
      opacity: (t) => 0.38 * pulse(t, at - 0.05, at + 0.15, at + 0.85, at + 1.25),
      scale: (t) => 0.26 + 0.46 * ramp(t, at, at + 1.1), rotation: (t) => 24 * ramp(t, at, at + 1.2) } });
    this.prop("surfring" + tag, surfaceRingArt(color), { x, y: 1095, z: 46, scale: 0.5, opacity: 0, anim: {
      opacity: (t) => 0.65 * pulse(t, at, at + 0.2, at + 1.0, at + 1.5),
      scale: (t) => 0.4 + 0.95 * ramp(t, at, at + 1.4) } });
    // r3: sem fita senoidal generica duplicando a habilidade
    return this;
  }
  ships(list, z = 6, fadeIn = false) {
    list.forEach(([x, y, s, ph], i) => {
      this.prop(`ship${i}`, shipArt(s), { x, y, z, anim: {
        y: (t) => y + Math.sin(absT(t) * 1.7 + ph) * 13, // fase absoluta: sem salto no corte
        rotation: (t) => Math.sin(absT(t) * 1.3 + ph) * 6,
        ...(fadeIn ? { opacity: (t) => ramp(t, 0.1, 1.0) } : {}),
      } });
    });
    return this;
  }
  build() {
    for (const [id, anim] of Object.entries(this._anim))
      for (const [k, fn] of Object.entries(anim))
        this.tracks[`props.${id}.${k}`] = sampleKeys(this.duration, fn);
    return {
      format: "toon-scene", version: 1, width: 1080, height: 1920, fps: 30,
      duration: this.duration, background: "#06202f",
      characters: {}, actors: [], props: this.props, layers: this.layers,
      ...(this.baseCamera ? { camera: this.baseCamera } : {}),
      script: this.script, tracks: this.tracks,
    };
  }
}


const STATUS = { 1: { who: "b", text: "ENVENENADO", color: "#2ea85e", icon: "poison" },
  2: { who: "a", text: "ATORDOADO", color: "#e3a81c", icon: "stun" },
  4: { who: "b", text: "PRESO", color: "#2e9ee8", icon: "chain" },
  5: { who: "a", text: "FERVENDO", color: "#e8542e", icon: "flame" },
  7: { who: "b", text: "PRESO", color: "#2e9ee8", icon: "chain" },
  9: { who: "a", text: "SANGRANDO", color: "#c62f3b", icon: "drop" } };
const NATIVE = { 0: ["splash", "bubbles"], 1: ["impact", "bubbles"], 2: ["impact", "splash"],
  3: ["shockwave", "debris"], 4: ["shockwave", "bubbles"], 5: ["fire", "sparks"],
  6: ["splash", "debris"], 7: ["shockwave", "bubbles"], 8: ["splash", "bubbles"],
  9: ["impact", "sparks"], 10: ["sparkle", "confetti"], 11: ["sparkle", "confetti"] };
function nativeFx(sc, idx, imp, atk, hx = null, hy = 880) {
  const [nat, part] = NATIVE[idx], vx = hx ?? (atk === "a" ? 700 : 380);
  const color = atk === "a" ? JOR.fx : LEV.fx, hit = ATTACK[idx]?.hit;
  sc.fx(imp, nat, vx, hy, color, color, nat === "fire" ? 0.8 : 1.0, 1.1);
  if (hit) sc.fx(imp + 0.12, "burst", vx, hy - 20, "#ffffff", color, 0.9, 0.8);
  else sc.fx(Math.max(0.6, imp - 0.9), "sparkle", atk === "a" ? 340 : 740, 760, color, "#ffffff", 1.05, 1.1);
  sc.fx(Math.max(0.6, imp - 0.9), nat === "splash" ? "shockwave" : "splash", atk === "a" ? 340 : 740, 1080, color, "#ffffff", 0.95, 1.0);
  sc.particles(Math.max(0.4, imp - 0.5), part, vx, hy + 70, [color, "#bfeaff"], 1.6, 20, { burst: 7, scale: 0.9 });
  if (hit) sc.particles(imp, "debris", vx, hy, [color, "#ffffff"], 1.1, 26, { burst: 8, scale: 0.85 }); // v6.2 impacto convincente
}
// Poses base de batalha: cabeças encarando-se, corpo em S p/ dentro da água.
// v6.2 viagem: os dois deslizam juntos pelo cenario (drift igual preserva
// mordida/contato; fundo em parallax faz parecer travessia), zero nas bordas
// do shot (continuidade) e ondulacao em tempo absoluto (fase sem salto).
const driftAt = (t, dur, on = true) => on
  ? [16 * Math.sin(Math.PI * clamp(t / dur, 0, 1)), 8 * Math.sin(2 * Math.PI * clamp(t / dur, 0, 1))]
  : [0, 0]; // v6.3: viagem de verdade vem das chaves de cada shot (nivel Thor)
const jorPose = (keys, opts = {}) => (t) => {
  const dur = keys[keys.length - 1][0];
  const [kx, ky, tilt, jaw] = headKeys(keys)(t);
  const [dx, dy] = driftAt(t, dur, opts.drift !== false);
  const head = [kx + dx, ky + dy];
  return { head, tilt, jaw, tongue: opts.tongue ? opts.tongue(t) : 0,
    alpha: opts.alpha ? opts.alpha(t) : 1,
    squash: opts.squash ? opts.squash(t) : 0, headCam: opts.headCam ? opts.headCam(t) : 0,
    points: opts.points ? opts.points(t, head) : swimPoints(head, 1, absT(t), 0.92, { sway: 1.35, ...opts.swim }) };
};
const levPose = (keys, opts = {}) => (t) => {
  const dur = keys[keys.length - 1][0];
  const [kx, ky, tilt, jaw] = headKeys(keys)(t);
  const [dx, dy] = driftAt(t, dur, opts.drift !== false);
  const head = [kx + dx, ky + dy];
  return { head, tilt, jaw, alpha: opts.alpha ? opts.alpha(t) : 1,
    squash: opts.squash ? opts.squash(t) : 0, headCam: opts.headCam ? opts.headCam(t) : 0,
    points: opts.points ? opts.points(t, head) : swimPoints(head, -1, absT(t), 1.0, { phase: 2.1, sway: 1.35, ...opts.swim }) };
};
const JOR_BASE = [[0, 320, 840, 4, 0.08], [5, 320, 824, 6, 0.08]];
const LEV_BASE = [[0, 760, 840, 4, 0.08], [5, 760, 824, 6, 0.08]];
const battle = (dur, { bg = "storm", meter, big, fala, ships = true, t0 = 0, shipFade = false } = {}) => {
  T0 = t0;
  const sc = new Scene(dur, null);
  sc.parallaxSea(bg);
  if (ships) sc.ships([[90, 660, 0.82, 0], [990, 676, 0.68, 2.4], [540, 630, 0.44, 4.2]], 6, shipFade);
  // v6.1 base do mar: plano de superfície com profundidade atrás dos corpos
  // (sombra/reflexo/espuma sob as serpentes) + espuma na frente da base.
  // v6.2: superficie mais larga/translucida fundida no plano em perspectiva
  // (sem disco/chao flutuando sob as serpentes)
  sc.prop("seabase", seaSurfaceArt(bg), { x: 540, y: 1185, z: 14, anim: {
    x: (t) => 540 + Math.sin(absT(t) * 0.9) * 14,
    y: (t) => 1185 + Math.sin(absT(t) * 1.3 + 1) * 8,
    scale: (t) => 1.17 + 0.02 * Math.sin(absT(t) * 1.6),
    opacity: () => 0.42 } });
  sc.prop("waterfg", waterFG(1060), { x: -243, y: -432, z: 42, scale: 1.45, anim: {
    x: (t) => -243 - 96 * Math.sin(Math.PI * clamp(t / dur, 0, 1)),
    y: (t) => -432 + 9 * Math.sin(absT(t) * 1.4) } });
  sc.prop("seafoamfront", seaFoamFrontArt(), { x: 540, y: 1372, z: 44, opacity: 0.9, anim: {
    x: (t) => 540 + Math.sin(absT(t) * 1.15 + 2) * 26,
    y: (t) => 1372 + Math.sin(absT(t) * 1.7) * 10 } });
  if (big) sc.big(big, "#ffd23f", 302);
  sc.caption(fala);
  return sc;
};
const addPair = (sc, jorCfg, levCfg) => {
  sc.serpent({ id: "lev", species: "lev", dir: -1, z: 20, scale: 1.02, ...levCfg });
  sc.serpent({ id: "jor", species: "jor", dir: 1, z: 26, scale: 0.95, ...jorCfg });
  return sc;
};

// ---------- 00a ROLETA DUPLA (v6.1, ordem Daniel)
// Cima AMARELA com CAVEIRA, baixo PRETA com ANKH (símbolo da vida, sem
// suástica); nomes de VÁRIOS deuses/criaturas nas duas rodas (arte/pool
// genéricos de batalhas-assets/comum/vs-card.mjs, copiado p/ o projeto).
// Para PRIMEIRO a de cima (1,55s: "No time amarelo vai ter Jörmungandr!"),
// depois a de baixo parando DEVAGAR (desaceleração longa até 3,15s:
// "Time preto vai ter Leviatã!"); cartão diagonal entra em 4,05s
// (VS_CARD_CFG.cardAt). Serpentes fantasma ao lado da sua roda acendem
// quando ela para. 74s/15 shots mantidos.
const STOP_A = 1.55, STOP_B = 3.15;
function shot00a(fala) {
  const sc = new Scene(5, null);
  const [segA, segB] = rouletteSegments("JÖRMUNGANDR", "LEVIATÃ", { seed: 7 });
  sc.prop("bgpar", rouletteBG(), { x: -243, y: -432, z: 0, scale: 1.45, anim: {
    x: (t) => -243 - 18 * Math.sin(t * 0.8) } });
  sc.hud("title", rouletteTitleArt(), 540, 188, {
    scale: (t) => 0.9 + 0.1 * ramp(t, 0, 0.5) + 0.02 * Math.sin(t * 5),
    opacity: (t) => 1 - ramp(t, 3.88, 4.08) }, 90);
  // giro com desaceleração: vencedor alinhado no ponteiro (topo) ao parar;
  // a de baixo gira mais voltas com expoente maior = para DEVAGAR no fim.
  const spin = (winnerIndex, stop, turns, expo) => {
    const final = -winnerIndex * 36;
    return (t) => t >= stop
      ? final + 3.5 * Math.sin(Math.min(1, (t - stop) / 0.5) * Math.PI) * (1 - ramp(t, stop, stop + 0.65))
      : final - turns * 360 * Math.pow(1 - clamp(t / stop, 0, 1), expo);
  };
  const wheels = [
    { id: "wheelA", seg: segA, theme: "yellow", x: 395, y: 688, stop: STOP_A, turns: 3, expo: 3 },
    { id: "wheelB", seg: segB, theme: "black", x: 685, y: 1292, stop: STOP_B, turns: 4, expo: 4.5 },
  ];
  for (const w of wheels) {
    sc.prop(w.id, doubleWheelArt(w.seg.names, w.theme), { x: w.x, y: w.y, z: 30, anim: {
      rotation: spin(w.seg.winnerIndex, w.stop, w.turns, w.expo),
      scale: (t) => 0.9 + 0.05 * ramp(t, 0, 0.5) + 0.04 * pulse(t, w.stop, w.stop + 0.18, w.stop + 0.55, w.stop + 0.95) } });
    // caveira/ankh ERETOS no centro (não giram com a roda)
    sc.prop(w.id + "Center", w.theme === "yellow" ? skullArt(0.98) : ankhArt(0.88),
      { x: w.x, y: w.y, z: 32, anim: {
        scale: (t) => 0.93 + 0.1 * pulse(t, w.stop, w.stop + 0.2, w.stop + 0.6, w.stop + 1.0),
        rotation: (t) => 3 * Math.sin(t * 2.2 + (w.theme === "yellow" ? 0 : 2)) } });
    sc.prop(w.id + "Pointer", pointerArt(), { x: w.x, y: w.y - 322, z: 42, anim: {
      rotation: (t) => t < w.stop ? Math.sin(t * 24) * 8 * Math.pow(1 - t / w.stop, 1.5) : 0,
      scale: (t) => 0.85 + 0.18 * pulse(t, w.stop, w.stop + 0.16, w.stop + 0.5, w.stop + 0.85) } });
  }
  // serpentes fantasma ao lado da sua roda; acendem quando ela para
  sc.serpent({ id: "jor", species: "jor", dir: 1, z: 44, scale: 0.58, pose: (t) => {
    const on = ramp(t, STOP_A, STOP_A + 0.3);
    return { head: [872 - 46 * pulse(t, STOP_A, STOP_A + 0.3, STOP_A + 0.9, STOP_A + 1.4), 648 + osc(t, 2.6) * 20], tilt: 16, alpha: 0.16 + 0.84 * on,
      squash: pulse(t, STOP_A - 0.45, STOP_A - 0.1, STOP_A + 0.05, STOP_A + 0.3),
      headCam: pulse(t, STOP_A + 0.1, STOP_A + 0.4, STOP_A + 0.95, STOP_A + 1.35),
      jaw: 0.15 + 0.65 * pulse(t, STOP_A + 0.15, STOP_A + 0.4, STOP_A + 0.95, STOP_A + 1.3),
      tongue: pulse(t, STOP_A + 0.3, STOP_A + 0.45, STOP_A + 0.95, STOP_A + 1.15),
      points: coilPoints([882, 818], 124, 98, t, { turns: 1.35, start: -0.7 }) }; } });
  sc.serpent({ id: "lev", species: "lev", dir: 1, z: 44, scale: 0.6, pose: (t) => {
    const on = ramp(t, STOP_B, STOP_B + 0.3);
    return { head: [212 + 46 * pulse(t, STOP_B, STOP_B + 0.3, STOP_B + 0.65, STOP_B + 0.95), 1242 + osc(t, 2.6, 2) * 20], tilt: 16, alpha: 0.16 + 0.84 * on,
      squash: pulse(t, STOP_B - 0.5, STOP_B - 0.12, STOP_B + 0.05, STOP_B + 0.3),
      headCam: pulse(t, STOP_B + 0.1, STOP_B + 0.4, STOP_B + 0.7, STOP_B + 1.0),
      jaw: 0.15 + 0.65 * pulse(t, STOP_B + 0.15, STOP_B + 0.4, STOP_B + 0.7, STOP_B + 0.95),
      points: coilPoints([232, 1452], 140, 106, t, { turns: 1.35, start: -0.7 }) }; } });
  sc.hud("bannera", teamBannerArt("JÖRMUNGANDR NO TIME AMARELO", "a", 640), 360, 1012,
    { opacity: (t) => ramp(t, STOP_A + 0.08, STOP_A + 0.38) * (1 - ramp(t, 3.9, 4.1)),
      scale: (t) => 0.8 + 0.2 * ramp(t, STOP_A + 0.08, STOP_A + 0.48) }, 90);
  sc.hud("bannerb", teamBannerArt("LEVIATÃ NO TIME PRETO", "b", 760), 580, 1646,
    { opacity: (t) => ramp(t, STOP_B + 0.08, STOP_B + 0.38) * (1 - ramp(t, 3.9, 4.1)),
      scale: (t) => 0.8 + 0.2 * ramp(t, STOP_B + 0.08, STOP_B + 0.48) }, 90);
  // gancho + comemoração em cada parada (a 2ª maior, com confete)
  sc.fx(0.3, "burst", 540, 940, "#ffd23f", "#ffffff", 1.5, 0.6).shake(0.3, 10, 0.35);
  sc.fx(STOP_A, "burst", 148, 438, "#ffd23f", "#ffffff", 1.15, 0.7).shake(STOP_A, 14, 0.4);
  sc.fx(STOP_A + 0.1, "sparkle", 852, 700, JOR.fx, "#bfeaff", 1.1, 0.9);
  sc.fx(STOP_B, "burst", 934, 1052, "#ffd23f", "#ffffff", 1.35, 0.85).shake(STOP_B, 18, 0.5);
  sc.fx(STOP_B + 0.1, "sparkle", 232, 1300, LEV.fx, "#bfeaff", 1.1, 0.9);
  sc.particles(STOP_B, "confetti", 540, 760, ["#ffd23f", "#ffffff", "#16161c"], 1.5, 60, { burst: 18, scale: 1.1 });
  // câmera: punch-in de gancho + órbita leve entre as rodas, sem cortar
  sc.script.push({ at: 0, action: "camera", x: 505, y: 935, zoom: 0.96, duration: 0.05, rotation: -1.8 });
  sc.camKeys.push({ at: 0, zoom: 0.96, duration: 0.05, x: 505, y: 935 });
  sc.camera(0.4, 0.9, 1.1, 520, 945).camera(STOP_A, 0.96, 1.1, 500, 900)
    .camera(STOP_B, 0.93, 0.75, 570, 1010).camera(3.92, 0.82, 0.55, 560, 960);
  // legendas em 3 tempos, sincronizadas com as paradas (áudio depois)
  sc.hud("caption", captionArt("Quem vai batalhar hoje?"), 540, 1796,
    { opacity: (t) => pulse(t, 0.25, 0.37, STOP_A - 0.14, STOP_A - 0.02) }, 96);
  sc.hud("caption2", captionArt("No time amarelo vai ter Jörmungandr!"), 540, 1796,
    { opacity: (t) => pulse(t, STOP_A + 0.05, STOP_A + 0.2, STOP_B - 0.16, STOP_B - 0.04) }, 96);
  sc.hud("caption3", captionArt("Time preto vai ter Leviatã!"), 540, 1796,
    { opacity: (t) => pulse(t, STOP_B + 0.05, STOP_B + 0.2, 3.92, 4.04) }, 96);
  return sc;
}
// ---------- 00b/00c apresentação individual
function presentation(fala, species) {
  T0 = species === "jor" ? 5 : 7.5;
  const jor = species === "jor";
  const pal = jor ? JOR : LEV;
  const sc = new Scene(2.5, null);
  sc.prop("bgpar", presentationBG(pal, jor ? "#063f38" : "#4a0f18"), { x: -335, y: -595, z: 0, scale: 1.62,
    anim: { x: (t) => -335 - 22 * Math.sin(Math.PI * clamp(t / 2.5, 0, 1)) } });
  sc.prop("preswave", spiralWaveArt(pal.fx), { x: 540, y: 920, z: 12, scale: 1.5, opacity: 0.5, anim: {
    rotation: (t) => (jor ? 1 : -1) * 70 * ramp(t, 0, 2.5),
    scale: (t) => 1.35 + 0.3 * Math.sin(t * 2.6),
    opacity: (t) => 0.28 + 0.3 * pulse(t, 0.2, 0.7, 2.0, 2.5) } });
  sc.prop("waterfg", waterFG(1120), { x: -243, y: -432, z: 42, scale: 1.45 });
  sc.prop("name", bigTextArt(pal.name, "#ffd23f"), { x: 540, y: 238, z: 92, anim: { scale: (t) => 0.85 + 0.15 * ramp(t, 0, 0.5) } });
  sc.prop("sub", pillArt(jor ? "A SERPENTE QUE ABRAÇA O MUNDO" : "O TERROR QUE DORME NO ABISMO", "#0b1020"),
    { x: 540, y: 366, z: 92, opacity: 0, anim: { opacity: (t) => ramp(t, 0.4, 0.8) } });
  sc.hud("teambanner", teamBannerArt(jor ? "TIME AMARELO" : "TIME PRETO", jor ? "a" : "b", 560), 540, 496,
    { opacity: (t) => ramp(t, 0.75, 1.1), scale: (t) => 0.85 + 0.15 * ramp(t, 0.75, 1.15) }, 92);
  sc.serpent({ id: species, species, dir: jor ? 1 : -1, z: 30, scale: jor ? 1.12 : 1.18, pose: (t) => {
    const roar = pulse(t, 1.05, 1.35, 1.9, 2.3);
    const head = [(jor ? 716 : 364) + Math.sin(t * 2.3) * 74 * (jor ? 1 : -1) + (jor ? -34 : 34) * roar,
      706 + osc(t, 2.6) * 22 - 34 * roar];
    return { head, tilt: 14 + 12 * roar, jaw: 0.15 + 0.75 * pulse(t, 1.1, 1.35, 1.85, 2.15),
      tongue: jor ? pulse(t, 0.7, 0.85, 1.25, 1.45) : 0,
      squash: pulse(t, 0.55, 0.95, 1.1, 1.4), headCam: roar,
      points: coilPoints([540, 920], 305 + 20 * Math.sin(t * 3.1), 225 + 14 * Math.cos(t * 2.7), absT(t),
        { turns: 1.55, start: (jor ? -0.7 : Math.PI + 0.7) + (jor ? 1 : -1) * t * 0.55, dirSign: jor ? 1 : -1 }) };
  } });
  sc.prop("bars", powerBarsArt(jor
    ? [["ANÉIS", 96], ["VENENO", 92], ["TAMANHO", 100]]
    : [["MANDÍBULA", 98], ["BLINDAGEM", 95], ["HÁLITO", 94]], pal),
    { x: 540, y: 1406, z: 92, opacity: 0, anim: { opacity: (t) => ramp(t, 0.7, 1.1), y: (t) => 1406 + 70 * (1 - ramp(t, 0.7, 1.15)) } });
  sc.fx(1.35, "burst", jor ? 920 : 160, 640, pal.fx, "#ffffff", 0.9, 0.6);
  sc.fx(1.2, "sparkle", 540, 700, pal.fx, "#ffffff", 0.9, 1.0); // r3: sem splash-coroa sob a serpente
  sc.particles(0.7, "bubbles", 540, 1150, [pal.fx, "#bfeaff"], 1.7, 40, { burst: 10, scale: 0.95 });
  sc.camera(0, jor ? 0.82 : 0.88, 0.5, 540, 960).camera(0.55, 1.0, 0.75, 540, 955);
  if (jor) sc.camera(1.7, 0.88, 0.8, 540, 960);
  else { const st = orbitState(10, 0, 2.7, 540); sc.camera(1.7, st.zoom, 0.8, st.x, st.y, st.rotation); } // v6.3 pousa na orbita do shot01
  sc.caption(fala);
  return sc;
}

// ---------- batalha 01-12
function shot01(fala, dur) {
  // v6.3: mergulho de antecipacao -> brecham viajando em arco um pro outro,
  // rugido cabeca-pra-camera no impacto, recuo grande e pouso nas bases.
  const sc = battle(dur, { meter: 20, big: "ONDAS COLOSSAIS!", fala, t0: 10 });
  sc.prop("wavewall", waveWallArt(), { x: 300, y: 1260, z: 8, scale: 1.35, opacity: 0.95, anim: {
    y: (t) => 1260 - 340 * ramp(t, 1.2, 2.8), x: (t) => 300 + Math.sin(t * 1.4) * 20 } });
  sc.prop("wavewall2", waveWallArt(), { x: 790, y: 1300, z: 8, scale: 1.2, opacity: 0.9, anim: {
    y: (t) => 1300 - 320 * ramp(t, 1.5, 3.1), x: (t) => 790 + Math.cos(t * 1.2) * 18 } });
  addPair(sc,
    { pose: jorPose([[0, 215, 1240, 18, 0.1], [0.75, 228, 1268, 10, 0.25], [1.5, 362, 762, 20, 0.7],
        [2.7, 448, 702, 24, 0.85], [3.6, 348, 905, 8, 0.2], [5, 320, 824, 6, 0.1]],
      { tongue: (t) => pulse(t, 3.8, 4.0, 4.5, 4.7),
        squash: (t) => pulse(t, 0.3, 0.75, 1.05, 1.4) - 0.8 * pulse(t, 1.15, 1.5, 2.2, 2.7),
        headCam: (t) => pulse(t, 2.3, 2.7, 3.2, 3.7) }) },
    { pose: levPose([[0, 872, 1252, 18, 0.1], [0.85, 858, 1270, 10, 0.25], [1.65, 714, 748, 20, 0.75],
        [2.7, 638, 698, 24, 0.9], [3.7, 736, 908, 8, 0.2], [5, 760, 824, 6, 0.1]],
      { squash: (t) => pulse(t, 0.4, 0.85, 1.2, 1.55) - 0.8 * pulse(t, 1.3, 1.65, 2.2, 2.7),
        headCam: (t) => pulse(t, 2.3, 2.7, 3.2, 3.7) }) });
  for (const [id, x] of [["foamJ", 360], ["foamL", 714]])
    sc.prop(id, foamArt(), { x, y: 1080, z: 44, opacity: 0, anim: {
      opacity: (t) => 0.78 * pulse(t, 0.9, 1.5, 3.0, 4.0), scale: (t) => 0.5 + 0.65 * ramp(t, 0.9, 2.6) } });
  sc.shake(2.7, 14, 0.45);
  sc.camSeq(2.7, 540); sc.hudGame(0, 2.7, "a"); nativeFx(sc, 0, 2.7, "a", 540, 830); sc.impactWaves(2.7, 540, 920, JOR.fx, 1);
  return sc;
}
function shot02(fala, dur) {
  // v6.3: antecipacao recuo+squash+lean -> bote atravessando o cenario ->
  // knockback grande do Leviata, que mergulha, viaja por baixo e reemerge;
  // Jormungandr recua em loop por baixo. Veneno no contato.
  const sc = battle(dur, { meter: 35, big: "MORDIDA VENENOSA!", fala, t0: 15 });
  sc.prop("darkwater", darkWaterArt(), { x: 720, y: 1300, z: 43, opacity: 0, anim: {
    opacity: (t) => 0.95 * ramp(t, 1.7, 3.0), scale: (t) => 0.5 + 0.7 * ramp(t, 1.7, 3.4) } });
  addPair(sc,
    { pose: jorPose([[0, 320, 824, 6, 0.1], [0.85, 212, 698, 22, 0.95], [1.28, 238, 726, 20, 1.0],
        [1.72, 520, 870, -4, 0.05], [2.15, 452, 842, 0, 0.35], [3.0, 255, 1038, -16, 0.3],
        [4.1, 285, 902, 10, 0.2], [5, 320, 824, 6, 0.1]],
      { tongue: (t) => pulse(t, 0.25, 0.4, 0.8, 0.95),
        squash: (t) => pulse(t, 0.4, 0.85, 1.28, 1.5) - 0.9 * pulse(t, 1.35, 1.58, 1.78, 2.05),
        headCam: (t) => pulse(t, 1.3, 1.58, 1.95, 2.3) }) },
    { pose: levPose([[0, 760, 824, 6, 0.1], [1.3, 802, 788, 14, 0.35], [1.72, 772, 826, 6, 0.2],
        [2.05, 888, 718, -24, 0.85], [2.45, 860, 792, -10, 0.6], [3.3, 702, 1058, -14, 0.3],
        [4.3, 726, 902, 10, 0.15], [5, 760, 824, 6, 0.1]],
      { squash: (t) => 0.8 * pulse(t, 0.8, 1.3, 1.6, 1.85) - 0.7 * pulse(t, 1.8, 2.05, 2.4, 2.8) }) });
  sc.prop("venom", cloudArt(JOR.venom, 0.42), { x: 692, y: 940, z: 48, opacity: 0, anim: {
    opacity: (t) => pulse(t, 1.65, 1.95, 3.6, 4.6), scale: (t) => 0.38 + 0.66 * ramp(t, 1.65, 3.2), y: (t) => 940 + 190 * ramp(t, 1.8, 4.2) } });
  sc.particles(1.72, "bubbles", 692, 990, [JOR.venom, "#d8ffe9"], 2.4, 22, { burst: 8, scale: 0.85 });
  sc.fx(1.72, "impact", 682, 885, JOR.fx, "#d8ffe9", 1.7, 0.65).shake(1.72, 22, 0.5);
  sc.camSeq(1.72, 640); sc.hudGame(1, 1.72, "a", 740, 840); nativeFx(sc, 1, 1.72, "a", 682, 885); sc.impactWaves(1.72, 682, 920, JOR.fx, 1);
  return sc;
}
function shot03(fala, dur) {
  // v6.3: Leviata sobe em antecipacao e bota atravessando; Jormungandr
  // mergulha desviando por baixo; SEGUNDA mordida de raspao; volta viajando.
  const sc = battle(dur, { meter: 50, big: "MANDÍBULA DE PESADELO!", fala, t0: 20 });
  addPair(sc,
    { pose: jorPose([[0, 320, 824, 6, 0.1], [1.5, 332, 848, 8, 0.35], [2.1, 215, 1078, -20, 0.4],
        [2.9, 252, 928, -6, 0.3], [3.65, 298, 1012, -12, 0.35], [4.4, 314, 878, 6, 0.15], [5, 320, 824, 6, 0.1]],
      { tongue: (t) => pulse(t, 2.4, 2.55, 3.0, 3.2),
        squash: (t) => -0.8 * pulse(t, 1.6, 2.0, 2.3, 2.7) + 0.7 * pulse(t, 3.1, 3.5, 3.7, 4.0),
        headCam: (t) => pulse(t, 2.2, 2.6, 3.1, 3.5) }) },
    { scale: 1.13, pose: levPose([[0, 764, 824, 6, 0.1], [0.9, 852, 688, 24, 1.0], [1.55, 862, 702, 24, 1.0],
        [2.1, 505, 875, -6, 0.03], [2.5, 548, 842, 0, 0.5], [3.35, 628, 798, 14, 0.95],
        [3.65, 518, 855, -4, 0.05], [4.4, 722, 882, 4, 0.3], [5, 764, 824, 6, 0.1]],
      { squash: (t) => pulse(t, 0.45, 0.9, 1.55, 1.8) - 0.9 * pulse(t, 1.65, 1.95, 2.2, 2.5)
          + 0.8 * pulse(t, 2.9, 3.35, 3.5, 3.7) - 0.7 * pulse(t, 3.5, 3.65, 3.85, 4.1),
        headCam: (t) => pulse(t, 1.6, 1.95, 2.35, 2.7) }) });
  sc.prop("foamBite", foamArt(), { x: 360, y: 1080, z: 44, opacity: 0, anim: {
    opacity: (t) => pulse(t, 2.0, 2.3, 3.4, 4.3), scale: (t) => 0.65 + 0.9 * ramp(t, 2.0, 3.2) } });
  sc.fx(2.1, "impact", 365, 905, LEV.fx, "#ffffff", 1.8, 0.65).fx(2.1, "burst", 365, 925, LEV.fx, "#bfe8ff", 1.6, 0.7).shake(2.1, 24, 0.55);
  sc.fx(3.65, "burst", 385, 890, LEV.fx, "#ffffff", 1.3, 0.6).shake(3.65, 13, 0.4);
  sc.camSeq(2.1, 430); sc.hudGame(2, 2.1, "b", 280, 1000); nativeFx(sc, 2, 2.1, "b", 385, 900); sc.impactWaves(2.1, 420, 940, LEV.fx, -1);
  return sc;
}
function shot04(fala, dur) {
  // v6.3: cantos opostos em antecipacao -> carga colidindo no centro ->
  // knockback pros cantos baixos -> circulam (uma por cima, outra por
  // baixo) -> segunda carga -> knockback -> pouso. Sem explosao conjunta.
  const sc = battle(dur, { meter: 65, big: "COLISÃO DE CONTINENTES!", fala, t0: 25 });
  sc.prop("wavewall", waveWallArt(), { x: 540, y: 1420, z: 8, scale: 1.25, anim: {
    y: (t) => 1420 - 430 * ramp(t, 2.0, 3.4) + 120 * ramp(t, 6.4, 7.8) } });
  addPair(sc,
    { pose: jorPose([[0, 320, 824, 6, 0.1], [1.0, 215, 695, 22, 0.7], [1.75, 242, 722, 20, 0.85],
        [2.2, 470, 850, 0, 0.25], [2.65, 298, 1012, -18, 0.5], [3.5, 362, 678, 20, 0.65],
        [4.25, 298, 705, 20, 0.8], [4.7, 475, 855, 0, 0.2], [5.2, 285, 988, -16, 0.45],
        [6.4, 300, 878, 8, 0.2], [8, 320, 824, 6, 0.1]],
      { squash: (t) => pulse(t, 0.5, 1.0, 1.75, 1.95) - 0.9 * pulse(t, 1.85, 2.1, 2.35, 2.65)
          + pulse(t, 3.7, 4.25, 4.45, 4.65) - 0.9 * pulse(t, 4.5, 4.65, 4.85, 5.15),
        headCam: (t) => pulse(t, 1.8, 2.15, 2.5, 2.9) + pulse(t, 4.35, 4.65, 5.0, 5.4) }) },
    { pose: levPose([[0, 764, 824, 6, 0.1], [1.0, 868, 695, 22, 0.75], [1.75, 843, 722, 20, 0.9],
        [2.2, 615, 850, 0, 0.3], [2.65, 792, 1015, -18, 0.55], [3.5, 702, 1012, -14, 0.4],
        [4.25, 792, 708, 20, 0.85], [4.7, 610, 855, 0, 0.25], [5.2, 802, 982, -16, 0.5],
        [6.4, 786, 875, 8, 0.2], [8, 760, 824, 6, 0.1]],
      { squash: (t) => pulse(t, 0.5, 1.0, 1.75, 1.95) - 0.9 * pulse(t, 1.85, 2.1, 2.35, 2.65)
          + pulse(t, 3.7, 4.25, 4.45, 4.65) - 0.9 * pulse(t, 4.5, 4.65, 4.85, 5.15),
        headCam: (t) => pulse(t, 1.8, 2.15, 2.5, 2.9) + pulse(t, 4.35, 4.65, 5.0, 5.4) }) });
  for (const at of [2.2, 4.7]) {
    sc.fx(at, "shockwave", 540, 920, "#bfe8ff", "#ffffff", 1.55, 0.9)
      .fx(at, "burst", 540, 860, JOR.fx, LEV.fx, 1.55, 0.75).shake(at, 27, 0.6);
    sc.prop(at < 3 ? "foamA" : "foamB", foamArt(), { x: 540, y: 1100, z: 44, opacity: 0, anim: {
      opacity: (t) => pulse(t, at, at + 0.3, at + 1.4, at + 2.2), scale: (t) => 0.75 + 1.2 * ramp(t, at, at + 1.4) } });
  }
  sc.camSeq([2.2, 4.7], 540); sc.hudGame(3, 2.2, "a", 615, 850); nativeFx(sc, 3, 2.2, "a", 540, 860); sc.impactWaves(2.3, 540, 910, JOR.fx, 1); sc.impactWaves(4.6, 540, 910, LEV.fx, -1);
  return sc;
}
const coilAroundLev = (t, head, k, rx = 262, ry = 208) =>
  blendPoints(swimPoints(head, 1, absT(t), 0.92), coilPoints([724, 1078], rx, ry, absT(t), { turns: 1.75, start: -0.9, sink: 90 }), k);
const coilSegZ = (i, pt) => (pt[1] < 1078 ? 15 : 34); // arco de trás atrás do Leviatã, da frente na frente
function shot05(fala, dur) {
  // v6.3: a cabeca VIAJA ao redor do Leviata (por cima, atras, lado, baixo)
  // enquanto os aneis fecham; aperto com pulso de raio; Leviata se debate
  // viajando e mordendo o anel. Endpoints encadeados com 04/06.
  const sc = battle(dur, { meter: 72, big: "ANÉIS DO MUNDO!", fala, t0: 33 });
  const squeeze = (t) => pulse(t, 2.6, 2.85, 3.3, 3.8) + 0.75 * pulse(t, 4.2, 4.45, 4.9, 5.4);
  addPair(sc,
    { segZ: coilSegZ, pose: jorPose([[0, 320, 824, 6, 0.1], [0.9, 472, 638, 24, 0.5], [1.7, 702, 622, 20, 0.6],
        [2.4, 838, 802, 6, 0.55], [2.85, 758, 952, -12, 0.4], [3.7, 618, 758, 14, 0.5],
        [4.6, 518, 698, 20, 0.45], [5.5, 486, 720, 18, 0.35]],
      { points: (t, head) => coilAroundLev(t, head, ramp(t, 0.6, 2.6), 252 - 40 * squeeze(t), 202 - 32 * squeeze(t)),
        tongue: (t) => pulse(t, 3.4, 3.55, 4.0, 4.2),
        squash: (t) => -0.7 * pulse(t, 0.5, 0.9, 1.6, 2.0) + 0.8 * squeeze(t),
        headCam: (t) => pulse(t, 4.3, 4.6, 5.1, 5.45) }) },
    { pose: (t) => {
        const [kx, ky, tilt, jaw] = headKeys([[0, 760, 824, 8, 0.2], [1.2, 698, 758, 16, 0.55],
          [2.0, 838, 888, -8, 0.7], [2.85, 742, 862, -14, 0.85], [3.6, 852, 788, 10, 0.6],
          [4.5, 718, 902, -10, 0.5], [5.5, 760, 836, 8, 0.2]])(t);
        const [dx, dy] = driftAt(t, dur);
        return { head: [kx + dx, ky + dy], tilt, jaw,
          squash: squeeze(t), headCam: pulse(t, 3.0, 3.35, 3.9, 4.3),
          points: swimPoints([kx + dx, ky + dy], -1, absT(t), 1.0, { phase: 2.1, sway: 1.7 }) };
      } });
  sc.fx(2.85, "burst", 724, 1010, JOR.fx, "#d8ffe9", 1.35, 0.7).shake(2.85, 15, 0.45);
  sc.camSeq(2.85, 700); sc.hudGame(4, 2.85, "a", 760, 880); nativeFx(sc, 4, 2.85, "a", 724, 950); sc.impactWaves(2.85, 700, 990, JOR.fx, 1);
  return sc;
}
function shot06(fala, dur) {
  // v6.3: Leviata inala subindo (antecipacao+squash), sopra varrendo a
  // cabeca; Jormungandr e soprada pra longe, viaja por baixo e volta.
  const sc = battle(dur, { meter: 80, big: "HÁLITO QUE FERVE O MAR!", fala, t0: 38.5 });
  sc.prop("darkwater", darkWaterArt(), { x: 540, y: 1310, z: 43, opacity: 0.8, anim: {
    opacity: (t) => 0.8 * (1 - ramp(t, 1.4, 3.2)) } });
  addPair(sc,
    { pose: jorPose([[0, 486, 720, 18, 0.35], [1.2, 452, 748, 10, 0.4], [1.9, 298, 932, -16, 0.55],
        [2.7, 215, 1048, -20, 0.4], [3.8, 422, 1088, -6, 0.3], [5, 320, 836, 4, 0.12]],
      { points: (t, head) => coilAroundLev(t, head, 1 - ramp(t, 1.25, 2.6)),
        squash: (t) => -0.8 * pulse(t, 1.5, 1.9, 2.4, 2.9) + 0.6 * pulse(t, 3.4, 3.8, 4.3, 4.8),
        headCam: (t) => pulse(t, 2.0, 2.4, 3.0, 3.5) }) },
    { pose: levPose([[0, 760, 836, 8, 0.2], [0.85, 838, 692, 26, 1.0], [1.25, 820, 722, 18, 1.0],
        [1.5, 738, 818, 0, 0.92], [2.4, 622, 948, -10, 0.85], [3.4, 705, 842, -4, 0.75],
        [4.4, 760, 832, 6, 0.2], [5, 760, 824, 6, 0.1]],
      { squash: (t) => pulse(t, 0.4, 0.85, 1.25, 1.45) - 0.7 * pulse(t, 1.45, 1.7, 2.6, 3.2),
        headCam: (t) => pulse(t, 1.25, 1.55, 2.2, 2.7) }) });
  sc.prop("steam", steamConeArt(-1), { x: 600, y: 845, z: 28, opacity: 0, rotation: 14, anim: {
    opacity: (t) => 0.9 * pulse(t, 1.35, 1.7, 3.4, 4.1), scale: (t) => 0.35 + 0.72 * ramp(t, 1.35, 2.1),
    x: (t) => 600 - 38 * ramp(t, 1.6, 3.2), y: (t) => 845 + 44 * ramp(t, 1.6, 3.2),
    rotation: (t) => 14 + 11 * ramp(t, 1.6, 3.2) } });
  sc.particles(1.5, "sparks", 450, 925, [LEV.breath, "#ffe873"], 2.2, 32, { burst: 10, scale: 0.9 });
  sc.prop("boilfoam", foamArt("#ffffff"), { x: 405, y: 1120, z: 45, opacity: 0, anim: {
    opacity: (t) => pulse(t, 1.8, 2.3, 4.2, 4.9), scale: (t) => 0.85 + 0.95 * ramp(t, 1.8, 3.6) } });
  sc.prop("vapor", cloudArt("#dff4ff", 0.4), { x: 405, y: 1020, z: 47, opacity: 0, anim: {
    opacity: (t) => pulse(t, 2.0, 2.6, 4.3, 5.0), y: (t) => 1040 - 260 * ramp(t, 2.0, 4.8), scale: (t) => 0.7 + 0.7 * ramp(t, 2.0, 4.4) } });
  sc.fx(1.5, "burst", 622, 842, LEV.breath, "#ffe873", 1.35, 0.7).shake(1.5, 14, 0.45);
  sc.camSeq(1.5, 560); sc.hudGame(5, 1.5, "b", 330, 960); nativeFx(sc, 5, 1.5, "b", 520, 890); sc.impactWaves(1.5, 500, 930, LEV.breath, -1);
  return sc;
}
function shot07(fala, dur) {
  // v6.3: CORRIDA cruzada pelo cenario inteiro (uma por baixo pra direita,
  // outra por cima pra esquerda), cruzam no centro gerando o rastro que
  // vira os navios, e voltam pelo caminho inverso. Endpoints encadeados.
  const sc = battle(dur, { meter: 86, big: "NAVIOS SOMEM NO RASTRO!", fala, ships: false, t0: 43.5 });
  const shipCfg = [[240, 760, 0.68, 0], [540, 790, 0.78, 1.6], [840, 754, 0.64, 3.1]];
  shipCfg.forEach(([x, y, s, ph], i) => {
    const hit = 1.5 + i * 0.65;
    sc.prop(`ship${i}`, shipArt(s), { x, y, z: 16, anim: {
      y: (t) => y + Math.sin(t * 2 + ph) * 14 + 240 * ramp(t, hit, hit + 1.1),
      rotation: (t) => Math.sin(t * 1.6 + ph) * 7 + 40 * ramp(t, hit, hit + 1.1),
      opacity: (t) => 1 - ramp(t, hit + 0.5, hit + 1.5) } });
  });
  sc.prop("wavewall", waveWallArt(), { x: 120, y: 1090, z: 12, scale: 1.05, anim: {
    x: (t) => 120 + 840 * ramp(t, 0.7, 4.2), y: (t) => 1090 - 80 * Math.sin(ramp(t, 0.7, 4.2) * Math.PI) } });
  addPair(sc,
    { pose: jorPose([[0, 320, 836, 4, 0.12], [1.2, 432, 1042, -12, 0.4], [2.4, 642, 988, -4, 0.55],
        [3.4, 818, 858, 10, 0.5], [4.3, 558, 758, 16, 0.4], [5, 320, 836, 6, 0.12]],
      { swim: { sway: 2.0 }, squash: (t) => -0.7 * pulse(t, 0.7, 1.2, 2.0, 2.6) + 0.6 * pulse(t, 3.9, 4.3, 4.7, 5.0),
        headCam: (t) => pulse(t, 2.1, 2.45, 3.0, 3.45) }) },
    { pose: levPose([[0, 760, 824, 6, 0.1], [1.2, 648, 698, 20, 0.5], [2.4, 442, 748, 12, 0.6],
        [3.4, 268, 882, 0, 0.5], [4.3, 532, 1012, -10, 0.4], [5, 760, 836, 6, 0.12]],
      { swim: { sway: 2.0 }, squash: (t) => -0.7 * pulse(t, 0.7, 1.2, 2.0, 2.6) + 0.6 * pulse(t, 3.9, 4.3, 4.7, 5.0),
        headCam: (t) => pulse(t, 2.1, 2.45, 3.0, 3.45) }) });
  sc.prop("wakefoam", foamArt(), { x: 540, y: 1130, z: 44, anim: {
    scale: (t) => 1.15 + 0.9 * ramp(t, 0.8, 4.0), opacity: (t) => 0.55 + 0.4 * ramp(t, 0.8, 2.0) } });
  sc.fx(2.4, "splash", 540, 905, "#bfe8ff", "#ffffff", 1.5, 0.9).shake(2.4, 15, 0.45);
  sc.camSeq(2.4, 540); sc.hudGame(6, 2.4, "b"); nativeFx(sc, 6, 2.4, "b", 540, 900); sc.impactWaves(2.4, 540, 1010, LEV.fx, -1);
  return sc;
}
function shot08(fala, dur) {
  // v6.3: volta ao redor viajando, aneis apertam MUITO (raio 272->178) com
  // pulso de aperto; Leviata se debate de lado a lado (envelope zero nas
  // bordas = continuidade) rugindo pra camera.
  const sc = battle(dur, { meter: 92, big: "APERTO SEM PIEDADE!", fala, t0: 48.5, shipFade: true });
  const squeeze = (t) => pulse(t, 2.6, 2.95, 3.5, 4.0) + 0.8 * pulse(t, 3.85, 4.1, 4.5, 4.9);
  addPair(sc,
    { segZ: coilSegZ, pose: jorPose([[0, 320, 836, 6, 0.12], [0.9, 522, 622, 24, 0.6], [1.6, 792, 698, 14, 0.6],
        [2.3, 848, 908, -6, 0.5], [2.95, 698, 982, -14, 0.65], [3.8, 538, 758, 16, 0.55],
        [4.5, 498, 692, 22, 0.6], [5, 494, 720, 18, 0.35]],
      { points: (t, head) => coilAroundLev(t, head, ramp(t, 0.15, 1.9),
          lerp(272, 178, ramp(t, 1.2, 2.95)) - 20 * squeeze(t), lerp(216, 146, ramp(t, 1.2, 2.95)) - 15 * squeeze(t)),
        tongue: (t) => pulse(t, 3.2, 3.35, 3.8, 4.0),
        squash: (t) => -0.7 * pulse(t, 0.45, 0.9, 1.5, 1.95) + 0.85 * squeeze(t),
        headCam: (t) => pulse(t, 2.65, 2.95, 3.5, 3.95) }) },
    { pose: (t) => {
        const k = ramp(t, 1.0, 2.9), env = pulse(t, 1.2, 2.2, 4.3, 5.0);
        const head = [760 + driftAt(t, dur)[0] + Math.sin(absT(t) * 9) * 54 * env,
          lerp(836, 892, k) + driftAt(t, dur)[1] + Math.sin(absT(t) * 7.3) * 25 * env];
        return { head, tilt: lerp(8, -18, k) + Math.sin(absT(t) * 9) * 7 * env,
          jaw: 0.3 + 0.55 * pulse(t, 2.7, 2.95, 3.5, 3.9) + 0.3 * pulse(t, 4.0, 4.25, 4.7, 5.0),
          squash: squeeze(t), headCam: pulse(t, 2.7, 3.0, 3.6, 4.05),
          points: swimPoints(head, -1, absT(t), 1.0, { phase: 2.1, drop: lerp(700, 500, k), sway: 0.9 }) };
      } });
  sc.fx(2.95, "stars", 760, 800, LEV.eye, "#ffffff", 1.15, 0.8)
    .fx(2.95, "burst", 698, 982, JOR.fx, "#d8ffe9", 1.3, 0.7).shake(2.95, 17, 0.5);
  sc.camSeq(2.95, 720); sc.hudGame(7, 2.95, "a", 760, 880); nativeFx(sc, 7, 2.95, "a", 724, 950); sc.impactWaves(2.95, 720, 990, JOR.fx, 1);
  return sc;
}
function shot09(fala, dur) {
  // v6.3: Leviata sobe em antecipacao, MERGULHA viajando por baixo da
  // Jormungandr pro fundo do abismo e EMERGE em diagonal rompendo os aneis,
  // rugindo pra camera; Jormungandr e jogada pra esquerda e circula de volta.
  const sc = battle(dur, { meter: 96, big: "O ABISMO É A CASA DELE!", fala, t0: 53.5 });
  addPair(sc,
    { segZ: coilSegZ, pose: jorPose([[0, 494, 720, 18, 0.35], [1.0, 452, 738, 12, 0.4],
        [1.9, 212, 655, 20, 0.55], [2.8, 205, 955, -14, 0.45], [3.95, 302, 758, 10, 0.5], [5, 320, 842, 0, 0.15]],
      { drift: false, points: (t, head) => coilAroundLev(t, head, 1 - ramp(t, 1.0, 2.6)),
        tongue: (t) => pulse(t, 2.2, 2.35, 2.9, 3.1),
        squash: (t) => -0.7 * pulse(t, 1.4, 1.9, 2.4, 2.9) + 0.7 * pulse(t, 3.6, 3.95, 4.4, 4.8),
        headCam: (t) => pulse(t, 1.65, 1.95, 2.5, 2.95) }) },
    { scale: 1.06, pose: (t) => {
        const [x, y, tilt, jaw] = headKeys([[0, 760, 892, -14, 0.3], [0.6, 808, 778, 16, 0.65],
          [1.5, 688, 1242, -38, 0.35], [2.2, 498, 1482, -20, 0.3], [2.9, 588, 1178, 8, 0.55],
          [3.5, 682, 918, 18, 0.85], [3.95, 726, 756, 20, 0.95], [5, 726, 756, 20, 0.2]])(t);
        return { head: [x, y], tilt, jaw, alpha: 1 - 0.78 * pulse(t, 1.65, 2.0, 2.7, 3.1), // silhueta no fundo do abismo
          squash: pulse(t, 0.15, 0.6, 0.9, 1.3) - 0.85 * pulse(t, 0.95, 1.4, 1.9, 2.4)
            - 0.85 * pulse(t, 2.9, 3.5, 3.95, 4.35),
          headCam: pulse(t, 3.6, 3.95, 4.5, 5.0),
          points: swimPoints([x, y], -1, absT(t), 1.06, { phase: 2.1, sway: 1.6 }) };
      } });
  sc.prop("divefoam", foamArt(), { x: 720, y: 1090, z: 44, opacity: 0, anim: {
    opacity: (t) => pulse(t, 0.8, 1.3, 2.2, 3.0), scale: (t) => 0.75 + 1.1 * ramp(t, 0.8, 2.4) } });
  sc.prop("emergefoam", foamArt(), { x: 726, y: 1090, z: 44, opacity: 0, anim: {
    opacity: (t) => pulse(t, 3.0, 3.6, 4.5, 5.0), scale: (t) => 0.65 + 1.3 * ramp(t, 3.0, 4.4) } });
  sc.prop("ring", ringArt(LEV.fx), { x: 726, y: 1100, z: 45, opacity: 0, anim: {
    opacity: (t) => 0.7 * pulse(t, 3.5, 3.85, 4.6, 5.0), scale: (t) => 0.35 + 0.85 * ramp(t, 3.5, 4.9) } });
  sc.fx(3.95, "burst", 726, 880, LEV.fx, "#ffffff", 1.55, 0.7).shake(3.95, 18, 0.5);
  sc.camSeq(3.95, 700); sc.hudGame(8, 3.95, "b", 320, 830); nativeFx(sc, 8, 3.95, "b", 726, 880); sc.impactWaves(3.95, 726, 940, LEV.fx, -1);
  return sc;
}
function shot10(fala, dur) {
  // v6.2 DECAPITACAO: mordida final fecha em 2,28s no pescoco, a cabeca
  // SEPARA em 2,42s (60,92s absolutos), tomba e cai pro fundo do abismo;
  // o corpo sem cabeca recua e desce devagar. Continua nos shots 11/12
  // pelas trajetorias absolutas DECAP_KEYS/STUMP_KEYS (sem salto no corte).
  const sc = battle(dur, { bg: "dark", meter: 100, big: "MORDIDA FINAL!", fala, t0: 58.5 });
  addDecapitation(sc, 58.5);
  addPair(sc,
    { pose: (t) => {
        const abs = absT(t);
        if (t < 2.28) {
          const [x, y, tilt, jaw] = headKeys([[0, 320, 842, 2, 0.15], [0.9, 438, 655, 22, 0.7],
            [1.6, 338, 788, 10, 0.5], [2.05, 336, 836, 4, 0.45], [2.28, 330, 860, 0, 0.4]])(t);
          return { head: [x, y], tilt, jaw, alphaHead: 1, alphaBody: 1,
            squash: pulse(t, 0.45, 0.9, 1.25, 1.65), headCam: pulse(t, 0.65, 0.95, 1.55, 1.95),
            points: swimPoints([x, y], 1, abs, 0.92, { sway: 1.4 }) };
        }
        const [x, y, tilt] = stumpAt(abs);
        return { head: [x, y], tilt, jaw: 0,
          alphaHead: 1 - ramp(t, 2.4, 2.48), alphaBody: bodyAlphaAt(abs),
          points: swimPoints([x, y], 1, abs, 0.92, { sway: 0.8 }) };
      } },
    { scale: 1.08, pose: levPose([[0, 726, 756, 20, 0.2], [0.85, 848, 660, 28, 1.0], [1.55, 838, 692, 26, 1.0],
        [2.05, 558, 886, -4, 1.0], [2.28, 510, 910, -8, 0.02], [2.55, 532, 878, -2, 0.45],
        [2.85, 504, 906, -8, 0.1], [3.4, 602, 818, 6, 0.35], [5, 700, 792, 16, 0.35]],
      { drift: false, squash: (t) => pulse(t, 0.4, 0.85, 1.55, 1.8) - 0.9 * pulse(t, 1.7, 2.0, 2.3, 2.6),
        headCam: (t) => pulse(t, 1.7, 2.05, 2.5, 2.9) }) });
  sc.hud("decaptext", bigTextArt("DECAPITOU!", "#ff4d6d"), 540, 478,
    { opacity: (t) => pulse(t, 2.48, 2.66, 4.3, 4.72),
      scale: (t) => 0.6 + 0.45 * ramp(t, 2.48, 2.78) }, 93);
  sc.fx(0.7, "stars", 372, 796, JOR.eye, "#ffffff", 0.9, 1.0).fx(0.7, "stars", 688, 706, LEV.eye, "#ffffff", 0.9, 1.0);
  sc.fx(2.28, "impact", 448, 922, LEV.fx, "#ffffff", 1.8, 0.75).fx(2.28, "burst", 448, 940, LEV.eye, "#ffd23f", 1.6, 0.8)
    .shake(2.28, 24, 0.6);
  sc.fx(2.42, "burst", 330, 880, "#c62f3b", "#ff8a8a", 1.5, 0.8).shake(2.42, 20, 0.55); // o corte
  sc.particles(2.42, "bubbles", 318, 920, ["#c62f3b", "#ff8a8a"], 2.3, 20, { burst: 8, scale: 0.75 });
  sc.particles(3.1, "bubbles", 326, 1160, ["#bfeaff", "#c62f3b"], 1.8, 16, { burst: 5, scale: 0.7 }); // rastro da cabeca caindo
  sc.prop("sinkfoam", foamArt(), { x: 320, y: 1120, z: 43, opacity: 0, anim: {
    opacity: (t) => 0.55 * pulse(t, 2.6, 3.2, 4.4, 5.0), scale: (t) => 0.55 + 0.65 * ramp(t, 2.6, 4.4) } });
  sc.camSeq(2.28, 470); sc.hudGame(9, 2.28, "b", 380, 880); nativeFx(sc, 9, 2.28, "b", 448, 922); sc.impactWaves(2.28, 480, 940, LEV.fx, -1);
  return sc;
}
// Corpo decapitado descendo devagar (shots 11/12, trajetoria absoluta).
const sinkingBodyPose = (t) => {
  const abs = absT(t), [x, y, tilt] = stumpAt(abs);
  return { head: [x, y], tilt, jaw: 0, alphaHead: 0, alphaBody: bodyAlphaAt(abs),
    points: swimPoints([x, y], 1, abs, 0.92, { sway: 0.5, drop: 620 }) };
};
// Leviata vencedor: mesma formula nos shots 11/12 (continuidade no corte).
const winnerHead = (abs) => [716 - 4 * ramp(abs, 68.5, 69.5),
  716 + osc(abs, 2.0, 1) * 14 - 14 * ramp(abs, 68.5, 70.0)];
const winnerCoil = (abs, head) => coilPoints(
  [700 - 2 * ramp(abs, 68.5, 70.0), 1080 - 28 * ramp(abs, 68.5, 70.5)],
  285 - 7 * ramp(abs, 68.5, 70.0), 225 - 10 * ramp(abs, 68.5, 70.0), abs,
  { turns: 1.6, start: Math.PI + 0.8, dirSign: -1, sink: 70 - 10 * ramp(abs, 68.5, 70.0) });
function shot11(fala, dur) {
  // "Leviata vence e o abismo volta a dormir!": Leviata ergue e ruge;
  // a cabeca cortada segue afundando e o corpo desce devagar ao lado.
  const sc = battle(dur, { bg: "calm", meter: 100, big: "LEVIATÃ DO TIME PRETO VENCE!", fala, t0: 63.5 });
  addDecapitation(sc, 63.5);
  addPair(sc,
    { pose: sinkingBodyPose },
    { scale: 1.08, pose: (t) => {
        const abs = absT(t), k = ramp(t, 2.6, 3.6);
        const [kx, ky, tilt] = headKeys([[0, 700, 792, 16], [0.8, 558, 908, -6], [1.5, 502, 758, 22],
          [2.4, 612, 656, 26], [3.2, 700, 702, 24], [5, 716, 716, 24]])(t);
        const head = [lerp(kx, winnerHead(abs)[0], k), lerp(ky, winnerHead(abs)[1], k)];
        return { head, tilt,
          jaw: 0.2 + 0.7 * pulse(t, 1.2, 1.5, 2.4, 2.9) + 0.45 * pulse(t, 3.6, 3.85, 4.5, 4.9),
          squash: pulse(t, 0.9, 1.25, 1.45, 1.75) + 0.8 * pulse(t, 3.25, 3.6, 3.8, 4.1),
          headCam: pulse(t, 1.25, 1.55, 2.3, 2.8) + pulse(t, 3.6, 3.9, 4.5, 4.95),
          points: blendPoints(swimPoints(head, -1, abs, 1.08, { phase: 2.1, sway: 1.5 }),
            winnerCoil(abs, head), ramp(t, 1.6, 3.4)) };
      } });
  sc.particles(0.5, "bubbles", 326, 1320, ["#bfeaff", "#ff8a8a"], 3.6, 14, { burst: 5, scale: 0.7 }); // bolhas do fundo
  sc.fx(1.5, "burst", 502, 720, LEV.fx, "#ffffff", 1.55, 0.8).fx(3.85, "stars", 716, 620, "#ffd23f", "#ffffff", 1.35, 1.0);
  sc.camSeq(1.5, 600, 1.01); sc.hudGame(10, 1.5, "b"); nativeFx(sc, 10, 1.5, "b", 560, 820); sc.impactWaves(1.5, 620, 860, LEV.fx, -1);
  return sc;
}
function shot12(fala, dur) {
  const sc = battle(dur, { bg: "calm", fala, t0: 68.5 });
  sc.big("LEVIATÃ DO TIME PRETO VENCE!", "#ffffff", 285);
  addDecapitation(sc, 68.5);
  addPair(sc,
    { pose: sinkingBodyPose },
    { scale: 1.08, pose: (t) => {
        const abs = absT(t), env = Math.sin(Math.PI * clamp(t / dur, 0, 1));
        const w = winnerHead(abs);
        const head = [w[0] - 152 * env, w[1] - 96 * env + Math.sin(2 * Math.PI * clamp(t / dur, 0, 1)) * 38];
        return { head, tilt: 24 + 8 * env,
          jaw: 0.25 + 0.6 * pulse(t, 0.9, 1.2, 2.0, 2.5) + 0.45 * pulse(t, 3.4, 3.7, 4.5, 5.0),
          squash: pulse(t, 0.5, 0.9, 1.15, 1.5) + 0.8 * pulse(t, 3.0, 3.4, 3.65, 4.0),
          headCam: pulse(t, 0.9, 1.25, 2.0, 2.5) + pulse(t, 3.2, 3.6, 4.4, 5.0),
          points: winnerCoil(abs, head) };
      } });
  sc.particles(0.6, "bubbles", 310, 1500, ["#bfeaff", "#ff8a8a"], 3.8, 12, { burst: 4, scale: 0.65 });
  sc.hud("cta", ctaArt(), 540, 1430, { opacity: (t) => ramp(t, 0.9, 1.3),
    scale: (t) => (0.7 + 0.3 * ramp(t, 0.9, 1.4)) * (1 + 0.035 * Math.sin(Math.max(0, t - 1.4) * 5)) }, 95);
  sc.fx(1.25, "burst", 706, 760, "#ffd23f", "#ffffff", 1.25, 0.8).shake(1.25, 12, 0.4); // r3: CTA limpo
  sc.fx(3.2, "stars", 706, 600, "#ffd23f", "#ffffff", 1.3, 1.2);
  sc.camSeq(1.9, 640, 1.01); sc.hudGame(11, 1.9, "b"); nativeFx(sc, 11, 1.9, "b", 660, 860); sc.impactWaves(1.9, 680, 910, LEV.fx, -1);
  return sc;
}

const BUILDERS_BASE = { shot00a, shot00b: (f) => presentation(f, "jor"), shot00c: (f) => presentation(f, "lev"),
  shot01, shot02, shot03, shot04, shot05, shot06, shot07, shot08, shot09, shot10, shot11, shot12 };

// REFEITO 2026-12-14: habilidades proprias (habilidades.json/.mjs) +
// ambiente continuo do cenario injetados em todo shot de luta.
const BUILDERS = Object.fromEntries(Object.entries(BUILDERS_BASE).map(
  ([id, fn]) => [id, (f, d) => injectShot(fn(f, d), id,
    d ?? SHOTS.find(([s]) => s === id)[1])]));


function assTime(s) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = (s % 60).toFixed(2).padStart(5, "0");
  return `${h}:${String(m).padStart(2, "0")}:${sec}`;
}
function buildAllBase(outDir = ".") {
  mkdirSync(`${outDir}/captions`, { recursive: true });
  mkdirSync(`${outDir}/narration`, { recursive: true });
  let offset = 0; const falas = []; const meta = [];
  for (const [id, dur, fala] of SHOTS) {
    const sc = BUILDERS[id](fala, dur);
    writeFileSync(`${outDir}/${id}.scene.json`, JSON.stringify(sc.build()));
    const end = Math.max(0.3 + falaDur(fala), dur >= 5 ? dur - 0.55 : 0);
    const dialogues = id === "shot00a"
      ? `Dialogue: 0,${assTime(0.25)},${assTime(1.43)},Default,Quem vai batalhar hoje?
Dialogue: 0,${assTime(1.6)},${assTime(3.03)},Default,No time amarelo vai ter Jörmungandr!
Dialogue: 0,${assTime(3.2)},${assTime(3.98)},Default,Time preto vai ter Leviatã!`
      : `Dialogue: 0,${assTime(0.3)},${assTime(end)},Default,${fala}`;
    writeFileSync(`${outDir}/captions/${id}.ass`,
`[Script Info]\nTitle: ${id}\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, Bold, Alignment, MarginV\nStyle: Default,DejaVu Sans,46,&H00FFFFFF,&H00000000,-1,2,60\n\n[Events]\nFormat: Layer, Start, End, Style, Text\n${dialogues}\n`);
    falas.push({ shot: id, arquivo: `audio_eletrizante/s${id.slice(4)}.mp3`, offset_s: Math.round((offset + 0.3) * 10) / 10, fala });
    meta.push({ id, dur, offset, headSamples: sc.headSamples });
    offset += dur;
  }
  writeFileSync(`${outDir}/narration/falas.json`, JSON.stringify(falas, null, 2) + "\n");
  return { total: offset, meta };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const { total } = buildAll(".");
  console.log(`15 cenas geradas, total ${total.toFixed(2)}s`);
  if (Math.abs(total - 74) > 1e-9) { console.error("ERRO: total != 74s"); process.exit(1); }
}

// Cartão de confronto diagonal (fim da roleta) + billboard em todos os shots.
export function buildAll(...args) {
  const result = buildAllBase(...args);
  const outDir = typeof args[0] === "string" ? args[0] : (args[2] || ".");
  applyVsCardBillboard(outDir, VS_CARD_CFG);
  // v6.2 (local do piloto): sem "chao flutuando" — remove a poca de luz
  // quente do HD-2D generico e suaviza a sombra de contato (no mar ela e
  // reflexo na superficie, nao piso). Nao mexe em billboard/cartao/HUD.
  for (const [id] of SHOTS) {
    const file = `${outDir}/${id}.scene.json`;
    const doc = JSON.parse(readFileSync(file, "utf8"));
    doc.props = (doc.props || []).filter((p) => p.id !== "hd2dLightPool");
    for (const k of Object.keys(doc.tracks || {})) {
      if (k.startsWith("props.hd2dLightPool.")) delete doc.tracks[k];
      if (/^props\.hd2dShadow_.*\.opacity$/.test(k))
        doc.tracks[k] = doc.tracks[k].map(([t, v]) => [t, Math.round(v * 0.45 * 1000) / 1000]);
    }
    writeFileSync(file, JSON.stringify(doc));
  }
  return result;
}
