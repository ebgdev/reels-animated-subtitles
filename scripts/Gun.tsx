import React, { useEffect, useState } from "react";
import { AbsoluteFill, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import facesJson from "./faces.json";
import { total } from "./matchcut";
// Kullanıcının görselindeki renkler: sabah serin ve aydınlık gün ışığı, akşam sağdan sıcak lamba. Eğriler o görselden ölçüldü.
const F = "PoppinsReel", faces = facesJson as Record<string, { top: number[] }>;
type N = [number, number][];
const tablo = (n: N) => Array.from({ length: 52 }, (_, i) => { const v = i * 5; let j = 0; while (j < n.length - 2 && v > n[j + 1][0]) j++; const [a, b] = [n[j], n[j + 1]]; return ((a[1] + ((v - a[0]) / (b[0] - a[0])) * (b[1] - a[1])) / 255).toFixed(4); }).join(" ");
const egri: Record<string, [N, N, N]> = { // onaylanan foto
  sabahDuvar: [[[0, 0], [70, 66], [146, 166], [171, 209], [195, 232], [255, 252]], [[0, 0], [85, 96], [134, 171], [156, 213], [182, 234], [255, 253]], [[0, 0], [50, 48], [117, 177], [137, 223], [162, 238], [255, 255]]],
  aksamDuvar: [[[0, 0], [70, 58], [146, 137], [171, 173], [195, 198], [255, 240]], [[0, 0], [85, 62], [134, 104], [156, 131], [182, 154], [255, 205]], [[0, 0], [50, 18], [117, 78], [137, 99], [162, 118], [255, 160]]],
  sabahKisi: [[[0, 4], [55, 57], [150, 172], [215, 243], [255, 255]], [[0, 4], [60, 62], [150, 178], [200, 226], [255, 254]], [[0, 5], [82, 90], [118, 146], [190, 222], [255, 254]]],
  aksamKisi: [[[0, 2], [55, 42], [150, 142], [215, 222], [255, 250]], [[0, 1], [60, 38], [150, 128], [200, 176], [255, 226]], [[0, 1], [82, 52], [118, 82], [190, 138], [255, 184]]],
};
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const YER = { sahne: [2936, 3094], kelime: [2943, 3078], kisi: [2943, 3078], yazi: [2910, 3078] } as const;
type Kat = keyof typeof YER;
const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const, GEC = 3004, FOTO = { s: 2975, a: 3040 };
const Filtreler: React.FC<{ gece: boolean }> = ({ gece }) => {
  const z = gece ? "aksam" : "sabah", ton = (gece ? ["#140f33", "#241a55", "#3a2b7d", "#8d78dc"] : ["#b34700", "#e87400", "#ff9d0a", "#ffd257"]).map(rgb), e = 255 / 78, kes = -118 / 78;
  return <svg width="0" height="0" style={{ position: "absolute" }}>
    {(["Duvar", "Kisi"] as const).map((q) => <filter key={q} id={z + q} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%"><feComponentTransfer><feFuncR type="table" tableValues={tablo(egri[z + q][0])} /><feFuncG type="table" tableValues={tablo(egri[z + q][1])} /><feFuncB type="table" tableValues={tablo(egri[z + q][2])} /></feComponentTransfer></filter>)}
    <filter id={z + "Ton"} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0 0.3 0.59 0.11 0 0 0.3 0.59 0.11 0 0 0 0 0 1 0" />
      <feComponentTransfer><feFuncR type="linear" slope={e} intercept={kes} /><feFuncG type="linear" slope={e} intercept={kes} /><feFuncB type="linear" slope={e} intercept={kes} /></feComponentTransfer>
      <feComponentTransfer><feFuncR type="table" tableValues={ton.map((q) => q[0]).join(" ")} /><feFuncG type="table" tableValues={ton.map((q) => q[1]).join(" ")} /><feFuncB type="table" tableValues={ton.map((q) => q[2]).join(" ")} /></feComponentTransfer></filter></svg>;
};
const Parca: React.FC<{ gece: boolean; id: Kat }> = ({ gece, id }) => {
  const f = useCurrentFrame(), k = total(f), z = gece ? "aksam" : "sabah", tr: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${k.tx}px,${k.ty}px) scale(${k.z})` };
  const kare = staticFile(`kare/${k.s.n}/${k.n}.jpg`), q = total(gece ? FOTO.a : FOTO.s), boy = gece ? 262 : 275, y = faces[q.s.n].top[Number(q.n) - 1] * q.z + q.ty + ((gece ? -0.21 : 0.06) - 0.975) * boy, ust = y + boy * 0.28;
  if (id === "yazi") return <div style={{ position: "absolute", left: 170, top: ust - 84, fontSize: 80, fontFamily: F, fontWeight: 500, letterSpacing: "-.045em", lineHeight: 1.25, color: "#fff", textShadow: "0 3px 10px rgba(0,0,0,.45),0 1px 3px rgba(0,0,0,.35)", whiteSpace: "nowrap" }}>{gece ? "bir kısmı" : "Bir kısmı"}</div>;
  if (id === "kelime") return <><Img src={staticFile(`bulanik/${k.s.n}/${k.n}.jpg`)} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} /><div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, boxSizing: "border-box", paddingTop: y, textAlign: "center", whiteSpace: "nowrap", lineHeight: 1.25, fontFamily: F, fontWeight: 800, fontSize: boy, letterSpacing: "-.055em", backgroundImage: `linear-gradient(101deg,transparent 54%,rgba(255,255,255,.42) 54.7%,rgba(255,255,255,.34) 63%,transparent 63.8%),url(${staticFile(`bulanik/${k.s.n}/${k.n}.jpg`)})`, backgroundSize: `auto,${1080 * k.z}px ${1920 * k.z}px`, backgroundPosition: `0 0,${k.tx}px ${k.ty}px`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: `url(#${z}Ton)` }}>{gece ? "AKŞAM" : "SABAH"}</div></>;
  const m = staticFile(`maske/${k.s.n}/${k.n}.png`);
  const kisi = <><Img src={m} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} /><AbsoluteFill style={{ maskImage: `url(${m})`, maskSize: `${1080 * k.z}px ${1920 * k.z}px`, maskPosition: `${k.tx}px ${k.ty}px`, maskRepeat: "no-repeat", isolation: "isolate" }}>
    <Img src={kare} style={{ ...tr, filter: "url(#kisiRenk)" }} /></AbsoluteFill></>;
  if (id === "kisi") return kisi;
  return <AbsoluteFill style={{ background: "#000", isolation: "isolate" }}><Img src={kare} style={{ ...tr, filter: `url(#${z}Duvar)` }} />
    {gece ? <><AbsoluteFill style={{ mixBlendMode: "screen", background: "radial-gradient(720px 860px at 1110px 780px,rgba(255,206,120,.95),rgba(255,176,84,.5) 34%,rgba(255,150,60,.14) 66%,transparent 85%)" }} /><AbsoluteFill style={{ mixBlendMode: "multiply", background: "linear-gradient(90deg,rgba(150,110,86,.22),transparent 50%)" }} /></>
      : <AbsoluteFill style={{ mixBlendMode: "screen", background: "radial-gradient(520px 700px at 1090px 860px,rgba(255,250,240,.55),rgba(255,250,240,.18) 50%,transparent 80%)" }} />}{kisi}</AbsoluteFill>;
};
export const Gun: React.FC<{ only?: Kat; zemin?: boolean }> = ({ only, zemin }) => {
  const f = useCurrentFrame(), [ok, set] = useState(false), [h] = useState(() => delayRender("font"));
  useEffect(() => { Promise.all([["ExtraBold", "800"], ["Medium", "500"]].map(([n, weight]) => new FontFace(F, `url(${staticFile(`Poppins-${n}.ttf`)})`, { weight }).load().then((x) => document.fonts.add(x)))).then(() => { set(true); continueRender(h); }); }, [h]);
  if (!ok) return null;
  const k = total(f), g = interpolate(f, [GEC, GEC + 12], [0, 1], c), o = Math.min(interpolate(f, [2935, 2946], [0, 1], c), interpolate(f, [3078, 3094], [1, 0], c)), son = interpolate(f, [3071, 3078], [1, 0], c);
  const kat = (id: Kat) => {
    if (f < YER[id][0] || f >= YER[id][1] || (only && only !== id)) return null;
    const isik = id === "sahne" || id === "kisi", s = isik ? 1 : interpolate(f, [YER[id][0] - 1, YER[id][0] + 5], [0, 1], c) * interpolate(f, [GEC, GEC + 7], [1, 0], c), a = isik ? g : interpolate(f, [GEC + 4, GEC + 12], [0, 1], c) * son;
    return <AbsoluteFill key={id} style={{ opacity: isik ? o : 1 }}>{s > 0 && !(isik && g >= 1) ? <AbsoluteFill style={{ opacity: s }}><Parca gece={false} id={id} /></AbsoluteFill> : null}{a > 0 ? <AbsoluteFill style={{ opacity: a }}><Parca gece id={id} /></AbsoluteFill> : null}</AbsoluteFill>;
  };
  return <AbsoluteFill><svg width="0" height="0" style={{ position: "absolute" }}><filter id="kisiRenk" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix type="matrix" values="1.0819 -0.0644 -0.0123 0 0.00453 0.0991 0.8399 0.0646 0 -0.00122 -0.0173 -0.0178 1.0378 0 0.00598 0 0 0 1 0" /></filter></svg><Filtreler gece={false} /><Filtreler gece />
    {zemin ? <Img src={staticFile(`kare/${k.s.n}/${k.n}.jpg`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${k.tx}px,${k.ty}px) scale(${k.z})` }} /> : null}
    {(["sahne", "kelime", "kisi", "yazi"] as const).map(kat)}</AbsoluteFill>;
};
