// node parcalar0016.mts <klasor> [id ...]  -> 0016 parçaları (id: gecis | yazı id | <id>_maske)
import path from "node:path"; import fs from "node:fs";
import { bundle } from "@remotion/bundler"; import { renderMedia, selectComposition } from "@remotion/renderer";
const out = path.resolve(process.argv[2]), only = process.argv.slice(3); fs.mkdirSync(out, { recursive: true });
const FPS = 60000 / 1001, fr = (s: number) => Math.round(s * FPS) - 4, en = (s: number) => Math.min(803, Math.round(s * FPS));
const T: [string, number, number, boolean?][] = [["yuzyillar_once", 4.5, 6.5], ["kadim", 5.08, 6.5, true], ["hekimlerin", 5.5, 6.5], ["zihni", 6.61, 8.24], ["tazelemek", 7.0, 8.24, true], ["icin_yazdigi", 7.8, 8.86], ["o_incelikli", 8.9, 10.56], ["formulun", 9.88, 10.56, true], ["sayfasini_yeniden_acmaya", 10.62, 13.41], ["hazir_misin", 12.38, 13.41]];
const jobs: { id: string; comp: string; props: object; a: number; b: number }[] = [{ id: "gecis", comp: "Gecis", props: {}, a: 260, b: 300 }];
for (const [id, s, e, back] of T) { jobs.push({ id, comp: "K0016", props: { only: id }, a: fr(s), b: en(e) }); if (back) jobs.push({ id: `${id}_maske`, comp: "K0016", props: { only: "maske" }, a: fr(s), b: en(e) }); }
const todo = jobs.filter((j) => !only.length || only.includes(j.id));
if (!only.length) fs.writeFileSync(path.join(out, "yerler.json"), JSON.stringify(jobs.map(({ id, a, b }) => ({ id, a, b }))));
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.tsx") });
const run = async (j: (typeof jobs)[0]) => {
  const inputProps = j.props as Record<string, unknown>, composition = await selectComposition({ serveUrl, id: j.comp, inputProps }), pic = j.id === "gecis";
  await renderMedia({ serveUrl, composition, inputProps, codec: "prores", proResProfile: pic ? "hq" : "4444", pixelFormat: pic ? "yuv422p10le" : "yuva444p10le", imageFormat: pic ? "jpeg" : "png", jpegQuality: 98, muted: true, concurrency: 2, frameRange: [j.a - 260, j.b - 261], colorSpace: "bt709", outputLocation: path.join(out, `0016_${j.id}.mov`) });
  console.log("ok", j.id, j.a, j.b - j.a);
};
await Promise.all(Array.from({ length: 4 }, async () => { while (todo.length) await run(todo.shift()!); }));
console.log("BITTI");
