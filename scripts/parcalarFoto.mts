// node parcalarFoto.mts <klasor> [id ...]  -> süzülen fotoğraflar, her biri ayrı klip
import path from "node:path"; import fs from "node:fs";
import { bundle } from "@remotion/bundler"; import { renderMedia, selectComposition } from "@remotion/renderer";
const out = path.resolve(process.argv[2]), only = process.argv.slice(3); fs.mkdirSync(out, { recursive: true });
const FPS = 60000 / 1001, L: [string, number, number][] = [["sinameki", 19.9, 21.3], ["topalak", 21.35, 22.42], ["beyaz_biber", 22.44, 23.95], ["ak_gunluk", 23.98, 25.17], ["safran", 25.2, 26.6], ["od_agaci", 27.2, 28.55], ["bal", 38.64, 39.56]];
const jobs = L.map(([id, s, e]) => ({ id, a: Math.round(s * FPS) - 4, b: Math.round(e * FPS) }));
fs.writeFileSync(path.join(out, "yerler.json"), JSON.stringify(jobs));
const todo = jobs.filter((j) => !only.length || only.includes(j.id)), serveUrl = await bundle({ entryPoint: path.resolve("src/index.tsx") });
await Promise.all([0, 1, 2].map(async () => { while (todo.length) { const j = todo.shift()!, inputProps = { only: j.id }; const composition = await selectComposition({ serveUrl, id: "Foto", inputProps });
  await renderMedia({ serveUrl, composition, inputProps, codec: "prores", proResProfile: "4444", pixelFormat: "yuva444p10le", imageFormat: "png", muted: true, concurrency: 3, frameRange: [j.a, j.b - 1], colorSpace: "bt709", outputLocation: path.join(out, `foto_${j.id}.mov`) }); console.log("ok", j.id, j.b - j.a); } }));
