// ASSET ÚNICO — JÖRMUNGANDR (jormungandr) · batalhas-assets v1
// Fonte canônica escolhida: jormungandr-vs-leviata. 
// Este arquivo é copiado BYTE-IDÊNTICO para assets/ de cada projeto
// pelo sincronizar.mjs. NÃO editar a cópia no projeto: edite aqui e sincronize.
export const ASSET = { slug: "jormungandr", name: "JÖRMUNGANDR", version: "v1" };
export const JOR = { // Jörmungandr — protetor, verde/teal, veneno neon
  name: "JÖRMUNGANDR", color: "#12b5a5", dark: "#0a6e63", deep: "#06463f",
  belly: "#b8f1e4", fin: "#2ee6c8", eye: "#ffd23f", fx: "#39ff88", venom: "#39ff88",
};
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
export function headArt(dir = 1) {
function headArtOrig(species, dir = 1) {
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
  return headArtOrig("jor", dir);
}
export function jawArt(dir = 1) {
function jawArtOrig(species, dir = 1) {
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
  return jawArtOrig("jor", dir);
}

export function portraitSVG() {
  const pal = ASSET.slug === "jormungandr" ? JOR : LEV;
  let segs = "";
  for (let i = 21; i >= 0; i--) {
    const a = -0.4 + (i / 21) * Math.PI * 3.4, r = 250 - i * 5;
    const x = Math.cos(a) * r, y = -190 + Math.sin(a) * r * 0.52 + i * 7;
    segs += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${(1.05 - i * 0.016).toFixed(2)})">${segmentArt(pal, i % 2)}</g>`;
  }
  return { svg: `<g>${segs}<g transform="translate(215 -330)">${jawArt(1)}${headArt(1)}</g></g>`, height: 680, groundY: 90 };
}
