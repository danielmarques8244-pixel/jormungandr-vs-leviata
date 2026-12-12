// Renderiza UM shot sem áudio: animeStudio (SVG) -> resvg (PNG) -> ffmpeg.
// Uso: node render-shot.mjs shot01 [saida.mp4]
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { loadScene, pngAt } from "./render-frames.mjs";

const id = process.argv[2];
if (!id) { console.error("uso: node render-shot.mjs <shot> [saida.mp4]"); process.exit(1); }
const out = process.argv[3] || `out/${id}.mp4`;
mkdirSync(out.split("/").slice(0, -1).join("/") || ".", { recursive: true });
const scene = loadScene(id);
const duration = scene.doc?.duration ?? scene.duration;
const frames = Math.round(duration * 30);
const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", "30", "-i", "-",
  "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p",
  "-r", "30", "-frames:v", String(frames), out], { stdio: ["pipe", "inherit", "inherit"] });
for (let f = 0; f < frames; f++) {
  const png = pngAt(scene, f / 30, 1080);
  if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r));
}
ff.stdin.end();
const code = await new Promise((r) => ff.on("close", r));
if (code !== 0) { console.error(`ffmpeg falhou (${code}) em ${id}`); process.exit(1); }
console.log(`${id}: ${frames} frames -> ${out}`);
