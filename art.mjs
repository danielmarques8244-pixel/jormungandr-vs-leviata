// Arte SVG por código (nenhum asset da internet) — arena, armas, efeitos,
// cartão de confronto animado e textos. Canvas 1080x1920, contorno preto grosso.
export const INK = "#1c1c22";
export const GOLD = "#c9a227";
export const YELLOW = "#ffd23f";

const sunburst = (cx, cy, r, n, fill) => {
  let s = "";
  for (let i = 0; i < n; i++) {
    const a1 = (i / n) * Math.PI * 2, a2 = ((i + 0.5) / n) * Math.PI * 2;
    s += `<polygon points="${cx},${cy} ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)} ${cx + r * Math.cos(a2)},${cy + r * Math.sin(a2)}" fill="${fill}" opacity="0.55"/>`;
  }
  return s;
};
const goldDef = `<linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a3"/><stop offset="0.5" stop-color="#f6c543"/><stop offset="1" stop-color="#c98a12"/></linearGradient>`;
const vigDef = `<radialGradient id="vig" cx="0.5" cy="0.45" r="0.85"><stop offset="0.55" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity="0.55"/></radialGradient>`;
const T = (x, y, size, fill, txt, anchor = "middle", sw = 10) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="DejaVu Sans, sans-serif" font-size="${size}" font-weight="900" letter-spacing="2" fill="${fill}" stroke="#111111" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round">${txt}</text>`;

