// Constrói as 15 cenas (74 s exatos) + legendas .ass + narration/falas.json.
// Cada fala = uma ação visível no mesmo shot (mordida, enrolar, veneno,
// mergulho/emergência, onda gigante, navios, hálito que ferve, aperto).
import { writeFileSync, mkdirSync } from "node:fs";
import {
  JOR, LEV, seaBG, waterFG, bigTextArt, captionArt, meterArt, shipArt,
  foamArt, waveWallArt, cloudArt, steamConeArt, ringArt, darkWaterArt,
  vsCardBG, vsNameArt, vsBadgeArt, bannerArt, pillArt, presentationBG,
  powerBarsArt, ctaArt, waveRingArt, sineWaveArt, spiralWaveArt,
  surfaceRingArt, midSeaArt, fgSeaArt,
} from "./art.mjs";
import { TEAM, rouletteArt, pointerArt, rouletteBG, rouletteTitleArt, teamBannerArt,
  teamDiscArt, rouletteCenterArt, captionLongArt, lifeFrameArt, lifeBlockArt, lifeFlashArt,
  statusTagArt, specialFrameArt, specialBlockArt, hurtFlashArt } from "./v5.mjs";
import { makeSerpent, swimPoints, coilPoints, blendPoints, headKeys, ramp, pulse, lerp, osc, clamp } from "./serpents.mjs";

