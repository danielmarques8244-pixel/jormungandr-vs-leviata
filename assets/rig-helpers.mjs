// Gerado de batalhas-assets (templates/) — não editar à mão; edite o asset em batalhas-assets/personagens/ e rode sincronizar.mjs.
// Helpers compartilhados dos rigs (braço/perna/cajado/kitify) — batalhas-assets/comum.

export const SH_F = [30, -398], SH_B = [-26, -398], HAND = [88, 96], HAND_B = [78, 88];
export function arm(skin, sleeve, weapon = "", hand = HAND, back = false) {
  const [hx, hy] = hand;
  return `<g>
    <path d="M 0 0 Q 34 30 46 62 Q 66 84 ${hx} ${hy}" fill="none" stroke="${skin}" stroke-width="34" stroke-linecap="round"/>
    <path d="M -16 -22 Q 26 -30 44 8 Q 34 44 -2 52 Q -30 20 -16 -22 Z" fill="${sleeve}" stroke="#0b1020" stroke-width="6" stroke-linejoin="round"/>
    ${weapon}
    <circle cx="${hx}" cy="${hy}" r="21" fill="${skin}" stroke="#0b1020" stroke-width="5"/>
    <path d="M ${hx - 14} ${hy - 6} Q ${hx} ${hy + 8} ${hx + 15} ${hy - 4}" fill="none" stroke="#0b1020" stroke-width="5" stroke-linecap="round"/>
  </g>`;
}
export const staffWeapon = (top, color = "#8a6a1c", len = 300) => {
  const [hx, hy] = HAND;
  return `<g transform="rotate(34 ${hx} ${hy})"><rect x="${hx - 8}" y="${hy - len}" width="17" height="${len + 120}" rx="8" fill="${color}" stroke="#3a2610" stroke-width="5"/>${top(hx, hy - len)}</g>`;
};
export const leg = (skin, sandal = "#8a6a1c") => `<g>
  <path d="M 0 0 Q 16 90 10 168 Q 8 214 14 240" fill="none" stroke="${skin}" stroke-width="40" stroke-linecap="round"/>
  <path d="M -14 244 L 62 244 Q 78 244 74 258 L -16 258 Z" fill="${sandal}" stroke="#3a2610" stroke-width="5" stroke-linejoin="round"/>
  <path d="M 8 226 L 34 246 M 26 222 L 48 244" stroke="${sandal}" stroke-width="8" stroke-linecap="round"/></g>`;
export const sandalWing = (color = "#e8f4ff") => `<g>${[0, 1, 2].map((i) =>
  `<path d="M 0 0 Q ${-36 - i * 12} ${-20 - i * 17} ${-64 - i * 14} ${-15 - i * 19} Q ${-38 - i * 10} ${4 - i * 5} 0 8 Z" fill="${color}" stroke="#8fa5b5" stroke-width="5" stroke-linejoin="round"/>`).join("")}</g>`;
export const wingFeathers = (cols) => `<g>${[0, 1, 2].map((row) =>
  Array.from({ length: 6 - row }, (_, i) => {
    const a = (-18 - i * 15 - row * 7) * Math.PI / 180, len = 330 - row * 62 - i * 16;
    const x = Math.cos(a) * -len, y = Math.sin(a) * len - row * 26;
    return `<path d="M 0 0 Q ${x * 0.55} ${y * 0.72 - 34} ${x} ${y} Q ${x * 0.5} ${y * 0.55 + 30} 6 34 Z" fill="${cols[(i + row) % cols.length]}" stroke="#0b2436" stroke-width="6" stroke-linejoin="round"/>`;
  }).join("")).join("")}</g>`;
const osc = (t, f, ph = 0) => Math.sin(t * f + ph);
export const walkLegs = (skin, sandal) => [
  { id: "legB", art: leg(skin, sandal), origin: [-18, -252], z: 2,
    rot: (p) => (p.leg ? Math.sin((p.gaitPhase || 0) + Math.PI) * 34 * p.leg : p.legB || 0) },
  { id: "legF", art: leg(skin, sandal), origin: [22, -252], z: 3,
    rot: (p) => (p.leg ? Math.sin(p.gaitPhase || 0) * 34 * p.leg : p.legF || 0) },
];
export function runeArt(seed = 0, color = "#ffb03d", size = 110) {
  const h = size / 2, w = size * 0.34;
  const branches = [
    `M 0 ${-h} L ${w} ${-h * 0.4} L 0 ${h * 0.15} M 0 ${-h * 0.25} L ${w} ${h * 0.35}`,
    `M ${-w} ${-h * 0.7} L ${w} ${h * 0.1} M ${w} ${-h * 0.7} L ${-w} ${h * 0.1}`,
    `M 0 ${-h} L ${w} ${-h * 0.25} L 0 ${h * 0.45} L ${-w} ${-h * 0.25} Z`,
    `M 0 ${-h * 0.55} L ${w} ${-h} M 0 ${h * 0.25} L ${w} ${-h * 0.2}`,
    `M ${w} ${-h} L ${-w} ${-h * 0.15} L ${w} ${h * 0.7}`,
    `M 0 ${-h} L ${-w} ${-h * 0.35} M 0 ${-h * 0.1} L ${w} ${h * 0.55}`,
  ][seed % 6];
  return `<g fill="none" stroke="${color}" stroke-width="${size * 0.13}" stroke-linecap="round" stroke-linejoin="round">
    <path d="M 0 ${-h} L 0 ${h}"/><path d="${branches}"/></g>`;
}
export const flameArt = (color = "#b06ee8", core = "#e8ccff") => `<g>
  <circle cy="-34" r="62" fill="${color}" opacity="0.22"/>
  <path d="M 0 -138 Q 20 -92 34 -52 Q 46 -8 26 30 Q 12 56 0 58 Q -14 54 -27 28 Q -44 -10 -30 -54 Q -16 -96 0 -138 Z" fill="${color}" opacity="0.95"/>
  <path d="M 2 -82 Q 22 -44 18 -4 Q 14 34 0 42 Q -16 32 -18 -6 Q -18 -46 2 -82 Z" fill="${core}"/>
  <path d="M -34 -20 Q -58 -52 -44 -88 Q -26 -58 -22 -28 Z M 36 -28 Q 58 -64 42 -98 Q 28 -62 26 -30 Z" fill="${color}" opacity="0.75"/></g>`;