// Arena temática: céu na cor escura do lado A, brilho do domínio, pilares,
// chão de pedra. cracked=true adiciona rachadura luminosa (clímax).
export function arenaSVG(cfg, cracked = false) {
  const a = cfg.a, b = cfg.b;
  const crack = cracked ? `<polyline points="540,1240 505,1380 555,1520 510,1680 545,1800 520,1920" fill="none" stroke="#0d0d12" stroke-width="14" stroke-linejoin="round"/>
  <polyline points="540,1240 505,1380 555,1520 510,1680 545,1800 520,1920" fill="none" stroke="${cfg.winnerColor}" stroke-width="3" stroke-linejoin="round" opacity="0.85"/>` : "";
  const pillar = (x, c) => `<g><rect x="${x}" y="820" width="86" height="620" fill="${c}" stroke="${INK}" stroke-width="5"/>
    <rect x="${x - 14}" y="780" width="114" height="44" fill="${c}" stroke="${INK}" stroke-width="5"/>
    <rect x="${x - 14}" y="1436" width="114" height="44" fill="${c}" stroke="${INK}" stroke-width="5"/>
    <line x1="${x + 28}" y1="840" x2="${x + 28}" y2="1420" stroke="${INK}" stroke-width="3" opacity="0.5"/>
    <line x1="${x + 58}" y1="840" x2="${x + 58}" y2="1420" stroke="${INK}" stroke-width="3" opacity="0.5"/></g>`;
  const flame = (x, c, cl) => `<g><rect x="${x - 7}" y="1120" width="14" height="180" fill="#3a2a1a" stroke="${INK}" stroke-width="3"/>
    <path d="M${x},1000 C${x + 34},1055 ${x + 42},1085 ${x + 30},1122 L${x - 30},1122 C${x - 42},1085 ${x - 34},1055 ${x},1000 Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M${x},1045 C${x + 18},1075 ${x + 20},1098 ${x + 12},1120 L${x - 12},1120 C${x - 20},1098 ${x - 18},1075 ${x},1045 Z" fill="${cl}"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${a.dark}"/><stop offset="0.55" stop-color="${b.dark}"/><stop offset="1" stop-color="#14141c"/></linearGradient>
<linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4258"/><stop offset="1" stop-color="#26222f"/></linearGradient>${vigDef}</defs>
<rect width="1080" height="1460" fill="url(#sky)"/>
<circle cx="540" cy="330" r="150" fill="${a.color}" opacity="0.16"/><circle cx="540" cy="330" r="96" fill="${a.light}" opacity="0.20"/>
<g fill="#ffffff" opacity="0.8">${[[120,180],[300,110],[760,140],[950,220],[520,90],[880,420],[180,430]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4"/>`).join("")}</g>
${pillar(56, a.dark)}${pillar(938, b.dark)}
${flame(205, a.color, a.light)}${flame(875, b.color, b.light)}
<polygon points="0,1460 1080,1460 1080,1920 0,1920" fill="url(#ground)"/>
<g stroke="#17141f" stroke-width="4" opacity="0.7"><line x1="0" y1="1580" x2="1080" y2="1580"/><line x1="0" y1="1720" x2="1080" y2="1720"/>
<line x1="270" y1="1460" x2="180" y2="1920"/><line x1="540" y1="1460" x2="540" y2="1920"/><line x1="810" y1="1460" x2="900" y2="1920"/></g>
<ellipse cx="540" cy="1660" rx="430" ry="66" fill="none" stroke="${GOLD}" stroke-width="5" opacity="0.65"/>
${crack}<rect width="1080" height="1920" fill="url(#vig)"/></svg>`;
}

// Armas desenhadas por código, centradas no cabo (origem = ponto da mão).
export function weaponSVG(type, color, light) {
  const wood = "#6b4423";
  const blade = "#dfe6ec";
  const shapes = {
    hammer: `<rect x="-11" y="-150" width="22" height="240" rx="8" fill="${wood}" stroke="${INK}" stroke-width="5"/><rect x="-78" y="-225" width="156" height="86" rx="16" fill="#8d99ae" stroke="${INK}" stroke-width="6"/><rect x="-78" y="-225" width="156" height="26" rx="12" fill="${color}"/>`,
    bolt: `<polygon points="18,-240 -52,-60 -6,-60 -30,60 62,-95 12,-95" fill="${color}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`,
    trident: `<rect x="-9" y="-120" width="18" height="230" rx="7" fill="${GOLD}" stroke="${INK}" stroke-width="5"/><path d="M-62,-120 L-62,-215 M0,-120 L0,-245 M62,-120 L62,-215" stroke="${GOLD}" stroke-width="17" stroke-linecap="round"/><path d="M-62,-215 L-76,-168 L-48,-168 Z M0,-245 L-15,-192 L15,-192 Z M62,-215 L48,-168 L76,-168 Z" fill="${light}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-62,-120 Q0,-82 62,-120" fill="none" stroke="${GOLD}" stroke-width="15"/>`,
    bident: `<rect x="-9" y="-110" width="18" height="220" rx="7" fill="#3a3a44" stroke="${INK}" stroke-width="5"/><path d="M-46,-110 L-46,-225 M46,-110 L46,-225" stroke="#3a3a44" stroke-width="16" stroke-linecap="round"/><path d="M-46,-225 L-60,-178 L-32,-178 Z M46,-225 L32,-178 L60,-178 Z" fill="${color}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-46,-110 Q0,-76 46,-110" fill="none" stroke="#3a3a44" stroke-width="14"/>`,
    staff: `<rect x="-9" y="-190" width="18" height="300" rx="8" fill="${wood}" stroke="${INK}" stroke-width="5"/><circle cx="0" cy="-228" r="42" fill="${color}" stroke="${INK}" stroke-width="6"/><circle cx="-13" cy="-242" r="13" fill="${light}"/>`,
    ankh: `<rect x="-9" y="-120" width="18" height="230" rx="7" fill="${GOLD}" stroke="${INK}" stroke-width="5"/><ellipse cx="0" cy="-205" rx="40" ry="56" fill="none" stroke="${GOLD}" stroke-width="20"/><rect x="-58" y="-150" width="116" height="20" rx="9" fill="${GOLD}" stroke="${INK}" stroke-width="4"/>`,
    sun: `<rect x="-9" y="-110" width="18" height="220" rx="7" fill="${GOLD}" stroke="${INK}" stroke-width="5"/><circle cx="0" cy="-185" r="58" fill="${color}" stroke="${INK}" stroke-width="6"/><circle cx="0" cy="-185" r="34" fill="${light}"/>${Array.from({length:8},(_,i)=>{const an=i*Math.PI/4;return `<line x1="${66*Math.cos(an)}" y1="${-185+66*Math.sin(an)}" x2="${92*Math.cos(an)}" y2="${-185+92*Math.sin(an)}" stroke="${color}" stroke-width="11" stroke-linecap="round"/>`}).join("")}`,
    moon: `<rect x="-9" y="-110" width="18" height="220" rx="7" fill="#8d99ae" stroke="${INK}" stroke-width="5"/><path d="M34,-262 A66,66 0 1,0 34,-128 A52,52 0 1,1 34,-262 Z" fill="${color}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`,
    sword: `<rect x="-10" y="-30" width="20" height="120" rx="8" fill="${wood}" stroke="${INK}" stroke-width="5"/><rect x="-52" y="-52" width="104" height="22" rx="9" fill="${GOLD}" stroke="${INK}" stroke-width="4"/><polygon points="-17,-52 17,-52 9,-238 0,-262 -9,-238" fill="${blade}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><line x1="0" y1="-60" x2="0" y2="-230" stroke="${color}" stroke-width="7"/>`,
    spear: `<rect x="-8" y="-150" width="16" height="260" rx="7" fill="${wood}" stroke="${INK}" stroke-width="5"/><polygon points="0,-272 -26,-168 26,-168" fill="${blade}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><polygon points="0,-272 -10,-205 10,-205" fill="${color}"/>`,
    dagger: `<rect x="-9" y="-16" width="18" height="96" rx="8" fill="#2b2b33" stroke="${INK}" stroke-width="5"/><rect x="-38" y="-36" width="76" height="20" rx="8" fill="${GOLD}" stroke="${INK}" stroke-width="4"/><polygon points="-15,-36 15,-36 6,-168 0,-190 -6,-168" fill="${blade}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><line x1="0" y1="-44" x2="0" y2="-160" stroke="${color}" stroke-width="6"/>`,
    bow: `<path d="M-70,-230 Q95,0 -70,230" fill="none" stroke="${wood}" stroke-width="17" stroke-linecap="round"/><line x1="-70" y1="-230" x2="-70" y2="230" stroke="#e8e8e8" stroke-width="5"/><line x1="-70" y1="0" x2="130" y2="0" stroke="${wood}" stroke-width="9"/><polygon points="130,0 92,-16 92,16" fill="${color}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
    club: `<path d="M-16,110 L-34,-120 Q-36,-215 0,-228 Q36,-215 34,-120 L16,110 Z" fill="${wood}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><circle cx="-14" cy="-150" r="9" fill="${color}"/><circle cx="16" cy="-95" r="9" fill="${color}"/><circle cx="-8" cy="-45" r="8" fill="${color}"/>`,
    lyre: `<path d="M-72,70 Q-92,-140 -40,-205 M72,70 Q92,-140 40,-205" fill="none" stroke="${GOLD}" stroke-width="17" stroke-linecap="round"/><rect x="-52" y="-222" width="104" height="24" rx="10" fill="${GOLD}" stroke="${INK}" stroke-width="4"/><rect x="-80" y="58" width="160" height="34" rx="14" fill="${wood}" stroke="${INK}" stroke-width="5"/>${[-36,-18,0,18,36].map(x=>`<line x1="${x}" y1="-198" x2="${x}" y2="58" stroke="${light}" stroke-width="4"/>`).join("")}`,
  };
  return `<g>${shapes[type] || shapes.staff}</g>`;
}

