// node parcalarGecis.mts <klasor> [ad ...]  -> /match-cut parçaları: geçiş görüntüleri, geçişe uyan maskeler ve cam yazı
import path from "node:path"; import fs from "node:fs";
import { bundle } from "@remotion/bundler"; import { renderMedia, selectComposition } from "@remotion/renderer";
const out = path.resolve(process.argv[2]), only = process.argv.slice(3); fs.mkdirSync(out, { recursive: true });
type J = { id: string; comp: string; props: Record<string, unknown>; a: number; b: number; off?: number };
const C: [string, string, number][] = [["0016a", "0016b", 494], ["0016b", "0016c", 647], ["0016c", "0018", 803], ["0018", "0020", 1189], ["0020", "0024", 1713], ["0024", "0028", 1964], ["0028", "0030", 2372], ["0030", "0033", 2544], ["0033", "0035", 3815], ["0035", "0043", 4118]];
const M: [string, number, number][] = [["0016_tazelemek", 416, 494], ["0016_formulun", 588, 633], ["0020_sinameki_arka", 1189, 1274], ["0020_od_agaci_arka", 1626, 1711], ["0024_toz", 1897, 1964], ["0028_3_kati", 2262, 2371], ["0033_120_gun", 3713, 3814]];
const jobs: J[] = [...C.map(([x, y, f]) => ({ id: `gecis_${x}_${y}`, comp: "MatchCut", props: {}, a: f - 40, b: f + 36 })), ...M.map(([n, a, b]) => ({ id: `${n}_maske_g`, comp: "MatchCut", props: { maske: true }, a, b })), { id: "0016_hazir_misin_g", comp: "K0016", props: { only: "hazir_misin" }, a: 738, b: 803, off: 260 }];
fs.writeFileSync(path.join(out, "yerler.json"), JSON.stringify(jobs.map(({ id, a, b }) => ({ id, a, b }))));
const todo = jobs.filter((j) => !only.length || only.includes(j.id)), serveUrl = await bundle({ entryPoint: path.resolve("src/index.tsx") });
const run = async (j: J) => {
  const composition = await selectComposition({ serveUrl, id: j.comp, inputProps: j.props }), pic = j.id.startsWith("gecis"), o = j.off ?? 0;
  await renderMedia({ serveUrl, composition, inputProps: j.props, codec: "prores", proResProfile: pic ? "hq" : "4444", pixelFormat: pic ? "yuv422p10le" : "yuva444p10le", imageFormat: pic ? "jpeg" : "png", jpegQuality: 98, muted: true, concurrency: 2, frameRange: [j.a - o, j.b - 1 - o], colorSpace: "bt709", outputLocation: path.join(out, `${j.id}.mov`) });
  console.log("ok", j.id, j.b - j.a);
};
await Promise.all(Array.from({ length: 4 }, async () => { while (todo.length) await run(todo.shift()!); }));
console.log("BITTI");
