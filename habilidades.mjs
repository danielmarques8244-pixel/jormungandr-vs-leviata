// HABILIDADES PROPRIAS (refacao 2026-12-14) — modulo canonico copiado
// byte-identico nos 4 projetos (10/11/12/13): a MESMA habilidade tem a
// MESMA arte/efeito em qualquer video (Fafnir identico no 11 e no 12).
// Catalogo (10 por personagem, efeito unico, nada generico recolorido)
// em habilidades.json; aqui fica a arte SVG propria de cada habilidade,
// o movimento dela e a camada ambiente continua do cenario 3D
// (parallax + particulas animadas: frame nunca parado).
import { readFileSync } from "node:fs";

export const CATALOGO = JSON.parse(
  readFileSync(new URL("./habilidades.json", import.meta.url), "utf8"));

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
const ramp = (t, a, b) => smooth((t - a) / (b - a));
const pulse = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
const lerp = (a, b, k) => a + (b - a) * k;

// ---- pecas de desenho (compostas de forma unica por habilidade) ----
const chama = (x, y, s, r, c1, c2) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
  <path d="M0 60 Q-52 10 -30 -52 Q-14 -18 2 -86 Q10 -34 34 -58 Q52 -2 26 42 Q12 66 0 60 Z" fill="${c1}"/>
  <path d="M0 46 Q-26 12 -14 -30 Q0 -52 8 -22 Q26 8 12 38 Q4 52 0 46 Z" fill="${c2}"/></g>`;
const gota = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})"
  d="M0 -34 Q26 6 18 26 Q8 44 -8 40 Q-26 34 -20 8 Q-14 -14 0 -34 Z" fill="${c}"/>`;
const moeda = (x, y, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
  <circle r="26" fill="#ffd23f" stroke="#a87b00" stroke-width="6"/><circle r="13" fill="#ffb03d"/>
  <text y="8" text-anchor="middle" font-size="24" font-weight="900" fill="#a87b00">$</text></g>`;
const bolhas = (c, n = 9, esp = 150) => Array.from({ length: n }, (_, i) =>
  `<circle cx="${-esp + (i * 2 * esp) / (n - 1)}" cy="${60 - (i % 3) * 52 - (i % 2) * 20}"
    r="${10 + (i % 4) * 6}" fill="${c}" opacity="${0.35 + (i % 3) * 0.2}"/>`).join("");
const anel = (rx, ry, c, w = 16, op = 0.9) =>
  `<ellipse rx="${rx}" ry="${ry}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${op}"/>`;
const espiral = (c, w = 20, voltas = 2.2, rMax = 170) => {
  let d = "";
  for (let i = 0; i <= 60; i++) { const k = i / 60, a = k * voltas * Math.PI * 2, r = 14 + k * rMax;
    d += `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(0)} ${(Math.sin(a) * r * 0.72).toFixed(0)} `; }
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="0.92"/>`;
};
const presas = (c, s = 1) => `<g transform="scale(${s})">
  <path d="M-120 -90 Q-40 -130 60 -118 L150 -96 Q60 -70 -60 -74 Q-120 -78 -120 -90 Z" fill="${c}"/>
  ${[-80, -30, 25, 80, 128].map((x) => `<polygon points="${x},-84 ${x + 26},-84 ${x + 8},-6" fill="#ffffff"/>`).join("")}
  <path d="M-110 96 Q-20 128 90 112 L150 92 Q50 66 -70 72 Q-112 78 -110 96 Z" fill="${c}"/>
  ${[-60, -5, 52, 108].map((x) => `<polygon points="${x},82 ${x + 24},82 ${x + 9},14" fill="#ffffff"/>`).join("")}</g>`;
const cabecaSerpente = (x, y, s, r, c, olho = "#ffd23f") => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
  <path d="M-70 26 Q-84 -34 -20 -52 Q58 -70 118 -34 Q150 -14 128 4 L-30 16 Q-64 18 -70 26 Z" fill="${c}" stroke="#0d3320" stroke-width="7"/>
  <path d="M-44 14 Q40 4 112 8 Q96 34 20 38 Q-40 36 -44 14 Z" fill="${c}" opacity="0.75"/>
  ${[104, 72, 40].map((fx) => `<polygon points="${fx},6 ${fx - 14},6 ${fx - 6},34" fill="#fff"/>`).join("")}
  <circle cx="26" cy="-28" r="17" fill="#fff"/><circle cx="30" cy="-28" r="9" fill="${olho}"/>
  <path d="M124 10 L172 14 M172 14 L196 -2 M172 14 L198 30" stroke="#ff4d6d" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
const pena = (x, y, s, r, c1, c2) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
  <path d="M0 70 Q-44 6 -18 -84 Q28 -40 30 30 Q22 74 0 70 Z" fill="${c1}"/>
  <path d="M2 62 Q-8 -6 0 -72" stroke="${c2}" stroke-width="7" fill="none"/></g>`;
const caudaRaposa = (x, y, s, r, c = "#f270a8") => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
  <path d="M0 0 Q-30 -120 22 -196 Q74 -120 40 0 Q20 34 0 0 Z" fill="${c}"/>
  <path d="M22 -196 Q48 -150 44 -104 Q22 -128 6 -104 Q2 -156 22 -196 Z" fill="#fff0f6"/></g>`;
const olho = (x, y, s, iris) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-84 0 Q0 -62 84 0 Q0 58 -84 0 Z" fill="#ffffff"/>
  <circle r="30" fill="${iris}"/><ellipse rx="8" ry="24" fill="#14141c"/><circle cx="11" cy="-12" r="7" fill="#fff"/></g>`;
const pedra = (x, y, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
  <path d="M-62 52 L-72 -28 L-24 -66 L44 -58 L70 6 L48 56 Z" fill="#9aa3ab" stroke="#4c545c" stroke-width="8"/>
  <path d="M-40 -40 L-12 4 L-30 44 M30 -52 L16 -6 L44 30" stroke="#4c545c" stroke-width="6" fill="none"/></g>`;
