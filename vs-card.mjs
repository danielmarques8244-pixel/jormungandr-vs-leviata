// Gerado de batalhas-assets/comum/vs-card.mjs — não editar no projeto.
// CARTÃO DE CONFRONTO DIAGONAL (estilo @roletadofolcloreofc) + BILLBOARD.
//
// Cartão: no fim da roleta (shot00a, a partir de 3,35 s, sem mudar os
// 74 s/15 shots) a tela quebra na diagonal rasgada: lutador A (time
// amarelo) no triângulo superior-esquerdo, lutador B (time preto) no
// inferior-direito, os dois em pose de ataque encarando um ao outro,
// VS gigante no meio, nomes e selos dos times. Os lutadores são os
// assets únicos de assets/<slug>.mjs (portraitSVG/fullBodySVG/toon).
//
// HD-2D + BILLBOARD (billboarding): sprite 2D em pé no cenário 3D,
// com sombra de contato no chão e escala por profundidade (y), sempre
// virado para a
// câmera enquanto a câmera orbita o cenário 3D (referência do Daniel:
// youtube.com/shorts/Y40gMqAR_Yw). Aqui, em todo shot de luta, o
// ângulo de órbita θ(t) varre -0,9..0,9 rad e cada lutador recebe:
//   scaleX = 0,92 + 0,08·cos(θ)  (comprime de perfil, abre de frente)
//   rotation -= 2,2°·sin(θ)      (contra-rotação p/ encarar a câmera)
//   skewX = -4°·sin(θ)           (inclinação no cartão/portrait)
//   flip = sinal do lado (dir)   (nunca vira de costas: |θ| < π/2)
// Para lutadores feitos de partes (rig/espécie/serpente), o billboard
// comprime as posições x das partes em volta do centro do lutador e
// multiplica o scaleX de cada parte — o conjunto gira como um sprite.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { compileScene, evaluateScene, frameToSVG } from "@anime-studio/core";
import * as rigHelpers from "./assets/rig-helpers.mjs";
import * as humanoidHelpers from "./assets/humanoid-helpers.mjs";

const FONT = "DejaVu Sans, sans-serif";
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
const ramp = (t, a, b) => smooth((t - a) / (b - a));
const pulse = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
const osc = (t, f, ph = 0) => Math.sin(t * f + ph);

// BILLBOARD: transform do sprite para o ângulo de órbita da câmera.
export function billboard(theta) {
  return {
    sx: 0.92 + 0.08 * Math.cos(theta),
    rotation: -2.2 * Math.sin(theta),
    skewX: -4 * Math.sin(theta),
    flip: Math.cos(theta) >= 0 ? 1 : -1, // nunca de costas (|θ|<π/2)
  };
}
export const billboardTheta = (t, dur) => -0.9 + 1.8 * clamp(t / Math.max(dur, 0.1));

const PAL = {
  hidra: { name: "HIDRA", color: "#34c759", dark: "#1f9d4d", deep: "#123524", belly: "#cdeac0", fx: "#39ff88", eye: "#ffd23f" },
  fafnir: { name: "FAFNIR", color: "#e4572e", dark: "#c23b22", deep: "#3d130d", belly: "#f2c14e", fx: "#ff7a2f", eye: "#ffe873", wing: "#5e1a24" },
  fenix: { name: "FÊNIX", color: "#ff8a1e", dark: "#f06414", deep: "#5c1e02", belly: "#ffd23f", fx: "#ffb03d", eye: "#7a1f00" },
  medusa: { name: "MEDUSA", color: "#2fbf71", dark: "#1e9e57", deep: "#0d3320", belly: "#f2d7b6", fx: "#7dffb0", eye: "#a6ff3d", dress: "#14532d" },
  kitsune: { name: "KITSUNE", color: "#ff9ec4", dark: "#f270a8", deep: "#6e2148", belly: "#fff0f6", fx: "#4dc9ff", eye: "#5b1e3e" },
  bastet: { name: "BASTET", color: "#33334a", dark: "#1d1d2c", deep: "#101018", belly: "#f4d03f", fx: "#ffd23f", eye: "#ffd23f", dress: "#0e6e6e" },
};
const STONE = { color: "#9aa3ab", dark: "#767f88", deep: "#4c545c", belly: "#c3cbd1", fx: "#9aa3ab", eye: "#4c545c" };
const speciesCtx = {
  osc, clamp, stone: false,
  prep: (st) => Math.sin(clamp(st.act || 0, 0, 1) * Math.PI),
  strike: (st) => Math.pow(clamp(st.act || 0, 0, 1), 2),
  legSwing: () => 0,
  blueFlameArt: (s = 1, c1 = "#4dc9ff", c2 = "#c9f2ff", edge = "#1766a3") =>
    `<g transform="scale(${s})"><path d="M 0 60 Q -52 6 -30 -62 Q -14 -22 2 -34 Q -6 -96 26 -142 Q 30 -92 52 -64 Q 78 -18 48 34 Q 26 68 0 60 Z" fill="${c1}" stroke="${edge}" stroke-width="6" stroke-linejoin="round" opacity="0.95"/><path d="M 4 44 Q -22 4 -8 -44 Q 6 -12 16 -22 Q 16 -62 34 -88 Q 44 -40 34 8 Q 22 48 4 44 Z" fill="${c2}" opacity="0.9"/></g>`,
  gaitAmp: (st) => Math.max(clamp((st.speed || 0) / 240, 0, 1), (st.opts?.run || 0) * 0.85),
};

