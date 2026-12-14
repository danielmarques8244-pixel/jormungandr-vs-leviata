// Gerado de batalhas-assets (templates/) — não editar à mão; edite o asset em batalhas-assets/personagens/ e rode sincronizar.mjs.
// Helpers de membros do humanoid (makeHumanoid) — batalhas-assets/comum.

export const flip = (dir, inner) => `<g transform="scale(${dir} 1)">${inner}</g>`;
export function upperArm(dir, skin, dark, sleeve = null, w = 30) {
  return flip(dir, `<g>
    <path d="M ${-w} -8 Q ${-w - 12} 48 ${-w * 0.62} 104 L ${w * 0.62} 104 Q ${w + 14} 44 ${w} -10 Q 0 ${-w - 16} ${-w} -8 Z"
      fill="${skin}" stroke="${dark}" stroke-width="7" stroke-linejoin="round"/>
    <ellipse cx="${w * 0.34}" cy="34" rx="${w * 0.5}" ry="30" fill="#ffffff" opacity="0.16" transform="rotate(-14 ${w * 0.34} 34)"/>
    <path d="M ${-w * 0.7} 62 Q 0 78 ${w * 0.72} 58" fill="none" stroke="${dark}" stroke-width="5" opacity="0.45"/>
    ${sleeve ? `<path d="M ${-w - 6} -14 L ${w + 8} -16 L ${w + 2} 34 Q 0 52 ${-w - 2} 32 Z" fill="${sleeve}" stroke="${dark}" stroke-width="6" stroke-linejoin="round"/>` : ""}
  </g>`);
}
export function forearm(dir, skin, dark, opts = {}) {
  const w = opts.w || 25;
  return flip(dir, `<g>
    <path d="M ${-w} -4 Q ${-w - 8} 44 ${-w * 0.66} 92 L ${w * 0.66} 92 Q ${w + 9} 42 ${w} -6 Q 0 ${-w} ${-w} -4 Z"
      fill="${skin}" stroke="${dark}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M ${-w * 0.62} 40 Q 0 54 ${w * 0.66} 38" fill="none" stroke="${dark}" stroke-width="5" opacity="0.4"/>
    ${opts.bracer ? `<path d="M ${-w - 4} 18 L ${w + 5} 16 L ${w} 58 Q 0 70 ${-w} 56 Z" fill="${opts.bracer}" stroke="${dark}" stroke-width="6" stroke-linejoin="round"/>
      <circle cx="0" cy="38" r="9" fill="#ffd23f" stroke="${dark}" stroke-width="4"/>` : ""}
    ${opts.claws ? `<circle cx="2" cy="98" r="21" fill="${skin}" stroke="${dark}" stroke-width="6"/>
      ${[-16, 0, 16].map((x) => `<polygon points="${x - 7},112 ${x + 8},112 ${x + 13},152" fill="#f7f2df" stroke="#b8b2a2" stroke-width="3" stroke-linejoin="round"/>`).join("")}`
      : `<circle cx="2" cy="97" r="20" fill="${skin}" stroke="${dark}" stroke-width="6"/>`}
  </g>`);
}
export function thigh(dir, skin, dark, cloth = null, w = 36) {
  return flip(dir, `<g>
    <path d="M ${-w} -8 Q ${-w - 14} 56 ${-w * 0.6} 124 L ${w * 0.6} 124 Q ${w + 16} 52 ${w} -12 Q 0 ${-w - 14} ${-w} -8 Z"
      fill="${skin}" stroke="${dark}" stroke-width="7" stroke-linejoin="round"/>
    <ellipse cx="${w * 0.36}" cy="46" rx="${w * 0.48}" ry="38" fill="#ffffff" opacity="0.14" transform="rotate(-12 ${w * 0.36} 46)"/>
    ${cloth ? `<path d="M ${-w - 8} -16 L ${w + 10} -18 L ${w + 4} 44 Q 0 64 ${-w - 4} 42 Z" fill="${cloth}" stroke="${dark}" stroke-width="6" stroke-linejoin="round"/>` : ""}
  </g>`);
}
export function shin(dir, skin, dark, opts = {}) {
  const w = opts.w || 26;
  return flip(dir, `<g>
    <path d="M ${-w} -4 Q ${-w - 12} 42 ${-w * 0.58} 104 L ${w * 0.58} 104 Q ${w + 8} 40 ${w} -6 Q 0 ${-w} ${-w} -4 Z"
      fill="${skin}" stroke="${dark}" stroke-width="7" stroke-linejoin="round"/>
    ${opts.greave ? `<path d="M ${-w - 3} 2 Q ${w + 10} -8 ${w + 4} 40 L ${w * 0.7} 102 L ${-w * 0.5} 102 Q ${-w - 6} 44 ${-w - 3} 2 Z"
        fill="${opts.greave}" stroke="${dark}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M 4 8 L 2 96 M ${-w * 0.7} 34 Q 4 46 ${w * 0.85} 32" fill="none" stroke="${dark}" stroke-width="5" opacity="0.55"/>
      <circle cx="2" cy="24" r="10" fill="#ffd23f" stroke="${dark}" stroke-width="4"/>` : ""}
    <path d="M ${-w * 0.6} 104 L 44 104 Q 62 106 60 122 L 58 132 L ${-w * 0.7} 132 Q ${-w} 116 ${-w * 0.6} 104 Z"
      fill="${opts.sandal || skin}" stroke="${dark}" stroke-width="6" stroke-linejoin="round"/>
    ${opts.sandal ? `<path d="M -8 104 L 16 128 M 18 104 L 34 128" stroke="${dark}" stroke-width="6"/>` : ""}
    ${opts.heelGlow ? `<circle cx="${-w * 0.55}" cy="118" r="17" fill="#ffe873" opacity="0.95"/><circle cx="${-w * 0.55}" cy="118" r="30" fill="#ffe873" opacity="0.35"/>` : ""}
  </g>`);
}
export function fistArt(skin, dark) {
  return `<g><circle r="27" fill="${skin}" stroke="${dark}" stroke-width="7"/>
    <path d="M -18 -8 Q 0 4 19 -9 M -14 10 Q 2 19 16 9" fill="none" stroke="${dark}" stroke-width="5" opacity="0.55"/></g>`;
}
