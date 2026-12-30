import React, { useEffect, useState } from "react";
import { AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import facesJson from "./faces.json";
import { total } from "./matchcut";
// "bal ekleyin": BAL kafanın arkasında, bal gibi şeffaf sarı, yukarıdan aşağı akarak belirir. Kare = timeline karesi.
const F = "PoppinsReel", c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const, faces = facesJson as Record<string, { top: number[] }>;
export const balYer = { ust: [2309, 2371], bal: [2312, 2371], ekleyin: [2331, 2375] } as const;
const st: React.CSSProperties = { position: "absolute", left: 0, width: 1080, textAlign: "center", whiteSpace: "nowrap", lineHeight: 1.25, fontFamily: F };
const BOY = 300;
export const Bal: React.FC<{ only?: string; zemin?: boolean }> = ({ only, zemin }) => {
  const f = useCurrentFrame(), [ok, set] = useState(false), [h] = useState(() => delayRender("font"));
  useEffect(() => { Promise.all([["ExtraBold", "800"], ["Medium", "500"]].map(([n, weight]) => new FontFace(F, `url(${staticFile(`Poppins-${n}.ttf`)})`, { weight }).load().then((x) => document.fonts.add(x)))).then(() => { set(true); continueRender(h); }); }, [h]);
  if (!ok) return null;
  const k = total(f), kare = staticFile(`kare/${k.s.n}/${k.n}.jpg`), tr = `translate(${k.tx}px,${k.ty}px) scale(${k.z})`, full: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: tr };
  let tp = 0; for (let g = 2312; g < 2371; g++) { const q = total(g); tp += (faces[q.s.n].top[Number(q.n) - 1] * q.z + q.ty) / 59; }
  const y = tp + (0.08 - 0.975) * BOY, show = (id: keyof typeof balYer) => (!only || only === id) && f >= balYer[id][0] && f < balYer[id][1];
  const cik = (id: keyof typeof balYer) => interpolate(f, [balYer[id][1] - 8, balYer[id][1]], [0, 1], c);
  const gir = (a: number): React.CSSProperties => { const v = interpolate(f - a, [0, 14], [0, 1], { ...c, easing: Easing.out(Easing.cubic) }); return v >= 1 ? {} : { opacity: v, filter: `blur(${(1 - v) * 15}px)`, transform: `translateY(${(1 - v) * 30}px)` }; };
  const n = f - balYer.bal[0], ak = interpolate(n, [0, 22], [-25, 110], { ...c, easing: Easing.out(Easing.quad) }), pay = interpolate(n, [0, 59], [0, 26], c);
  const beyaz = (golge: string): React.CSSProperties => ({ ...st, fontWeight: 500, letterSpacing: "-.04em", color: "#fff", textShadow: golge });
  return (
    <AbsoluteFill style={{ isolation: "isolate" }}>
      <Img src={kare} style={{ ...full, opacity: zemin ? 1 : 0 }} />
      {show("bal") ? <div style={{ position: "absolute", inset: 0, opacity: 1 - cik("bal"), filter: "drop-shadow(0 2px 3px rgba(90,48,0,.55)) drop-shadow(0 8px 20px rgba(90,48,0,.3))" }}>
        <div style={{ position: "absolute", inset: 0, WebkitMaskImage: `linear-gradient(180deg,#000 ${y + BOY * 0.25 + (ak / 100) * BOY * 0.8}px,transparent ${y + BOY * 0.25 + ((ak + 22) / 100) * BOY * 0.8}px)` }}>
          <div style={{ ...st, top: 0, height: 1920, boxSizing: "border-box", paddingTop: y, fontWeight: 800, fontSize: BOY, letterSpacing: "-.045em", backgroundImage: `linear-gradient(${105 + pay}deg,#ffe100 28%,#ffc400 46%,#ff9d00 60%,#e87400 74%),url(${kare})`, backgroundSize: `auto, ${1080 * k.z}px ${1920 * k.z}px`, backgroundPosition: `0 0, ${k.tx}px ${k.ty}px`, backgroundBlendMode: "multiply", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "brightness(1.42) saturate(1.1)" }}>BAL</div>
        </div></div> : null}
      {zemin ? <Img src={staticFile(`maske/${k.s.n}/${k.n}.png`)} style={full} /> : null}
      {show("ust") ? <div style={{ ...beyaz("0 3px 10px rgba(0,0,0,.45),0 1px 3px rgba(0,0,0,.4)"), top: y + BOY * 0.27 - 78 * 1.08, fontSize: 78, opacity: 1 - cik("ust") }}><span style={{ display: "inline-block", ...gir(balYer.ust[0]) }}>3 katı kadar</span></div> : null}
      {show("ekleyin") ? <div style={{ ...beyaz("0 0 6px rgba(5,9,25,.7),0 3px 14px rgba(5,9,25,.75)"), top: 1190, fontSize: 110, opacity: 1 - cik("ekleyin") }}><span style={{ display: "inline-block", ...gir(balYer.ekleyin[0]) }}>ekleyin.</span></div> : null}
    </AbsoluteFill>
  );
};
