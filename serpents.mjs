// Rig de serpente segmentada por código (sem patas, sem animalCharacter).
// Corpo = 22 segmentos animados por tracks do animeStudio: ondula nadando,
// enrola em anéis (blend swim->coil), mergulha/emerge, aperta. Cabeça e
// mandíbula são props próprios (mordida de verdade, sincronizada com a fala).
// Replicável p/ qualquer fera longa: Hidra (vários pescoços), Fafnir, etc.
import { JOR, LEV, segmentArt, finArt, tailArt, headArt, jawArt, tongueArt } from "./art.mjs";

export const NSEG = 22;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const ramp = (t, a, b) => smooth((t - a) / (b - a));
export const pulse = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
export const osc = (t, freq, phase = 0) => Math.sin(t * freq + phase);

// Interpola chaves [t, x, y, tiltUp, jaw] com suavização entre elas.
export function headKeys(keys) {
  return (t) => {
    if (t <= keys[0][0]) return keys[0].slice(1);
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) {
        const [t0, ...a] = keys[i - 1], [t1, ...b] = keys[i];
        const k = smooth((t - t0) / (t1 - t0));
        return a.map((v, j) => lerp(v, b[j], k));
      }
    }
    return keys[keys.length - 1].slice(1);
  };
}

// Corpo nadando/emergindo: "S" vertical atrás da cabeça, ondulação viajando
// do pescoço até a cauda. Cabeça sempre virada p/ o oponente (dir).
export function swimPoints(head, dir, t, S = 1, opts = {}) {
  const drop = opts.drop ?? 700, sway = opts.sway ?? 1, phase = opts.phase ?? 0;
  const pts = [];
  for (let i = 0; i < NSEG; i++) {
    const s = i / (NSEG - 1);
    const bulge = Math.sin(s * Math.PI * 1.25 + phase) * 148 - s * 30;
    const und = Math.sin(t * 3.1 - s * 9 + phase) * 23 * (0.25 + s) * sway;
    pts.push([
      head[0] - dir * (64 + bulge) * S + und * S,
      head[1] + (54 + s * drop + Math.cos(t * 3.1 - s * 9 + phase) * 12 * s) * S,
    ]);
  }
  return pts;
}

// Corpo enrolado em anéis (elipse, voltas apertando p/ dentro).
export function coilPoints(center, rx, ry, t, opts = {}) {
  const turns = opts.turns ?? 1.7, start = opts.start ?? -Math.PI * 0.55;
  const dirSign = opts.dirSign ?? 1, wobble = opts.wobble ?? 6;
  const pts = [];
  for (let i = 0; i < NSEG; i++) {
    const s = i / (NSEG - 1);
    const a = start + dirSign * s * turns * Math.PI * 2;
    const shrink = 1 - s * 0.2;
    pts.push([
      center[0] + Math.cos(a) * rx * shrink + Math.sin(t * 4 - s * 8) * wobble,
      center[1] + Math.sin(a) * ry * shrink + s * (opts.sink ?? 60),
    ]);
  }
  return pts;
}
export const blendPoints = (a, b, k) => a.map((p, i) => [lerp(p[0], b[i][0], k), lerp(p[1], b[i][1], k)]);

const r1 = (v) => Math.round(v * 10) / 10;

