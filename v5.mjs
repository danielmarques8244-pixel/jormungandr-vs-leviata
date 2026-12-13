// v5 (Daniel, 2026-12-13): roleta inicial estilo @roletadofolcloreofc,
// times AMARELO x PRETO, câmera afastada com zoom-in estratégico, estilo
// do kit animeStudio (ink #2a201e, linha 2.8, outlined/ellipse/capsule),
// fx nativos do core + particles. Sem história: só batalha.
export const INK = "#2a201e", LINE = 2.8;
export const TEAM = {
  a: { label: "TIME AMARELO", color: "#ffd23f", text: "#16161c", stroke: "#16161c" },
  b: { label: "TIME PRETO", color: "#16161c", text: "#ffffff", stroke: "#ffffff" },
};
const FONT = "DejaVu Sans, sans-serif";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const fit = (text, maxW, maxFont) =>
  Math.max(20, Math.min(maxFont, Math.floor(maxW / (Math.max(1, text.length) * 0.82))));

// Fundo da roleta: preto com raios amarelos, bem maior que o quadro
// (cenário expandido p/ câmera afastada não mostrar borda).
export function rouletteBG() {
  let rays = "";
  for (let i = 0; i < 24; i += 2) {
    const a1 = (i / 24) * Math.PI * 2, a2 = ((i + 0.7) / 24) * Math.PI * 2, R = 1150;
    rays += `<polygon points="540,880 ${540 + Math.cos(a1) * R},${880 + Math.sin(a1) * R} ${540 + Math.cos(a2) * R},${880 + Math.sin(a2) * R}" fill="#ffd23f" opacity="0.13"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
 <rect width="1080" height="1920" fill="#101014"/>${rays}
 <rect y="1560" width="1080" height="360" fill="#1b1b22"/>
 <rect y="1546" width="1080" height="14" fill="#ffd23f"/></svg>`;
}
export function captionLongArt(text) {
  const words = text.split(" "), lines = []; let cur = "";
  for (const w of words) { if ((cur + " " + w).trim().length > 34 && cur) { lines.push(cur); cur = w; } else cur = (cur + " " + w).trim(); }
  if (cur) lines.push(cur);
  const lh = 52, y0 = -((lines.length - 1) * lh) / 2 + 15;
  return `<g><rect x="-470" y="${-34 - lines.length * 26}" width="940" height="${68 + lines.length * 52}" rx="26" fill="#050b18" opacity="0.86"/>${lines.map((l, i) => `<text x="0" y="${(y0 + i * lh).toFixed(0)}" text-anchor="middle" font-family="${FONT}" font-size="42" font-weight="700" fill="#ffffff" stroke="#000000" stroke-width="7" paint-order="stroke">${esc(l)}</text>`).join("")}</g>`;
}
// Roda: 12 segmentos alternando AMARELO (A) / PRETO (B), nomes repetidos.
// Segmento 0 (amarelo, A) centrado no topo em rotação 0; parar em múltiplo
// de 60° deixa um segmento amarelo sob o ponteiro.
export function rouletteArt(nameA, nameB, R = 400) {
  const seg = (i) => {
    const yellow = i % 2 === 0, name = yellow ? nameA : nameB;
    const a0 = ((i * 30 - 15 - 90) * Math.PI) / 180, a1 = (((i + 1) * 30 - 15 - 90) * Math.PI) / 180;
    const p = (a, r) => `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
    const mid = (a0 + a1) / 2, deg = (mid * 180) / Math.PI + 90;
    // nome RADIAL (ao longo do raio): nome longo cabe no segmento sem
    // invadir o vizinho — tangencial truncava "JÖRMUNGANDR" (auditoria 1/4)
    const font = fit(name, R * 0.58, 40);
    return `<path d="M0,0 L${p(a0, R)} A${R},${R} 0 0 1 ${p(a1, R)} Z" fill="${yellow ? "#ffd23f" : "#16161c"}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
 <text transform="rotate(${(deg - 90).toFixed(1)})" x="${(R * 0.63).toFixed(0)}" y="${Math.round(font * 0.36)}" text-anchor="middle" font-family="${FONT}" font-size="${font}" font-weight="900" font-style="italic" fill="${yellow ? "#16161c" : "#ffffff"}" stroke="${yellow ? "#ffffff" : "#000000"}" stroke-width="3" paint-order="stroke" letter-spacing="1">${esc(name)}</text>`;
  };
  let bulbs = "";
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    bulbs += `<circle cx="${(Math.cos(a) * (R + 26)).toFixed(1)}" cy="${(Math.sin(a) * (R + 26)).toFixed(1)}" r="13" fill="${i % 2 ? "#ffffff" : "#ffd23f"}" stroke="${INK}" stroke-width="${LINE}"/>`;
  }
  return `<g><circle r="${R + 52}" fill="#23232c" stroke="${INK}" stroke-width="6"/>
 ${Array.from({ length: 12 }, (_, i) => seg(i)).join("")}
 <circle r="${R}" fill="none" stroke="${INK}" stroke-width="7"/>
 <circle r="104" fill="#16161c" stroke="#ffd23f" stroke-width="8"/>
 <circle r="78" fill="#ffd23f" stroke="${INK}" stroke-width="${LINE}"/>
 ${bulbs}</g>`;
}
// Centro VS fixo (r3): nao gira junto com a roda (antes lia "SA" no giro).
export function rouletteCenterArt() {
  return `<g><circle r="104" fill="#16161c" stroke="#ffd23f" stroke-width="8"/>
 <circle r="78" fill="#ffd23f" stroke="${INK}" stroke-width="${LINE}"/>
 <text y="24" text-anchor="middle" font-family="${FONT}" font-size="62" font-weight="900" font-style="italic" fill="#16161c">VS</text></g>`;
}
export function pointerArt() {
  return `<g><polygon points="-52,-66 52,-66 0,58" fill="#e63946" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
 <circle cy="-66" r="30" fill="#ffd23f" stroke="${INK}" stroke-width="5"/><circle cy="-66" r="12" fill="#16161c"/></g>`;
}
export function rouletteTitleArt() {
  const line = (txt, y, fill) =>
    `<text x="0" y="${y}" text-anchor="middle" font-family="${FONT}" font-size="96" font-weight="900" font-style="italic" fill="${fill}" stroke="#16161c" stroke-width="13" paint-order="stroke" letter-spacing="1">${txt}</text>`;
  return `<g>${line("QUEM VAI", -38, "#ffffff")}${line("BATALHAR HOJE?", 72, "#ffd23f")}</g>`;
}
// Faixa/selo do time (apresentação + revelação da roleta).
export function teamBannerArt(text, who, w = 860) {
  const t = TEAM[who], font = fit(text, w - 90, 58);
  return `<g><polygon points="${-w / 2 - 34},0 ${-w / 2 + 26},-52 ${-w / 2 + 26},52" fill="${t.color}" stroke="${t.stroke}" stroke-width="5" stroke-linejoin="round"/>
 <polygon points="${w / 2 + 34},0 ${w / 2 - 26},-52 ${w / 2 - 26},52" fill="${t.color}" stroke="${t.stroke}" stroke-width="5" stroke-linejoin="round"/>
 <rect x="${-w / 2}" y="-56" width="${w}" height="112" rx="26" fill="${t.color}" stroke="${t.stroke}" stroke-width="6"/>
 <text y="${Math.round(font * 0.36)}" text-anchor="middle" font-family="${FONT}" font-size="${font}" font-weight="900" font-style="italic" fill="${t.text}" letter-spacing="1">${esc(text)}</text></g>`;
}
// Etiqueta do time (HUD e sobre o lutador).
export function teamTagArt(who, text) {
  const t = TEAM[who], label = text || t.label, w = Math.max(264, label.length * 21 + 92);
  return `<g><rect x="${-w / 2}" y="-30" width="${w}" height="60" rx="30" fill="${t.color}" stroke="${t.stroke}" stroke-width="4.5"/>
 <circle cx="${-w / 2 + 32}" cy="0" r="13" fill="${who === "a" ? "#16161c" : "#ffd23f"}"/>
 <text x="24" y="11" text-anchor="middle" font-family="${FONT}" font-size="30" font-weight="900" fill="${t.text}" letter-spacing="1">${esc(label)}</text></g>`;
}
// Disco de cor do time atrás do lutador na revelação.
export function teamDiscArt(who) {
  const t = TEAM[who];
  return `<g><circle r="215" fill="${t.color}" opacity="0.92" stroke="${t.stroke}" stroke-width="7"/>
 <circle r="172" fill="none" stroke="${t.text}" stroke-width="4" stroke-dasharray="18 14" opacity="0.75"/></g>`;
}