const escama = (x, y, s, r, c) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})"
  d="M0 -64 Q52 -20 40 44 Q16 76 -18 58 Q-52 30 -38 -24 Q-26 -58 0 -64 Z" fill="${c}" stroke="#0d3320" stroke-width="6"/>`;
const coneNevoa = (c, op = 0.55) => `<g opacity="${op}">
  <path d="M-190 -34 Q-40 -120 190 -128 Q230 0 190 128 Q-40 120 -190 34 Q-216 0 -190 -34 Z" fill="${c}"/>
  <circle cx="60" cy="-52" r="62" fill="${c}"/><circle cx="118" cy="38" r="74" fill="${c}"/>
  <circle cx="-30" cy="56" r="54" fill="${c}"/></g>`;

// ---- arte propria de cada habilidade (id -> SVG, virada p/ +x) ----
export const ARTE_HABILIDADE = {
  // Jormungandr
  "onda-colossal": `<g><path d="M-210 150 Q-230 -60 -90 -170 Q30 -260 150 -180 Q240 -110 210 150 Z" fill="#0e5a8a"/>
    <path d="M-190 150 Q-200 -30 -80 -130 Q30 -210 132 -140 Q204 -84 190 150 Z" fill="#2e9ee8"/>
    ${[-150, -60, 40, 130].map((x, i) => `<circle cx="${x}" cy="${-150 - (i % 2) * 34}" r="${34 - i * 3}" fill="#eafcff"/>`).join("")}
    <path d="M-40 -196 L-16 -238 L8 -196 Z M86 -168 L106 -202 L126 -168 Z" fill="#5a3a1a"/>${bolhas("#bfe8ff", 7, 150)}</g>`,
  "mordida-venenosa": `<g>${presas("#1f9d4d", 1.15)}${gota(-60, 60, 1, "#39ff88")}${gota(30, 86, 1.3, "#39ff88")}${gota(110, 56, 0.9, "#7dffb0")}</g>`,
  "escamas-navalha": `<g>${[-120, -72, -24, 24, 72, 120, 164].map((x, i) => escama(x, -90 + Math.abs(i - 3) * 34, 1.05, -50 + i * 17, i % 2 ? "#7fd4f2" : "#2e9ee8")).join("")}</g>`,
  "aneis-do-mundo": `<g>${anel(196, 150, "#14532d", 34)}${anel(150, 112, "#1f9d4d", 30)}${anel(104, 76, "#2ea85e", 26)}
    ${cabecaSerpente(120, -150, 0.8, 24, "#1f9d4d")}</g>`,
  "aperto-sem-piedade": `<g>${espiral("#14532d", 40, 2.4, 186)}${espiral("#2ea85e", 26, 2.4, 186)}
    <polygon points="186,-30 252,-86 236,-4 262,44 196,26" fill="#1f9d4d"/></g>`,
  "veneno-que-escurece": `<g><ellipse rx="220" ry="104" fill="#0a2e1c" opacity="0.92"/>
    <ellipse cx="-60" cy="-18" rx="130" ry="62" fill="#14532d" opacity="0.8"/>${bolhas("#39ff88", 11, 180)}
    ${[-150, -50, 60, 150].map((x) => `<path d="M${x} 30 Q${x + 26} -60 ${x - 8} -118" stroke="#39ff88" stroke-width="13" fill="none" stroke-linecap="round" opacity="0.7"/>`).join("")}</g>`,
  "rabada-sismica": `<g><path d="M-230 -190 Q-60 -240 90 -130 Q190 -56 206 40 L120 66 Q84 -30 -30 -84 Q-150 -138 -230 -120 Z" fill="#1f9d4d"/>
    <polygon points="206,40 286,-16 258,66 300,116 196,96" fill="#2ea85e"/>
    <path d="M-190 130 L-90 96 L-30 138 L52 100 L140 140 L226 104" stroke="#bfe8ff" stroke-width="13" fill="none" stroke-linecap="round"/>
    ${bolhas("#eafcff", 8, 190)}</g>`,
  "redemoinho-do-abismo": `<g>${[0, 1, 2, 3, 4].map((i) => anel(210 - i * 38, 74 - i * 9, i % 2 ? "#35b6ff" : "#0e5a8a", 22, 0.95 - i * 0.1)).join("")}
    <path d="M-40 40 L0 190 L44 40 Z" fill="#06283f" opacity="0.85"/>${bolhas("#bfe8ff", 9, 180)}</g>`,
  "halito-de-veneno": `<g>${coneNevoa("#39ff88", 0.5)}${gota(40, -60, 1.1, "#1f9d4d")}${gota(120, 30, 1.4, "#39ff88")}${gota(-40, 60, 0.9, "#7dffb0")}
    <g transform="translate(150 -66)"><circle r="30" fill="#eaffd0"/><circle cx="-11" cy="-4" r="8" fill="#14532d"/><circle cx="12" cy="-4" r="8" fill="#14532d"/><path d="M-12 22 L12 22" stroke="#14532d" stroke-width="6"/></g></g>`,
  "abraco-final-do-mundo": `<g>${anel(226, 196, "#14532d", 44)}${anel(226, 196, "#ffd23f", 12, 0.85)}
    ${cabecaSerpente(60, -216, 1.05, 8, "#1f9d4d")}<circle r="66" fill="#0a2e1c" opacity="0.55"/></g>`,
  // Leviata
  "rugido-das-profundezas": `<g>${[0, 1, 2, 3].map((i) => `<path d="M${-170 + i * 92} -120 Q${-110 + i * 92} 0 ${-170 + i * 92} 120" stroke="#bfe8ff" stroke-width="${26 - i * 4}" fill="none" stroke-linecap="round" opacity="${0.95 - i * 0.16}"/>`).join("")}${bolhas("#eafcff", 7, 170)}</g>`,
  "escamas-blindadas": `<g>${[-1, 0, 1].map((r) => [-1, 0, 1].map((c) =>
    `<polygon transform="translate(${c * 104 + (r % 2) * 30} ${r * 96})" points="0,-62 54,-32 54,32 0,62 -54,32 -54,-32" fill="${(r + c) % 2 ? "#5a86ad" : "#8fb8d8"}" stroke="#22384d" stroke-width="7"/>`).join("")).join("")}
    <circle r="17" fill="#e8f4ff"/></g>`,
  "mandibula-de-pesadelo": `<g>${presas("#33506e", 1.5)}<circle cx="-96" cy="-128" r="20" fill="#ffd23f"/><circle cx="-96" cy="-128" r="9" fill="#14141c"/></g>`,
  "cauda-que-agita-o-mar": `<g><path d="M-40 150 Q-60 10 -190 -70 Q-90 -84 -30 -34 Q-16 -120 60 -176 Q66 -96 108 -52 Q196 -96 232 -60 Q140 6 96 66 Q60 150 -40 150 Z" fill="#0e5a8a"/>
    <path d="M-30 140 Q-40 30 -140 -44 Q-60 -50 -16 -10 Q0 -84 52 -128 Q60 -66 96 -34 Q160 -64 196 -44 Q124 10 84 60 Q48 138 -30 140 Z" fill="#35b6ff"/>
    ${bolhas("#eafcff", 9, 190)}</g>`,
  "cerco-de-correnteza": `<g>${espiral("#0e5a8a", 34, -2.1, 190)}${espiral("#bfe8ff", 13, -2.1, 190)}${bolhas("#eafcff", 8, 170)}</g>`,
  "halito-que-ferve": `<g>${coneNevoa("#ff7a2f", 0.62)}${chama(-60, 20, 1.1, 84, "#ff7a1a", "#ffe873")}${chama(50, -30, 1.35, 96, "#f06414", "#ffd23f")}${chama(140, 40, 1, 80, "#ffb03d", "#fff3c4")}${bolhas("#ffe873", 8, 160)}</g>`,
  "mergulho-do-abismo": `<g><path d="M-120 190 Q-150 -60 -60 -190 L70 -190 Q150 -40 118 190 Z" fill="#041c30" opacity="0.94"/>
    ${olho(-44, -66, 0.72, "#ffd23f")}${olho(52, -66, 0.72, "#ffd23f")}${bolhas("#7fd4f2", 10, 110)}</g>`,
  "fervura-do-mar": `<g><ellipse cy="96" rx="222" ry="70" fill="#f06414" opacity="0.75"/>
    ${Array.from({ length: 13 }, (_, i) => `<circle cx="${-190 + i * 32}" cy="${70 - (i % 4) * 44}" r="${17 + (i % 3) * 9}" fill="${i % 2 ? "#ffb03d" : "#ffe873"}" opacity="0.9"/>`).join("")}
    ${[-140, -40, 60, 150].map((x) => `<path d="M${x} -30 Q${x + 30} -110 ${x - 6} -178" stroke="#ffffff" stroke-width="15" fill="none" stroke-linecap="round" opacity="0.55"/>`).join("")}</g>`,
  "olhos-do-abismo": `<g><ellipse rx="238" ry="178" fill="#020d18" opacity="0.92"/>
    ${olho(-92, -30, 1.15, "#ffd23f")}${olho(96, -30, 1.15, "#ffd23f")}
    <path d="M-120 108 Q0 66 124 108" stroke="#bfe8ff" stroke-width="10" fill="none" opacity="0.5"/></g>`,
  "mordida-final": `<g><ellipse rx="240" ry="200" fill="#020d18" opacity="0.8"/>${presas("#22384d", 1.75)}
    ${[-150, -60, 40, 140].map((x) => `<polygon points="${x},-196 ${x + 34},-196 ${x + 14},-116" fill="#bfe8ff" opacity="0.85"/>`).join("")}</g>`,
  // Hidra
  "sangue-venenoso": `<g>${[-160, -80, 0, 84, 162].map((x, i) => gota(x, -110 + (i % 2) * 52, 1.25, i % 2 ? "#1f9d4d" : "#39ff88")).join("")}
    ${[-140, -30, 90].map((x) => `<ellipse cx="${x}" cy="128" rx="76" ry="26" fill="#39ff88" opacity="0.8"/>`).join("")}${bolhas("#d8ffe9", 7, 170)}</g>`,
  "regeneracao": `<g>${anel(170, 150, "#7dffb0", 12, 0.7)}
    <path d="M-70 150 Q-96 20 -56 -70" stroke="#1f9d4d" stroke-width="42" fill="none" stroke-linecap="round"/>
    <path d="M66 150 Q92 14 52 -84" stroke="#34c759" stroke-width="42" fill="none" stroke-linecap="round"/>
    ${cabecaSerpente(-52, -104, 0.78, -14, "#34c759")}${cabecaSerpente(56, -118, 0.84, 12, "#1f9d4d")}
    ${[-140, 0, 140].map((x) => `<path d="M${x} -170 l12 30 30 4 -24 18 8 30 -26 -18 -26 18 8 -30 -24 -18 30 -4 Z" fill="#d8ffe9"/>`).join("")}</g>`,
  "mordidas-simultaneas": `<g>${[-168, -104, -38, 30, 96, 160].map((x, i) =>
    cabecaSerpente(x, -120 + Math.abs(i - 2.5) * 46, 0.72, -26 + i * 11, i % 2 ? "#1f9d4d" : "#34c759")).join("")}</g>`,
  "veneno-sem-antidoto": `<g>${coneNevoa("#1f9d4d", 0.72)}${bolhas("#39ff88", 11, 170)}
    ${[-90, 10, 110].map((x) => `<path d="M${x} 60 Q${x + 12} 130 ${x - 4} 182" stroke="#39ff88" stroke-width="14" fill="none" stroke-linecap="round"/>`).join("")}</g>`,
  "presas-em-cascata": `<g>${[0, 1, 2].map((i) => cabecaSerpente(-150 + i * 140, -140 + i * 118, 0.95, 18 + i * 10, i % 2 ? "#34c759" : "#1f9d4d")).join("")}</g>`,
  "jato-de-veneno": `<g>${[-70, 0, 70].map((dy, i) =>
    `<path d="M-220 ${dy} Q-40 ${dy - 150 - i * 26} 196 ${dy + 26}" stroke="${i === 1 ? "#39ff88" : "#1f9d4d"}" stroke-width="${24 - i * 3}" fill="none" stroke-linecap="round"/>`).join("")}
    ${gota(196, -40, 1.2, "#39ff88")}${gota(210, 44, 1, "#7dffb0")}${gota(178, 116, 0.9, "#1f9d4d")}</g>`,
  "mergulho-no-lodo": `<g><ellipse cy="92" rx="226" ry="96" fill="#243d1e"/>
    <ellipse cx="-60" cy="58" rx="140" ry="58" fill="#2a4a2a"/>${bolhas("#7fd4a8", 11, 180)}
    ${olho(-52, -8, 0.62, "#ffd23f")}${olho(58, -8, 0.62, "#ffd23f")}</g>`,
  "abraco-das-cabecas": `<g>${anel(190, 158, "#1f9d4d", 34)}
    ${[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2;
      return cabecaSerpente(Math.cos(a) * 190, Math.sin(a) * 158, 0.58, (a * 180) / Math.PI + 180, i % 2 ? "#34c759" : "#1f9d4d"); }).join("")}</g>`,
  "cabeca-dourada": `<g>${anel(150, 128, "#ffd23f", 10, 0.75)}
    <path d="M-40 170 Q-58 40 -24 -60" stroke="#c99612" stroke-width="52" fill="none" stroke-linecap="round"/>
    ${cabecaSerpente(6, -104, 1.25, 4, "#f2c14e", "#ff7a1a")}
    <path d="M-58 -206 L-30 -258 L2 -214 L34 -262 L58 -204 L-58 -204 Z" fill="#ffd23f" stroke="#a87b00" stroke-width="7"/>
    <path d="M120 -84 L252 -58 L252 6 L118 -16 Z" fill="#ffe873" opacity="0.8"/></g>`,
  "cerco-de-lerna": `<g>${anel(222, 96, "#39ff88", 26)}<ellipse cy="30" rx="196" ry="72" fill="#14532d" opacity="0.65"/>
    ${[-190, -114, -38, 38, 114, 190].map((x, i) => cabecaSerpente(x, -66 - (i % 2) * 34, 0.62, x < 0 ? 18 : 162, i === 2 || i === 3 ? "#f2c14e" : "#34c759")).join("")}
    ${bolhas("#39ff88", 9, 190)}</g>`,
  // Fafnir (identico nos projetos 11 e 12)
  "rio-de-fogo": `<g>${chama(-150, 30, 1.5, 88, "#f06414", "#ffd23f")}${chama(-30, -16, 1.85, 94, "#ff7a1a", "#ffe873")}
    ${chama(96, 22, 1.6, 86, "#ffb03d", "#fff3c4")}${chama(196, -8, 1.25, 92, "#ff7a2f", "#ffffff")}</g>`,
  "bola-de-fogo": `<g><path d="M-240 66 Q-120 20 -40 6 L-120 -52 Q-200 -6 -240 66 Z" fill="#f06414" opacity="0.75"/>
    <circle r="104" fill="#ff7a1a"/><circle r="76" fill="#ffb03d"/><circle r="44" fill="#ffe873"/><circle r="20" fill="#ffffff"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2;
      return chama(Math.cos(a) * 104, Math.sin(a) * 104, 0.85, (a * 180) / Math.PI + 90, "#f06414", "#ffd23f"); }).join("")}</g>`,
  "garra-sobre-o-ouro": `<g>${[-96, 0, 96].map((x, i) =>
    `<path d="M${x - 44} -190 Q${x + 30} -60 ${x + 6} 96 Q${x - 6} 150 ${x - 40} 168 Q${x - 18} 60 ${x - 62} -70 Q${x - 76} -150 ${x - 44} -190 Z" fill="#f5e9d0" stroke="#3d2c10" stroke-width="8"/>`).join("")}
    ${moeda(-150, 150, 0.9)}${moeda(20, 176, 1.1)}${moeda(160, 140, 0.85)}
    ${[-120, 0, 120].map((x) => `<path d="M${x} 96 l10 34 M${x + 34} 84 l22 26" stroke="#ffe873" stroke-width="9" stroke-linecap="round"/>`).join("")}</g>`,
  "mordida-gananciosa": `<g>${presas("#1e6b38", 1.35)}${moeda(-40, 10, 0.95)}${moeda(70, -18, 0.8)}${moeda(140, 42, 0.7)}
    <polygon points="10,54 44,20 66,58 34,88" fill="#4dc9ff"/><polygon points="-110,40 -82,12 -62,48 -90,74" fill="#ff4d6d"/></g>`,
  "meteoro-de-ouro-derretido": `<g><path d="M-236 -206 L-30 -60 L-96 6 L-196 -96 Z" fill="#f06414" opacity="0.8"/>
    <path d="M-196 -170 L-56 -70 L-110 -6 L-176 -84 Z" fill="#ffb03d" opacity="0.9"/>
    <circle cx="46" cy="52" r="96" fill="#c99612"/><circle cx="46" cy="52" r="72" fill="#f2c14e"/>
    ${chama(-6, -16, 1.2, -38, "#ff7a1a", "#ffe873")}${chama(96, 6, 1, 30, "#f06414", "#ffd23f")}
    ${gota(10, 158, 1.1, "#ffb03d")}${gota(96, 150, 0.9, "#ffd23f")}${moeda(46, 52, 1.15)}</g>`,
  "chuva-de-moedas-em-chamas": `<g>${Array.from({ length: 12 }, (_, i) =>
    moeda(-198 + (i % 4) * 128 + (i > 7 ? 40 : 0), -168 + Math.floor(i / 4) * 128, 0.92, i * 23)).join("")}
    ${[-150, -20, 110].map((x) => chama(x, -196, 0.9, 178, "#ff7a1a", "#ffe873")).join("")}</g>`,
  "escamas-de-ouro": `<g>${[-1, 0, 1].map((r) => [-1, 0, 1].map((c) =>
    escama(c * 116 + (r % 2) * 34, r * 104, 1.25, c * 12, (r + c) % 2 ? "#2f8f4e" : "#f2c14e")).join("")).join("")}
    ${moeda(-70, -60, 0.8)}${moeda(84, 52, 0.85)}</g>`,
  "asas-que-varrem": `<g><path d="M-226 -160 Q-40 -236 196 -150 Q60 -104 -60 -116 Q-180 -124 -226 -160 Z" fill="#14532d"/>
    ${[-120, -30, 60, 150].map((x, i) => `<path d="M${x} ${-40 + i * 8} Q${x + 90} ${-84 + i * 10} ${x + 196} ${-34 + i * 12}" stroke="#d8ffe9" stroke-width="15" fill="none" stroke-linecap="round" opacity="${0.85 - i * 0.14}"/>`).join("")}
    ${moeda(-60, 110, 0.85)}${moeda(90, 140, 0.75)}${chama(170, 90, 0.9, 96, "#ff7a1a", "#ffe873")}</g>`,
  "vortice-de-brasas-do-tesouro": `<g>${espiral("#f06414", 36, 2.5, 196)}${espiral("#ffb03d", 19, 2.5, 196)}
    ${moeda(-196, -60, 0.9)}${moeda(178, -118, 0.85)}${moeda(120, 150, 0.8)}${moeda(-140, 132, 0.75)}</g>`,
  "furia-do-tesouro": `<g><path d="M-190 190 Q-120 30 -40 -60 L0 -196 L52 -52 Q130 40 196 190 Z" fill="#f06414"/>
    <path d="M-110 190 Q-60 60 -14 -30 L6 -120 L34 -24 Q84 70 124 190 Z" fill="#ffb03d"/>
    ${moeda(-176, -40, 1)}${moeda(168, -70, 0.95)}${moeda(-96, -150, 0.85)}${moeda(104, -166, 0.9)}
    <polygon points="-30,-196 6,-252 34,-190" fill="#ffe873"/>
    <polygon points="-196,60 -238,6 -168,-16" fill="#4dc9ff"/><polygon points="196,40 240,-14 166,-30" fill="#ff4d6d"/></g>`,
  // Fenix
  "bola-de-fogo-solar": `<g>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * Math.PI * 2;
      return chama(Math.cos(a) * 126, Math.sin(a) * 126, 1.15, (a * 180) / Math.PI + 90, "#ff9a1e", "#ffe873"); }).join("")}
    <circle r="112" fill="#ffb03d"/><circle r="82" fill="#ffd23f"/><circle r="48" fill="#fff3c4"/><circle r="22" fill="#ffffff"/></g>`,
  "atravessa-as-chamas": `<g><path d="M-246 120 Q-120 -150 60 -128 Q220 -108 246 66" stroke="#f06414" stroke-width="52" fill="none" stroke-linecap="round" opacity="0.85"/>
    <path d="M-246 120 Q-120 -150 60 -128 Q220 -108 246 66" stroke="#ffb03d" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M-246 120 Q-120 -150 60 -128 Q220 -108 246 66" stroke="#ffe873" stroke-width="13" fill="none" stroke-linecap="round"/>
    ${pena(-150, -66, 1, -52, "#ff9a1e", "#ffe873")}${pena(30, -150, 1.1, 18, "#ffb03d", "#fff3c4")}${pena(190, -56, 0.95, 74, "#ff9a1e", "#ffe873")}</g>`,
  "penas-incendiarias": `<g>${[-170, -102, -34, 34, 102, 170].map((x, i) =>
    pena(x, -70 + Math.abs(i - 2.5) * 40, 1.25, 58 + i * 9, i % 2 ? "#ffb03d" : "#ff9a1e", "#ffe873")).join("")}
    ${[-120, 0, 120].map((x) => chama(x, 92, 0.8, 180, "#f06414", "#ffd23f")).join("")}</g>`,
  "meteoro-dourado": `<g><path d="M-240 -210 L-24 -52 L-88 22 L-200 -92 Z" fill="#ffb03d" opacity="0.85"/>
    ${pena(-150, -120, 1.1, -46, "#ff9a1e", "#ffe873")}${pena(-84, -58, 1, -30, "#ffd23f", "#fff3c4")}
    <circle cx="52" cy="58" r="92" fill="#ff9a1e"/><circle cx="52" cy="58" r="64" fill="#ffd23f"/><circle cx="52" cy="58" r="34" fill="#ffffff"/>
    ${chama(120, -6, 1.1, 44, "#f06414", "#ffe873")}</g>`,
  "cinzas-que-queimam": `<g>${coneNevoa("#8a8a94", 0.66)}
    ${[-130, -40, 60, 140].map((x, i) => `<circle cx="${x}" cy="${-40 + (i % 2) * 76}" r="${15 + (i % 3) * 6}" fill="#ff7a1a"/>`).join("")}
    ${pena(-80, 96, 0.9, 132, "#5a5a63", "#ffb03d")}${pena(90, 110, 0.85, 168, "#6e6e78", "#ff7a1a")}</g>`,
  "ovo-de-luz": `<g>${anel(158, 178, "#ffd23f", 10, 0.7)}${anel(196, 216, "#ffb03d", 7, 0.45)}
    <path d="M0 -168 Q96 -84 92 34 Q88 150 0 158 Q-88 150 -92 34 Q-96 -84 0 -168 Z" fill="#ffe873" stroke="#a87b00" stroke-width="9"/>
    <path d="M-70 -30 L-24 6 L-52 52 L6 84 M34 -96 L18 -38 L62 2" stroke="#ffffff" stroke-width="11" fill="none" stroke-linecap="round"/>
    <circle r="30" fill="#ffffff" opacity="0.9"/></g>`,
  "redemoinho-de-fogo-natural": `<g>${espiral("#f06414", 40, 2.7, 200)}${espiral("#ffb03d", 22, 2.7, 200)}${espiral("#ffe873", 10, 2.7, 200)}
    ${pena(-196, -84, 1, -70, "#ff9a1e", "#ffe873")}${pena(188, -110, 1, 52, "#ffb03d", "#fff3c4")}${pena(130, 158, 0.9, 128, "#ff9a1e", "#ffe873")}</g>`,
  "renascimento": `<g>${[-1, 1].map((s) => `<g transform="scale(${s} 1)">
      ${[0, 1, 2, 3].map((i) => pena(70 + i * 44, -40 - i * 34, 1.7 - i * 0.16, 38 + i * 17, i % 2 ? "#ffb03d" : "#ff9a1e", "#ffe873")).join("")}</g>`).join("")}
    <circle cy="30" r="76" fill="#ffe873"/><circle cy="30" r="44" fill="#ffffff"/>
    ${chama(0, 130, 1.5, 0, "#f06414", "#ffd23f")}</g>`,
  "voo-em-espiral": `<g>${espiral("#ff9a1e", 30, 2.05, 216)}${espiral("#ffe873", 13, 2.05, 216)}
    ${pena(216, -30, 1.15, 96, "#ffb03d", "#fff3c4")}${pena(-150, 128, 0.95, -128, "#ff9a1e", "#ffe873")}</g>`,
  "chama-eterna": `<g><circle cy="66" r="158" fill="#ffb03d"/><circle cy="66" r="118" fill="#ffd23f"/><circle cy="66" r="74" fill="#fff3c4"/>
    ${[-190, -110, -30, 56, 140, 206].map((x, i) => chama(x, 150, 1.25 - (i % 2) * 0.22, (i - 2.5) * 9, "#f06414", "#ffe873")).join("")}</g>`,
  // Medusa
  "serpentes-do-cabelo": `<g>${[-168, -104, -38, 30, 96, 160].map((x, i) =>
    cabecaSerpente(x, -116 + Math.abs(i - 2.5) * 42, 0.7, -24 + i * 10, i % 2 ? "#1e9e57" : "#2fbf71", "#a6ff3d")).join("")}
    <path d="M-190 150 Q0 84 196 150" stroke="#14532d" stroke-width="30" fill="none" stroke-linecap="round"/></g>`,
  "farejo-das-serpentes": `<g>${cabecaSerpente(-150, -70, 0.95, -8, "#2fbf71", "#a6ff3d")}${cabecaSerpente(-128, 66, 0.85, 10, "#1e9e57", "#a6ff3d")}
    ${[0, 1, 2].map((i) => anel(66 + i * 52, 48 + i * 38, "#7dffb0", 11, 0.85 - i * 0.2)).join("")}</g>`,
  "olhar-petrificante": `<g>${olho(-176, -66, 0.95, "#a6ff3d")}${olho(-176, 66, 0.95, "#a6ff3d")}
    <path d="M-96 -66 L226 -104 L226 -30 L-96 -40 Z" fill="#a6ff3d" opacity="0.66"/>
    <path d="M-96 44 L226 16 L226 92 L-96 92 Z" fill="#7dffb0" opacity="0.6"/>
    ${pedra(196, -64, 0.72)}${pedra(214, 58, 0.62, 24)}</g>`,
  "estatuas-do-templo": `<g>${[-168, 0, 168].map((x, i) => `<g transform="translate(${x} ${i === 1 ? -34 : 26})">
      <circle cy="-118" r="40" fill="#9aa3ab" stroke="#4c545c" stroke-width="7"/>
      <path d="M-52 118 L-38 -66 Q0 -92 38 -66 L52 118 Z" fill="#878f97" stroke="#4c545c" stroke-width="7"/>
      <circle cx="-15" cy="-122" r="7" fill="#a6ff3d"/><circle cx="15" cy="-122" r="7" fill="#a6ff3d"/>
      <path d="M-30 -40 L-6 22 L-26 84 M26 -58 L10 6 L34 70" stroke="#4c545c" stroke-width="6" fill="none"/></g>`).join("")}</g>`,
  "mordidas-venenosas": `<g>${presas("#14532d", 1.05)}${cabecaSerpente(-168, -128, 0.66, -18, "#2fbf71", "#a6ff3d")}
    ${gota(-30, 74, 1.15, "#39ff88")}${gota(84, 58, 0.95, "#1e9e57")}</g>`,
  "grito-da-gorgona": `<g>${[0, 1, 2, 3].map((i) => `<path d="M${-190 + i * 96} -132 Q${-126 + i * 96} 0 ${-190 + i * 96} 132" stroke="#7dffb0" stroke-width="${24 - i * 4}" fill="none" stroke-linecap="round" opacity="${0.95 - i * 0.15}"/>`).join("")}
    ${cabecaSerpente(-196, -150, 0.6, -32, "#2fbf71", "#a6ff3d")}${cabecaSerpente(-196, 150, 0.6, 32, "#1e9e57", "#a6ff3d")}</g>`,
  "veneno-de-gorgona": `<g>${[-172, -88, 0, 88, 172].map((x, i) => gota(x, -116 + (i % 2) * 58, 1.2, i % 2 ? "#1e9e57" : "#39ff88")).join("")}
    ${[-120, 0, 120].map((x) => `<ellipse cx="${x}" cy="132" rx="70" ry="24" fill="#1e9e57" opacity="0.75"/>`).join("")}</g>`,
  "escudo-espelho": `<g><circle r="168" fill="#c9f2ff" stroke="#8a6d1f" stroke-width="20"/>
    <circle r="132" fill="#eafcff"/><path d="M-132 60 Q-40 -110 92 -118 Q30 -20 66 84 Q-40 128 -132 60 Z" fill="#ffffff" opacity="0.75"/>
    ${caudaRaposa(30, 96, 0.72, 24)}<circle cx="-34" cy="-30" r="17" fill="#5b1e3e"/>
    ${anel(196, 196, "#ffe873", 8, 0.7)}</g>`,
  "pedra-que-sobe": `<g>${pedra(-150, 128, 1.05)}${pedra(0, 140, 1.2)}${pedra(150, 128, 1.05, -14)}
    ${pedra(-96, 30, 0.92, 10)}${pedra(96, 24, 0.92, -8)}${pedra(0, -66, 0.84, 6)}${pedra(0, -156, 0.66, -10)}</g>`,
  "olhar-final": `<g>${anel(228, 196, "#9aa3ab", 30)}${anel(196, 166, "#c3cbd1", 12, 0.8)}
    ${olho(-88, -26, 1.28, "#a6ff3d")}${olho(92, -26, 1.28, "#a6ff3d")}
    ${pedra(-150, 138, 0.8)}${pedra(150, 138, 0.8, 18)}</g>`,
  // Kitsune
  "ilusoes-clones": `<g>${[0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * 188, y = Math.sin(a) * 148;
      return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})" opacity="0.62">
        ${caudaRaposa(-34, 66, 0.78, -26)}${caudaRaposa(30, 70, 0.84, 20)}
        <ellipse cy="6" rx="54" ry="66" fill="#ff9ec4" stroke="#4dc9ff" stroke-width="7"/>
        <polygon points="-44,-44 -30,-104 -4,-58" fill="#ff9ec4" stroke="#4dc9ff" stroke-width="6"/>
        <polygon points="44,-44 30,-104 4,-58" fill="#ff9ec4" stroke="#4dc9ff" stroke-width="6"/>
        <circle cx="-18" cy="-16" r="8" fill="#5b1e3e"/><circle cx="18" cy="-16" r="8" fill="#5b1e3e"/></g>`; }).join("")}</g>`,
  "troca-de-lugar": `<g><path d="M-226 110 Q-60 -170 150 -120 Q226 -100 232 -20" stroke="#4dc9ff" stroke-width="17" fill="none" stroke-linecap="round" stroke-dasharray="34 24"/>
    ${Array.from({ length: 11 }, (_, i) => `<ellipse cx="${-190 + i * 38}" cy="${70 - Math.sin(i / 10 * Math.PI) * 150}" rx="24" ry="13"
      transform="rotate(${i * 29} ${-190 + i * 38} ${70 - Math.sin(i / 10 * Math.PI) * 150})" fill="${i % 2 ? "#ff9ec4" : "#fff0f6"}"/>`).join("")}
    ${caudaRaposa(206, 96, 0.95, 30)}</g>`,
  "veu-de-ilusao": `<g>${coneNevoa("#c9a6ff", 0.58)}${coneNevoa("#ff9ec4", 0.4)}
    ${olho(-70, -52, 0.66, "#5b1e3e")}${olho(96, 34, 0.58, "#5b1e3e")}${olho(30, -104, 0.5, "#4dc9ff")}</g>`,
  "garras-de-vento": `<g>${[-92, 0, 92].map((dy, i) =>
    `<path d="M-230 ${dy - 40} Q-30 ${dy - 128} 224 ${dy - 18} Q30 ${dy - 44} -196 ${dy + 34} Z" fill="${i === 1 ? "#ffffff" : "#c9f2ff"}" opacity="${0.92 - i * 0.14}"/>`).join("")}
    ${[-120, 20, 140].map((x, i) => `<ellipse cx="${x}" cy="${86 + i * 26}" rx="26" ry="13" transform="rotate(${24 + i * 30} ${x} ${86 + i * 26})" fill="#7dffb0"/>`).join("")}</g>`,
  "fogo-azul-de-raposa": `<g>${chama(-140, 26, 1.45, 88, "#1e7fd8", "#c9f2ff")}${chama(-24, -20, 1.8, 94, "#4dc9ff", "#ffffff")}
    ${chama(92, 20, 1.55, 86, "#35b6ff", "#eafcff")}${caudaRaposa(196, 96, 0.8, 58, "#4dc9ff")}</g>`,
  "circulo-de-fogo-azul": `<g>${anel(222, 92, "#4dc9ff", 24)}
    ${Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2;
      return chama(Math.cos(a) * 222, Math.sin(a) * 92, 0.92, 0, "#1e7fd8", "#c9f2ff"); }).join("")}</g>`,
  "rabada-das-nove-caudas": `<g>${Array.from({ length: 9 }, (_, i) =>
    caudaRaposa(-170 + i * 42, 150, 1.32 - Math.abs(i - 4) * 0.07, -64 + i * 16)).join("")}</g>`,
  "bola-de-fogo-azul": `<g><circle r="96" fill="#1e7fd8"/><circle r="70" fill="#4dc9ff"/><circle r="42" fill="#c9f2ff"/><circle r="19" fill="#ffffff"/>
    ${Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2;
      return chama(Math.cos(a) * 108, Math.sin(a) * 108, 0.72, (a * 180) / Math.PI + 90, "#4dc9ff", "#ffffff"); }).join("")}</g>`,
  "nove-caudas-em-espiral": `<g>${espiral("#f270a8", 30, 2.2, 202)}${espiral("#4dc9ff", 12, 2.2, 202)}
    ${caudaRaposa(202, -44, 0.95, 84)}${caudaRaposa(-150, 140, 0.85, -130)}</g>`,
  "mil-ilusoes": `<g>${anel(226, 188, "#4dc9ff", 14, 0.8)}
    ${Array.from({ length: 9 }, (_, i) => caudaRaposa(-176 + i * 44, 168, 1.18 - Math.abs(i - 4) * 0.06, -58 + i * 14.5)).join("")}
    ${chama(-150, -96, 1.05, -18, "#1e7fd8", "#c9f2ff")}${chama(150, -96, 1.05, 18, "#4dc9ff", "#ffffff")}
    ${olho(0, -128, 0.8, "#5b1e3e")}</g>`,
};

// ---- camada ambiente continua do cenario (profundidade + movimento) ----
const AMBIENTE = {
  mar: [
    `<g opacity="0.5">${Array.from({ length: 26 }, (_, i) =>
      `<path d="M${-520 + i * 42} ${-560 + (i % 5) * 90} l-34 96" stroke="#bfe8ff" stroke-width="5" stroke-linecap="round"/>`).join("")}</g>`,
    `<g>${bolhas("#bfe8ff", 13, 460)}<path d="M-540 150 Q-270 104 0 150 Q270 196 540 150" stroke="#eafcff" stroke-width="12" fill="none" opacity="0.55"/></g>`,
    `<g opacity="0.85">${Array.from({ length: 15 }, (_, i) =>
      `<circle cx="${-500 + i * 72}" cy="${120 + (i % 3) * 44}" r="${13 + (i % 4) * 7}" fill="#eafcff" opacity="0.7"/>`).join("")}
      <path d="M-560 230 Q-280 168 0 230 Q280 292 560 230 L560 330 L-560 330 Z" fill="#06283f" opacity="0.55"/></g>`,
  ],
  pantano: [
    `<g opacity="0.55">${Array.from({ length: 18 }, (_, i) =>
      `<circle cx="${-500 + ((i * 173) % 1000)}" cy="${-420 + ((i * 131) % 640)}" r="${5 + (i % 3) * 3}" fill="#d8ffe9"/>`).join("")}</g>`,
    `<g>${bolhas("#7fd4a8", 13, 470)}<ellipse cx="-260" cy="60" rx="300" ry="62" fill="#d8ffe9" opacity="0.16"/>
      <ellipse cx="300" cy="120" rx="330" ry="70" fill="#d8ffe9" opacity="0.13"/></g>`,
    `<g opacity="0.9">${Array.from({ length: 12 }, (_, i) =>
      `<path d="M${-520 + i * 96} 300 Q${-496 + i * 96} ${190 + (i % 3) * 34} ${-528 + i * 96} ${60 + (i % 4) * 30}" stroke="#123524" stroke-width="11" opacity="0.75" fill="none" stroke-linecap="round"/>`).join("")}</g>`,
  ],
  vulcao: [
    `<g opacity="0.6">${Array.from({ length: 22 }, (_, i) =>
      `<circle cx="${-500 + ((i * 197) % 1000)}" cy="${-480 + ((i * 149) % 760)}" r="${4 + (i % 4) * 3}" fill="#ffb03d"/>`).join("")}</g>`,
    `<g>${[-360, -120, 120, 360].map((x) => chama(x, 168, 0.82, 0, "#f06414", "#ffd23f")).join("")}
      <path d="M-560 238 Q-280 196 0 238 Q280 280 560 238 L560 330 L-560 330 Z" fill="#c23b22" opacity="0.62"/>
      <path d="M-560 252 Q-280 214 0 252 Q280 290 560 252" stroke="#ffe873" stroke-width="13" fill="none"/></g>`,
    `<g opacity="0.92">${Array.from({ length: 16 }, (_, i) =>
      `<circle cx="${-510 + i * 68}" cy="${150 + (i % 4) * 40}" r="${7 + (i % 3) * 5}" fill="#ffe873"/>`).join("")}
      <ellipse cx="-380" cy="-320" rx="230" ry="66" fill="#5a5a63" opacity="0.4"/>
      <ellipse cx="390" cy="-380" rx="260" ry="74" fill="#5a5a63" opacity="0.36"/></g>`,
  ],
  templo: [
    `<g opacity="0.55">${Array.from({ length: 20 }, (_, i) =>
      `<circle cx="${-500 + ((i * 181) % 1000)}" cy="${-460 + ((i * 137) % 720)}" r="${4 + (i % 3) * 3}" fill="#ffe873"/>`).join("")}</g>`,
    `<g>${chama(-452, 60, 1.25, 0, "#ff7a1a", "#ffe873")}${chama(452, 60, 1.25, 0, "#ff7a1a", "#ffe873")}
      <ellipse cx="0" cy="210" rx="470" ry="58" fill="#ffe873" opacity="0.12"/></g>`,
    `<g opacity="0.9">${Array.from({ length: 12 }, (_, i) =>
      `<ellipse cx="${-500 + i * 92}" cy="${-260 + (i % 4) * 130}" rx="27" ry="14" transform="rotate(${i * 31} ${-500 + i * 92} ${-260 + (i % 4) * 130})" fill="${i % 2 ? "#ff9ec4" : "#fff0f6"}" opacity="0.85"/>`).join("")}</g>`,
  ],
};

const habPorId = () => {
  const m = {};
  for (const p of Object.values(CATALOGO.personagens))
    for (const h of p.habilidades) m[h.id] = { ...h, lado: p.lado };
  return m;
};
const rotulo = (nome, cor) => { const fs = Math.min(31, Math.floor(452 / (nome.length * 0.64)));
  return `<g><rect x="-238" y="-34" width="476" height="68" rx="34"
  fill="#0b1020" opacity="0.82" stroke="${cor}" stroke-width="5"/>
  <text y="11" text-anchor="middle" font-size="${fs}" font-weight="900" fill="#ffffff">${nome.toUpperCase()}</text></g>`; };

// Dispara UMA habilidade: arte propria + movimento proprio + fx do core
// no impacto + rotulo com o nome. dir: +1 (lado a) / -1 (lado b).
let disparoN = 0;
function disparar(sc, hab, at, dur) {
  const tag = `${hab.id}-${++disparoN}`;
  const dir = hab.lado === "a" ? 1 : -1;
  const [ax, ay] = CATALOGO.ancoras[hab.lado];
  const [ox, oy] = CATALOGO.ancoras[hab.lado === "a" ? "b" : "a"];
  const fim = Math.min(dur - 0.12, at + 1.85), hit = at + 0.88;
  const esp = hab.tipo === "especial" ? 1.12 : 0.88;
  const arte = dir > 0 ? ARTE_HABILIDADE[hab.id]
    : `<g transform="scale(-1 1)">${ARTE_HABILIDADE[hab.id]}</g>`;
  const mov = {
    projetil: { x: (t) => lerp(ax + dir * 110, ox, ramp(t, at, hit)),
      y: (t) => lerp(ay - 60, oy - 40, ramp(t, at, hit)) - Math.sin(ramp(t, at, hit) * Math.PI) * 150,
      scale: (t) => esp * (0.55 + 0.6 * ramp(t, at, hit)), rotation: (t) => dir * ramp(t, at, hit) * 130 },
    cone: { x: () => ax + dir * 250, y: () => ay - 70,
      scale: (t) => [esp * (0.25 + 0.95 * ramp(t, at, at + 0.42)), esp * (0.7 + 0.4 * ramp(t, at, hit))],
      rotation: (t) => Math.sin(Math.max(0, t - at) * 9) * 3.2 },
    parede: { x: (t) => lerp(ax + dir * 150, 540, ramp(t, at, hit)),
      y: (t) => 1120 - 190 * ramp(t, at, hit), scale: (t) => esp * (0.6 + 0.65 * ramp(t, at, hit)) },
    anel: { x: () => ox, y: () => oy - 30,
      scale: (t) => esp * (0.35 + 1.05 * ramp(t, at, fim)), rotation: (t) => dir * ramp(t, at, fim) * 64 },
    cerco: { x: () => ox, y: () => oy - 30,
      scale: (t) => esp * (1.55 - 0.62 * ramp(t, at, hit)), rotation: (t) => dir * ramp(t, at, fim) * 42 },
    espiral: { x: (t) => ox + Math.cos(Math.max(0, t - at) * 5.2) * 66 * ramp(t, at, hit),
      y: (t) => oy - 40 + Math.sin(Math.max(0, t - at) * 5.2) * 44 * ramp(t, at, hit),
      scale: (t) => esp * (0.5 + 0.75 * ramp(t, at, hit)), rotation: (t) => dir * Math.max(0, t - at) * 150 },
    chuva: { x: () => ox, y: (t) => lerp(oy - 560, oy - 60, ramp(t, at, hit)),
      scale: (t) => esp * (0.7 + 0.45 * ramp(t, at, hit)), rotation: (t) => dir * Math.sin(Math.max(0, t - at) * 7) * 7 },
    chao: { x: () => ox, y: (t) => lerp(1420, oy + 190, ramp(t, at, hit)),
      scale: (t) => esp * (0.55 + 0.7 * ramp(t, at, hit)) },
    pulso: { x: () => ax, y: () => ay - 60,
      scale: (t) => esp * (0.55 + 0.8 * ramp(t, at, hit)) * (1 + 0.05 * Math.sin(Math.max(0, t - at) * 11)),
      rotation: (t) => Math.sin(Math.max(0, t - at) * 6) * 4 },
    voo: { x: (t) => lerp(ax, ox, ramp(t, at, hit)),
      y: (t) => lerp(ay - 80, oy - 60, ramp(t, at, hit)) - Math.sin(ramp(t, at, hit) * Math.PI) * 230,
      scale: (t) => esp * (0.7 + 0.55 * ramp(t, at, hit)), rotation: (t) => dir * (ramp(t, at, hit) - 0.5) * 36 },
  }[hab.movimento];
  sc.prop(`hab-${tag}`, arte, { x: ax, y: ay, z: 52, opacity: 0, anim: {
    ...mov, opacity: (t) => 0.97 * pulse(t, at, at + 0.16, fim - 0.34, fim) } });
  sc.prop(`habLabel-${tag}`, rotulo(hab.nome, hab.cor),
    { x: 540, y: 1496, z: 91, opacity: 0, parallax: 0, anim: {
      opacity: (t) => 0.96 * pulse(t, at + 0.05, at + 0.24, fim - 0.3, fim),
      scale: (t) => 0.82 + 0.18 * ramp(t, at, at + 0.3) } });
  if (hit < dur - 0.15) {
    sc.fx(hit, hab.fx, ox, oy - 50, hab.cor, "#ffffff", esp * 1.25, 0.85);
    if (sc.particles) sc.particles(hit, hab.fx === "fire" ? "sparks" : "bubbles",
      ox, oy - 20, [hab.cor, "#ffffff"], 1.3, 26, { burst: 9, scale: 0.9 });
    if (hab.tipo === "especial" && sc.shake) sc.shake(hit, 17, 0.5);
  }
}

// Ambiente continuo: 3 profundidades (fundo/meio/frente) sempre se
// movendo + particulas do tema. Frame nunca parado, mesmo no descanso.
function ambiente(sc, dur) {
  const [fundo, meio, frente] = AMBIENTE[CATALOGO.temaCenario];
  const off = sc.tOffset || 0;
  sc.prop("ambienteFundo", fundo, { x: 540, y: 900, z: 7, parallax: 0.45, anim: {
    x: (t) => 540 + Math.sin((t + off) * 0.5) * 46, y: (t) => 900 + Math.sin((t + off) * 0.83) * 30,
    opacity: (t) => 0.72 + 0.28 * Math.sin((t + off) * 1.7) } });
  sc.prop("ambienteMeio", meio, { x: 540, y: 1180, z: 43, parallax: 1.12, anim: {
    x: (t) => 540 + Math.sin((t + off) * 0.74 + 1.3) * 58, y: (t) => 1180 + Math.sin((t + off) * 1.31) * 22,
    scale: (t) => 1 + 0.045 * Math.sin((t + off) * 2.2) } });
  sc.prop("ambienteFrente", frente, { x: 540, y: 1420, z: 61, parallax: 1.38, anim: {
    x: (t) => 540 + Math.sin((t + off) * 1.05 + 2.6) * 84, y: (t) => 1420 + Math.cos((t + off) * 1.53) * 26,
    opacity: (t) => 0.8 + 0.2 * Math.sin((t + off) * 2.6) } });
  const preset = { mar: "bubbles", pantano: "bubbles", vulcao: "sparks", templo: "sparks" }[CATALOGO.temaCenario];
  const cor = { mar: "#bfe8ff", pantano: "#7fd4a8", vulcao: "#ffb03d", templo: "#ffe873" }[CATALOGO.temaCenario];
  if (sc.particles) sc.particles(0.2, preset, 540, 1250, [cor, "#ffffff"], Math.max(1, dur - 0.4), 22, { burst: 8, scale: 0.85 });
  else sc.script.push({ at: 0.2, action: "particles", preset, x: 540, y: 1250,
    duration: Math.max(1, dur - 0.4), burst: 26, max: 40, color: [cor, "#ffffff"],
    size: [2, 5], speed: [60, 260], lifetime: [0.7, 1.6], gravity: preset === "sparks" ? -90 : -70, seed: 31 });
}

// Injeta num shot de luta: ambiente + habilidades do catalogo em
// cadencia de ~1,9s (ataque a todo momento, descanso maximo ~2s).
export function injectShot(sc, shotId, dur) {
  if (!/^shot(0[1-9]|1[0-2])$/.test(shotId)) return sc;
  ambiente(sc, dur);
  const uso = CATALOGO.usoPorShot[shotId];
  if (!uso) return sc;
  const porId = habPorId();
  const ordem = (parseInt(shotId.slice(4), 10) % 2 === 1) ? ["a", "b"] : ["b", "a"];
  const fila = ordem.map((lado) => uso[lado]).filter(Boolean);
  if (!fila.length) return sc;
  let i = 0;
  for (let at = 0.45; at <= dur - 0.35; at += 1.9, i++) {
    const hab = porId[fila[i % fila.length]];
    if (hab && ARTE_HABILIDADE[hab.id]) disparar(sc, hab, Math.round(at * 100) / 100, dur);
  }
  return sc;
}
