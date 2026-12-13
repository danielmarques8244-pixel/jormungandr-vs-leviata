// Arte 100% por código (SVG) — refação 10: Jörmungandr vs Leviatã.
// Serpentes de verdade: corpo segmentado sem patas (ver serpents.mjs),
// cabeça/mandíbula próprias, mar com ondas/navios/tempestade.
// Reaproveita dos 7 primeiros: cartão VS verde cima/vermelho baixo com
// sunburst, medidor, texto grande dourado, legenda inferior, FX na cor
// de cada lutador. Corrige: texto medido para caber, legenda só no tempo
// da fala, cenário temático de verdade, nada cortado nas bordas.

export const W = 1080, H = 1920;
export const JOR = { // Jörmungandr — protetor, verde/teal, veneno neon
  name: "JÖRMUNGANDR", color: "#12b5a5", dark: "#0a6e63", deep: "#06463f",
  belly: "#b8f1e4", fin: "#2ee6c8", eye: "#ffd23f", fx: "#39ff88", venom: "#39ff88",
};
export const LEV = { // Leviatã — caçador, azul-petróleo blindado, hálito laranja
  name: "LEVIATÃ", color: "#14607f", dark: "#0e4d64", deep: "#072f42",
  belly: "#9fd4e8", fin: "#5b7d8c", eye: "#ff4d3d", fx: "#2ea8c9", breath: "#ff8a3d",
};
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
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky1}"/><stop offset="1" stop-color="${sky2}"/></linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sea1}"/><stop offset="1" stop-color="${sea2}"/></linearGradient>
  </defs>
  <rect width="${W}" height="700" fill="url(#sky)"/>
  <circle cx="880" cy="180" r="74" fill="#e8f4ff" opacity="${dark ? 0.9 : 0.55}"/>
  <circle cx="880" cy="180" r="118" fill="#e8f4ff" opacity="0.14"/>
  ${clouds}${bolt}
  <rect y="660" width="${W}" height="1260" fill="url(#sea)"/>
  ${waveRow(690, 16, "#155a7d", 0.8, 30)}${waveRow(760, 20, "#0f4a6b", 0.85, 140)}
  ${waveRow(860, 24, "#0c3f5e", 0.9, 60)}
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
export function segmentArt(pal, variant = 0) {
  // r3: corpo continuo (mesmo tom, contorno fino) — antes lia como contas
  return `<g>
    <ellipse rx="54" ry="72" fill="${pal.color}" stroke="${pal.deep}" stroke-width="3"/>
    <path d="M -42 30 A 48 62 0 0 0 42 30 A 54 46 0 0 1 -42 30 Z" fill="${pal.belly}" opacity="0.35"/>
    <path d="M -34 -40 A 44 58 0 0 1 30 -48" fill="none" stroke="${pal.belly}" stroke-width="6" stroke-linecap="round" opacity="0.4"/>
    <path d="M -44 8 A 50 64 0 0 1 44 8" fill="none" stroke="${pal.deep}" stroke-width="3.5" opacity="0.28"/>
    <ellipse cx="-18" cy="-40" rx="16" ry="8" fill="#ffffff" opacity="0.13" transform="rotate(-24 -18 -40)"/>
  </g>`;
}
export function finArt(pal, armored = false) {
  if (armored) return `<g><path d="M -42 6 L 0 -74 L 46 8 L 14 20 L -16 20 Z" fill="#5b7d8c" stroke="#22343f" stroke-width="6" stroke-linejoin="round"/>
    <path d="M 0 -74 L 2 16" stroke="#2c4656" stroke-width="6"/></g>`;
  return `<g><path d="M -44 8 Q -6 -82 48 4 Q 4 -22 -44 8 Z" fill="${pal.fin}" stroke="${pal.deep}" stroke-width="6" stroke-linejoin="round" opacity="0.95"/>
    <path d="M -30 -2 Q 0 -52 34 -4 M -14 2 Q 6 -34 26 0" fill="none" stroke="${pal.deep}" stroke-width="4" opacity="0.6"/></g>`;
}
export function tailArt(pal, armored = false) {
  return `<g><path d="M 30 0 L -96 -86 Q -58 0 -96 86 Z" fill="${armored ? "#5b7d8c" : pal.fin}" stroke="${pal.deep}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M 18 0 L -78 -58 M 18 0 L -70 0 M 18 0 L -78 58" stroke="${pal.deep}" stroke-width="5" opacity="0.65"/></g>`;
}
// Cabeça virada para +x (dir=1) ou espelhada (dir=-1). Âncora = pescoço/dobradiça.
export function headArt(species, dir = 1) {
  const inner = species === "jor" ? `
    <path d="M -104 -34 Q -128 -118 -62 -128 Q -86 -74 -58 -52 Q -96 -96 -128 -72 Q -104 -30 -84 6 Z" fill="${JOR.fin}" stroke="${JOR.deep}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M -96 -52 Q -30 -104 62 -84 Q 150 -66 188 -26 Q 196 -8 176 0 L 40 10 Q -60 16 -96 2 Q -118 -22 -96 -52 Z" fill="${JOR.color}" stroke="${JOR.deep}" stroke-width="8" stroke-linejoin="round"/>
    <path d="M -70 -66 Q 30 -96 120 -62" fill="none" stroke="${JOR.belly}" stroke-width="9" stroke-linecap="round" opacity="0.7"/>
    <path d="M 96 -78 Q 150 -64 182 -30" fill="none" stroke="${JOR.deep}" stroke-width="6" opacity="0.55"/>
    <circle cx="150" cy="-42" r="7" fill="${JOR.deep}"/>
    <circle cx="52" cy="-52" r="21" fill="#0b1020"/><circle cx="52" cy="-52" r="13" fill="${JOR.eye}"/>
    <ellipse cx="52" cy="-52" rx="4.5" ry="11" fill="#0b1020"/><circle cx="58" cy="-60" r="4" fill="#fff"/>
    <path d="M 18 -82 Q 58 -96 88 -76" fill="none" stroke="${JOR.deep}" stroke-width="10" stroke-linecap="round"/>
    <polygon points="158,2 146,2 152,52" fill="#ffffff" stroke="#c9d6d2" stroke-width="2"/>
    <polygon points="112,6 102,6 107,38" fill="#ffffff"/>
    <polygon points="70,8 61,8 65,32" fill="#ffffff"/>
    <path d="M -40 -30 A 60 60 0 0 1 -34 8 M -8 -44 A 66 66 0 0 1 -2 10" fill="none" stroke="${JOR.deep}" stroke-width="5" opacity="0.5"/>
    <path d="M -18 -88 Q -34 -150 -78 -168 Q -52 -112 -44 -76 Z M 30 -92 Q 30 -156 -6 -186 Q 34 -140 52 -88 Z" fill="#ffd23f" stroke="${JOR.deep}" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="52" cy="-52" r="30" fill="${JOR.eye}" opacity="0.22"/>`
  : `
    <path d="M -92 -20 L -168 -96 L -128 -8 L -184 26 L -104 34 L -140 104 L -70 52 Z" fill="#5b7d8c" stroke="#22343f" stroke-width="7" stroke-linejoin="round"/>
    <path d="M -100 -62 Q -16 -118 84 -96 Q 176 -76 202 -28 Q 210 -4 184 4 L 30 14 Q -72 16 -100 -6 Q -118 -34 -100 -62 Z" fill="${LEV.color}" stroke="${LEV.deep}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M -78 -76 Q -30 -104 34 -100 L 22 -66 Q -34 -70 -62 -48 Z M 48 -98 Q 112 -92 152 -58 L 118 -42 Q 78 -66 44 -64 Z" fill="#5b7d8c" stroke="#22343f" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="162" cy="-46" r="8" fill="${LEV.deep}"/>
    <circle cx="58" cy="-56" r="22" fill="#0b1020"/><circle cx="58" cy="-56" r="14" fill="${LEV.eye}"/>
    <ellipse cx="58" cy="-56" rx="5" ry="12" fill="#0b1020"/><circle cx="65" cy="-64" r="4" fill="#fff"/>
    <path d="M 16 -92 L 96 -78 L 88 -60 L 26 -70 Z" fill="#22343f"/>
    ${[176, 146, 116, 86, 56].map((x, i) => `<polygon points="${x},4 ${x - 17},4 ${x - 8},${44 - i * 4}" fill="#ffffff" stroke="#b9c9d8" stroke-width="2"/>`).join("")}
    <path d="M 128 -6 Q 196 34 236 22 M 118 8 Q 176 62 224 66" fill="none" stroke="${LEV.belly}" stroke-width="7" stroke-linecap="round"/>
    <path d="M -52 -38 A 64 64 0 0 1 -44 10 M -18 -52 A 70 70 0 0 1 -10 12" fill="none" stroke="${LEV.deep}" stroke-width="6" opacity="0.55"/>
    ${[-30,16,62].map(x=>`<circle cx="${x}" cy="-84" r="10" fill="#ffd23f" stroke="#22343f" stroke-width="4"/>`).join("")}
    <circle cx="58" cy="-56" r="31" fill="${LEV.eye}" opacity="0.22"/>`;
  return `<g transform="scale(${dir} 1)">${inner}</g>`;
}
export function jawArt(species, dir = 1) {
  const pal = species === "jor" ? JOR : LEV;
  const teeth = species === "jor"
    ? [140, 104, 68].map((x) => `<polygon points="${x},26 ${x - 12},26 ${x - 6},2" fill="#ffffff"/>`).join("")
    : [168, 136, 104, 72, 42].map((x, i) => `<polygon points="${x},30 ${x - 16},30 ${x - 8},${-2 + i * 2}" fill="#ffffff" stroke="#b9c9d8" stroke-width="2"/>`).join("");
  const inner = `
    <path d="M -78 4 Q 30 -6 168 12 Q 196 18 182 34 Q 90 62 -34 52 Q -88 44 -78 4 Z" fill="${pal.dark}" stroke="${pal.deep}" stroke-width="8" stroke-linejoin="round"/>
    <path d="M -30 44 Q 70 54 150 34" fill="none" stroke="${pal.belly}" stroke-width="8" stroke-linecap="round" opacity="0.8"/>
    ${teeth}`;
  return `<g transform="scale(${dir} 1)">${inner}</g>`;
}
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
export function midSeaArt(){const row=(y,amp,c,o,ph)=>`<path d="${Array.from({length:61},(_,k)=>{const x=-660+k*22;return (k?"L":"M")+x+","+(y+Math.sin(k/60*Math.PI*6+ph)*amp).toFixed(0)}).join(" ")} L660,${y+300} L-660,${y+300} Z" fill="${c}" opacity="${o}"/>`;
 return `<g>${row(-260,20,"#155a7d",0.55,0)}${row(-150,26,"#0f4a6b",0.6,2)}${row(-20,32,"#0c3f5e",0.65,4)}
 <g stroke="#bfe8ff" stroke-width="4" stroke-linecap="round" opacity="0.35">${Array.from({length:34},(_,i)=>{const x=-620+(i*173)%1240,y=-820+(i*211)%620;return `<path d="M${x},${y} L${x-26},${y+74}"/>`}).join("")}</g>
 <g stroke="#7fd4f2" stroke-width="4" opacity="0.22">${[-560,-360,-160,40,240,440,600].map(x=>`<path d="M0,-300 L${x},560"/>`).join("")}</g></g>`;}
// Frente: cristas de espuma senoidais translúcidas na base (mais rápidas)
export function fgSeaArt(){const crest=(y,amp,c,o,ph)=>`<path d="${Array.from({length:61},(_,k)=>{const x=-660+k*22;return (k?"L":"M")+x+","+(y+Math.sin(k/60*Math.PI*5+ph)*amp).toFixed(0)}).join(" ")} L660,980 L-660,980 Z" fill="${c}" opacity="${o}"/>
 <path d="${Array.from({length:61},(_,k)=>{const x=-660+k*22;return (k?"L":"M")+x+","+(y+Math.sin(k/60*Math.PI*5+ph)*amp).toFixed(0)}).join(" ")}" fill="none" stroke="#eafcff" stroke-width="8" opacity="0.42"/>`;
 return `<g>${crest(700,34,"#0e5a7d",0.45,1)}${crest(835,42,"#083d59",0.58,3.4)}
 ${Array.from({length:22},(_,i)=>`<circle cx="${-600+(i*197)%1200}" cy="${600+(i*89)%240}" r="${5+(i%4)*4}" fill="#eafcff" opacity="0.8"/>`).join("")}</g>`;}