function portraitFor(side, outDir) {
  const { asset, slug, toonFile } = side;
  const helpers = { ...rigHelpers, ...humanoidHelpers, PAL, stonePal: () => STONE, ctx: speciesCtx };
  if (asset.portraitSVG) {
    const p = asset.portraitSVG(helpers);
    return { svg: p.svg, height: p.height || 720, groundY: p.groundY ?? 0 };
  }
  if (asset.fullBodySVG) {
    return { svg: asset.fullBodySVG(1), height: 740, groundY: 322 };
  }
  // toon do kit: renderiza o ator em pose de ataque (punch) e usa o SVG
  const file = `${outDir}/${toonFile}`;
  if (toonFile && existsSync(file)) {
    const doc = JSON.parse(readFileSync(file, "utf8"));
    const scene = compileScene({
      format: "toon-scene", version: 1, width: 1080, height: 1920, fps: 30,
      duration: 1, background: "#000000",
      characters: { a: toonFile },
      actors: [{ id: "a", character: "a", x: 540, y: 1500, scale: 1.35 }],
      props: [], layers: [], tracks: {},
      script: [
        { at: 0, actor: "a", action: "face", direction: "right" },
        { at: 0, actor: "a", action: "play", clip: "punch" },
      ],
    }, { characters: { a: doc } });
    const svg = frameToSVG(evaluateScene(scene, 0.45));
    const inner = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "")
      .replace(/<rect width="100%" height="100%"[^>]*\/>/, "");
    return { svg: `<g transform="scale(0.74) translate(-540 -1500)">${inner}</g>`, height: 560, groundY: 0 };
  }
  return { svg: `<text font-family="${FONT}" font-size="90" font-weight="900" fill="#fff">${slug}</text>`, height: 200, groundY: 0 };
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
function nameArt(name, team) {
  const yellow = team === "a";
  const fs = Math.min(96, Math.floor(560 / Math.max(4, name.length) * 1.55));
  return `<g transform="rotate(-7)">
    <rect x="-300" y="-64" width="600" height="128" rx="22" fill="${yellow ? "#ffd23f" : "#16161c"}"
      stroke="${yellow ? "#0b1020" : "#ffffff"}" stroke-width="7"/>
    <text x="0" y="${fs * 0.36}" text-anchor="middle" font-family="${FONT}" font-size="${fs}"
      font-weight="900" font-style="italic" fill="${yellow ? "#16161c" : "#ffffff"}"
      stroke="${yellow ? "none" : "#000000"}" stroke-width="2" paint-order="stroke">${esc(name)}</text>
    <rect x="-150" y="52" width="300" height="46" rx="23" fill="${yellow ? "#16161c" : "#ffd23f"}"/>
    <text x="0" y="84" text-anchor="middle" font-family="${FONT}" font-size="30" font-weight="900"
      fill="${yellow ? "#ffd23f" : "#16161c"}">${yellow ? "TIME AMARELO" : "TIME PRETO"}</text></g>`;
}
function diagonalBG() {
  // diagonal rasgada de (1080,560) a (0,1360), com dentes (torn edge)
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const k = i / 14, x = 1080 - k * 1080, y = 560 + k * 800;
    const tooth = (i % 2 ? 26 : -14) * (i === 0 || i === 14 ? 0 : 1);
    pts.push([x + tooth * 0.6, y + tooth]);
  }
  const edge = pts.map((p) => p.map((v) => v.toFixed(0)).join(",")).join(" ");
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return `<polygon points="540,960 ${540 + Math.cos(a) * 1500},${960 + Math.sin(a) * 1500} ${540 + Math.cos(a + 0.26) * 1500},${960 + Math.sin(a + 0.26) * 1500}" fill="#ffffff" opacity="0.07"/>`;
  }).join("");
  return `<g>
    <rect x="-200" y="-200" width="1480" height="2320" fill="#16161c"/>
    <polygon points="-200,-200 1280,-200 ${edge} -200,1400" fill="#ffd23f"/>
    <polygon points="-200,-200 1280,-200 ${edge} -200,1400" fill="#000000" opacity="0.08"/>
    ${rays}
    <polyline points="${edge}" fill="none" stroke="#ffffff" stroke-width="16" stroke-linejoin="round"/>
    <polyline points="${edge}" fill="none" stroke="#c62f3b" stroke-width="6" stroke-linejoin="round"/>
    ${pts.filter((_, i) => i % 3 === 1).map(([x, y]) =>
      `<path d="M${x} ${y} l${(x > 540 ? 90 : -90)} ${y > 960 ? 60 : -60} M${x} ${y} l${(x > 540 ? 130 : -130)} 10" stroke="#ffffff" stroke-width="5" opacity="0.65" fill="none"/>`).join("")}
  </g>`;
}
function vsArt() {
  return `<g>
    <circle r="172" fill="#0b1020" stroke="#ffffff" stroke-width="10"/>
    <circle r="146" fill="#c62f3b" stroke="#ffd23f" stroke-width="7"/>
    ${Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return `<path d="M${Math.cos(a) * 150} ${Math.sin(a) * 150} L${Math.cos(a) * 196} ${Math.sin(a) * 196}" stroke="#ffd23f" stroke-width="12" stroke-linecap="round"/>`;
    }).join("")}
    <text x="0" y="62" text-anchor="middle" font-family="${FONT}" font-size="168" font-weight="900"
      font-style="italic" fill="#ffffff" stroke="#0b1020" stroke-width="10" paint-order="stroke">VS</text></g>`;
}

