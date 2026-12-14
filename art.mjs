// Gerado de batalhas-assets (templates/) — não editar à mão; edite o asset em batalhas-assets/personagens/ e rode sincronizar.mjs.
import { JOR, segmentArt, finArt, tailArt, headArt as jorHead, jawArt as jorJaw } from "./assets/jormungandr.mjs";
import { LEV, headArt as levHead, jawArt as levJaw } from "./assets/leviata.mjs";
export { JOR, LEV, segmentArt, finArt, tailArt };
export const headArt = (species, dir = 1) => species === "jor" ? jorHead(dir) : levHead(dir);
export const jawArt = (species, dir = 1) => species === "jor" ? jorJaw(dir) : levJaw(dir);
// Arte 100% por código (SVG) — refação 10: Jörmungandr vs Leviatã.
// Serpentes de verdade: corpo segmentado sem patas (ver serpents.mjs),
// cabeça/mandíbula próprias, mar com ondas/navios/tempestade.
// Reaproveita dos 7 primeiros: cartão VS verde cima/vermelho baixo com
// sunburst, medidor, texto grande dourado, legenda inferior, FX na cor
// de cada lutador. Corrige: texto medido para caber, legenda só no tempo
// da fala, cenário temático de verdade, nada cortado nas bordas.

export const W = 1080, H = 1920;

const FONT = "DejaVu Sans, sans-serif";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Largura estimada conservadora p/ DejaVu Sans Bold em caixa alta.
export function fitFont(text, maxW, maxFont) {
  const per = 0.84;
  return Math.max(34, Math.min(maxFont, Math.floor(maxW / (Math.max(1, text.length) * per))));
}
export function wrap(text, maxChars) {
  const words = text.split(" "); const lines = []; let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars && cur) { lines.push(cur); cur = w; }
    else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
}

// ---------- texto grande épico (medido, 1-2 linhas, sempre dentro da tela)
export function bigTextArt(text, color = "#ffd23f") {
  const lines = wrap(text, 17);
  const font = Math.min(...lines.map((l) => fitFont(l, 950, lines.length > 1 ? 88 : 104)));
  const lh = font * 1.08, y0 = -((lines.length - 1) * lh) / 2;
  const tspans = lines.map((l, i) =>
    `<text x="0" y="${(y0 + i * lh).toFixed(0)}" text-anchor="middle" font-family="${FONT}" font-size="${font}" font-weight="900" font-style="italic" fill="${color}" stroke="#0b1020" stroke-width="${Math.max(6, font / 9).toFixed(0)}" paint-order="stroke" letter-spacing="1">${esc(l)}</text>`).join("");
  return `<g>${tspans}</g>`;
}

// ---------- legenda (só durante a fala; opacidade via track)
export function captionArt(text) {
  const lines = wrap(text, 30).slice(0, 2);
  const font = 46, lh = 56, y0 = -((lines.length - 1) * lh) / 2 + 16;
  const tspans = lines.map((l, i) =>
    `<text x="0" y="${(y0 + i * lh).toFixed(0)}" text-anchor="middle" font-family="${FONT}" font-size="${font}" font-weight="700" fill="#ffffff" stroke="#000000" stroke-width="7" paint-order="stroke">${esc(l)}</text>`).join("");
  return `<g><rect x="-470" y="-78" width="940" height="156" rx="26" fill="#050b18" opacity="0.86"/>${tspans}</g>`;
}