// ---- Armas/acessórios no traço do kit (grab/fit na mão do ator) ----
// Ponto de pegada perto de (0,-40); topo em (0,-392) p/ fit por ângulo.
const O = (fill, extra = "") => `fill="${fill}" stroke="${INK}" stroke-width="${LINE}" stroke-linejoin="round" ${extra.replace(/stroke-width="[^"]*"/, "")}`;
export function weaponArt(kind) {
  switch (kind) {
    case "spear": return `<g>
 <path d="M0,250 L0,-300" stroke="#7a4a21" stroke-width="16" stroke-linecap="round"/>
 <path d="M0,250 L0,-300" stroke="${INK}" stroke-width="21" stroke-linecap="round" opacity="0.25"/>
 <polygon points="0,-392 -30,-286 30,-286" ${O("#e8eef4")}/>
 <path d="M0,-392 L0,-300" stroke="#8fa5b5" stroke-width="5"/>
 <path d="M-26,-250 Q0,-226 26,-250 L18,-196 Q0,-214 -18,-196 Z" ${O("#c62f3b")}/>
 <rect x="-15" y="-64" width="30" height="52" rx="9" ${O("#5c1216")}/></g>`;
    case "gungnir": return `<g>
 <path d="M0,260 L0,-290" stroke="#4a3a28" stroke-width="15" stroke-linecap="round"/>
 <polygon points="0,-392 -26,-278 26,-278" ${O("#dfe9f2")}/>
 <path d="M-26,-278 L0,-318 L26,-278 L12,-252 L-12,-252 Z" ${O("#8fa5b5")}/>
 <path d="M-20,-236 L20,-236 M-16,-212 L16,-212" stroke="#7fd4f2" stroke-width="7" stroke-linecap="round"/>
 <rect x="-14" y="-64" width="28" height="52" rx="9" ${O("#26324e")}/></g>`;
    case "shield": return `<g>
 <circle r="128" ${O("#b07d2e", 'stroke-width="6"')}/><circle r="98" ${O("#8f1d22", 'stroke-width="5"')}/>
 <path d="M0,-82 L20,-20 L82,0 L20,20 L0,82 L-20,20 L-82,0 L-20,-20 Z" ${O("#e3b45c")}/>
 <circle r="24" ${O("#5c1216")}/>
 ${Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<circle cx="${(Math.cos(a) * 112).toFixed(0)}" cy="${(Math.sin(a) * 112).toFixed(0)}" r="8" fill="#ffd23f" stroke="${INK}" stroke-width="2"/>`; }).join("")}</g>`;
    case "aegis": return `<g>
 <circle r="132" ${O("#c9973f", 'stroke-width="6"')}/><circle r="104" ${O("#2e6ea6", 'stroke-width="5"')}/>
 ${Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2; return `<path d="M${(Math.cos(a) * 58).toFixed(0)},${(Math.sin(a) * 58).toFixed(0)} Q${(Math.cos(a + 0.5) * 92).toFixed(0)},${(Math.sin(a + 0.5) * 92).toFixed(0)} ${(Math.cos(a + 0.25) * 104).toFixed(0)},${(Math.sin(a + 0.25) * 104).toFixed(0)}" fill="none" stroke="#2ea85e" stroke-width="13" stroke-linecap="round"/><circle cx="${(Math.cos(a + 0.25) * 104).toFixed(0)}" cy="${(Math.sin(a + 0.25) * 104).toFixed(0)}" r="11" ${O("#2ea85e")}/>`; }).join("")}
 <ellipse rx="46" ry="54" ${O("#e8dcc0")}/>
 <circle cx="-17" cy="-12" r="8" fill="#16161c"/><circle cx="17" cy="-12" r="8" fill="#16161c"/>
 <path d="M-16,26 Q0,14 16,26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g>`;
    case "scepter": return `<g>
 <path d="M0,240 L0,-280" stroke="#14607f" stroke-width="15" stroke-linecap="round"/>
 <path d="M0,-280 Q-52,-330 -34,-392 Q-8,-348 0,-318 Q10,-352 36,-390 Q50,-326 0,-280 Z" ${O("#2ea85e")}/>
 <circle cy="-300" r="17" ${O("#ffd23f")}/>
 <rect x="-14" y="-58" width="28" height="50" rx="9" ${O("#0d3d52")}/>
 <path d="M0,240 L-30,292 M0,240 L30,292" stroke="#14607f" stroke-width="13" stroke-linecap="round"/></g>`;
    case "wasStaff": return `<g>
 <path d="M0,255 L0,-300" stroke="#8a6220" stroke-width="15" stroke-linecap="round"/>
 <path d="M-8,-300 L34,-392 L62,-372 L22,-322 L44,-300 L6,-286 Z" ${O("#b45a32")}/>
 <path d="M30,-366 L58,-382" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
 <circle cx="26" cy="-348" r="7" fill="#16161c"/>
 <rect x="-14" y="-62" width="28" height="52" rx="9" ${O("#5e2c0c")}/>
 <path d="M0,255 L-34,300 M0,255 L34,300" stroke="#8a6220" stroke-width="13" stroke-linecap="round"/></g>`;
    case "dagger": return `<g>
 <polygon points="0,-300 -24,-120 24,-120" ${O("#e8eef4")}/>
 <path d="M0,-300 L0,-130" stroke="#8fa5b5" stroke-width="5"/>
 <rect x="-52" y="-128" width="104" height="26" rx="12" ${O("#c9973f")}/>
 <rect x="-15" y="-104" width="30" height="78" rx="10" ${O("#0b3d22")}/>
 <circle cy="-12" r="19" ${O("#2ea85e")}/></g>`;
    case "swordFire": return `<g>
 <path d="M0,-392 Q44,-300 30,-150 L18,-96 L-18,-96 L-30,-150 Q-44,-300 0,-392 Z" ${O("#ff8a1e")}/>
 <path d="M0,-340 Q24,-268 15,-160 L8,-112 L-8,-112 L-15,-160 Q-24,-268 0,-340 Z" fill="#ffd23f"/>
 <path d="M0,-272 Q12,-224 7,-158 L-7,-158 Q-12,-224 0,-272 Z" fill="#fff3c4"/>
 <rect x="-62" y="-104" width="124" height="28" rx="13" ${O("#2e201a")}/>
 <rect x="-16" y="-78" width="32" height="72" rx="10" ${O("#16161c")}/>
 <circle cy="8" r="21" ${O("#ff5a12")}/></g>`;
    case "hammer": return `<g>
 <path d="M0,190 L0,-210" stroke="#7a4a21" stroke-width="24" stroke-linecap="round"/>
 <rect x="-92" y="-300" width="184" height="104" rx="22" ${O("#8fa5b5", 'stroke-width="5"')}/>
 <rect x="-92" y="-300" width="184" height="34" rx="16" fill="#dfe9f2"/>
 <path d="M-58,-196 L-58,-262 M58,-196 L58,-262" stroke="#5e7185" stroke-width="8" stroke-linecap="round"/>
 <rect x="-17" y="-66" width="34" height="56" rx="10" ${O("#5c3a1e")}/></g>`;
    case "tongs": return `<g>
 <path d="M-14,190 L-30,-250 M14,190 L30,-250" stroke="#3a3f4a" stroke-width="17" stroke-linecap="round"/>
 <path d="M-30,-250 Q-44,-330 -18,-392 L2,-330 L-6,-252 Z" ${O("#5e7185")}/>
 <path d="M30,-250 Q44,-330 18,-392 L-2,-330 L6,-252 Z" ${O("#8fa5b5")}/>
 <circle cy="-40" r="17" ${O("#c9973f")}/></g>`;
    case "disc": return `<g>
 <circle r="74" ${O("#ffd23f", 'stroke-width="6"')}/><circle r="50" fill="#ff9a2e"/><circle r="26" fill="#ffe873"/>
 <path d="M-8,66 Q-34,96 -12,122 Q4,100 2,76 Q16,98 34,84 Q22,62 6,58" fill="none" stroke="#14607f" stroke-width="11" stroke-linecap="round"/>
 <circle cx="30" cy="62" r="11" fill="#14607f" stroke="${INK}" stroke-width="2.5"/></g>`;
    case "owl": return `<g>
 <ellipse rx="58" ry="72" ${O("#8a6a45")}/><ellipse cy="26" rx="38" ry="42" fill="#e8dcc0"/>
 <circle cx="-22" cy="-26" r="19" fill="#ffffff" stroke="${INK}" stroke-width="${LINE}"/>
 <circle cx="22" cy="-26" r="19" fill="#ffffff" stroke="${INK}" stroke-width="${LINE}"/>
 <circle cx="-22" cy="-26" r="8" fill="#16161c"/><circle cx="22" cy="-26" r="8" fill="#16161c"/>
 <polygon points="0,-8 -11,8 11,8" ${O("#ffb03d")}/>
 <path d="M-52,-58 L-30,-84 L-14,-56 M52,-58 L30,-84 L14,-56" ${O("#6e5230")}/>
 <path d="M-58,-6 Q-88,26 -58,58 M58,-6 Q88,26 58,58" fill="none" stroke="#6e5230" stroke-width="17" stroke-linecap="round"/></g>`;
    default: return `<g><circle r="40" ${O("#ffd23f")}/></g>`;
  }
}