function sampleTrack(dur, fn) {
  const keys = [];
  for (let t = 0; t <= dur + 1e-6; t += 0.1) {
    const tt = Math.min(t, dur);
    const v = fn(tt);
    keys.push([Math.round(tt * 10) / 10, Array.isArray(v)
      ? v.map((x) => Math.round(x * 1000) / 1000) : Math.round(v * 1000) / 1000]);
  }
  return keys;
}
function trackValue(keys, fallback, t) {
  if (!keys || !keys.length) return fallback;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
      if (Array.isArray(v0) || Array.isArray(v1)) return v1;
      return v0 + (v1 - v0) * ((t - t0) / Math.max(1e-6, t1 - t0));
    }
  }
  return keys[keys.length - 1][1];
}

// BILLBOARD em todos os shots: atores (toon) + grupos de props (rig/
// espécie/serpente). Não mexe em HUD/legenda/cenário.
function applyBillboard(doc) {
  const dur = doc.duration || 5;
  doc.tracks = doc.tracks || {};
  for (const actor of doc.actors || []) {
    const baseScale = actor.scale || 1;
    const oldScale = doc.tracks[`actors.${actor.id}.scale`];
    doc.tracks[`actors.${actor.id}.scale`] = sampleTrack(dur, (t) => {
      const bb = billboard(billboardTheta(t, dur));
      const cur = trackValue(oldScale, baseScale, t);
      const sx = Array.isArray(cur) ? cur[0] : cur, sy = Array.isArray(cur) ? cur[1] : cur;
      const ay = trackValue(doc.tracks[`actors.${actor.id}.y`], actor.y || 1400, t);
      const depth = 1 + (ay - 1400) / 6000; // HD-2D: profundidade pelo y
      return [Math.round(sx * bb.sx * depth * 1000) / 1000, sy * depth];
    }).map(([t, v]) => [t, v]);
    addGroundShadow(doc, `hd2dShadow_${actor.id}`, (t) => {
      const ax = trackValue(doc.tracks[`actors.${actor.id}.x`], actor.x || 540, t);
      const ay = trackValue(doc.tracks[`actors.${actor.id}.y`], actor.y || 1400, t);
      return [ax, Math.max(ay, 1180), clamp(1.25 - Math.max(0, 1400 - ay) / 900, 0.45, 1.1)];
    }, dur);
    const oldRot = doc.tracks[`actors.${actor.id}.rotation`];
    doc.tracks[`actors.${actor.id}.rotation`] = sampleTrack(dur, (t) =>
      trackValue(oldRot, actor.rotation || 0, t) + billboard(billboardTheta(t, dur)).rotation);
  }
  const groups = {};
  for (const p of doc.props || []) {
    const m = p.id.match(/^(a|b|echo\d*|clone\d*|jor|lev)_?/);
    if (!m || /^(hp|sp|life|spec|hud|tag|big|caption)/.test(p.id)) continue;
    if (!/^(a_|b_|echo|clone|jor|lev)/.test(p.id)) continue;
    (groups[m[1]] = groups[m[1]] || []).push(p);
  }
  for (const props of Object.values(groups)) {
    if (props.length < 3) continue;
    const centerAt = (t) => {
      const xs = props.map((p) => trackValue(doc.tracks[`props.${p.id}.x`], p.x || 0, t))
        .filter((x) => x > -200 && x < 1280).sort((x, y) => x - y);
      return xs.length ? xs[Math.floor(xs.length / 2)] : 540;
    };
    for (const p of props) {
      const oldX = doc.tracks[`props.${p.id}.x`];
      doc.tracks[`props.${p.id}.x`] = sampleTrack(dur, (t) => {
        const bb = billboard(billboardTheta(t, dur)), cx = centerAt(t);
        const x = trackValue(oldX, p.x || 0, t);
        return cx + (x - cx) * bb.sx;
      });
      const oldScale = doc.tracks[`props.${p.id}.scale`];
      doc.tracks[`props.${p.id}.scale`] = sampleTrack(dur, (t) => {
        const cur = trackValue(oldScale, p.scale || 1, t);
        const bb = billboard(billboardTheta(t, dur));
        return Array.isArray(cur) ? [cur[0] * bb.sx, cur[1]] : cur * bb.sx;
      });
    }
    addGroundShadow(doc, `hd2dShadow_${props[0].id.split("_")[0]}`, (t) => {
      const ys = props.map((p) => trackValue(doc.tracks[`props.${p.id}.y`], p.y || 0, t))
        .filter((y) => y > 600 && y < 1850).sort((x, y) => x - y);
      const feet = ys.length ? ys[Math.floor(ys.length * 0.85)] : 1500;
      return [centerAt(t), Math.max(feet, 1180), 1];
    }, dur);
  }
}