// ---------- medidor MARÉ (fundo visível, preenchimento alinhado ao %)
export function meterArt(pct, label = "MARÉ") {
  const bw = 620, fill = Math.round((bw * pct) / 100);
  return `<g>
    <rect x="-430" y="-34" width="860" height="68" rx="34" fill="#050b18" opacity="0.72"/>
    <text x="-398" y="13" font-family="${FONT}" font-size="36" font-weight="900" fill="#7ff0d4" letter-spacing="2">${label}</text>
    <rect x="-250" y="-17" width="${bw}" height="34" rx="17" fill="#2a4a66" stroke="#7ff0d4" stroke-width="2.5"/>
    <rect x="-250" y="-17" width="${fill}" height="34" rx="17" fill="#2ea8c9"/>
    <rect x="-250" y="-17" width="${fill}" height="15" rx="7" fill="#bfe8ff" opacity="0.75"/>
    <text x="392" y="14" text-anchor="end" font-family="${FONT}" font-size="38" font-weight="900" fill="#ffffff" stroke="#0b1020" stroke-width="5" paint-order="stroke">${pct}%</text>
  </g>`;
}

// ---------- cenário: mar de verdade (tempestade, navios, abismo)
function waveRow(y, amp, color, opacity, phase = 0) {
  let d = `M -60 ${y}`;
  for (let x = -60; x <= 1140; x += 60) {
    const yy = y + Math.sin((x + phase) / 90) * amp;
    d += ` Q ${x + 30} ${yy - amp * 1.6} ${x + 60} ${y + Math.sin((x + 60 + phase) / 90) * amp}`;
  }
  d += ` L 1140 1980 L -60 1980 Z`;
  return `<path d="${d}" fill="${color}" opacity="${opacity}"/>`;
}
function foamCrests(y, amp, phase = 0, n = 9) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = 40 + i * 122 + ((i * 37 + phase) % 50);
    const yy = y + Math.sin((x + phase) / 90) * amp - amp * 0.9;
    s += `<path d="M ${x - 42} ${yy} Q ${x} ${yy - 22} ${x + 42} ${yy} Q ${x} ${yy + 10} ${x - 42} ${yy} Z" fill="#eafcff" opacity="0.45"/>`;
  }
  return s;
}
export function shipArt(scale = 1, dark = "#0a1626") {
  return `<g transform="scale(${scale})">
    <path d="M -95 0 L 95 0 L 62 42 L -62 42 Z" fill="${dark}"/>
    <rect x="-6" y="-128" width="12" height="130" fill="${dark}"/>
    <path d="M 4 -124 L 4 -18 L 78 -18 Z" fill="#dfe9f2" opacity="0.92"/>
    <path d="M -10 -108 L -10 -18 L -66 -18 Z" fill="#b9c9d8" opacity="0.9"/>
    <path d="M 6 -128 L 52 -116 L 6 -102 Z" fill="#c62f3b"/>
  </g>`;
}
export function seaBG(variant = "storm") {
  const dark = variant === "dark", calm = variant === "calm";
  const sky1 = dark ? "#04070f" : calm ? "#1d4e6e" : "#12283f";
  const sky2 = dark ? "#0a1424" : calm ? "#3d7ea6" : "#274b66";
  const sea1 = dark ? "#06202f" : "#0d4a66", sea2 = dark ? "#020d16" : "#04263a";
  let clouds = "", bubbles = "", weed = "", rays = "";
  for (let i = 0; i < 7; i++) {
    const x = 60 + i * 155, y = 90 + (i % 3) * 85, r = 95 + (i % 4) * 28;
    clouds += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.42}" fill="#0a1828" opacity="0.72"/>
               <ellipse cx="${x + 55}" cy="${y + 26}" rx="${r * 0.7}" ry="${r * 0.34}" fill="#132a42" opacity="0.8"/>`;
  }
  for (let i = 0; i < 26; i++) {
    const x = (i * 173) % 1040 + 20, y = 1120 + ((i * 211) % 680), r = 4 + (i % 5) * 3;
    bubbles += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#bfe8ff" stroke-width="2.5" opacity="0.5"/>`;
  }
  for (let i = 0; i < 6; i++) {
    const x = 70 + i * 185, h = 150 + (i % 3) * 70;
    weed += `<path d="M ${x} 1920 Q ${x - 34} ${1920 - h * 0.55} ${x + 8} ${1920 - h} Q ${x + 40} ${1920 - h * 0.5} ${x + 26} 1920 Z" fill="#0a3d33" opacity="0.85"/>`;
  }
  if (!dark) for (let i = 0; i < 4; i++)
    rays += `<polygon points="${180 + i * 240},1040 ${330 + i * 240},1040 ${470 + i * 240},1920 ${250 + i * 240},1920" fill="#bfe8ff" opacity="0.07"/>`;
  const bolt = dark ? "" : `<polygon points="856,170 800,380 848,380 776,600 916,350 862,350 922,170" fill="#ffe873" opacity="0.16"/>`;
  // v6.1 base do mar: horizonte legível (linha de luz + espuma distante),
  // reflexo da lua cintilando na superfície e faixas de profundidade.
  let horizonFoam = "", moonGlitter = "", depthBands = "";
  for (let i = 0; i < 16; i++) {
    const x = 18 + i * 68 + ((i * 29) % 26), w = 26 + (i % 4) * 12;
    horizonFoam += `<rect x="${x}" y="${676 + (i % 3) * 9}" width="${w}" height="5" rx="2.5" fill="#dff6ff" opacity="${0.34 + (i % 3) * 0.12}"/>`;
  }
  for (let i = 0; i < 15; i++) {
    const y = 716 + i * 52, w = 34 + i * 9, x = 836 - w / 2 + ((i * 37) % 44) - 22;
    moonGlitter += `<rect x="${x.toFixed(0)}" y="${y}" width="${w}" height="${5 + (i % 3) * 2}" rx="3" fill="#e8f4ff" opacity="${(0.3 - i * 0.013).toFixed(2)}"/>`;
  }
  for (let i = 0; i < 5; i++) {
    const y = 980 + i * 180;
    depthBands += `<ellipse cx="540" cy="${y}" rx="${400 + i * 20}" ry="${52 + i * 12}" fill="#02121f" opacity="${0.1 + i * 0.035}"/>
      <path d="M ${60 + (i % 3) * 90} ${y - 64} Q 540 ${y - 118 - i * 8} ${1020 - (i % 2) * 80} ${y - 64}" fill="none" stroke="#7fd4f2" stroke-width="4" stroke-linecap="round" opacity="${0.16 - i * 0.02}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky1}"/><stop offset="1" stop-color="${sky2}"/></linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sea1}"/><stop offset="0.42" stop-color="${dark ? "#04202f" : "#083a55"}"/><stop offset="1" stop-color="${sea2}"/></linearGradient>
  </defs>
  <rect width="${W}" height="700" fill="url(#sky)"/>
  <circle cx="880" cy="180" r="74" fill="#e8f4ff" opacity="${dark ? 0.9 : 0.55}"/>
  <circle cx="880" cy="180" r="118" fill="#e8f4ff" opacity="0.14"/>
  ${clouds}${bolt}
  <rect y="660" width="${W}" height="1260" fill="url(#sea)"/>
  <rect y="654" width="${W}" height="7" fill="#cfeeff" opacity="${dark ? 0.4 : 0.62}"/>
  <rect y="661" width="${W}" height="16" fill="#9fdcf5" opacity="0.22"/>
  ${horizonFoam}
  ${waveRow(700, 16, "#155a7d", 0.8, 30)}${foamCrests(700, 16, 30, 8)}
  ${waveRow(775, 20, "#0f4a6b", 0.85, 140)}${foamCrests(775, 20, 140, 7)}
  ${waveRow(880, 24, "#0c3f5e", 0.9, 60)}${foamCrests(880, 24, 60, 6)}
  ${moonGlitter}${depthBands}
  ${rays}${bubbles}
  <path d="M 0 1920 L 0 1810 L 190 1760 L 380 1830 L 620 1770 L 850 1840 L 1080 1780 L 1080 1920 Z" fill="#03141f"/>
  ${weed}
  </svg>`;
}
// Água em primeiro plano (z acima do corpo): superfície + faixa submersa translúcida.
export function waterFG(y = 1040) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    ${waveRow(y, 26, "#0e5a7d", 0.42, 80)}
    ${waveRow(y + 190, 30, "#083d59", 0.34, 220)}
    ${waveRow(y + 420, 34, "#052b42", 0.4, 10)}
    ${foamCrests(y, 26, 80)}
  </svg>`;
}

// ---------- serpente: segmentos, barbatana, cauda, cabeça, mandíbula

// Cabeça virada para +x (dir=1) ou espelhada (dir=-1). Âncora = pescoço/dobradiça.

export function tongueArt() {
  return `<g><path d="M 0 0 L 92 4 M 92 4 L 126 -14 M 92 4 L 128 20" fill="none" stroke="#ff4d6d" stroke-width="9" stroke-linecap="round"/></g>`;
}

// ---------- efeitos próprios
export function foamArt(color = "#eafcff") {
  let s = "";
  for (let i = 0; i < 9; i++) {
    const x = -116 + i * 29, y = -6 - (i % 3) * 9;
    s += `<circle cx="${x}" cy="${y}" r="${20 + (i % 4) * 6}" fill="${color}" opacity="0.9"/>`;
  }
  return `<g>${s}<ellipse cx="0" cy="12" rx="140" ry="20" fill="${color}" opacity="0.88"/></g>`;
}
export function waveWallArt() {
  return `<g>
    <path d="M -300 260 Q -320 -160 -60 -330 Q 190 -470 320 -250 Q 210 -300 190 -170 Q 300 -60 260 260 Z" fill="#17698c" opacity="0.94"/>
    <path d="M -210 240 Q -220 -80 -40 -210 Q 110 -310 205 -190" fill="none" stroke="#aee9ff" stroke-width="11" stroke-linecap="round" opacity="0.65"/>
    ${[[-250, -180], [-90, -320], [90, -370], [250, -270], [300, -90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="#eafcff" opacity="0.9"/>`).join("")}
  </g>`;
}
export function cloudArt(color, opacity = 0.75) {
  let s = "";
  for (let i = 0; i < 8; i++) {
    const x = -150 + i * 44, y = Math.sin(i * 1.7) * 42;
    s += `<circle cx="${x}" cy="${y}" r="${34 + (i % 3) * 13}" fill="${color}" opacity="${opacity * 0.62}"/>`; // r4 menor/translucido
  }
  return `<g>${s}</g>`;
}
export function steamConeArt(dir = 1) {
  const inner = `
    <!-- r2 cone pontudo, sem oval -->
    <path d="M 0 -40 Q 260 -104 500 -34 L 580 0 L 492 42 Q 250 112 0 46 Q -36 0 0 -40 Z" fill="${LEV.breath}" opacity="0.34"/>
    <path d="M 4 -22 Q 220 -66 452 -16 L 516 2 L 444 28 Q 215 74 4 30 Z" fill="#ffb03d" opacity="0.5"/>
    <path d="M 8 -9 Q 160 -34 330 -8 L 392 2 L 322 17 Q 155 40 8 15 Z" fill="#ffe873" opacity="0.68"/>
    ${[100, 190, 290, 390].map((x, i) => `<circle cx="${x}" cy="${-70 + i * 34}" r="${30 + i * 8}" fill="#ffffff" opacity="0.55"/>`).join("")}`;
  return `<g transform="scale(${dir} 1)">${inner}</g>`;
}
export function ringArt(color) {
  return `<g fill="none" stroke="${color}"><circle r="120" stroke-width="16" opacity="0.9"/><circle r="172" stroke-width="9" opacity="0.55"/><circle r="228" stroke-width="5" opacity="0.3"/></g>`;
}
export function darkWaterArt() {
  return `<g><ellipse rx="400" ry="150" fill="#0d3312" opacity="0.5"/><ellipse rx="280" ry="104" fill="#14551c" opacity="0.45"/>
  ${[-220, -90, 60, 200].map((x, i) => `<circle cx="${x}" cy="${-40 + i * 26}" r="${20 + i * 5}" fill="#39ff88" opacity="0.5"/>`).join("")}</g>`;
}

// ---------- cartão VS (verde cima / vermelho baixo, diagonal, sunburst)
function sunburst(cx, cy, r, color, opacity) {
  let s = "";
  for (let i = 0; i < 24; i++) {
    const a1 = (i / 24) * Math.PI * 2, a2 = ((i + 0.5) / 24) * Math.PI * 2;
    if (i % 2) continue;
    s += `<polygon points="${cx},${cy} ${cx + Math.cos(a1) * r},${cy + Math.sin(a1) * r} ${cx + Math.cos(a2) * r},${cy + Math.sin(a2) * r}" fill="${color}" opacity="${opacity}"/>`;
  }
  return s;
}
export function vsCardBG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <rect width="${W}" height="${H}" fill="#7d1420"/>
    <polygon points="0,0 1080,0 1080,760 0,1160" fill="#0d6e4f"/>
    ${sunburst(540, 960, 1250, "#ffffff", 0.07)}
    <polygon points="0,1132 1080,732 1080,792 0,1192" fill="#ffd23f"/>
    <polygon points="0,1192 1080,792 1080,820 0,1220" fill="#0b1020"/>
  </svg>`;
}
export function vsNameArt(name, title, bullets, align = "left") {
  const font = fitFont(name, 900, 118);
  const x = align === "left" ? -450 : 450, anchor = align === "left" ? "start" : "end";
  const bl = bullets.map((b, i) =>
    `<text x="${x}" y="${118 + i * 58}" text-anchor="${anchor}" font-family="${FONT}" font-size="42" font-weight="800" fill="#ffffff" stroke="#0b1020" stroke-width="6" paint-order="stroke">• ${esc(b)}</text>`).join("");
  return `<g>
    <text x="${x}" y="0" text-anchor="${anchor}" font-family="${FONT}" font-size="${font}" font-weight="900" font-style="italic" fill="#ffd23f" stroke="#0b1020" stroke-width="12" paint-order="stroke" letter-spacing="1">${esc(name)}</text>
    <text x="${x}" y="56" text-anchor="${anchor}" font-family="${FONT}" font-size="40" font-weight="800" fill="#ffffff" stroke="#0b1020" stroke-width="6" paint-order="stroke" letter-spacing="3">${esc(title)}</text>
    ${bl}</g>`;
}
export function vsBadgeArt() {
  return `<g>
    <circle r="168" fill="#0b1020"/><circle r="150" fill="#e8eef4"/>
    <circle r="150" fill="none" stroke="#8fa5b5" stroke-width="8"/>
    <text x="0" y="72" text-anchor="middle" font-family="${FONT}" font-size="196" font-weight="900" font-style="italic" fill="#c62f3b" stroke="#0b1020" stroke-width="10" paint-order="stroke">VS</text>
  </g>`;
}
export function bannerArt(text) {
  const font = fitFont(text, 860, 64);
  return `<g><rect x="-470" y="-52" width="940" height="104" rx="18" fill="#ffd23f" stroke="#0b1020" stroke-width="8"/>
    <text x="0" y="${font * 0.36}" text-anchor="middle" font-family="${FONT}" font-size="${font}" font-weight="900" font-style="italic" fill="#0b1020">${esc(text)}</text></g>`;
}
export function pillArt(text, fill) {
  const font = fitFont(text, 760, 44);
  return `<g><rect x="-400" y="-42" width="800" height="84" rx="42" fill="${fill}" stroke="#ffffff" stroke-width="5"/>
    <text x="0" y="${font * 0.36}" text-anchor="middle" font-family="${FONT}" font-size="${font}" font-weight="900" fill="#ffffff" letter-spacing="2">${esc(text)}</text></g>`;
}

// ---------- cartão de apresentação individual (00b/00c de verdade)
export function presentationBG(pal, top) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <rect width="${W}" height="${H}" fill="${top}"/>
    ${sunburst(540, 820, 1200, "#ffffff", 0.08)}
    <rect x="36" y="36" width="1008" height="1848" rx="36" fill="none" stroke="#ffd23f" stroke-width="8"/>
  </svg>`;
}
export function powerBarsArt(rows, pal) {
  const bars = rows.map(([label, pct], i) => `
    <text x="-430" y="${i * 92}" font-family="${FONT}" font-size="40" font-weight="900" fill="#ffffff" letter-spacing="2">${esc(label)}</text>
    <rect x="-430" y="${i * 92 + 16}" width="700" height="30" rx="15" fill="#0b1020" opacity="0.65"/>
    <rect x="-430" y="${i * 92 + 16}" width="${Math.round(700 * pct / 100)}" height="30" rx="15" fill="${pal.fx}"/>
    <text x="430" y="${i * 92 + 42}" text-anchor="end" font-family="${FONT}" font-size="42" font-weight="900" fill="#ffd23f">${pct}</text>`).join("");
  return `<g>${bars}</g>`;
}
export function ctaArt() {
  return `<g>
    <rect x="-470" y="-92" width="940" height="184" rx="30" fill="#c62f3b" stroke="#ffffff" stroke-width="8"/>
    <text x="0" y="-8" text-anchor="middle" font-family="${FONT}" font-size="72" font-weight="900" font-style="italic" fill="#ffffff" stroke="#0b1020" stroke-width="8" paint-order="stroke">COMENTA A</text>
    <text x="0" y="72" text-anchor="middle" font-family="${FONT}" font-size="72" font-weight="900" font-style="italic" fill="#ffd23f" stroke="#0b1020" stroke-width="8" paint-order="stroke">PRÓXIMA BATALHA!</text>
  </g>`;
}

// ---- v3: parallax do mar + efeitos ondulados (senoidais) na cor da fera
export function waveRingArt(color){return `<g fill="none" stroke-linecap="round">${[86,146,212].map((r,i)=>`<path d="${Array.from({length:49},(_,k)=>{const a=k/48*Math.PI*2,rr=r+Math.sin(a*7+i*1.7)*15;return (k?"L":"M")+(Math.cos(a)*rr).toFixed(0)+","+(Math.sin(a)*rr*0.82).toFixed(0)}).join(" ")} Z" stroke="${i===1?"#ffffff":color}" stroke-width="${17-i*4}" opacity="${0.92-i*0.22}"/>`).join("")}</g>`;}
export function sineWaveArt(dir,color){return `<g transform="scale(${dir} 1)" fill="none" stroke-linecap="round">${[-64,0,64].map((y0,i)=>`<path d="${Array.from({length:41},(_,k)=>{const x=-330+k*16.5;return (k?"L":"M")+x.toFixed(0)+","+(y0+Math.sin(k/40*Math.PI*4+i)*34).toFixed(0)}).join(" ")}" stroke="${i===1?"#ffffff":color}" stroke-width="${i===1?15:11}" opacity="${i===1?0.95:0.75}"/>`).join("")}<polygon points="352,0 292,-34 306,0 292,34" fill="${color}"/></g>`;}
export function spiralWaveArt(color){return `<g fill="none" stroke-linecap="round"><path d="${Array.from({length:73},(_,k)=>{const a=k/72*Math.PI*5,r=18+k*3.4;return (k?"L":"M")+(Math.cos(a)*r).toFixed(0)+","+(Math.sin(a)*r*0.85).toFixed(0)}).join(" ")}" stroke="${color}" stroke-width="15" opacity="0.9"/><path d="${Array.from({length:73},(_,k)=>{const a=k/72*Math.PI*5+0.7,r=18+k*3.4;return (k?"L":"M")+(Math.cos(a)*r).toFixed(0)+","+(Math.sin(a)*r*0.85).toFixed(0)}).join(" ")}" stroke="#ffffff" stroke-width="6" opacity="0.8"/></g>`;}
export function surfaceRingArt(color){return `<g fill="none" stroke-linecap="round">${[150,235,325].map((r,i)=>`<path d="${Array.from({length:49},(_,k)=>{const a=k/48*Math.PI*2,rr=r+Math.sin(a*6+i)*12;return (k?"L":"M")+(Math.cos(a)*rr).toFixed(0)+","+(Math.sin(a)*rr*0.24).toFixed(0)}).join(" ")} Z" stroke="${i===1?"#ffffff":color}" stroke-width="${13-i*3}" opacity="${0.9-i*0.2}"/>`).join("")}</g>`;}
// Camada do meio: fileiras de ondas senoidais distantes + chuva + perspectiva
// v6.1: crista de espuma em cada fileira e traços de superfície que alargam
// para baixo (plano do mar em perspectiva, sem linhas convergindo no centro).
export function midSeaArt(){const crest=(y,amp,ph)=>Array.from({length:61},(_,k)=>{const x=-660+k*22;return (k?"L":"M")+x+","+(y+Math.sin(k/60*Math.PI*6+ph)*amp).toFixed(0)}).join(" ");
 const row=(y,amp,c,o,ph)=>`<path d="${crest(y,amp,ph)} L660,${y+300} L-660,${y+300} Z" fill="${c}" opacity="${o}"/>
 <path d="${crest(y,amp,ph)}" fill="none" stroke="#dff6ff" stroke-width="5" stroke-linecap="round" opacity="0.38"/>`;
 const dashes=[-205,-88,52,215].map((y,r)=>Array.from({length:9-r},(_,i)=>{
   const w=34+r*30+(i%3)*16, x=-600+i*(1220/Math.max(1,8-r))+((i*41+r*67)%52);
   return `<rect x="${x.toFixed(0)}" y="${y+((i*23)%26)}" width="${w}" height="${4+r*2}" rx="${2+r}" fill="#bfe8ff" opacity="${(0.2+r*0.05).toFixed(2)}"/>`;}).join("")).join("");
 return `<g>${row(-260,20,"#155a7d",0.55,0)}${row(-150,26,"#0f4a6b",0.6,2)}${row(-20,32,"#0c3f5e",0.65,4)}
 ${dashes}
 <g stroke="#bfe8ff" stroke-width="4" stroke-linecap="round" opacity="0.35">${Array.from({length:34},(_,i)=>{const x=-620+(i*173)%1240,y=-820+(i*211)%620;return `<path d="M${x},${y} L${x-26},${y+74}"/>`}).join("")}</g></g>`;}
// Frente: cristas de espuma senoidais translúcidas na base (mais rápidas)
export function fgSeaArt(){const crest=(y,amp,c,o,ph)=>`<path d="${Array.from({length:61},(_,k)=>{const x=-660+k*22;return (k?"L":"M")+x+","+(y+Math.sin(k/60*Math.PI*5+ph)*amp).toFixed(0)}).join(" ")} L660,980 L-660,980 Z" fill="${c}" opacity="${o}"/>
 <path d="${Array.from({length:61},(_,k)=>{const x=-660+k*22;return (k?"L":"M")+x+","+(y+Math.sin(k/60*Math.PI*5+ph)*amp).toFixed(0)}).join(" ")}" fill="none" stroke="#eafcff" stroke-width="8" opacity="0.42"/>`;
 return `<g>${crest(505,26,"#0e5a7d",0.3,2.2)}${crest(700,34,"#0e5a7d",0.45,1)}${crest(835,42,"#083d59",0.58,3.4)}
 ${Array.from({length:22},(_,i)=>`<circle cx="${-600+(i*197)%1200}" cy="${470+(i*89)%370}" r="${5+(i%4)*4}" fill="#eafcff" opacity="0.8"/>`).join("")}</g>`;}

// ---- v6.1: base/superfície do mar sob as serpentes (plano com profundidade)
// Elipse de superfície em perspectiva atrás dos corpos: anéis de ondulação,
// sombra de contato escura sob cada serpente, reflexo cintilante na cor de
// cada uma (teal esq. / azul+laranja dir.) e espuma onde o corpo emerge.
export function seaSurfaceArt(variant = "storm") {
  const dark = variant === "dark";
  const refl = (cx, colors) => Array.from({ length: 7 }, (_, i) => {
    const w = 190 - i * 17, y = 58 + i * 27, x = cx - w / 2 + ((i * 31) % 40) - 20;
    return `<rect x="${x.toFixed(0)}" y="${y}" width="${w}" height="${8 - Math.min(3, i * 0.5)}" rx="4" fill="${colors[i % colors.length]}" opacity="${(0.34 - i * 0.038).toFixed(2)}"/>`;
  }).join("");
  const foamAt = (cx) => Array.from({ length: 11 }, (_, i) => {
    const a = (i / 10) * Math.PI, x = cx + Math.cos(a) * 168, y = 6 + Math.sin(a) * 40;
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${13 + (i % 4) * 6}" fill="#eafcff" opacity="${0.5 + (i % 3) * 0.14}"/>`;
  }).join("");
  const ripples = [548, 452, 352].map((rx, i) =>
    `<ellipse rx="${rx}" ry="${Math.round(rx * 0.365)}" fill="none" stroke="#bfe8ff" stroke-width="${5 - i}" stroke-dasharray="${46 + i * 22} ${30 + i * 14}" opacity="${0.34 - i * 0.07}"/>`).join("");
  return `<g>
    <ellipse rx="566" ry="208" fill="${dark ? "#04202f" : "#0a4a68"}" opacity="0.42"/>
    <ellipse rx="492" ry="178" fill="${dark ? "#062a3d" : "#0d5a7d"}" opacity="0.4"/>
    <ellipse rx="402" ry="142" fill="${dark ? "#08344a" : "#12708f"}" opacity="0.34"/>
    ${ripples}
    <ellipse cx="-228" cy="46" rx="196" ry="46" fill="#010b14" opacity="0.42"/>
    <ellipse cx="228" cy="46" rx="196" ry="46" fill="#010b14" opacity="0.42"/>
    ${refl(-228, ["#2ee6c8", "#b8f1e4", "#12b5a5"])}
    ${refl(228, ["#2ea8c9", "#9fd4e8", "#ff8a3d"])}
    ${foamAt(-228)}${foamAt(228)}
    ${Array.from({ length: 18 }, (_, i) => `<rect x="${-520 + (i * 127) % 1040}" y="${-118 + (i * 53) % 236}" width="${26 + (i % 4) * 14}" height="5" rx="2.5" fill="#dff6ff" opacity="${0.14 + (i % 3) * 0.07}"/>`).join("")}
  </g>`;
}
// Faixa de espuma em primeiro plano (sobre a base dos corpos = imersão).
export function seaFoamFrontArt() {
  const band = Array.from({ length: 61 }, (_, k) => {
    const x = -640 + k * (1280 / 60);
    return (k ? "L" : "M") + x.toFixed(0) + "," + (Math.sin(k / 60 * Math.PI * 5 + 0.8) * 20).toFixed(0);
  }).join(" ");
  return `<g>
    <path d="${band} L640,130 L-640,130 Z" fill="#083d59" opacity="0.34"/>
    <path d="${band}" fill="none" stroke="#eafcff" stroke-width="9" stroke-linecap="round" opacity="0.5"/>
    ${Array.from({ length: 26 }, (_, i) => `<circle cx="${-610 + (i * 103) % 1220}" cy="${-8 + (i * 37) % 58}" r="${6 + (i % 4) * 5}" fill="#eafcff" opacity="${0.45 + (i % 3) * 0.16}"/>`).join("")}
  </g>`;
}