// Habilidade (fxArt do art.mjs) -> fx nativo do core + particles do core.
const FXMAP = {
  firecone: ["fire", "sparks"], heat: ["fire", "sparks"], aura: ["sparkle", "sparks"],
  slash: ["impact", "sparks"], magmariver: ["fire", "smoke"], melt: ["explosion", "debris"], // r2 slash sem beam duplicado
  runes: ["magicCircle", "sparks"], plangrid: ["magicCircle", "sparks"],
  mirror: ["magicCircle", "sparks"], chaos: ["magicCircle", "debris"],
  vortex: ["shockwave", "debris"], crack: ["shockwave", "debris"],
  mountain: ["explosion", "debris"], bookwall: ["shockwave", "debris"],
  chess: ["magicCircle", "debris"], trap: ["magicCircle", "sparks"],
  sandwall: ["shockwave", "debris"], snake: ["aura", "sparks"],
  dagger: ["impact", "sparks"], spearfly: ["sparkle", "sparks"],
  claw: ["impact", "sparks"], sparks: ["burst", "sparks"],
  owl: ["sparkle", "sparks"], ravens: ["aura", "sparks"],
  automatons: ["shockwave", "debris"], shieldforge: ["aura", "sparks"],
  aegis: ["magicCircle", "sparks"], glass: ["explosion", "debris"],
  roar: ["shockwave", "debris"], bite: ["impact", "sparks"],
  sineWave: ["beam", "sparks"], spearsfall: ["impact", "debris"],
  wave: ["splash", "bubbles"], venom: ["impact", "bubbles"],
  breath: ["fire", "sparks"], dive: ["splash", "bubbles"],
};
export const nativeFxFor = (kind) => (FXMAP[kind] || ["burst", "sparks"])[0];
export const particlesFor = (kind) => (FXMAP[kind] || ["burst", "sparks"])[1];

