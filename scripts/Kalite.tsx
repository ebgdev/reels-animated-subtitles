import React, { useEffect, useState } from "react";
import { AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import facesJson from "./faces.json";
import { total } from "./matchcut";
// Örnekteki HOME gibi: arkadaki duvarın açık/koyu yerleri harfin içinde AYRI RENKLERE dönüşür (gölge, gövde, ışık). Düz boya, kontur, gölge yok.
const F = "PoppinsReel", c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const, faces = facesJson as Record<string, { top: number[] }>;
type On = { t: string; at: number; boy: number; kalin: boolean; x: number; y: number };
type W = { a: number; b: number; t: string; boy: number; lo: number; hi: number; ton: string[]; on: On[]; akis: boolean; ort: number };
export const kaliteli: Record<string, W> = {
  bal: { a: 2312, b: 2371, t: "BAL", boy: 370, lo: 118, hi: 196, ton: ["#6e2500", "#b85a00", "#f0a000", "#ffcb1f", "#fff0a8"], akis: true, ort: 540,
    on: [{ t: "3 katı", at: 2309, boy: 92, kalin: false, x: 208, y: -12 }, { t: "kadar", at: 2309, boy: 122, kalin: true, x: 472, y: 4 }] },
  toz: { a: 1897, b: 1964, t: "TOZ", boy: 370, lo: 118, hi: 196, ton: ["#24100b", "#4f2415", "#7d4526", "#a8683c", "#f0c795"], akis: false, ort: 540, on: [{ t: "incecik", at: 1870, boy: 116, kalin: true, x: 505, y: -6 }] },
};
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const Kalite: React.FC<{ id: string; only?: string; zemin?: boolean }> = ({ id, only, zemin }) => {
  const f = useCurrentFrame(), w = kaliteli[id], [ok, set] = useState(false), [h] = useState(() => delayRender("font"));
  useEffect(() => { Promise.all([["ExtraBold", "800"], ["Medium", "500"]].map(([n, weight]) => new FontFace(F, `url(${staticFile(`Poppins-${n}.ttf`)})`, { weight }).load().then((x) => document.fonts.add(x)))).then(() => { set(true); continueRender(h); }); }, [h]);
  if (!ok) return null;
  const k = total(f), full: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${k.tx}px,${k.ty}px) scale(${k.z})` };
  let tp = 0; for (let g = w.a; g < w.b; g++) { const q = total(g); tp += (faces[q.s.n].top[Number(q.n) - 1] * q.z + q.ty) / (w.b - w.a); }
  const y = tp + (0.1 - 0.975) * w.boy, ust = y + w.boy * 0.28, n = f - w.a, cik = interpolate(f, [w.b - 8, w.b], [1, 0], c), tablo = w.ton.map(rgb), e = 1 / ((w.hi - w.lo) / 255), kes = -w.lo / 255 * e;
  const gir = interpolate(n, [0, 14], [0, 1], { ...c, easing: Easing.out(Easing.cubic) }), ak = interpolate(n, [0, 22], [-25, 110], { ...c, easing: Easing.out(Easing.quad) }), isik = interpolate(n, [0, w.b - w.a], [50, 60], c);
  const mask = w.akis ? { WebkitMaskImage: `linear-gradient(180deg,#000 ${ust + (ak / 100) * w.boy * 0.8}px,transparent ${ust + ((ak + 22) / 100) * w.boy * 0.8}px)` } : { opacity: gir, transform: `translateY(${(1 - gir) * 30}px)`, filter: gir < 1 ? `blur(${(1 - gir) * 16}px)` : undefined };
  return (
    <AbsoluteFill>
      {zemin ? <Img src={staticFile(`kare/${k.s.n}/${k.n}.jpg`)} style={full} /> : null}
      <svg width="0" height="0" style={{ position: "absolute" }}><filter id="ton" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
        <feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0 0.3 0.59 0.11 0 0 0.3 0.59 0.11 0 0 0 0 0 1 0" />
        <feComponentTransfer><feFuncR type="linear" slope={e} intercept={kes} /><feFuncG type="linear" slope={e} intercept={kes} /><feFuncB type="linear" slope={e} intercept={kes} /></feComponentTransfer>
        <feComponentTransfer><feFuncR type="table" tableValues={tablo.map((q) => q[0]).join(" ")} /><feFuncG type="table" tableValues={tablo.map((q) => q[1]).join(" ")} /><feFuncB type="table" tableValues={tablo.map((q) => q[2]).join(" ")} /></feComponentTransfer>
      </filter></svg>
      {f >= w.a && f < w.b && (!only || only === "arka") ? <AbsoluteFill style={{ opacity: cik }}><AbsoluteFill style={mask}>
        <Img src={staticFile(`bulanik/${k.s.n}/${k.n}.jpg`)} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, boxSizing: "border-box", paddingTop: y, textAlign: "center", whiteSpace: "nowrap", lineHeight: 1.25, fontFamily: F, fontWeight: 800, fontSize: w.boy, letterSpacing: "-.05em",
          backgroundImage: `linear-gradient(101deg,transparent ${isik}%,rgba(255,255,255,.42) ${isik + 0.7}%,rgba(255,255,255,.34) ${isik + 9}%,transparent ${isik + 9.8}%),linear-gradient(180deg,rgba(255,255,255,.1) ${ust}px,rgba(0,0,0,.12) ${ust + w.boy * 0.72}px),url(${staticFile(`bulanik/${k.s.n}/${k.n}.jpg`)})`,
          backgroundSize: `auto,auto,${1080 * k.z}px ${1920 * k.z}px`, backgroundPosition: `0 0,0 0,${k.tx}px ${k.ty}px`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "url(#ton)" }}>{w.t}</div></AbsoluteFill></AbsoluteFill> : null}
      {zemin ? <Img src={staticFile(`maske/${k.s.n}/${k.n}.png`)} style={full} /> : null}
      {!only || only === "on" ? w.on.map((o) => { const v = interpolate(f - o.at, [0, 14], [0, 1], { ...c, easing: Easing.out(Easing.cubic) });
        return f >= o.at && f < w.b ? <div key={o.t} style={{ position: "absolute", left: o.x, top: ust + o.y - o.boy * 0.98, whiteSpace: "nowrap", lineHeight: 1.25, fontFamily: F, fontWeight: o.kalin ? 800 : 500, fontSize: o.boy, letterSpacing: "-.055em", color: "#fff", opacity: v * cik, transform: v < 1 ? `translateY(${(1 - v) * 30}px)` : undefined, filter: `${v < 1 ? `blur(${(1 - v) * 15}px) ` : ""}drop-shadow(0 4px 9px rgba(20,12,4,.42))` }}>{o.t}</div> : null; }) : null}
    </AbsoluteFill>
  );
};
