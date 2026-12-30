import React, { useEffect, useState } from "react";
import { AbsoluteFill, Img, Sequence, continueRender, delayRender, staticFile } from "remotion";
import facesJson from "./faces.json";
import { total } from "./matchcut";
import { Reel } from "./Reel";
const F = "PoppinsReel", faces = facesJson as Record<string, { top: number[] }>;
type RGB = [number, number, number];
const DUVAR: RGB = [168, 156, 138];
// hedef = duvarda görünmesi istenen koyu renk; fark (difference) için boyaya çevrilir, böylece duvarın tonları harfin içinde yaşar
const boya = (h: RGB[]) => `linear-gradient(100deg,${h.map((t) => `rgb(${t.map((v, i) => Math.round(DUVAR[i] - v)).map((v) => Math.max(0, v)).join(",")})`).join(",")})`;
type W = { f: number; ad: string; ust: string; t: string; h: RGB[]; cam?: string; l?: number };
export const secim: W[] = [
  { f: 1035, ad: "miktarda", ust: "Eşit", t: "MİKTARDA", h: [[96, 70, 10], [150, 84, 0], [104, 34, 8]] },
  { f: 1160, ad: "3 gram", ust: "örneğin her birisinden", t: "3 GRAM", h: [[120, 60, 0], [160, 96, 0], [96, 40, 20]] },
  { f: 1850, ad: "iyice dövüp", ust: "Tüm malzemeleri iyice", t: "DÖVÜP", h: [[70, 50, 44], [120, 62, 20], [84, 24, 10]] },
  { f: 2240, ad: "toz ağırlığının", ust: "Ardından toplam toz", t: "AĞIRLIĞININ", l: -0.02, h: [[92, 60, 24], [130, 84, 20], [84, 40, 14]] },
  { f: 2345, ad: "bal ekleyin", ust: "3 katı kadar", t: "BAL", h: [], cam: "linear-gradient(100deg,rgba(255,214,0,.78),rgba(255,180,0,.74) 55%,rgba(226,120,0,.74))" },
  { f: 2535, ad: "karıştırın", ust: "Kıvamlı bir malzeme elde edene kadar", t: "KARIŞTIRIN", l: -0.04, h: [[110, 30, 20], [160, 74, 0], [168, 106, 0]] },
  { f: 2860, ad: "iki kısma", ust: "Bunu", t: "İKİ KISMA", h: [[24, 74, 84], [70, 50, 90], [130, 50, 20]] },
  { f: 2995, ad: "sabah", ust: "Bir kısmı", t: "SABAH", h: [[150, 40, 30], [168, 92, 0], [166, 120, 0]] },
  { f: 3050, ad: "akşam", ust: "bir kısmı", t: "AKŞAM", l: -0.08, h: [[20, 26, 84], [66, 24, 104], [120, 24, 70]] },
  { f: 3315, ad: "ara", ust: "1 hafta 10 gün", t: "ARA", l: -0.04, h: [[0, 84, 110], [20, 104, 120], [30, 60, 110]] },
  { f: 3425, ad: "40 gün", ust: "Tekrardan", t: "40 GÜN", h: [[10, 50, 110], [30, 34, 104], [76, 24, 96]] },
  { f: 3935, ad: "reçete değil", ust: "Bu bir", t: "REÇETE DEĞİL", h: [[104, 0, 24], [160, 0, 10], [160, 50, 0]] },
  { f: 4090, ad: "doktorunuza", ust: "Kullanmadan önce mutlaka", t: "DOKTORUNUZA", h: [[0, 74, 84], [0, 100, 90], [10, 84, 50]] },
  { f: 4350, ad: "güzelliğiniz", ust: "Peki siz gün boyunca zihin", t: "GÜZELLİĞİNİZ", h: [[72, 24, 120], [140, 14, 100], [160, 24, 50]] },
  { f: 4470, ad: "buluşalım", ust: "Gelin yorumlarda", t: "BULUŞALIM", l: -0.04, h: [[130, 14, 74], [166, 24, 40], [168, 84, 10]] },
];
const olc = (t: string, s: number, w: number, ls: number) => { const x = document.createElement("canvas").getContext("2d")!; x.font = `${w} ${s}px ${F}`; return x.measureText(t).width + t.length * s * ls; };
const full: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0" };
export const Arka: React.FC<{ q: W }> = ({ q }) => {
  const k = total(q.f), tr = `translate(${k.tx}px,${k.ty}px) scale(${k.z})`, top = faces[k.s.n].top[Number(k.n) - 1] * k.z + k.ty;
  const size = Math.min(250, (250 * 780) / olc(q.t, 250, 800, -0.055)), y = top + ((q.l ?? 0.1) - 0.975) * size, us = Math.min(84, (84 * 720) / olc(q.ust, 84, 500, -0.04));
  const nokta = /[İÖÜĞ]/.test(q.t) ? 0.16 : 0, kare = staticFile(`kare/${k.s.n}/${k.n}.jpg`);
  const st: React.CSSProperties = { position: "absolute", left: 0, width: 1080, textAlign: "center", whiteSpace: "nowrap", lineHeight: 1.25, fontFamily: F };
  return (
    <div style={{ ...full, isolation: "isolate" }}>
      <Img src={kare} style={{ ...full, transform: tr }} />
      <div style={{ ...st, top: y, fontSize: size, fontWeight: 800, letterSpacing: "-.055em", mixBlendMode: q.cam ? "normal" : "difference", filter: q.cam ? "drop-shadow(0 3px 10px rgba(70,40,0,.4))" : undefined }}>
        <span style={{ backgroundImage: q.cam ?? boya(q.h), WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", padding: "0 .06em" }}>{q.t}</span></div>
      <Img src={staticFile(`maske/${k.s.n}/${k.n}.png`)} style={{ ...full, transform: tr }} />
      <div style={{ ...st, top: y + size * (0.27 - nokta) - us * 1.12, fontSize: us, fontWeight: 500, letterSpacing: "-.04em", color: "#fff", textShadow: "0 3px 10px rgba(0,0,0,.45),0 1px 3px rgba(0,0,0,.4)" }}>{q.ust}</div>
    </div>
  );
};
const Z = 0.42, H = 1330 * Z;
export const Secim: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const [ok, set] = useState(false), [h] = useState(() => delayRender("font"));
  useEffect(() => { Promise.all([["ExtraBold", "800"], ["Medium", "500"]].map(([n, weight]) => new FontFace(F, `url(${staticFile(`Poppins-${n}.ttf`)})`, { weight }).load().then((x) => document.fonts.add(x)))).then(() => { set(true); continueRender(h); }); }, [h]);
  if (!ok) return null;
  const kutu = (k: React.ReactNode, et: string) => <div style={{ position: "relative", width: 1080 * Z, height: H, overflow: "hidden", borderRadius: 12 }}><div style={{ position: "absolute", left: 0, top: -230 * Z, width: 1080, height: 1920, transformOrigin: "0 0", transform: `scale(${Z})` }}>{k}</div>
    <div style={{ position: "absolute", left: 10, bottom: 10, background: et === "B" ? "#ffcf4a" : "#fff", color: "#111", width: 50, height: 50, borderRadius: 25, textAlign: "center", lineHeight: "52px", fontWeight: 800, fontSize: 30 }}>{et}</div></div>;
  return (
    <AbsoluteFill style={{ background: "#14161c", fontFamily: F, color: "#fff", display: "flex", flexDirection: "row", flexWrap: "wrap", gap: "26px 44px", padding: 30, alignContent: "flex-start" }}>
      {secim.slice(a, b).map((q, i) => (
        <div key={q.ad}><div style={{ fontSize: 38, fontWeight: 800, lineHeight: "56px" }}>{a + i + 1}. {q.ad}</div>
          <div style={{ display: "flex", gap: 10 }}>{kutu(<Sequence from={-q.f} layout="none"><Reel mode="check" /></Sequence>, "A")}{kutu(<Arka q={q} />, "B")}</div></div>
      ))}
    </AbsoluteFill>
  );
};