// ---- HUD de jogo de luta (Daniel): vida em cima, status, especial embaixo ----
// Barra de vida: moldura+nome+time (arte estatica) + blocos de preenchimento
// animados por opacidade no build (drenagem + trecho vermelho atrasado).
export function lifeFrameArt(who, name) {
  const A = who === "a", t = TEAM[who];
  const label = `${name} · ${t.label}`;
  // fonte medida p/ caber nos 484px da barra: nome longo (JÖRMUNGANDR)
  // colidia com o rótulo do outro lado no centro da tela (auditoria 1/4)
  const font = Math.min(31, Math.floor(468 / (label.length * 0.66)));
  return `<g>
 <rect x="-242" y="-30" width="484" height="60" rx="14" fill="#0b0b10" stroke="${A ? "#ffd23f" : "#ffffff"}" stroke-width="5"/>
 <rect x="-232" y="-20" width="464" height="40" rx="9" fill="#3a0d12"/>
 <text x="${A ? -232 : 232}" y="-42" text-anchor="${A ? "start" : "end"}" font-family="${FONT}" font-size="${font}" font-weight="900" font-style="italic" fill="${A ? "#ffd23f" : "#ffffff"}" stroke="#16161c" stroke-width="6" paint-order="stroke" letter-spacing="1">${esc(label)}</text>
 ${Array.from({ length: 9 }, (_, i) => `<rect x="${-232 + (i + 1) * 46.4 - 2}" y="-20" width="4" height="40" fill="#0b0b10" opacity="0.55"/>`).join("")}
</g>`;
}
export function lifeBlockArt(who, delayed = false) {
  const fill = delayed ? "#e63946" : who === "a" ? "#ffd23f" : "#f2f2f2";
  const stripe = ""; // r3: sem zebra diagonal na barra B (lia como glitch)
  return `<g><rect x="-22" y="-18" width="44" height="36" rx="6" fill="${fill}"/>${stripe}
 <rect x="-22" y="-18" width="44" height="12" rx="6" fill="#ffffff" opacity="0.4"/></g>`;
}
export function lifeFlashArt() {
  // translúcido: branco opaco lia como "vida zerada" no frame do impacto
  return `<g><rect x="-242" y="-30" width="484" height="60" rx="14" fill="#ffffff" opacity="0.26"/></g>`;
}
const STATUS_ICONS = {
  flame: `<path d="M0,-17 Q13,-4 9,8 Q6,18 -2,18 Q-13,17 -13,4 Q-13,-6 -5,-13 Q-4,-5 2,-3 Q1,-11 0,-17 Z" fill="#ffffff"/>`,
  curse: `<circle r="13" fill="none" stroke="#ffffff" stroke-width="5"/><circle r="5" fill="#ffffff"/><path d="M0,-19 L0,-13 M0,13 L0,19 M-19,0 L-13,0 M13,0 L19,0" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>`,
  eye: `<ellipse rx="18" ry="11" fill="#ffffff"/><circle r="6" fill="#16161c"/>`,
  stun: `<path d="M0,-18 L4,-6 L17,-6 L7,2 L11,15 L0,7 L-11,15 L-7,2 L-17,-6 L-4,-6 Z" fill="#ffffff"/>`,
  drop: `<path d="M0,-18 Q13,2 13,9 Q13,19 0,19 Q-13,19 -13,9 Q-13,2 0,-18 Z" fill="#ffffff"/>`,
  chain: `<circle cx="-8" cy="0" r="9" fill="none" stroke="#ffffff" stroke-width="5"/><circle cx="9" cy="0" r="9" fill="none" stroke="#ffffff" stroke-width="5"/>`,
  poison: `<circle cx="-6" cy="6" r="9" fill="#ffffff"/><circle cx="9" cy="-4" r="7" fill="#ffffff"/><circle cx="-2" cy="-13" r="5" fill="#ffffff"/>`,
  sand: `<path d="M-16,14 Q0,-18 16,14 Q0,6 -16,14 Z" fill="#ffffff"/>`,
};
// apelidos unicode usados em alguns projetos (sem isto caía tudo na estrela)
STATUS_ICONS["☠"] = STATUS_ICONS.poison;
STATUS_ICONS["★"] = STATUS_ICONS.stun;
STATUS_ICONS["◎"] = STATUS_ICONS.chain;
STATUS_ICONS["♨"] = STATUS_ICONS.flame;
STATUS_ICONS["✚"] = STATUS_ICONS.drop;
export function statusTagArt(text, color, icon = "stun") {
  const w = Math.max(210, text.length * 24 + 92);
  return `<g><rect x="${-w / 2}" y="-31" width="${w}" height="62" rx="31" fill="${color}" stroke="#ffffff" stroke-width="4.5"/>
 <g transform="translate(${-w / 2 + 40},0)">${STATUS_ICONS[icon] || STATUS_ICONS.stun}</g>
 <text x="24" y="12" text-anchor="middle" font-family="${FONT}" font-size="32" font-weight="900" fill="#ffffff" stroke="#16161c" stroke-width="4" paint-order="stroke" letter-spacing="1">${esc(text)}</text></g>`;
}
export function specialFrameArt(who, name) {
  const A = who === "a";
  const label = `ESPECIAL ${name}`;
  const font = Math.min(33, Math.floor(468 / (label.length * 0.66)));
  return `<g>
 <rect x="-242" y="-32" width="484" height="64" rx="14" fill="#0b0b10" stroke="${A ? "#ffd23f" : "#7ee7ff"}" stroke-width="6"/>
 ${[0, 1, 2].map((i) => `<rect x="${-232 + i * 157}" y="-21" width="147" height="42" rx="9" fill="#2c3542" stroke="#7ee7ff" stroke-width="2.5"/>`).join("")}
 <text x="${A ? -232 : 232}" y="-44" text-anchor="${A ? "start" : "end"}" font-family="${FONT}" font-size="${font}" font-weight="900" font-style="italic" fill="${A ? "#ffd23f" : "#ffffff"}" stroke="#16161c" stroke-width="5" paint-order="stroke" letter-spacing="1">${esc(label)}</text>
</g>`;
}
export function specialBlockArt(who) {
  const fill = who === "a" ? "#ffb03d" : "#7fd4f2";
  return `<g><rect x="-71" y="-18" width="142" height="36" rx="8" fill="${fill}"/>
 <rect x="-71" y="-18" width="142" height="13" rx="6" fill="#ffffff" opacity="0.55"/></g>`;
}
export function specialFlashArt() {
  return `<g><rect x="-242" y="-32" width="484" height="64" rx="14" fill="#ffffff" opacity="0.24"/></g>`;
}
export function hurtFlashArt() {
  return `<g><ellipse rx="104" ry="168" fill="#ffffff" opacity="0.30"/><ellipse rx="70" ry="124" fill="#ffd23f" opacity="0.28"/></g>`;
}

