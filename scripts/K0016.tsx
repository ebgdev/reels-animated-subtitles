import React, { useEffect, useState } from "react";
import { AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { trans } from "./matchcut";
import facesJson from "./faces.json";
// 0016: timeline karesi 260-803. Kelimenin anlamına göre renk; giriş hareketi de kelimeye göre değişir.
const FPS = 60000 / 1001, F = "PR16";
const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const faces = facesJson as Record<string, { top: number[] }>;
const segs = [["02", 260, 494], ["03", 494, 647], ["04", 647, 803]] as const;
const clip: React.CSSProperties = { WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };
const fr = (s: number) => Math.round(s * FPS) - 4;
const C = {
  sarap: "linear-gradient(100deg,rgb(75,225,215),rgb(60,205,195) 40%,rgb(38,118,160) 75%,rgb(30,95,150))",
  yesil: "linear-gradient(100deg,rgb(185,92,120),rgb(190,85,105) 35%,rgb(170,72,135) 70%,rgb(140,60,150))",
  bronz: "linear-gradient(100deg,rgb(60,102,158),rgb(78,112,160) 50%,rgb(48,92,150))",
};
type Kind = "arka" | "cam" | "beyaz";
type T = { id: string; kind: Kind; w: [string, number][]; end: number; y?: number; size: number; color?: string; tint?: string; move?: "dogus" | "yaz" | "filiz" };
export const texts: T[] = [
  { id: "yuzyillar_once", kind: "beyaz", w: [["Yüzyıllar", 4.5], ["önce", 4.9]], end: 6.5, y: 250, size: 84 },
  { id: "kadim", kind: "arka", w: [["KADİM", 5.08]], end: 6.5, size: 240, color: C.sarap, move: "dogus" },
  { id: "hekimlerin", kind: "cam", w: [["hekimlerin", 5.5]], end: 6.5, y: 1330, size: 130, tint: "rgba(255,176,40,.6)" },
  { id: "zihni", kind: "beyaz", w: [["zihni", 6.61]], end: 8.24, y: 278, size: 92 },
  { id: "tazelemek", kind: "arka", w: [["TAZELEMEK", 7.0]], end: 8.24, size: 240, color: C.yesil, move: "filiz" },
  { id: "icin_yazdigi", kind: "beyaz", w: [["için", 7.8], ["yazdığı", 8.14]], end: 8.86, y: 1360, size: 96 },
  { id: "o_incelikli", kind: "beyaz", w: [["o", 8.9], ["incelikli", 9.1]], end: 10.56, y: 262, size: 88 },
  { id: "formulun", kind: "arka", w: [["FORMÜLÜN", 9.88]], end: 10.56, size: 240, color: C.bronz, move: "yaz" },
  { id: "sayfasini_yeniden_acmaya", kind: "beyaz", w: [["sayfasını", 10.62], ["yeniden", 11.44], ["açmaya", 11.94]], end: 13.41, y: 1190, size: 80 },
  { id: "hazir_misin", kind: "cam", w: [["hazır", 12.38], ["mısın?", 12.72]], end: 13.41, y: 1290, size: 150, tint: "rgba(255,176,40,.6)" },
];
const meas = (t: string, size: number, wt: number, ls: number) => { const x = document.createElement("canvas").getContext("2d")!; x.font = `${wt} ${size}px ${F}`; return x.measureText(t).width + t.length * size * ls; };
const text = (t: T) => t.w.map((w) => w[0]).join(" ");
const fit = (t: T) => Math.min(t.size, (t.size * 750) / meas(text(t), t.size, t.kind === "beyaz" ? 500 : 800, -0.045));
const topY = (t: T) => {
  if (t.kind !== "arka") return t.y!;
  const a = fr(t.w[0][1]), s = segs.find((q) => a >= q[1] && a < q[2])!, v = faces[s[0]].top.slice(a - s[1], Math.min(Math.round(t.end * FPS), s[2]) - s[1]);
  return Math.min(...v) * 0.5 + (v.reduce((p, q) => p + q, 0) / v.length) * 0.5 + (0.08 - 0.975) * fit(t);
};
const ease = Easing.out(Easing.cubic);
const soft = (a: number): React.CSSProperties => (a >= 1 ? {} : { opacity: a, filter: `blur(${(1 - a) * 15}px)`, transform: `translateY(${(1 - a) * 30}px)` });

const Txt: React.FC<{ t: T; f: number; img: string; blend: boolean }> = ({ t, f, img, blend }) => {
  const a0 = fr(t.w[0][1]), end = Math.round(t.end * FPS), k = trans(f);
  if (f < a0 || f >= end) return null;
  const size = fit(t), o = 1 - interpolate(f, [end - 7, end], [0, 1], c), n = f - a0;
  const base: React.CSSProperties = { position: "absolute", left: 0, width: 1080, top: topY(t), textAlign: "center", whiteSpace: "nowrap", lineHeight: 1.25, fontFamily: F, fontSize: size, letterSpacing: "-.045em", fontWeight: t.kind === "beyaz" ? 500 : 800, opacity: o };
  const at = (s: number) => interpolate(f - fr(s), [0, 14], [0, 1], { ...c, easing: ease });
  if (t.kind === "beyaz") return <div style={{ ...base, color: "#fff", textShadow: (t.y ?? 0) > 900 ? "0 0 6px rgba(5,9,25,.7),0 3px 14px rgba(5,9,25,.75)" : "0 3px 10px rgba(0,0,0,.45),0 1px 3px rgba(0,0,0,.4)" }}>{t.w.map((w, i) => <React.Fragment key={i}>{i ? " " : ""}<span style={{ display: "inline-block", ...soft(at(w[1])) }}>{w[0]}</span></React.Fragment>)}</div>;
  if (t.kind === "cam") return (
    <div style={{ position: "absolute", inset: 0, opacity: o, filter: "drop-shadow(0 0 3px rgba(5,9,25,.55)) drop-shadow(0 4px 14px rgba(5,9,25,.6))" }}>
      {t.w.map((w, i) => (
        // her kelime tüm satırı dizer, yalnızca kendisi görünür: görüntü harflerin içinde hizalı kalır
        <div key={i} style={{ position: "absolute", inset: 0, opacity: at(w[1]), filter: `blur(${(1 - at(w[1])) * 14}px)` }}>
          <div style={{ ...base, opacity: 1, top: 0, height: 1920, paddingTop: t.y, boxSizing: "border-box", backgroundImage: `linear-gradient(${t.tint},${t.tint}),url(${img})`, backgroundSize: `auto, ${1080 * k.z}px ${1920 * k.z}px`, backgroundPosition: `0 0, ${k.tx}px ${k.ty}px`, filter: "brightness(1.4) saturate(1.25)", ...clip,
            ...(t.w.length > 1 ? { clipPath: (() => { const full = meas(text(t), size, 800, -0.045), l = 540 - full / 2, first = meas(t.w[0][0] + " ", size, 800, -0.045), cut = l + first - size * 0.1; return i ? `inset(0 0 0 ${cut}px)` : `inset(0 ${1080 - cut}px 0 0)`; })() } : {}) }}>{text(t)}</div>
        </div>
      ))}
    </div>
  );
  const word = t.w[0][0], g: React.CSSProperties = { backgroundImage: t.color, ...clip, padding: "0 .06em" };
  let style: React.CSSProperties = {};
  if (t.move === "dogus") { const a = interpolate(n, [0, 26], [0, 1], { ...c, easing: ease }); style = { opacity: a, filter: `blur(${(1 - a) * 18}px)`, transform: `scale(${1.14 - 0.14 * a})` }; }
  if (t.move === "yaz") { const a = interpolate(n, [0, 24], [0, 112], { ...c, easing: Easing.inOut(Easing.quad) }); style = { WebkitMaskImage: `linear-gradient(100deg,#000 ${a - 12}%,transparent ${a}%)`, maskImage: `linear-gradient(100deg,#000 ${a - 12}%,transparent ${a}%)` }; }
  if (t.move === "filiz") { const a = interpolate(n, [0, 32], [-15, 115], { ...c, easing: ease }); const r = interpolate(n, [0, 30], [70, 0], { ...c, easing: ease }); style = { WebkitMaskImage: `linear-gradient(0deg,#000 ${a}%,transparent ${a + 18}%)`, maskImage: `linear-gradient(0deg,#000 ${a}%,transparent ${a + 18}%)`, transform: `translateY(${r}px)` }; }
  return <div style={{ ...base, mixBlendMode: blend ? "difference" : "normal" }}><span style={{ display: "inline-block", ...style }}><span style={g}>{word}</span></span></div>;
};
export const K0016: React.FC<{ only?: string }> = ({ only }) => {
  const f = useCurrentFrame() + 260;
  const [ok, set] = useState(false);
  const [h] = useState(() => delayRender("font"));
  useEffect(() => { Promise.all([["ExtraBold", "800"], ["Medium", "500"]].map(([n, weight]) => new FontFace(F, `url(${staticFile(`Poppins-${n}.ttf`)})`, { weight }).load().then((x) => document.fonts.add(x)))).then(() => { set(true); continueRender(h); }); }, [h]);
  if (!ok) return null;
  const s = segs.find((q) => f >= q[1] && f < q[2])!, n = String(f - s[1] + 1).padStart(4, "0"), img = staticFile(`kare/${s[0]}/${n}.jpg`);
  const full: React.CSSProperties = { position: "absolute", width: 1080, height: 1920, left: 0, top: 0 };
  if (only === "maske") return <AbsoluteFill><Img src={staticFile(`maske/${s[0]}/${n}.png`)} style={full} /></AbsoluteFill>;
  if (only) return <AbsoluteFill><Img src={img} style={{ ...full, opacity: 0 }} /><Txt t={texts.find((t) => t.id === only)!} f={f} img={img} blend={false} /></AbsoluteFill>;
  const live = texts.filter((t) => f >= fr(t.w[0][1]) && f < Math.round(t.end * FPS)), back = live.filter((t) => t.kind === "arka");
  return (
    <AbsoluteFill style={{ isolation: "isolate" }}>
      <Img src={img} style={full} />
      {back.map((t) => <Txt key={t.id} t={t} f={f} img={img} blend />)}
      {back.length ? <Img src={staticFile(`maske/${s[0]}/${n}.png`)} style={full} /> : null}
      {live.filter((t) => t.kind !== "arka").map((t) => <Txt key={t.id} t={t} f={f} img={img} blend />)}
    </AbsoluteFill>
  );
};