// HD-2D: sombra de contato elíptica sob cada lutador (sprite em pé no
// cenário 3D), seguindo x/y e encolhendo quando ele sobe (pulo/voo).
function addGroundShadow(doc, id, posAt, dur) {
  if ((doc.props || []).some((p) => p.id === id)) return;
  doc.props.push({ id, x: 540, y: 1500, z: 4, scale: 1, opacity: 0.38, rotation: 0, parallax: 0,
    art: `<ellipse rx="190" ry="36" fill="#000000"/><ellipse rx="120" ry="22" fill="#000000" opacity="0.7"/>` });
  doc.tracks[`props.${id}.x`] = sampleTrack(dur, (t) => posAt(t)[0]);
  doc.tracks[`props.${id}.y`] = sampleTrack(dur, (t) => posAt(t)[1]);
  doc.tracks[`props.${id}.scale`] = sampleTrack(dur, (t) => posAt(t)[2]);
  doc.tracks[`props.${id}.opacity`] = sampleTrack(dur, (t) => 0.38 * posAt(t)[2]);
}


// HD-2D (base: claude-animated-shorts, MIT — técnica adaptada, sem copiar
// conteúdo): mundo colorido com contorno de tinta, desfoque de lente no
// fundo (DOF), névoa no horizonte, poça de luz quente + sombra azul/roxa,
// câmera deslizando (creep) — replicado no motor atual (three.js+Remotion
// não cabe no zip/Buildkite atual sem trocar o render inteiro).
function applyHd2d(doc) {
  const dur = doc.duration || 5;
  doc.tracks = doc.tracks || {};
  for (const p of doc.props || []) {
    if (/^(bg|parFar|parallaxMid)/.test(p.id) && !p.art.includes("hd2dDof")) {
      p.art = `<defs><filter id="hd2dDof" x="-5%" y="-5%" width="110%" height="110%">`
        + `<feGaussianBlur stdDeviation="3.2"/></filter></defs>`
        + `<g filter="url(#hd2dDof)">${p.art}</g>`;
    }
  }
  const overlay = (id, art, z, op) => {
    if ((doc.props || []).some((p) => p.id === id)) return;
    doc.props.push({ id, art, x: 540, y: 960, z, scale: 1, opacity: op, rotation: 0, parallax: 0 });
    doc.tracks[`props.${id}.x`] = sampleTrack(dur, (t) => 540 + Math.sin(billboardTheta(t, dur)) * 14);
  };
  overlay("hd2dFog", `<g transform="translate(-540 -960)"><rect x="0" y="980" width="1080" height="300" fill="#b8d0ec" opacity="0.16"/>`
    + `<rect x="0" y="1120" width="1080" height="180" fill="#8a6f8a" opacity="0.12"/></g>`, 6, 1);
  overlay("hd2dLightPool", `<ellipse cx="0" cy="560" rx="620" ry="190" fill="#ffd08a" opacity="0.20"/>`
    + `<ellipse cx="0" cy="560" rx="380" ry="115" fill="#fff3d6" opacity="0.22"/>`, 7, 1);
  overlay("hd2dGrade", `<g transform="translate(-540 -960)"><rect width="1080" height="1920" fill="#3e7fd2" opacity="0.05"/>`
    + `<rect y="1500" width="1080" height="420" fill="#241438" opacity="0.14"/></g>`, 88, 1);
}

