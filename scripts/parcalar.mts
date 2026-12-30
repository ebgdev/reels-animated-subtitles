// node parcalar.mts <klasor> [gorsel|yazi] [id ...]  -> yalnızca verilen parçaları yeniden üretir
import path from "node:path"; import fs from "node:fs";
import { bundle } from "@remotion/bundler"; import { renderMedia, selectComposition } from "@remotion/renderer";
import { items, segs, sf, ef } from "./src/plan.ts";
const root = path.resolve(process.argv[2]), group = process.argv[3], only = process.argv.slice(4);
type J = { file: string; props: { mode: string; id?: string }; a: number; b: number };
const jobs: J[] = [];
for (const s of segs) if (s.follow && group === "gorsel") jobs.push({ file: `${s.src}/${s.src}_kafa_takibi.mov`, props: { mode: "picture" }, a: s.a, b: s.b });
for (const x of items) { const s = segs.find((q) => q.n === x.seg)!;
  if (group === "yazi") jobs.push({ file: `${s.src}/${s.src}_${x.id}.mov`, props: { mode: "item", id: x.id }, a: sf(x), b: ef(x) });
  if (group === "gorsel" && x.pos === "back") jobs.push({ file: `${s.src}/${s.src}_${x.id}_maske.mov`, props: { mode: "cutout" }, a: Math.max(sf(x), s.a), b: Math.min(ef(x), s.b) }); }
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.tsx") });
const todo = jobs.filter((j) => !only.length || only.some((o) => j.file.includes(o)));
const run = async (j: J) => {
  const out = path.join(root, j.file); fs.mkdirSync(path.dirname(out), { recursive: true });
  const composition = await selectComposition({ serveUrl, id: "Reel", inputProps: j.props }); const pic = j.props.mode === "picture";
  await renderMedia({ serveUrl, composition, inputProps: j.props, codec: "prores", proResProfile: pic ? "hq" : "4444", pixelFormat: pic ? "yuv422p10le" : "yuva444p10le", imageFormat: pic ? "jpeg" : "png", jpegQuality: 98, muted: true, concurrency: group === "yazi" ? 2 : 5, frameRange: [j.a, j.b - 1], colorSpace: "bt709", outputLocation: out });
  console.log("ok", j.file, j.a, j.b - j.a);
};
await Promise.all(Array.from({ length: group === "yazi" ? 3 : 1 }, async () => { while (todo.length) await run(todo.shift()!); }));
console.log("BITTI", group);
