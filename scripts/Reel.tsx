import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import facesJson from "./faces.json";
import { total } from "./matchcut";
import { liste, renk } from "./anlam";
import { ef, Item, items, Seg, segs, sf } from "./plan";

const faces = facesJson as Record<string, { x: number[]; y: number[]; top: number[] }>;
const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.out(Easing.cubic);
const F = "PoppinsReel";

const cam = (s: Seg, i: number) => {
  if (!s.follow) return { z: 1, tx: 0, ty: 0 };
  const z = 1.17 + (0.04 * i) / (s.b - s.a);
  const p = faces[s.n];
  return { z, tx: Math.min(0, Math.max(1080 - 1080 * z, 540 - p.x[i] * z)), ty: Math.min(0, Math.max(1920 - 1920 * z, 872 - p.y[i] * z)) };
};
let ctx: CanvasRenderingContext2D | null = null;
const measure = (t: string, size: number, k: boolean) => {
  ctx = ctx ?? document.createElement("canvas").getContext("2d")!;
  ctx.font = `${k ? 800 : 500} ${size}px ${F}`;
  return ctx.measureText(t).width - t.length * size * (k ? 0.055 : 0.04);
};
const text = (x: Item) => x.w.map((w) => w[0]).join(" ");
const fit = (x: Item) => {
  const base = x.size ?? (x.pos === "back" ? 250 : 80);
  return Math.min(base, (base * (x.x ? 370 : 750)) / measure(text(x), base, !!x.k));
};
// kelimenin taban çizgisi: kafa, harflerin yalnızca alt kısmını örter
const backBase = (x: Item) => {
  const s = segs.find((q) => q.n === x.seg)!, a = Math.max(sf(x), s.a), b = Math.min(ef(x), s.b);
  let sum = 0;
  for (let f = a; f < b; f++) { const k = cam(s, f - s.a); sum += faces[s.n].top[f - s.a] * k.z + k.ty; }
  return sum / (b - a) + 0.16 * 0.7 * fit(x) - (x.lift ?? 0);
};
const geometry = (x: Item) => {
  const size = fit(x);
  if (x.pos === "back") return { size, y: backBase(x) - 0.975 * size };
  if (x.pos === "top") {
    const k = items.find((q) => q.seg === x.seg && q.pos === "back" && ef(q) === ef(x));
    if (!k) return { size, y: 300 };
    const ks = fit(k), dots = /[İÖÜĞ]/.test(text(k)) ? 0.2 : 0;
    return { size, y: Math.max(232, backBase(k) - (0.7 + dots) * ks - 0.08 * size - 0.975 * size) };
  }
  return { size, y: x.pos };
};
const Line: React.FC<{ x: Item; f: number; blend: boolean }> = ({ x, f, blend }) => {
  const { size, y } = useMemo(() => geometry(x), [x]);
  const a0 = sf(x), end = ef(x), shown = f - a0;
  if (shown < 0 || f >= end) return null;
  const e = interpolate(f, [end - 8, end], [0, 1], c);
  const pos = (f * 1.1) % 200;
  if (x.k && renk[x.id]) { // renkli cam: görüntü harflerin içinde hizalı kalır
    const q = renk[x.id], t = total(f), tint = `rgba(${q.c},${q.a})`, on = x.pos !== "back";
    return (
      <div style={{ position: "absolute", inset: 0, opacity: 1 - e, filter: `${e > 0 ? `blur(${e * 12}px) ` : ""}${on ? "drop-shadow(0 0 3px rgba(5,9,25,.55)) drop-shadow(0 4px 14px rgba(5,9,25,.6))" : q.b > 1 ? "drop-shadow(0 2px 5px rgba(50,32,12,.5)) drop-shadow(0 6px 22px rgba(50,32,12,.45))" : "none"}` }}>
        {x.w.map((_, j) => (
          <div key={j} style={{ position: "absolute", inset: 0, ...enter(f, a0 + Math.round((x.w[j][1] - x.w[0][1]) * 59.94)) }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, boxSizing: "border-box", paddingTop: y, textAlign: "center", whiteSpace: "nowrap", lineHeight: 1.25, fontFamily: F, fontSize: size, fontWeight: 800, letterSpacing: "-0.055em",
              backgroundImage: `linear-gradient(${tint},${tint}),url(${staticFile(`kare/${t.s.n}/${t.n}.jpg`)})`, backgroundSize: `auto, ${1080 * t.z}px ${1920 * t.z}px`, backgroundPosition: `0 0, ${t.tx}px ${t.ty}px`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: `brightness(${q.b})` }}>
              {x.w.map((w, i) => <React.Fragment key={i}>{i ? " " : ""}<span style={{ visibility: i === j ? "visible" : "hidden" }}>{w[0]}</span></React.Fragment>)}
            </div>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", left: x.x ?? 0, width: 1080, top: y, textAlign: "center", whiteSpace: "nowrap", lineHeight: 1.25, fontFamily: F, fontSize: size, fontWeight: x.k ? 800 : 500,
      letterSpacing: x.k ? "-0.055em" : "-0.04em", opacity: 1 - e, filter: e > 0 ? `blur(${e * 12}px)` : undefined, transform: `translateY(${-14 * e}px) scale(${1 + Math.min(shown, 240) * 0.00015})`, mixBlendMode: x.k && blend ? "difference" : "normal" }}>
      <span style={x.k && x.w.length > 1 ? { padding: "0 .06em", display: "inline-block" } : x.k
        ? { backgroundImage: "linear-gradient(100deg,#c4ffff 0%,#ffffff 30%,#ffd2ff 60%,#ffffff 80%,#c4ffff 100%)", backgroundSize: "200% 100%", backgroundPosition: `${pos}% 0`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", padding: "0 .06em",
            ...(x.w.length === 1 ? enter(f, a0) : {}), display: "inline-block" }
        : { color: liste[x.id] ?? "#fff", textShadow: "0 3px 10px rgba(0,0,0,.45), 0 1px 3px rgba(0,0,0,.4)" }}>
        {x.w.map((w, j) => (
          <React.Fragment key={j}>{j ? " " : ""}{x.k ? <KeyWord t={w[0]} n={x.w.length} f={f} at={a0 + Math.round((w[1] - x.w[0][1]) * 59.94)} pos={pos} /> : <span style={{ display: "inline-block", ...enter(f, a0 + Math.round((w[1] - x.w[0][1]) * 59.94)) }}>{w[0]}</span>}</React.Fragment>
        ))}
      </span>
    </div>
  );
};
const enter = (f: number, at: number): React.CSSProperties => {
  const a = interpolate(f - at, [0, 14], [0, 1], { ...c, easing: out });
  return a >= 1 ? {} : { opacity: a, filter: `blur(${(1 - a) * 15}px)`, transform: `translateY(${(1 - a) * 32}px)` };
};
const KeyWord: React.FC<{ t: string; n: number; f: number; at: number; pos: number }> = ({ t, n, f, at, pos }) => n === 1 ? <>{t}</> : (
  <span style={{ display: "inline-block", backgroundImage: "linear-gradient(100deg,#c4ffff 0%,#ffffff 30%,#ffd2ff 60%,#ffffff 80%,#c4ffff 100%)", backgroundSize: "200% 100%", backgroundPosition: `${pos}% 0`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", padding: "0 .05em", margin: "0 -.05em", ...enter(f, at) }}>{t}</span>
);
// mode: check = hepsi birlikte (önizleme), picture = takip efektli görüntü, cutout = kişi maskesi, item = tek yazı
export const Reel: React.FC<{ mode: string; id?: string }> = ({ mode, id }) => {
  const f = useCurrentFrame();
  const [ready, set] = useState(false);
  const [h] = useState(() => delayRender("font"));
  useEffect(() => {
    Promise.all([["ExtraBold", "800"], ["Medium", "500"]].map(([n, weight]) => new FontFace(F, `url(${staticFile(`Poppins-${n}.ttf`)})`, { weight }).load().then((x) => document.fonts.add(x))))
      .then(() => { set(true); continueRender(h); });
  }, [h]);
  if (!ready) return null;
  if (mode === "item") return <AbsoluteFill><Img src={staticFile(`kare/${total(f).s.n}/${total(f).n}.jpg`)} style={{ position: "absolute", width: 1080, height: 1920, opacity: 0 }} /><Line x={items.find((q) => q.id === id)!} f={f} blend={false} /></AbsoluteFill>;
  const s = segs.find((q) => f >= q.a && f < q.b);
  if (!s) return <AbsoluteFill style={{ background: "#000" }} />;
  const k = total(f), n = String(f - s.a + 1).padStart(4, "0");
  const img = (d: string, ext: string) => <Img src={staticFile(`${d}/${s.n}/${n}.${ext}`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${k.tx}px,${k.ty}px) scale(${k.z})` }} />;
  if (mode === "picture") return <AbsoluteFill>{img("kare", "jpg")}</AbsoluteFill>;
  if (mode === "cutout") return <AbsoluteFill>{img("maske", "png")}</AbsoluteFill>;
  const live = items.filter((x) => f >= sf(x) && f < ef(x));
  return (
    <AbsoluteFill style={{ isolation: "isolate", background: "#000" }}>
      {img("kare", "jpg")}
      {live.filter((x) => x.pos === "back").map((x) => <Line key={x.id} x={x} f={f} blend />)}
      {live.some((x) => x.pos === "back") ? img("maske", "png") : null}
      {live.filter((x) => x.pos !== "back").map((x) => <Line key={x.id} x={x} f={f} blend />)}
    </AbsoluteFill>
  );
};