function applyCard(doc, cfg, outDir) {
  const dur = doc.duration || 5;
  const t0 = cfg.cardAt ?? 3.35; // roleta dupla: cartão depois da 2ª parada
  const pa = portraitFor(cfg.a, outDir), pb = portraitFor(cfg.b, outDir);
  const fighter = (p, flip) => {
    const s = 780 / Math.max(300, p.height);
    const bb = billboard(flip > 0 ? -0.55 : 0.55);
    return `<g transform="scale(${flip * s * bb.sx} ${s}) skewX(${bb.skewX}) translate(0 ${-p.groundY})">${p.svg}</g>`;
  };
  const add = (id, art, x, y, z, anim) => {
    doc.props.push({ id, art, x, y, z, scale: 1, opacity: 0, rotation: 0, parallax: 0 });
    for (const [k, fn] of Object.entries(anim)) doc.tracks[`props.${id}.${k}`] = sampleTrack(dur, fn);
  };
  doc.tracks = doc.tracks || {};
  add("vsCardBG", `<g transform="translate(-540 -960)">${diagonalBG()}</g>`, 540, 960, 200, {
    opacity: (t) => ramp(t, t0, t0 + 0.22),
    scale: (t) => 1.06 - 0.06 * ramp(t, t0, t0 + 0.4),
  });
  add("vsCardA", fighter(pa, 1), 320, 990, 210, {
    opacity: (t) => ramp(t, t0 + 0.08, t0 + 0.3),
    x: (t) => 320 - 340 * (1 - ramp(t, t0 + 0.05, t0 + 0.45)) + Math.sin(Math.max(0, t - t0) * 7) * 10 * ramp(t, t0 + 0.5, t0 + 0.8),
    y: (t) => 990 + Math.abs(Math.sin(Math.max(0, t - t0) * 7)) * -16 * ramp(t, t0 + 0.5, t0 + 0.8),
    rotation: (t) => 4 * Math.sin(Math.max(0, t - t0) * 7) * ramp(t, t0 + 0.5, t0 + 0.8),
  });
  add("vsCardB", fighter(pb, -1), 810, 1630, 210, {
    opacity: (t) => ramp(t, t0 + 0.14, t0 + 0.36),
    x: (t) => 810 + 340 * (1 - ramp(t, t0 + 0.1, t0 + 0.5)) - Math.sin(Math.max(0, t - t0) * 7 + 1.2) * 10 * ramp(t, t0 + 0.5, t0 + 0.8),
    y: (t) => 1630 + Math.abs(Math.sin(Math.max(0, t - t0) * 7 + 1.2)) * -16 * ramp(t, t0 + 0.5, t0 + 0.8),
    rotation: (t) => -4 * Math.sin(Math.max(0, t - t0) * 7 + 1.2) * ramp(t, t0 + 0.5, t0 + 0.8),
  });
  add("vsCardNameA", nameArt(cfg.a.name, "a"), 330, 200, 220, {
    opacity: (t) => ramp(t, t0 + 0.2, t0 + 0.42),
    x: (t) => 330 - 260 * (1 - ramp(t, t0 + 0.15, t0 + 0.5)),
  });
  add("vsCardNameB", nameArt(cfg.b.name, "b"), 750, 1790, 220, {
    opacity: (t) => ramp(t, t0 + 0.26, t0 + 0.48),
    x: (t) => 750 + 260 * (1 - ramp(t, t0 + 0.2, t0 + 0.55)),
  });
  add("vsCardVS", vsArt(), 540, 1080, 230, {
    opacity: (t) => ramp(t, t0 + 0.3, t0 + 0.45),
    scale: (t) => (0.2 + 1.05 * ramp(t, t0 + 0.3, t0 + 0.62)) * (1 + 0.045 * Math.sin(Math.max(0, t - t0) * 9)),
    rotation: (t) => -8 + 8 * ramp(t, t0 + 0.3, t0 + 0.62) + 2.5 * Math.sin(Math.max(0, t - t0) * 9),
  });
  doc.script = doc.script || [];
  doc.script.push(
    { at: t0 + 0.3, action: "fx", type: "burst", x: 540, y: 1080, duration: 0.7, scale: 0.9, color: "#ffd23f", fill: "#ffffff" },
    { at: t0 + 0.3, action: "shake", duration: 0.4, amount: 14 },
  );
}

// Chamado pelo build-shots (gerado) depois de gerar as 15 cenas.
export function applyVsCardBillboard(outDir, cfg) {
  const ids = ["shot00a", "shot00b", "shot00c", "shot01", "shot02", "shot03", "shot04",
    "shot05", "shot06", "shot07", "shot08", "shot09", "shot10", "shot11", "shot12"];
  for (const id of ids) {
    const file = `${outDir}/${id}.scene.json`;
    if (!existsSync(file)) continue;
    const doc = JSON.parse(readFileSync(file, "utf8"));
    applyHd2d(doc); // HD-2D: DOF/fog/luz/grade
    applyBillboard(doc); // billboarding em todos os shots
    if (id === "shot00a") applyCard(doc, cfg, outDir);
    writeFileSync(file, JSON.stringify(doc));
  }
}