export const orbSVG = (color, light) => `<g><circle r="72" fill="${color}" opacity="0.35"/><circle r="48" fill="${color}" stroke="${INK}" stroke-width="5"/><circle cx="-15" cy="-16" r="15" fill="${light}"/></g>`;
export const flameSVG = (color, light) => `<g><path d="M0,-130 C52,-55 66,10 40,72 L-40,72 C-66,10 -52,-55 0,-130 Z" fill="${color}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M0,-62 C26,-20 32,22 18,66 L-18,66 C-32,22 -26,-20 0,-62 Z" fill="${light}"/></g>`;
export const boltSVG = (color) => `<g><polygon points="26,-150 -58,10 -12,10 -34,150 66,-28 16,-28" fill="${color}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/></g>`;
export const smokeSVG = (color) => `<g fill="${color}" opacity="0.75"><circle cx="-45" cy="20" r="48"/><circle cx="0" cy="-25" r="60"/><circle cx="50" cy="22" r="46"/><circle cx="0" cy="38" r="52"/></g>`;
export const waveSVG = (color, light) => `<g><path d="M-190,90 Q-120,-90 0,-105 Q140,-118 190,30 Q120,-28 40,6 Q-60,48 -190,90 Z" fill="${color}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-120,58 Q-60,-38 30,-48" fill="none" stroke="${light}" stroke-width="12" stroke-linecap="round"/></g>`;
export const dustSVG = () => `<g fill="#cbbfa8" opacity="0.85"><ellipse cx="-70" cy="26" rx="62" ry="30"/><ellipse cx="0" cy="6" rx="76" ry="38"/><ellipse cx="72" cy="28" rx="60" ry="28"/></g>`;