export const bookArt = (open = false) => open ? `<g>
  <path d="M 0 -96 Q -96 -128 -176 -96 L -176 84 Q -96 54 0 84 Q 96 54 176 84 L 176 -96 Q 96 -128 0 -96 Z" fill="#f2e4c4" stroke="#6e522c" stroke-width="8" stroke-linejoin="round"/>
  <path d="M 0 -96 L 0 84" stroke="#6e522c" stroke-width="7"/>
  ${[-58, -18, 22].map((y) => `<path d="M -148 ${y} Q -76 ${y - 20} -22 ${y} M 22 ${y} Q 76 ${y - 20} 148 ${y}" fill="none" stroke="#8a6a3d" stroke-width="8" stroke-linecap="round"/>`).join("")}
  <circle cx="-84" cy="-64" r="20" fill="none" stroke="#c9a227" stroke-width="7"/><circle cx="84" cy="-64" r="20" fill="none" stroke="#39c2ff" stroke-width="7"/></g>`
  : `<g><rect x="-104" y="-128" width="208" height="256" rx="18" fill="#1d4e6e" stroke="#0b2436" stroke-width="9"/>
  <rect x="-104" y="-128" width="40" height="256" fill="#123a52"/>
  <circle cx="16" cy="-30" r="46" fill="none" stroke="#ffd23f" stroke-width="9"/>
  <path d="M -18 62 L 50 62 M -18 94 L 50 94" stroke="#ffd23f" stroke-width="10" stroke-linecap="round"/></g>`;
export const spearArt = () => `<g>
  <rect x="-9" y="-330" width="18" height="560" rx="8" fill="#6e4a26" stroke="#2a201e" stroke-width="5"/>
  <polygon points="0,-470 44,-322 -44,-322" fill="#dfe9f2" stroke="#5e7a8e" stroke-width="7" stroke-linejoin="round"/>
  <path d="M 0 -440 L 0 -336" stroke="#8fa5b5" stroke-width="7"/>
  ${[0, 1, 2].map((i) => `<g transform="translate(0 ${-250 + i * 92})">${runeArt(i + 1, "#ffb03d", 54)}</g>`).join("")}
  <circle cx="0" cy="238" r="22" fill="#c9a227" stroke="#4d3806" stroke-width="6"/></g>`;

const KIT_INK = "#2a201e";
// kitify: traço do kit animeStudio sobre o rig + olho cartoon grande.
export function kitify(kind, part, eye) {
  let art = part.art
    .replace(/stroke="#(0b1020|000000|160d04|0d0620|14102c|3a2610|0b2436)"/g, `stroke="${KIT_INK}"`)
    .replace(/stroke-width="([\d.]+)"/g, (_, w) =>
      `stroke-width="${Math.min(14, parseFloat(w) * 1.5 + 1.6).toFixed(1)}"`);
  if (eye && part.id === eye[0]) {
    const [, ex, ey, pupil] = eye;
    art += `<ellipse cx="${ex}" cy="${ey}" rx="18" ry="23" fill="#ffffff" stroke="${KIT_INK}" stroke-width="6"/>`
      + `<circle cx="${ex + 5}" cy="${ey + 2}" r="10" fill="${pupil}"/>`
      + `<circle cx="${ex + 9}" cy="${ey - 5}" r="4.5" fill="#ffffff"/>`
      + `<ellipse cx="${ex - 34}" cy="${ey + 34}" rx="15" ry="9" fill="#ff9db0" opacity="0.5"/>`;
  }
  return { ...part, art: `<g stroke-linejoin="round" stroke-linecap="round">${art}</g>` };
}
export const HAND_LOCAL = HAND, SHOULDER_F = SH_F, SHOULDER_B = SH_B, HAND_B_LOCAL = HAND_B;