// ---------- ROLETA DUPLA (v6.1, ordem Daniel) ----------
// shot00a: duas roletas empilhadas com nomes de VÁRIOS deuses/criaturas.
// Cima AMARELA com CAVEIRA no centro (time amarelo), baixo PRETA com
// ANKH — símbolo da vida (time preto). Gira as duas; para PRIMEIRO a de
// cima ("No time amarelo vai ter X!"), depois a de baixo parando DEVAGAR
// ("Time preto vai ter Y!"), e só então o cartão diagonal (cfg.cardAt).
// Genérico/parametrizado: pool de nomes, seed, tempos de parada e os
// vencedores vêm do cfg do projeto (A = amarelo, B = preto).
export const ROULETTE_POOL = ["ZEUS", "ODIN", "ANÚBIS", "THOR", "HADES", "RÁ",
  "ATENA", "LOKI", "FÊNIX", "HIDRA", "CÉRBERO", "ÍSIS", "ARES", "FREYA",
  "OSÍRIS", "APOLO", "HÉRCULES", "BASTET", "JÖRMUNGANDR", "LEVIATÃ"];
const escTxt = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
function seededShuffle(arr, seed) {
  let a = seed >>> 0;
  const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
// Monta os 10 segmentos de cada roda: vencedor + 9 nomes do pool
// (sem repetir entre as rodas, sem o outro vencedor).
export function rouletteSegments(winnerA, winnerB, { pool = ROULETTE_POOL, seed = 13 } = {}) {
  const others = seededShuffle(pool.filter(n => n !== winnerA && n !== winnerB), seed);
  const mk = (winner, slice, at) => {
    const names = [...slice]; names.splice(at, 0, winner);
    return { names, winnerIndex: at };
  };
  return [mk(winnerA, others.slice(0, 9), seed % 10),
          mk(winnerB, others.slice(9, 18), (seed * 7 + 3) % 10)];
}
export function skullArt(s = 1) {
  return `<g transform="scale(${s})">
    <path d="M -62 18 Q -70 -58 0 -74 Q 70 -58 62 18 Q 58 44 38 50 L 38 78 Q 0 90 -38 78 L -38 50 Q -58 44 -62 18 Z"
      fill="#f4ecd8" stroke="#16161c" stroke-width="9" stroke-linejoin="round"/>
    <ellipse cx="-27" cy="-8" rx="17" ry="21" fill="#16161c"/>
    <ellipse cx="27" cy="-8" rx="17" ry="21" fill="#16161c"/>
    <circle cx="-27" cy="-8" r="6" fill="#ffd23f"/><circle cx="27" cy="-8" r="6" fill="#ffd23f"/>
    <polygon points="0,12 -11,36 11,36" fill="#16161c"/>
    ${[-24, -8, 8, 24].map(x => `<path d="M ${x} 56 L ${x} 80" stroke="#16161c" stroke-width="6" stroke-linecap="round"/>`).join("")}
    <path d="M -34 -62 Q -18 -44 -26 -28" fill="none" stroke="#16161c" stroke-width="5" opacity="0.55" stroke-linecap="round"/>
  </g>`;
}
export function ankhArt(s = 1) { // símbolo da vida (ankh) — NÃO é suástica
  return `<g transform="scale(${s})">
    <ellipse cx="0" cy="-46" rx="34" ry="46" fill="none" stroke="#ffd23f" stroke-width="24"/>
    <path d="M 0 0 L 0 92 M -52 22 L 52 22" stroke="#ffd23f" stroke-width="24" stroke-linecap="round"/>
    <ellipse cx="0" cy="-46" rx="34" ry="46" fill="none" stroke="#fff3c4" stroke-width="7"/>
    <path d="M 0 0 L 0 92 M -52 22 L 52 22" stroke="#fff3c4" stroke-width="6" stroke-linecap="round"/>
  </g>`;
}
// Roda de 10 segmentos; segmento 0 centrado no topo (ponteiro).
// theme "yellow" = amarela/caveira, "black" = preta/ankh.
export function doubleWheelArt(names, theme = "yellow") {
  const R = 285, yellow = theme === "yellow";
  const fills = yellow ? ["#ffd23f", "#f2a71b"] : ["#16161c", "#2c2c38"];
  const ink = yellow ? "#16161c" : "#ffd23f";
  let segs = "";
  names.forEach((name, i) => {
    const a0 = (-90 + i * 36 - 18) * Math.PI / 180, a1 = (-90 + i * 36 + 18) * Math.PI / 180;
    const mid = (-90 + i * 36) * Math.PI / 180;
    const font = Math.max(18, Math.min(40, Math.floor(148 / (name.length * 0.72))));
    const tx = Math.cos(mid) * 194, ty = Math.sin(mid) * 194;
    segs += `<path d="M 0 0 L ${(Math.cos(a0) * R).toFixed(1)} ${(Math.sin(a0) * R).toFixed(1)} A ${R} ${R} 0 0 1 ${(Math.cos(a1) * R).toFixed(1)} ${(Math.sin(a1) * R).toFixed(1)} Z"
        fill="${fills[i % 2]}" stroke="${yellow ? "#16161c" : "#ffd23f"}" stroke-width="5" stroke-linejoin="round"/>
      <text x="${tx.toFixed(0)}" y="${ty.toFixed(0)}" text-anchor="middle" dominant-baseline="middle"
        transform="rotate(${(-90 + i * 36 + 90).toFixed(0)} ${tx.toFixed(0)} ${ty.toFixed(0)})"
        font-family="${FONT}" font-size="${font}" font-weight="900" font-style="italic" fill="${ink}">${escTxt(name)}</text>`;
  });
  let lights = "";
  for (let i = 0; i < 20; i++) {
    const a = i / 20 * Math.PI * 2;
    lights += `<circle cx="${(Math.cos(a) * (R + 17)).toFixed(0)}" cy="${(Math.sin(a) * (R + 17)).toFixed(0)}" r="10"
      fill="${i % 2 ? "#ffffff" : (yellow ? "#16161c" : "#ffd23f")}"/>`;
  }
  return `<g>
    <circle r="${R + 34}" fill="${yellow ? "#16161c" : "#ffd23f"}"/>
    ${lights}${segs}
    <circle r="${R}" fill="none" stroke="${yellow ? "#16161c" : "#ffd23f"}" stroke-width="8"/>
    <circle r="104" fill="${yellow ? "#16161c" : "#0b0b12"}" stroke="#ffd23f" stroke-width="9"/>
  </g>`;
}
const roulettePointerArt = (fill) => `<g>
  <polygon points="-44,-56 44,-56 0,54" fill="#c62f3b" stroke="#16161c" stroke-width="7" stroke-linejoin="round"/>
  <circle cy="-56" r="23" fill="${fill}" stroke="#16161c" stroke-width="7"/>
  <circle cy="-56" r="9" fill="#16161c"/></g>`;
const teamTagWheelArt = (text, bg, fg) => `<g>
  <rect x="-196" y="-40" width="392" height="80" rx="40" fill="${bg}" stroke="#16161c" stroke-width="6"/>
  <text y="15" text-anchor="middle" font-family="${FONT}" font-size="42" font-weight="900" font-style="italic" fill="${fg}" letter-spacing="1">${escTxt(text)}</text></g>`;

// Cena shot00a (5s) da roleta dupla. deps = motor do projeto
// ({Scene, wheelBG, bigTextArt, teamSealArt}); cfg = CFG do build-shots
// (A/B com species/name/vsPose/vsScale). opts: pool, seed, stopA, stopB.
export function buildDoubleRoulette(deps, cfg, opts = {}) {
  const { Scene, wheelBG, bigTextArt, teamSealArt } = deps;
  const stopA = opts.stopA ?? 1.7, stopB = opts.stopB ?? 3.0;
  const [segA, segB] = rouletteSegments(cfg.A.name, cfg.B.name, opts);
  const sc = new Scene(5, wheelBG(), { bgScale: 1.5 });
  const titleCase = (n) => n.charAt(0) + n.slice(1).toLowerCase();
  sc.prop("title", bigTextArt("QUEM VAI BATALHAR HOJE?", "#ffd23f"),
    { x: 540, y: 182, z: 92, parallax: 0, anim: {
      scale: (t) => (0.86 + 0.14 * ramp(t, 0, 0.5)) * (1 + 0.02 * Math.sin(t * 5)) } });
  // giro com desaceleração: final alinha o vencedor no ponteiro (topo);
  // a de baixo gira mais e para DEVAGAR (expoente maior, parada tardia).
  const spin = (winnerIndex, stop, turns, expo) => {
    const final = -winnerIndex * 36;
    return (t) => {
      if (t >= stop) return final + 3.5 * Math.sin(Math.min(1, (t - stop) / 0.5) * Math.PI) * (1 - ramp(t, stop, stop + 0.65));
      const k = clamp(t / stop);
      return final - turns * 360 * Math.pow(1 - k, expo);
    };
  };
  const wheels = [
    { id: "wheelA", seg: segA, theme: "yellow", x: 415, y: 665, stop: stopA, tagX: 252, tagY: 302, tagRot: -5,
      spinFn: spin(segA.winnerIndex, stopA, 3, 3), tag: "TIME AMARELO", tagBg: "#ffd23f", tagFg: "#16161c" },
    { id: "wheelB", seg: segB, theme: "black", x: 665, y: 1285, stop: stopB, tagX: 250, tagY: 1002, tagRot: 4,
      spinFn: spin(segB.winnerIndex, stopB, 4, 4), tag: "TIME PRETO", tagBg: "#16161c", tagFg: "#ffd23f" },
  ];
  for (const w of wheels) {
    sc.prop(w.id, doubleWheelArt(w.seg.names, w.theme),
      { x: w.x, y: w.y, z: 30, anim: { rotation: w.spinFn,
        scale: (t) => 0.88 + 0.05 * ramp(t, 0, 0.5) + 0.035 * pulse(t, w.stop, w.stop + 0.18, w.stop + 0.55, w.stop + 0.95) } });
    // caveira/ankh ERETOS no centro (não giram com a roda)
    sc.prop(`${w.id}Center`, w.theme === "yellow" ? skullArt(0.98) : ankhArt(0.88),
      { x: w.x, y: w.y, z: 32, anim: {
        scale: (t) => 0.93 + 0.1 * pulse(t, w.stop, w.stop + 0.2, w.stop + 0.6, w.stop + 1.0),
        rotation: (t) => 3 * Math.sin(t * 2.2 + (w.theme === "yellow" ? 0 : 2)) } });
    sc.prop(`${w.id}Pointer`, roulettePointerArt(w.theme === "yellow" ? "#ffd23f" : "#16161c"),
      { x: w.x, y: w.y - 340, z: 40, anim: {
        rotation: (t) => t < w.stop ? Math.sin(t * 24) * 8 * Math.pow(1 - t / w.stop, 1.5) : 0,
        scale: (t) => 0.85 + 0.16 * pulse(t, w.stop, w.stop + 0.16, w.stop + 0.5, w.stop + 0.85) } });
    sc.prop(`${w.id}Tag`, teamTagWheelArt(w.tag, w.tagBg, w.tagFg),
      { x: w.tagX, y: w.tagY, z: 41, rotation: w.tagRot, parallax: 0, anim: {
        scale: (t) => 0.72 + 0.14 * ramp(t, 0.1, 0.55) + 0.06 * pulse(t, w.stop, w.stop + 0.2, w.stop + 0.6, w.stop + 1) } });
  }
  // lutadores fantasma ao lado da sua roda; acendem quando ela para
  const fighters = [
    { who: "A", dir: 1, x: 838, y: 790, stop: stopA, sealY: 1052 },
    { who: "B", dir: -1, x: 242, y: 1410, stop: stopB, sealY: 1652 },
  ];
  for (const f of fighters) {
    const c = cfg[f.who];
    sc.char(f.who.toLowerCase(), c.species, f.dir, (t) => {
      const s = c.vsPose(t), on = ramp(t, f.stop, f.stop + 0.25);
      return { ...s, x: f.x + f.dir * 36 * on,
        y: f.y - Math.abs(Math.sin(t * 3.4 + (f.who === "A" ? 0 : 1.6))) * 22,
        alpha: 0.16 + 0.84 * on, opts: { ...(s.opts || {}), faceCam: 1 - on } };
    }, { z: 36, scale: (c.vsScale ?? 0.72) * 1.34 });
    const yellow = f.who === "A";
    sc.prop(`reveal${f.who}`,
      teamSealArt(`${c.name} NO TIME ${yellow ? "AMARELO" : "PRETO"}`,
        yellow ? "#ffd23f" : "#16161c", yellow ? "#16161c" : "#ffd23f"),
      { x: f.x, y: f.sealY, z: 90, opacity: 0, parallax: 0, anim: {
        opacity: (t) => ramp(t, f.stop + 0.05, f.stop + 0.35),
        y: (t) => f.sealY + 60 * (1 - ramp(t, f.stop + 0.05, f.stop + 0.45)),
        scale: (t) => (0.62 + 0.2 * ramp(t, f.stop + 0.05, f.stop + 0.45)) } });
  }
  // clash de abertura + explosão em cada parada (a 2ª maior, com confete)
  sc.fx(0.15, "explosion", 540, 940, "#ffd23f", "#ffffff", 0.85, 0.7).shake(0.15, 13, 0.4);
  sc.fx(stopA, "sparkle", 415, 400, "#ffd23f", "#ffffff", 1.1, 0.9).shake(stopA, 14, 0.4);
  sc.fx(stopB, "sparkle", 665, 1020, "#ffd23f", "#ffffff", 1.3, 1.0).shake(stopB, 17, 0.5);
  sc.script.push({ at: stopB, action: "particles", preset: "confetti", x: 540, y: 760,
    duration: 1.4, burst: 70, max: 90, color: ["#ffd23f", "#ffffff", "#16161c"],
    size: [6, 12], speed: [180, 520], lifetime: [0.7, 1.4], gravity: 520, seed: 42 });
  sc.script.push({ at: 0, action: "camera", x: 500, y: 920, zoom: 0.94, rotation: -1.6, duration: 0.05 });
  sc.camera(0.05, 0.88, 1.3, 520, 940).camera(stopA, 0.95, 1.1, 500, 880)
    .camera(stopB, 0.92, 0.9, 560, 1010).camera(4.3, 0.9, 0.7, 540, 960);
  sc.caption("Quem vai batalhar hoje?", { a: 0.25, b: stopA - 0.12, id: "caption1" });
  sc.caption(`No time amarelo vai ter ${titleCase(cfg.A.name)}!`,
    { a: stopA + 0.05, b: stopB - 0.08, id: "caption2" });
  sc.caption(`Time preto vai ter ${titleCase(cfg.B.name)}!`,
    { a: stopB + 0.05, b: 4.85, id: "caption3" });
  return sc;
}