export function bigText(lines, { y = 500, size = 104, gap = 126, fill = YELLOW, sw = 12 } = {}) {
  const ts = lines.map((t, i) => T(540, y + i * gap, size, fill, t, "middle", sw)).join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${ts}</svg>`;
}

export function meter(label, pct, color) {
  const w = Math.round(484 * pct / 100);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
${T(540, 64, 34, "#ffffff", label, "middle", 7)}
<rect x="290" y="82" width="500" height="36" rx="18" fill="#000000" opacity="0.55" stroke="#ffffff" stroke-width="4"/>
<rect x="298" y="90" width="${w}" height="20" rx="10" fill="${color}"/>
${T(812, 112, 28, color, pct + "%", "start", 6)}</svg>`;
}

// Cartão de confronto: protetor VERDE em cima, caçador VERMELHO embaixo,
// diagonal rasgada, sunburst, nomes dourados, habilidades dos dois lados.
export function vsCardBG(cfg) {
  const a = cfg.a, b = cfg.b;
  const nameSize = (n) => n.length > 9 ? 104 : n.length > 7 ? 124 : 150;
  const bullets = (c, x, y, anchor) => c.ab.map((t, i) => T(x, y + i * 62, 42, "#ffffff", "• " + t, anchor, 6)).join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
<defs>${goldDef}${vigDef}
<clipPath id="greenClip"><polygon points="0,0 1080,0 1080,720 0,1210"/></clipPath>
<clipPath id="redClip"><polygon points="0,1210 1080,720 1080,1920 0,1920"/></clipPath></defs>
<polygon points="0,0 1080,0 1080,720 0,1210" fill="#45B877"/>
<g clip-path="url(#greenClip)">${sunburst(540, 420, 1500, 16, "#5CC98A")}</g>
<polygon points="0,1210 1080,720 1080,1920 0,1920" fill="#A81E2C"/>
<g clip-path="url(#redClip)">${sunburst(540, 1500, 1500, 16, "#C04050")}</g>
<polygon points="0,1196 1080,706 1080,734 0,1224" fill="#0d0d0d"/>
<polyline points="0,1210 1080,720" fill="none" stroke="#F6C543" stroke-width="5"/>
<g stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round">
<polyline points="170,1135 198,1108 178,1092 212,1066"/><polyline points="510,990 538,963 518,947 552,921"/><polyline points="850,845 878,818 858,802 892,776"/></g>
<text x="12" y="168" font-family="DejaVu Sans, sans-serif" font-size="${nameSize(a.name)}" font-weight="900" fill="url(#goldGrad)" stroke="#111111" stroke-width="15" paint-order="stroke" stroke-linejoin="round">${a.name.toUpperCase()}</text>
<rect x="14" y="192" width="330" height="58" rx="10" fill="#0d3d24" opacity="0.65" stroke="#3CBF76" stroke-width="4"/>
${T(179, 233, 38, "#3CBF76", "BATALHA", "middle", 2)}
${T(1068, 330, 52, "#F6C543", a.myth, "end", 6)}
${bullets(a, 1068, 402, "end")}
<text x="1068" y="1830" text-anchor="end" font-family="DejaVu Sans, sans-serif" font-size="${nameSize(b.name)}" font-weight="900" fill="url(#goldGrad)" stroke="#111111" stroke-width="15" paint-order="stroke" stroke-linejoin="round">${b.name.toUpperCase()}</text>
${T(12, 1560, 52, "#F6C543", b.myth, "start", 6)}
${bullets(b, 12, 1632, "start")}
<rect width="1080" height="1920" fill="url(#vig)"/></svg>`;
}
export const vsCardFG = () => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"></svg>`;

export const VS_PROP = `<g><text x="0" y="120" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="360" font-weight="900" font-style="italic" letter-spacing="10" fill="#ffffff" stroke="#111111" stroke-width="26" paint-order="stroke" stroke-linejoin="round" transform="skewX(-6)">VS</text></g>`;
export const bannerProp = (txt) => `<g transform="rotate(-2)"><rect x="-420" y="-65" width="840" height="130" rx="16" fill="#F6C543" stroke="#111111" stroke-width="6"/>${T(0, 24, txt.length > 18 ? 50 : 64, "#111111", txt, "middle", 1)}</g>`;

export function locationCard(cfg) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
<rect width="1080" height="1920" fill="#100b1e" opacity="0.82"/>
${T(540, 830, cfg.location[0].length > 12 ? 84 : 108, YELLOW, cfg.location[0], "middle", 12)}
${T(540, 962, cfg.location[1].length > 12 ? 84 : 118, YELLOW, cfg.location[1], "middle", 12)}
<rect x="240" y="1020" width="600" height="8" fill="${GOLD}"/>
${T(540, 1120, 46, "#ffffff", cfg.locationSub, "middle", 8)}</svg>`;
}

// Cartão individual do lado A (shot00c): fundo verde, nome, poderes com barras.
export function charCard(cfg) {
  const a = cfg.a;
  const bar = (x, y, filled) => Array.from({ length: 10 }, (_, i) =>
    `<rect x="${x + i * 49}" y="${y}" width="42" height="26" rx="4" fill="${i < filled ? "#3CBF76" : "#0d3d24"}" ${i < filled ? "" : 'opacity="0.55"'} stroke="#111111" stroke-width="2"/>`).join("");
  const rows = a.ab.map((t, i) => `${T(540, 400 + i * 130, 40, "#ffffff", t, "start", 6)}${bar(540, 418 + i * 130, 10 - i)}`).join("\n");
  const nameSize = a.name.length > 9 ? 96 : 125;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
<defs>${goldDef}${vigDef}</defs>
<rect width="1080" height="1000" fill="#2E7D52"/>${sunburst(540, 300, 1300, 16, "#45B877")}
<rect x="0" y="0" width="1080" height="8" fill="#F6C543"/>
<rect x="790" y="30" width="260" height="56" rx="8" fill="#F6C543" stroke="#111111" stroke-width="3"/>
${T(920, 68, 28, "#111111", "★ ESCOLHIDO ★", "middle", 1)}
<text x="540" y="215" font-family="DejaVu Sans, sans-serif" font-size="${nameSize}" font-weight="900" fill="url(#goldGrad)" stroke="#111111" stroke-width="13" paint-order="stroke" stroke-linejoin="round">${a.name.toUpperCase()}</text>
<rect x="540" y="240" width="210" height="56" rx="8" fill="#3CBF76" stroke="#111111" stroke-width="3"/>
${T(645, 279, 38, "#111111", "BATALHA", "middle", 1)}
<rect x="770" y="240" width="250" height="56" rx="8" fill="#F6C543" stroke="#111111" stroke-width="3"/>
${T(895, 279, 34, "#111111", a.myth, "middle", 1)}
${rows}
<rect x="0" y="1000" width="1080" height="920" fill="#171029"/>
${T(540, 1260, 84, YELLOW, (cfg.a.name + " VS " + cfg.b.name).toUpperCase(), "middle", 10)}
${T(540, 1400, 64, "#ffffff", "BATALHA DE DEUSES!", "middle", 8)}
<rect width="1080" height="1920" fill="url(#vig)"/></svg>`;
}
