import path from "node:path"; import fs from "node:fs";
import { bundle } from "@remotion/bundler"; import { renderMedia, selectComposition } from "@remotion/renderer";
const out = path.resolve(process.argv[2]); const only = process.argv.slice(3); fs.mkdirSync(out, { recursive: true });
const parts: [string, number, number][] = [["picture", 0, 259], ["cutout", 0, 259], ["dusuncelerin", 0, 183], ["bulaniklastiysa", 66, 183], ["sorun", 187, 259], ["sende", 206, 259], ["degil", 229, 259]];
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.tsx") });
for (const [id, a, b] of parts.filter((p) => !only.length || only.includes(p[0]))) {
  const inputProps = { only: id }; const composition = await selectComposition({ serveUrl, id: "Open3", inputProps }); const pic = id === "picture";
  await renderMedia({ serveUrl, composition, inputProps, codec: "prores", proResProfile: pic ? "hq" : "4444", pixelFormat: pic ? "yuv422p10le" : "yuva444p10le", imageFormat: pic ? "jpeg" : "png", jpegQuality: 98, muted: true, concurrency: 6, frameRange: [a, b], colorSpace: "bt709", outputLocation: path.join(out, `0012_${id}.mov`) });
  console.log("ok", id, a, b - a + 1);
}