// Gera props+tracks de uma serpente. pose(t) -> {head:[x,y], tilt, jaw,
// points, alpha?, tongue?}. Amostragem a cada 0,1 s (interpolação do core).
export function makeSerpent({ id, species, dir, z = 20, scale = 1, duration, pose, segZ = null }) {
  const pal = species === "jor" ? JOR : LEV;
  const armored = species === "lev";
  const props = [], tracks = {}, headSamples = [];
  const addTrack = (key, fn) => {
    const keys = [];
    for (let t = 0; t <= duration + 1e-6; t += 0.1) keys.push([r1(Math.min(t, duration)), r1(fn(Math.min(t, duration)))]);
    tracks[key] = keys;
  };
  const poseAt = (t) => {
    const p = pose(t);
    const neck = [p.head[0] - dir * 78 * scale, p.head[1] + 48 * scale];
    const w = [0.95, 0.85, 0.7, 0.5, 0.3, 0.15];
    const points = p.points.map((pt, i) => i < w.length
      ? [pt[0] + (neck[0] - pt[0]) * w[i], pt[1] + (neck[1] - pt[1]) * w[i]] : pt);
    return { ...p, points };
  };
  // segmentos (cauda primeiro no array; z decide a ordem visual)
  for (let i = NSEG - 1; i >= 0; i--) {
    const pid = `${id}s${i}`;
    const taper = scale * (1.14 - (i / (NSEG - 1)) * 0.38) * (1 + Math.sin((i / (NSEG - 1)) * Math.PI) * 0.1);
    const zi = segZ ? segZ(i, poseAt(duration / 2).points[i]) : z + (i % 2);
    props.push({ id: pid, art: segmentArt(pal, i % 2), x: 0, y: 0, scale: r1(taper * 100) / 100, z: zi });
    addTrack(`props.${pid}.x`, (t) => poseAt(t).points[i][0]);
    addTrack(`props.${pid}.y`, (t) => poseAt(t).points[i][1]);
    addTrack(`props.${pid}.rotation`, (t) => {
      const p = poseAt(t).points;
      const a = p[Math.max(0, i - 1)], b = p[Math.min(NSEG - 1, i + 1)];
      return (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI - 90;
    });
    addTrack(`props.${pid}.opacity`, (t) => poseAt(t).alpha ?? 1);
    if (i % 3 === 2 && i < NSEG - 2) {
      const fid = `${id}f${i}`;
      props.push({ id: fid, art: finArt(pal, armored), x: 0, y: 0, scale: r1(taper * 90) / 100, z: z - 2 });
      const finPos = (t) => {
        const p = poseAt(t).points;
        const a = p[Math.max(0, i - 1)], b = p[Math.min(NSEG - 1, i + 1)];
        let nx = -(b[1] - a[1]), ny = b[0] - a[0];
        const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m;
        if (ny > 0) { nx = -nx; ny = -ny; } // barbatana sempre p/ cima
        return [p[i][0] + nx * 44 * taper, p[i][1] + ny * 44 * taper, (Math.atan2(ny, nx) * 180) / Math.PI + 90];
      };
      addTrack(`props.${fid}.x`, (t) => finPos(t)[0]);
      addTrack(`props.${fid}.y`, (t) => finPos(t)[1]);
      addTrack(`props.${fid}.rotation`, (t) => finPos(t)[2]);
      addTrack(`props.${fid}.opacity`, (t) => poseAt(t).alpha ?? 1);
    }
  }
  // cauda
  props.push({ id: `${id}tail`, art: tailArt(pal, armored), x: 0, y: 0, scale: r1(scale * 80) / 100, z: z - 1 });
  const tailPose = (t) => {
    const p = poseAt(t).points, a = p[NSEG - 3], b = p[NSEG - 1];
    return [b[0], b[1], (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI - 180];
  };
  addTrack(`props.${id}tail.x`, (t) => tailPose(t)[0]);
  addTrack(`props.${id}tail.y`, (t) => tailPose(t)[1]);
  addTrack(`props.${id}tail.rotation`, (t) => tailPose(t)[2]);
  addTrack(`props.${id}tail.opacity`, (t) => poseAt(t).alpha ?? 1);
  // mandíbula (atrás da cabeça) + cabeça + língua
  props.push({ id: `${id}jaw`, art: jawArt(species, dir), x: 0, y: 0, scale, z: z + 4 });
  props.push({ id: `${id}head`, art: headArt(species, dir), x: 0, y: 0, scale, z: z + 6 });
  for (const part of ["head", "jaw"]) {
    addTrack(`props.${id}${part}.x`, (t) => poseAt(t).head[0]);
    addTrack(`props.${id}${part}.y`, (t) => poseAt(t).head[1]);
    addTrack(`props.${id}${part}.opacity`, (t) => poseAt(t).alpha ?? 1);
  }
  addTrack(`props.${id}head.rotation`, (t) => -dir * (poseAt(t).tilt ?? 0));
  addTrack(`props.${id}jaw.rotation`, (t) => -dir * (poseAt(t).tilt ?? 0) + dir * (poseAt(t).jaw ?? 0) * 40);
  if (species === "jor") {
    props.push({ id: `${id}tongue`, art: tongueArt(), x: 0, y: 0, scale, z: z + 5 });
    const tonguePos = (t) => {
      const p = poseAt(t), rot = (-dir * (p.tilt ?? 0) * Math.PI) / 180;
      const vx = dir * 178 * scale, vy = 2 * scale;
      return [p.head[0] + vx * Math.cos(rot) - vy * Math.sin(rot), p.head[1] + vx * Math.sin(rot) + vy * Math.cos(rot)];
    };
    addTrack(`props.${id}tongue.x`, (t) => tonguePos(t)[0]);
    addTrack(`props.${id}tongue.y`, (t) => tonguePos(t)[1]);
    addTrack(`props.${id}tongue.rotation`, (t) => (dir > 0 ? 0 : 180) - dir * (poseAt(t).tilt ?? 0));
    addTrack(`props.${id}tongue.opacity`, (t) => (poseAt(t).tongue ?? 0) * (poseAt(t).alpha ?? 1));
  }
  for (let t = 0; t <= duration + 1e-6; t += 0.25) headSamples.push([r1(t), ...poseAt(Math.min(t, duration)).head.map(r1)]);
  return { props, tracks, headSamples };
}