const r1 = (v) => Math.round(v * 10) / 10;
export const SHOTS = [
  ["shot00a", 5.0, "Quem vai batalhar hoje? Jörmungandr no time amarelo, Leviatã no time preto!"],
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
    const s = makeSerpent({ duration: this.duration, ...cfg });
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
    let cur = { x: 540, y: 960, zoom: 1 };
    for (const k of this.camKeys) {
      if (t < k.at) break;
      const u = clamp((t - k.at) / Math.max(0.01, k.duration), 0, 1), e = u * u * (3 - 2 * u);
      cur = { x: lerp(cur.x, k.x, e), y: lerp(cur.y, k.y, e), zoom: lerp(cur.zoom, k.zoom, e) };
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
  hudGame(idx, imp, atk) {
    const st = STATUS[idx], info = ATTACK[idx] || { atk, hit: 0, dmgA: 0, dmgB: 0 };
    for (const who of ["a", "b"]) {
      const name = who === "a" ? "JÖRMUNGANDR" : "LEVIATÃ", cx = who === "a" ? 272 : 808;
      this.hud("life" + who, lifeFrameArt(who, name), cx, 98);
      for (let i = 0; i < 10; i++) {
        const bx = who === "a" ? cx - 212 + i * 47 : cx + 212 - i * 47;
        const from = hpStart(who, idx), to = from - (who === "a" ? info.dmgA : info.dmgB);
        const hp = (delayed) => (t) => from + (to - from) * ramp(t, delayed ? imp + 0.55 : imp, delayed ? imp + 1.35 : imp + 0.38);
        this.hud(`lifed${who}${i}`, lifeBlockArt(who, true), bx, 98,
          { opacity: (t) => clamp((hp(true)(t) - i * 10) / 10, 0, 1) });
        this.hud(`lifeb${who}${i}`, lifeBlockArt(who), bx, 98,
          { opacity: (t) => clamp((hp(false)(t) - i * 10) / 10, 0, 1) });
      }
      const victim = info.hit && (who === "a" ? info.dmgA > 0 : info.dmgB > 0);
      this.hud("lifeflash" + who, lifeFlashArt(), cx, 98,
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
    if (idx === 9) this.hud("ko", statusTagArt("K.O.!", "#c62f3b", "stun"), 272, 170,
      { opacity: (t) => ramp(t, imp + 0.3, imp + 0.6) });
    // (auditoria 1/4) sem medidor MARÉ: vida+status+especial bastam
    if (st && info.hit) this.hud("status", statusTagArt(st.text, st.color, st.icon),
      st.who === "a" ? 272 : 808, 170, { opacity: (t) => pulse(t, imp, imp + 0.15, imp + 1.9, imp + 2.4),
      scale: (t) => 1 + 0.06 * Math.sin(t * 10) });
    if (info.hit) {
      const vx = atk === "a" ? 760 : 320, vc = atk === "a" ? "#7fd4f2" : "#ffd23f";
      this.prop("hurtflash", hurtFlashArt(), { x: vx, y: 840, z: 57, scale: 0.55, opacity: 0, anim: {
        opacity: (t) => 0.5 * pulse(t, imp, imp + 0.07, imp + 0.28, imp + 0.6),
        x: (t) => vx + Math.sin(t * 34) * 16 * pulse(t, imp, imp + 0.1, imp + 0.45, imp + 0.8) } });
    }
    return this;
  }
  camSeq(imp, dir = 1, punch = 0.98) {
    const d = this.duration, px = 540 + dir * 60;
    this.camera(0, 0.72, 0.5, 540, 980).camera(0.7, 0.78, 1.1, px, 985)
      .camera(Math.max(0.9, imp - 0.55), punch, 0.55, px, 975)
      .camera(imp + 0.75, 0.74, 0.9, 540 - dir * 40, 980);
    if (d > 6) this.camera(3.6, 0.95, 0.6, 540 - dir * 60, 975).camera(4.9, 0.76, 1.0, 540, 980);
    this.camera(Math.max(0, d - 0.9), 0.76, 0.9, 540, 980);
    return this;
  }
  shake(at, amount = 16, duration = 0.45) { this.script.push({ at, action: "shake", duration, amount }); return this; }
  camera(at, zoom, duration, x = 540, y = 960) {
    this.script.push({ at, action: "camera", x, y, zoom, duration });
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
    const d = this.duration, sweep = (t) => Math.sin(Math.PI * clamp(t / d, 0, 1));
    this.layers = [];
    this.prop("bgpar", seaBG(variant), { x: -335, y: -595, z: 0, scale: 1.62, anim: {
      x: (t) => -335 - 20 * sweep(t), y: (t) => -595 - 9 * Math.sin(t * 0.9) } });
    this.prop("midpar", midSeaArt(), { x: 540, y: 960, z: 6, scale: 1.44, anim: {
      x: (t) => 540 - 50 * sweep(t), y: (t) => 960 - 14 * Math.sin(t * 1.15 + 1) } });
    this.prop("fgpar", fgSeaArt(), { x: 540, y: 960, z: 58, scale: 1.5, anim: {
      x: (t) => 540 - 85 * sweep(t), y: (t) => 960 + 12 * Math.sin(t * 1.7) } });
    return this;
  }
  // Ondas do impacto: anel senoidal na cor da fera + anel na superficie
  impactWaves(at, x, y, color, dir = 1) { const tag = Math.round(at * 10);
    this.prop("wavering" + tag, waveRingArt(color), { x, y, z: 52, scale: 0.4, opacity: 0, anim: {
      opacity: (t) => 0.3 * pulse(t, at - 0.05, at + 0.15, at + 0.85, at + 1.25),
      scale: (t) => 0.22 + 0.34 * ramp(t, at, at + 1.1), rotation: (t) => 24 * ramp(t, at, at + 1.2) } });
    this.prop("surfring" + tag, surfaceRingArt(color), { x, y: 1095, z: 46, scale: 0.5, opacity: 0, anim: {
      opacity: (t) => 0.65 * pulse(t, at, at + 0.2, at + 1.0, at + 1.5),
      scale: (t) => 0.4 + 0.95 * ramp(t, at, at + 1.4) } });
    // r3: sem fita senoidal generica duplicando a habilidade
    return this;
  }
  ships(list, z = 6) {
    list.forEach(([x, y, s, ph], i) => {
      this.prop(`ship${i}`, shipArt(s), { x, y, z, anim: {
        y: (t) => y + Math.sin(t * 1.7 + ph) * 13,
        rotation: (t) => Math.sin(t * 1.3 + ph) * 6,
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
  3: ["shockwave", "explosion"], 4: ["shockwave", "bubbles"], 5: ["fire", "sparks"],
  6: ["splash", "debris"], 7: ["shockwave", "bubbles"], 8: ["splash", "bubbles"],
  9: ["explosion", "sparks"], 10: ["sparkle", "confetti"], 11: ["sparkle", "confetti"] };
function nativeFx(sc, idx, imp, atk) {
  const [nat, part] = NATIVE[idx], vx = atk === "a" ? 700 : 380;
  const color = atk === "a" ? JOR.fx : LEV.fx, hit = ATTACK[idx]?.hit;
  sc.fx(imp, nat, vx, 880, color, color, nat === "fire" ? 0.8 : 1.0, 1.1);
  if (hit) sc.fx(imp + 0.12, "burst", vx, 860, "#ffffff", color, 0.9, 0.8);
  else sc.fx(Math.max(0.6, imp - 0.9), "sparkle", atk === "a" ? 340 : 740, 760, color, "#ffffff", 1.05, 1.1);
  sc.fx(Math.max(0.6, imp - 0.9), nat === "splash" ? "shockwave" : "splash", atk === "a" ? 340 : 740, 1080, color, "#ffffff", 0.95, 1.0);
  sc.particles(Math.max(0.4, imp - 0.5), part, vx, 950, [color, "#bfeaff"], 1.6, 26, { burst: 12, scale: 1.0 });
}
// Poses base de batalha: cabeças encarando-se, corpo em S p/ dentro da água.
const jorPose = (keys, opts = {}) => (t) => {
  const [x, y, tilt, jaw] = headKeys(keys)(t);
  return { head: [x, y], tilt, jaw, tongue: opts.tongue ? opts.tongue(t) : 0,
    alpha: opts.alpha ? opts.alpha(t) : 1,
    points: opts.points ? opts.points(t, [x, y]) : swimPoints([x, y], 1, t, 0.92, opts.swim) };
};
const levPose = (keys, opts = {}) => (t) => {
  const [x, y, tilt, jaw] = headKeys(keys)(t);
  return { head: [x, y], tilt, jaw, alpha: opts.alpha ? opts.alpha(t) : 1,
    points: opts.points ? opts.points(t, [x, y]) : swimPoints([x, y], -1, t, 1.0, { phase: 2.1, ...opts.swim }) };
};
const JOR_BASE = [[0, 320, 840, 4, 0.08], [5, 320, 824, 6, 0.08]];
const LEV_BASE = [[0, 760, 840, 4, 0.08], [5, 760, 824, 6, 0.08]];
const battle = (dur, { bg = "storm", meter, big, fala, ships = true } = {}) => {
  const sc = new Scene(dur, null);
  sc.parallaxSea(bg);
  if (ships) sc.ships([[90, 660, 0.82, 0], [990, 676, 0.68, 2.4], [540, 630, 0.44, 4.2]]);
  sc.prop("waterfg", waterFG(1060), { x: -243, y: -432, z: 42, scale: 1.45 });
  if (big) sc.big(big, "#ffd23f", 302);
  sc.caption(fala);
  return sc;
};
const addPair = (sc, jorCfg, levCfg) => {
  sc.serpent({ id: "lev", species: "lev", dir: -1, z: 20, scale: 1.02, ...levCfg });
  sc.serpent({ id: "jor", species: "jor", dir: 1, z: 26, scale: 0.95, ...jorCfg });
  return sc;
};

// ---------- 00a cartão VS animado
function shot00a(fala) {
  const sc = new Scene(5, null);
  sc.prop("bgpar", rouletteBG(), { x: -243, y: -432, z: 0, scale: 1.45, anim: {
    x: (t) => -243 - 18 * Math.sin(t * 0.8) } });
  sc.prop("wheel", rouletteArt("JÖRMUNGANDR", "LEVIATÃ", 335), { x: 540, y: 800, z: 30, anim: {
    rotation: (t) => 1440 * (1 - Math.pow(1 - clamp(t / 3.2, 0, 1), 3)) + 3 * Math.sin(t * 18) * pulse(t, 3.2, 3.3, 3.6, 4.0),
    y: (t) => 800 - 58 * ramp(t, 3.2, 3.8),
    scale: (t) => 0.92 + 0.08 * ramp(t, 0, 0.6) - 0.18 * ramp(t, 3.2, 3.8) } });
  sc.prop("wheelcenter", rouletteCenterArt(), { x: 540, y: 800, z: 65, anim: {
    y: (t) => 800 - 58 * ramp(t, 3.2, 3.8),
    scale: (t) => (0.92 + 0.08 * ramp(t, 0, 0.6) - 0.18 * ramp(t, 3.2, 3.8)) * 0.84 } });
  sc.hud("pointer", pointerArt(), 540, 415, { rotation: (t) => 9 * Math.sin(t * 21) * (1 - ramp(t, 2.7, 3.2)) }, 70);
  sc.hud("title", rouletteTitleArt(), 540, 205, { scale: (t) => 0.9 + 0.1 * ramp(t, 0, 0.5) + 0.03 * Math.sin(t * 5) }, 90);
  sc.serpent({ id: "jor", species: "jor", dir: 1, z: 44, scale: 0.72, pose: (t) => {
    const slide = -620 * (1 - ramp(t, 3.2, 3.75));
    return { head: [330 + slide, 1310 + osc(t, 2.4) * 14], tilt: 12,
      jaw: 0.2 + 0.4 * pulse(t, 3.9, 4.1, 4.6, 4.9), tongue: pulse(t, 3.6, 3.75, 4.2, 4.4),
      points: coilPoints([215 + slide, 1520], 165, 118, t, { turns: 1.35, start: -0.7 }) }; } });
  sc.serpent({ id: "lev", species: "lev", dir: -1, z: 44, scale: 0.76, pose: (t) => {
    const slide = 620 * (1 - ramp(t, 3.2, 3.75));
    return { head: [750 + slide, 1310 + osc(t, 2.4, 2) * 14], tilt: 12,
      jaw: 0.2 + 0.4 * pulse(t, 4.0, 4.2, 4.7, 5.0),
      points: coilPoints([865 + slide, 1520], 165, 118, t, { turns: 1.35, start: Math.PI + 0.7, dirSign: -1 }) }; } });
  for (const [who, fx] of [["a", 215], ["b", 865]])
    sc.prop("disc" + who, teamDiscArt(who), { x: fx, y: 1520, z: 40, opacity: 0,
      anim: { opacity: (t) => ramp(t, 3.2, 3.6), scale: (t) => 0.75 + 0.25 * ramp(t, 3.2, 3.7) } });
  sc.hud("bannera", teamBannerArt("JÖRMUNGANDR NO TIME AMARELO", "a", 860), 540, 1042,
    { opacity: (t) => ramp(t, 3.25, 3.6), scale: (t) => 0.8 + 0.2 * ramp(t, 3.25, 3.7) }, 90);
  sc.hud("bannerb", teamBannerArt("LEVIATÃ NO TIME PRETO", "b", 860), 540, 1127,
    { opacity: (t) => ramp(t, 3.4, 3.75), scale: (t) => 0.8 + 0.2 * ramp(t, 3.4, 3.85) }, 90);
  sc.fx(3.25, "burst", 540, 800, "#ffd23f", "#ffffff", 1.7, 0.8).shake(3.25, 13, 0.4);
  sc.particles(3.25, "confetti", 540, 620, ["#ffd23f", "#ffffff", "#16161c"], 1.6, 60, { burst: 16, scale: 1.1 });
  sc.particles(3.5, "bubbles", 540, 1420, ["#bfeaff", "#ffffff"], 1.4, 34, { burst: 10, scale: 0.9 });
  sc.camera(0, 0.8, 0.5, 540, 960).camera(0.7, 0.85, 1.6, 540, 960)
    .camera(3.0, 1.0, 0.45, 540, 955).camera(3.9, 0.9, 1.1, 540, 960);
  sc.caption2("Quem vai batalhar hoje?", "Jörmungandr no time amarelo, Leviatã no time preto!");
  return sc;
}
// ---------- 00b/00c apresentação individual
function presentation(fala, species) {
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
    const head = [jor ? 716 : 364, 700 + osc(t, 2.4) * 16];
    return { head, tilt: 14, jaw: 0.15 + 0.55 * pulse(t, 1.1, 1.35, 1.8, 2.1),
      tongue: jor ? pulse(t, 0.7, 0.85, 1.25, 1.45) : 0,
      points: coilPoints([540, 920], 305, 225, t, { turns: 1.55, start: jor ? -0.7 : Math.PI + 0.7, dirSign: jor ? 1 : -1 }) };
  } });
  sc.prop("bars", powerBarsArt(jor
    ? [["ANÉIS", 96], ["VENENO", 92], ["TAMANHO", 100]]
    : [["MANDÍBULA", 98], ["BLINDAGEM", 95], ["HÁLITO", 94]], pal),
    { x: 540, y: 1406, z: 92, opacity: 0, anim: { opacity: (t) => ramp(t, 0.7, 1.1), y: (t) => 1406 + 70 * (1 - ramp(t, 0.7, 1.15)) } });
  sc.fx(1.35, "burst", jor ? 920 : 160, 640, pal.fx, "#ffffff", 0.9, 0.6);
  sc.fx(1.2, "sparkle", 540, 700, pal.fx, "#ffffff", 0.9, 1.0); // r3: sem splash-coroa sob a serpente
  sc.particles(0.7, "bubbles", 540, 1150, [pal.fx, "#bfeaff"], 1.7, 40, { burst: 10, scale: 0.95 });
  sc.camera(0, 0.82, 0.5, 540, 960).camera(0.55, 1.0, 0.75, 540, 955).camera(1.7, 0.88, 0.8, 540, 960);
  sc.caption(fala);
  return sc;
}

// ---------- batalha 01-12
function shot01(fala, dur) {
  const sc = battle(dur, { meter: 20, big: "ONDAS COLOSSAIS!", fala });
  sc.prop("wavewall", waveWallArt(), { x: 300, y: 1260, z: 8, scale: 1.35, opacity: 0.95, anim: {
    y: (t) => 1260 - 300 * ramp(t, 1.2, 2.8), x: (t) => 300 + Math.sin(t * 1.4) * 20 } });
  sc.prop("wavewall2", waveWallArt(), { x: 790, y: 1300, z: 8, scale: 1.2, opacity: 0.9, anim: {
    y: (t) => 1300 - 280 * ramp(t, 1.5, 3.1), x: (t) => 790 + Math.cos(t * 1.2) * 18 } });
  addPair(sc,
    { pose: jorPose([[0, 320, 1260, 18, 0.1], [1.7, 320, 830, 12, 0.55], [2.6, 320, 812, 16, 0.7], [3.6, 320, 836, 6, 0.15], [5, 320, 824, 6, 0.1]],
      { tongue: (t) => pulse(t, 3.8, 4.0, 4.5, 4.7) }) },
    { pose: levPose([[0, 760, 1280, 18, 0.1], [1.9, 760, 830, 12, 0.6], [2.8, 760, 808, 16, 0.75], [3.8, 760, 836, 6, 0.15], [5, 760, 824, 6, 0.1]]) });
  for (const [id, x] of [["foamJ", 300], ["foamL", 780]])
    sc.prop(id, foamArt(), { x, y: 1080, z: 44, opacity: 0, anim: {
      opacity: (t) => 0.72 * pulse(t, 0.7, 1.3, 2.8, 3.8), scale: (t) => 0.45 + 0.45 * ramp(t, 0.7, 2.4) } });
  sc.shake(2.7, 12, 0.4);
  sc.camSeq(2.7, 1, 0.98); sc.hudGame(0, 2.7, "a"); nativeFx(sc, 0, 2.7, "a"); sc.impactWaves(2.7, 540, 960, JOR.fx, 1);
  return sc;
}
function shot02(fala, dur) {
  const sc = battle(dur, { meter: 35, big: "MORDIDA VENENOSA!", fala });
  sc.prop("darkwater", darkWaterArt(), { x: 720, y: 1300, z: 43, opacity: 0, anim: {
    opacity: (t) => 0.95 * ramp(t, 1.7, 3.0), scale: (t) => 0.5 + 0.7 * ramp(t, 1.7, 3.4) } });
  addPair(sc,
    { pose: jorPose([[0, 320, 836, 4, 0.1], [0.9, 300, 800, 14, 0.75], [1.5, 478, 852, -2, 0.85], [1.72, 486, 858, -4, 0.02],
        [2.5, 470, 862, -2, 0.1], [3.6, 330, 830, 8, 0.2], [5, 320, 824, 6, 0.1]],
      { tongue: (t) => pulse(t, 0.25, 0.4, 0.8, 0.95) }) },
    { pose: levPose([[0, 760, 836, 4, 0.1], [1.6, 766, 836, 4, 0.1], [2.0, 836, 792, 18, 0.7], [2.7, 820, 820, 10, 0.55], [4.2, 764, 832, 6, 0.12], [5, 760, 824, 6, 0.1]]) });
  sc.prop("venom", cloudArt(JOR.venom, 0.42), { x: 676, y: 930, z: 48, opacity: 0, anim: {
    opacity: (t) => pulse(t, 1.65, 1.95, 3.6, 4.6), scale: (t) => 0.32 + 0.5 * ramp(t, 1.65, 3.2), y: (t) => 930 + 170 * ramp(t, 1.8, 4.2) } });
  sc.fx(1.72, "impact", 662, 862, JOR.fx, "#d8ffe9", 1.5, 0.65).shake(1.72, 17, 0.45);
  sc.camSeq(1.72, 1, 0.98); sc.hudGame(1, 1.72, "a"); nativeFx(sc, 1, 1.72, "a"); sc.impactWaves(1.72, 662, 900, JOR.fx, 1);
  return sc;
}
function shot03(fala, dur) {
  const sc = battle(dur, { meter: 50, big: "MANDÍBULA DE PESADELO!", fala });
  addPair(sc,
    { pose: jorPose([[0, 320, 836, 4, 0.1], [1.5, 316, 840, 6, 0.2], [2.05, 238, 986, -14, 0.35], [3.0, 262, 940, -6, 0.2], [4.4, 320, 832, 6, 0.1], [5, 320, 824, 6, 0.1]],
      { tongue: (t) => pulse(t, 2.4, 2.55, 3.0, 3.2) }) },
    { scale: 1.13, pose: levPose([[0, 776, 830, 4, 0.12], [1.0, 800, 796, 16, 0.95], [1.85, 566, 856, -2, 1.0], [2.1, 552, 864, -4, 0.03],
        [2.9, 590, 860, 0, 0.25], [4.4, 768, 832, 6, 0.12], [5, 764, 824, 6, 0.1]]) });
  sc.prop("foamBite", foamArt(), { x: 380, y: 1080, z: 44, opacity: 0, anim: {
    opacity: (t) => pulse(t, 2.0, 2.3, 3.4, 4.3), scale: (t) => 0.6 + 0.8 * ramp(t, 2.0, 3.2) } });
  sc.fx(2.1, "impact", 372, 876, LEV.fx, "#ffffff", 1.6, 0.65).fx(2.1, "burst", 372, 900, LEV.fx, "#bfe8ff", 1.4, 0.7).shake(2.1, 19, 0.5);
  sc.camSeq(2.1, -1, 0.98); sc.hudGame(2, 2.1, "b"); nativeFx(sc, 2, 2.1, "b"); sc.impactWaves(2.1, 420, 910, LEV.fx, -1);
  return sc;
}
function shot04(fala, dur) {
  const sc = battle(dur, { meter: 65, big: "COLISÃO DE CONTINENTES!", fala });
  sc.prop("wavewall", waveWallArt(), { x: 540, y: 1420, z: 8, scale: 1.25, anim: {
    y: (t) => 1420 - 430 * ramp(t, 2.0, 3.4) + 120 * ramp(t, 6.4, 7.8) } });
  addPair(sc,
    { pose: jorPose([[0, 310, 846, 2, 0.1], [1.4, 282, 800, 16, 0.6], [2.2, 438, 848, 0, 0.25], [2.9, 300, 884, -10, 0.4],
        [3.9, 286, 796, 16, 0.65], [4.7, 442, 852, 0, 0.2], [5.6, 306, 876, -8, 0.35], [7.0, 320, 832, 8, 0.15], [8, 320, 824, 6, 0.1]]) },
    { pose: levPose([[0, 770, 846, 2, 0.1], [1.4, 798, 800, 16, 0.65], [2.2, 642, 848, 0, 0.3], [2.9, 780, 884, -10, 0.45],
        [3.9, 794, 796, 16, 0.7], [4.7, 638, 852, 0, 0.25], [5.6, 774, 876, -8, 0.4], [7.0, 760, 832, 8, 0.15], [8, 760, 824, 6, 0.1]]) });
  for (const at of [2.2, 4.7]) {
    sc.fx(at, "shockwave", 540, 920, "#bfe8ff", "#ffffff", 1.5, 0.9)
      .fx(at, "burst", 540, 860, JOR.fx, LEV.fx, 1.35, 0.75).shake(at, 22, 0.55);
    sc.prop(at < 3 ? "foamA" : "foamB", foamArt(), { x: 540, y: 1100, z: 44, opacity: 0, anim: {
      opacity: (t) => pulse(t, at, at + 0.3, at + 1.4, at + 2.2), scale: (t) => 0.7 + 1.1 * ramp(t, at, at + 1.4) } });
  }
  sc;
  sc.camSeq(2.2, 1, 0.98); sc.hudGame(3, 2.2, "a"); nativeFx(sc, 3, 2.2, "a"); sc.impactWaves(2.3, 540, 900, JOR.fx, 1); sc.impactWaves(4.6, 540, 900, LEV.fx, -1);
  return sc;
}
const coilAroundLev = (t, head, k, rx = 262, ry = 208) =>
  blendPoints(swimPoints(head, 1, t, 0.92), coilPoints([724, 1078], rx, ry, t, { turns: 1.75, start: -0.9, sink: 90 }), k);
const coilSegZ = (i, pt) => (pt[1] < 1078 ? 15 : 34); // arco de trás atrás do Leviatã, da frente na frente
function shot05(fala, dur) {
  const sc = battle(dur, { meter: 72, big: "ANÉIS DO MUNDO!", fala });
  addPair(sc,
    { segZ: coilSegZ, pose: jorPose([[0, 320, 836, 4, 0.1], [1.2, 392, 742, 18, 0.4], [2.8, 478, 716, 20, 0.55], [4.0, 486, 724, 16, 0.3], [5, 486, 720, 18, 0.35]],
      { points: (t, head) => coilAroundLev(t, head, ramp(t, 0.8, 2.8), 246, 196), tongue: (t) => pulse(t, 3.4, 3.55, 4.0, 4.2) }) },
    { pose: (t) => {
        const struggle = ramp(t, 2.6, 3.2) * Math.sin(t * 13) * 13;
        const head = [760 + struggle, 836 + Math.sin(t * 9) * 8 * ramp(t, 2.6, 3.2)];
        return { head, tilt: 8, jaw: 0.2 + 0.55 * pulse(t, 3.1, 3.35, 3.9, 4.2),
          points: swimPoints(head, -1, t, 1.0, { phase: 2.1, sway: 1.5 }) };
      } });
  sc.fx(2.85, "burst", 724, 1010, JOR.fx, "#d8ffe9", 1.3, 0.7).shake(2.85, 13, 0.4);
  sc.camSeq(2.85, 1, 0.98); sc.hudGame(4, 2.85, "a"); nativeFx(sc, 4, 2.85, "a"); sc.impactWaves(2.85, 700, 980, JOR.fx, 1);
  return sc;
}
function shot06(fala, dur) {
  const sc = battle(dur, { meter: 80, big: "HÁLITO QUE FERVE O MAR!", fala });
  sc.prop("darkwater", darkWaterArt(), { x: 540, y: 1310, z: 43, opacity: 0.8, anim: {
    opacity: (t) => 0.8 * (1 - ramp(t, 1.4, 3.2)) } });
  addPair(sc,
    { pose: jorPose([[0, 486, 720, 18, 0.35], [1.2, 470, 736, 12, 0.3], [2.2, 330, 884, -10, 0.45], [3.4, 300, 916, -14, 0.3], [5, 320, 838, 2, 0.12]],
      { points: (t, head) => coilAroundLev(t, head, 1 - ramp(t, 1.3, 2.9)) }) },
    { pose: levPose([[0, 760, 836, 8, 0.2], [0.9, 786, 792, 20, 0.95], [1.5, 752, 824, 2, 0.9], [3.4, 748, 836, -4, 0.8], [4.4, 760, 832, 6, 0.2], [5, 760, 824, 6, 0.1]]) });
  sc.prop("steam", steamConeArt(-1), { x: 566, y: 856, z: 28, opacity: 0, rotation: 17, anim: {
    opacity: (t) => 0.92 * pulse(t, 1.35, 1.7, 3.4, 4.1), scale: (t) => 0.35 + 0.78 * ramp(t, 1.35, 2.1) } });
  sc.prop("boilfoam", foamArt("#ffffff"), { x: 430, y: 1120, z: 45, opacity: 0, anim: {
    opacity: (t) => pulse(t, 1.8, 2.3, 4.2, 4.9), scale: (t) => 0.8 + 0.9 * ramp(t, 1.8, 3.6) } });
  sc.prop("vapor", cloudArt("#dff4ff", 0.4), { x: 430, y: 1020, z: 47, opacity: 0, anim: {
    opacity: (t) => pulse(t, 2.0, 2.6, 4.3, 5.0), y: (t) => 1040 - 260 * ramp(t, 2.0, 4.8), scale: (t) => 0.7 + 0.7 * ramp(t, 2.0, 4.4) } });
  sc.fx(1.5, "burst", 560, 856, LEV.breath, "#ffe873", 1.3, 0.7).shake(1.5, 12, 0.4);
  sc.camSeq(1.5, -1, 0.98); sc.hudGame(5, 1.5, "b"); nativeFx(sc, 5, 1.5, "b"); sc.impactWaves(1.5, 500, 900, LEV.breath, -1);
  return sc;
}
function shot07(fala, dur) {
  const sc = battle(dur, { meter: 86, big: "NAVIOS SOMEM NO RASTRO!", fala, ships: false });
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
    { pose: jorPose([[0, 300, 900, 2, 0.15], [2.5, 336, 862, 10, 0.4], [5, 320, 836, 6, 0.12]], { swim: { sway: 1.7 } }) },
    { pose: levPose([[0, 780, 900, 2, 0.15], [2.5, 744, 862, 10, 0.45], [5, 760, 836, 6, 0.12]], { swim: { sway: 1.7 } }) });
  sc.prop("wakefoam", foamArt(), { x: 540, y: 1130, z: 44, anim: {
    scale: (t) => 1.1 + 0.8 * ramp(t, 0.8, 4.0), opacity: (t) => 0.55 + 0.4 * ramp(t, 0.8, 2.0) } });
  sc.shake(2.4, 12, 0.4);
  sc.camSeq(2.4, -1, 0.98); sc.hudGame(6, 2.4, "b"); nativeFx(sc, 6, 2.4, "b"); sc.impactWaves(2.4, 540, 1000, LEV.fx, -1);
  return sc;
}
function shot08(fala, dur) {
  const sc = battle(dur, { meter: 92, big: "APERTO SEM PIEDADE!", fala });
  addPair(sc,
    { segZ: coilSegZ, pose: jorPose([[0, 486, 720, 18, 0.35], [1.4, 492, 712, 22, 0.6], [2.9, 500, 726, 18, 0.25], [4.2, 494, 716, 20, 0.55], [5, 494, 720, 18, 0.35]],
      { points: (t, head) => coilAroundLev(t, head, 1, lerp(272, 208, ramp(t, 1.0, 2.9)), lerp(216, 164, ramp(t, 1.0, 2.9))),
        tongue: (t) => pulse(t, 3.2, 3.35, 3.8, 4.0) }) },
    { pose: (t) => {
        const k = ramp(t, 1.0, 2.9);
        const head = [760 + Math.sin(t * 11) * 9 * k, lerp(836, 892, k)];
        return { head, tilt: lerp(8, -16, k), jaw: lerp(0.3, 0.55, k),
          points: swimPoints(head, -1, t, 1.0, { phase: 2.1, drop: lerp(700, 520, k), sway: 0.7 }) };
      } });
  sc.fx(2.95, "stars", 760, 800, LEV.eye, "#ffffff", 1.1, 0.8).shake(2.95, 14, 0.45);
  sc.camSeq(2.95, 1, 0.98); sc.hudGame(7, 2.95, "a"); nativeFx(sc, 7, 2.95, "a"); sc.impactWaves(2.95, 720, 950, JOR.fx, 1);
  return sc;
}
function shot09(fala, dur) {
  const sc = battle(dur, { meter: 96, big: "O ABISMO É A CASA DELE!", fala });
  addPair(sc,
    { segZ: coilSegZ, pose: jorPose([[0, 494, 720, 18, 0.35], [1.6, 470, 748, 10, 0.3], [2.8, 380, 800, 2, 0.4], [4.0, 306, 862, -8, 0.35], [5, 320, 842, 0, 0.15]],
      { points: (t, head) => coilAroundLev(t, head, 1 - ramp(t, 1.2, 3.0)), tongue: (t) => pulse(t, 2.2, 2.35, 2.9, 3.1) }) },
    { scale: 1.06, pose: (t) => {
        const dive = ramp(t, 0.55, 1.75), emerge = ramp(t, 2.7, 3.9);
        const head = [lerp(760, 726, emerge), 836 + 680 * dive - 760 * emerge + (emerge >= 1 ? osc(t, 2.2) * 10 : 0)];
        const alpha = 1 - pulse(t, 1.55, 1.95, 2.75, 3.15);
        return { head, tilt: lerp(6, 20, emerge) - 24 * dive * (1 - emerge),
          jaw: 0.15 + 0.65 * pulse(t, 3.9, 4.15, 4.7, 5.0), alpha,
          points: swimPoints(head, -1, t, 1.06, { phase: 2.1, sway: 1.3 }) };
      } });
  sc.prop("divefoam", foamArt(), { x: 760, y: 1090, z: 44, opacity: 0, anim: {
    opacity: (t) => pulse(t, 0.8, 1.3, 2.2, 3.0), scale: (t) => 0.7 + 1.0 * ramp(t, 0.8, 2.4) } });
  sc.prop("emergefoam", foamArt(), { x: 726, y: 1090, z: 44, opacity: 0, anim: {
    opacity: (t) => pulse(t, 3.0, 3.6, 4.5, 5.0), scale: (t) => 0.6 + 1.2 * ramp(t, 3.0, 4.4) } });
  sc.prop("ring", ringArt(LEV.fx), { x: 726, y: 1100, z: 45, opacity: 0, anim: {
    opacity: (t) => 0.7 * pulse(t, 3.5, 3.85, 4.6, 5.0), scale: (t) => 0.35 + 0.8 * ramp(t, 3.5, 4.9) } });
  sc.fx(3.95, "burst", 726, 900, LEV.fx, "#ffffff", 1.5, 0.7).shake(3.95, 16, 0.5);
  sc.camSeq(3.95, -1, 0.98); sc.hudGame(8, 3.95, "b"); nativeFx(sc, 8, 3.95, "b"); sc.impactWaves(3.95, 726, 930, LEV.fx, -1);
  return sc;
}
function shot10(fala, dur) {
  const sc = battle(dur, { bg: "dark", meter: 100, big: "MORDIDA FINAL!", fala });
  addPair(sc,
    { pose: jorPose([[0, 320, 842, 2, 0.15], [1.6, 322, 846, 4, 0.3], [2.25, 330, 860, 0, 0.4], [3.2, 292, 1010, -26, 0.5], [5, 282, 1096, -32, 0.45]],
      { alpha: (t) => 1 - 0.18 * ramp(t, 2.4, 4.0) }) },
    { scale: 1.08, pose: levPose([[0, 726, 756, 20, 0.2], [1.1, 762, 776, 24, 0.95], [2.05, 522, 902, -6, 1.0], [2.28, 510, 910, -8, 0.02],
        [3.4, 560, 838, 4, 0.3], [5, 700, 792, 16, 0.35]]) });
  sc.fx(0.7, "stars", 372, 796, JOR.eye, "#ffffff", 0.9, 1.0).fx(0.7, "stars", 688, 706, LEV.eye, "#ffffff", 0.9, 1.0);
  sc.fx(2.28, "impact", 448, 922, LEV.fx, "#ffffff", 1.8, 0.75).fx(2.28, "burst", 448, 940, LEV.eye, "#ffd23f", 1.6, 0.8)
    .shake(2.28, 24, 0.6);
  sc.prop("sinkfoam", foamArt(), { x: 300, y: 1120, z: 44, opacity: 0, anim: {
    opacity: (t) => pulse(t, 2.6, 3.2, 4.4, 5.0), scale: (t) => 0.7 + 0.9 * ramp(t, 2.6, 4.4) } });
  sc.camSeq(2.28, -1, 0.98); sc.hudGame(9, 2.28, "b"); nativeFx(sc, 9, 2.28, "b"); sc.impactWaves(2.28, 480, 930, LEV.fx, -1);
  return sc;
}
function shot11(fala, dur) {
  const sc = battle(dur, { bg: "calm", meter: 100, big: "LEVIATÃ DO TIME PRETO VENCE!", fala });
  addPair(sc,
    { pose: (t) => {
        const head = [272, 1110 + osc(t, 1.6) * 10];
        return { head, tilt: -24, jaw: 0.42, alpha: 0.78, tongue: pulse(t, 2.6, 2.75, 3.3, 3.5),
          points: coilPoints([300, 1280], 215, 150, t, { turns: 1.4, start: -0.6, wobble: 3 }) };
      } },
    { scale: 1.08, pose: (t) => {
        const head = [716, 716 + osc(t, 2.0, 1) * 14];
        return { head, tilt: 24, jaw: 0.2 + 0.65 * pulse(t, 1.2, 1.5, 2.4, 2.9) + 0.4 * pulse(t, 3.6, 3.85, 4.5, 4.9),
          points: coilPoints([700, 1080], 285, 225, t, { turns: 1.6, start: Math.PI + 0.8, dirSign: -1, sink: 70 }) };
      } });
  sc.fx(1.5, "burst", 560, 700, LEV.fx, "#ffffff", 1.5, 0.8).fx(3.85, "stars", 716, 620, "#ffd23f", "#ffffff", 1.3, 1.0);
  sc.fx(2.2, "stars", 272, 1030, "#ffd23f", "#ffffff", 1.0, 1.2);
  sc.camSeq(1.5, -1, 1.02); sc.hudGame(10, 1.5, "b"); nativeFx(sc, 10, 1.5, "b"); sc.impactWaves(1.5, 620, 820, LEV.fx, -1);
  return sc;
}
function shot12(fala, dur) {
  const sc = battle(dur, { bg: "calm", fala });
  sc.big("LEVIATÃ DO TIME PRETO VENCE!", "#ffffff", 285);
  addPair(sc,
    { pose: (t) => {
        const head = [268, 1078 + osc(t, 1.6) * 9];
        return { head, tilt: -22, jaw: 0.4, alpha: 0.8,
          points: coilPoints([296, 1248], 205, 142, t, { turns: 1.4, start: -0.6, wobble: 3 }) };
      } },
    { scale: 1.08, pose: (t) => {
        const head = [712, 702 + osc(t, 2.0, 1) * 14];
        return { head, tilt: 24, jaw: 0.25 + 0.55 * pulse(t, 0.9, 1.2, 2.0, 2.5),
          points: coilPoints([698, 1052], 278, 215, t, { turns: 1.6, start: Math.PI + 0.8, dirSign: -1, sink: 60 }) };
      } });
  sc.hud("cta", ctaArt(), 540, 1430, { opacity: (t) => ramp(t, 0.9, 1.3),
    scale: (t) => (0.7 + 0.3 * ramp(t, 0.9, 1.4)) * (1 + 0.035 * Math.sin(Math.max(0, t - 1.4) * 5)) }, 95);
  sc.fx(1.25, "burst", 706, 760, "#ffd23f", "#ffffff", 1.25, 0.8).shake(1.25, 12, 0.4); // r3: CTA limpo
  sc.fx(3.2, "stars", 706, 600, "#ffd23f", "#ffffff", 1.3, 1.2).fx(4.2, "stars", 300, 700, JOR.fx, "#ffffff", 1.1, 1.2);
  sc.camSeq(1.9, -1, 1.02); sc.hudGame(11, 1.9, "b"); nativeFx(sc, 11, 1.9, "b"); sc.impactWaves(1.9, 700, 900, LEV.fx, -1);
  return sc;
}

const BUILDERS = { shot00a, shot00b: (f) => presentation(f, "jor"), shot00c: (f) => presentation(f, "lev"),
  shot01, shot02, shot03, shot04, shot05, shot06, shot07, shot08, shot09, shot10, shot11, shot12 };

function assTime(s) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = (s % 60).toFixed(2).padStart(5, "0");
  return `${h}:${String(m).padStart(2, "0")}:${sec}`;
}
export function buildAll(outDir = ".") {
  mkdirSync(`${outDir}/captions`, { recursive: true });
  mkdirSync(`${outDir}/narration`, { recursive: true });
  let offset = 0; const falas = []; const meta = [];
  for (const [id, dur, fala] of SHOTS) {
    const sc = BUILDERS[id](fala, dur);
    writeFileSync(`${outDir}/${id}.scene.json`, JSON.stringify(sc.build()));
    const end = Math.max(0.3 + falaDur(fala), dur >= 5 ? dur - 0.55 : 0);
    const dialogues = id === "shot00a"
      ? `Dialogue: 0,${assTime(0.3)},${assTime(3.2)},Default,Quem vai batalhar hoje?
Dialogue: 0,${assTime(3.25)},${assTime(4.85)},Default,Jörmungandr no time amarelo, Leviatã no time preto!`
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