// ---- Rig articulado dos assets detalhados (andar/atacar de verdade) ----
// Segmentos desenhados p/ baixo a partir da junta (origem), estilo detalhado.
export function limbArt(len, width, color, dark) {
  return `<g><rect x="${-width / 2}" y="-8" width="${width}" height="${len + 8}" rx="${width / 2}" fill="${color}" stroke="${dark}" stroke-width="5"/>
 <rect x="${-width / 2 + 6}" y="4" width="${width * 0.34}" height="${len - 14}" rx="${width * 0.17}" fill="#ffffff" opacity="0.18"/>
 <circle r="${width * 0.42}" fill="${color}" stroke="${dark}" stroke-width="5"/></g>`;
}
export function footArt(color, dark, dir = 1) {
  return `<g transform="scale(${dir} 1)"><path d="M-24,-12 L30,-12 Q58,-8 58,8 L58,16 L-28,16 Q-36,0 -24,-12 Z" fill="${color}" stroke="${dark}" stroke-width="5" stroke-linejoin="round"/>
 <rect x="-28" y="10" width="86" height="10" rx="5" fill="${dark}"/></g>`;
}
export function handArt(skin, dark) {
  return `<g><circle r="25" fill="${skin}" stroke="${dark}" stroke-width="5"/>
 <path d="M-14,-8 Q0,-18 14,-8 M-16,4 Q0,-4 16,4" fill="none" stroke="${dark}" stroke-width="4" stroke-linecap="round"/></g>`;
}

// HP por início de shot (índice 0=shot01 .. 11=shot12), drenagem no impacto.
export const HP_LOSER = [100, 92, 84, 75, 60, 53, 45, 37, 25, 17, 7, 0];
export const HP_WINNER = [100, 96, 93, 89, 82, 78, 73, 68, 62, 57, 52, 48];
export function hpAt(isLoser, idx, imp, t) {
  const table = isLoser ? HP_LOSER : HP_WINNER;
  const from = table[Math.min(idx, 11)], to = table[Math.min(idx + 1, 11)];
  const u = Math.min(1, Math.max(0, (t - imp) / 0.55));
  return from + (to - from) * (u * u * (3 - 2 * u));
}
