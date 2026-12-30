import React, { useEffect, useState } from "react";
import { AbsoluteFill, Img, continueRender, delayRender, staticFile } from "remotion";
const bg = staticFile("kare/02/0201.jpg");
const clip: React.CSSProperties = { WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };
// harfin içi: aynı görüntü, renklendirilip aydınlatılmış (arkası görünür)
const Glass: React.FC<{ t: string; y: number; size: number; tint: string; f: string }> = ({ t, y, size, tint, f }) => (
  <div style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 0 3px rgba(5,9,25,.55)) drop-shadow(0 4px 14px rgba(5,9,25,.6))" }}>
    <div style={{ position: "absolute", inset: 0, paddingTop: y, boxSizing: "border-box", textAlign: "center", fontWeight: 800, fontSize: size, lineHeight: 1.2, letterSpacing: "-.045em", backgroundImage: `linear-gradient(${tint},${tint}),url(${bg})`, backgroundSize: "1080px 1920px", filter: f, ...clip }}>{t}</div>
  </div>
);
export const Seffaf: React.FC = () => {
  const [ok, set] = useState(false);
  const [h] = useState(() => delayRender("font"));
  useEffect(() => { Promise.all([["ExtraBold", "800"], ["Medium", "500"]].map(([n, weight]) => new FontFace("PR", `url(${staticFile(`Poppins-${n}.ttf`)})`, { weight }).load().then((x) => document.fonts.add(x)))).then(() => { set(true); continueRender(h); }); }, [h]);
  if (!ok) return null;
  const panel = (n: string, kids: React.ReactNode) => (
    <div key={n} style={{ position: "relative", width: 864, height: 1016, overflow: "hidden", borderRadius: 18 }}>
      <div style={{ position: "absolute", width: 1080, height: 1920, transformOrigin: "0 0", transform: "scale(.8) translateY(-250px)", isolation: "isolate" }}>
        <Img src={bg} style={{ position: "absolute", width: 1080, height: 1920 }} />{kids}
      </div>
      <div style={{ position: "absolute", left: 22, top: 22, width: 76, height: 76, borderRadius: 42, background: "#fff", color: "#111", fontSize: 48, fontWeight: 800, lineHeight: "78px", textAlign: "center" }}>{n}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: "#111", flexDirection: "row", gap: 24, padding: 24, fontFamily: "PR" }}>
      {panel("1", <>
        <div style={{ position: "absolute", top: 352, width: 1080, textAlign: "center", fontWeight: 800, fontSize: 152, lineHeight: 1.2, letterSpacing: "-.055em", mixBlendMode: "difference" }}>
          <span style={{ backgroundImage: "linear-gradient(100deg,rgb(75,225,215),rgb(60,205,195) 40%,rgb(38,118,160) 75%,rgb(30,95,150))", ...clip, padding: "0 .06em" }}>TAZELEMEK</span></div>
        <Img src={staticFile("maske/02/0201.png")} style={{ position: "absolute", width: 1080, height: 1920 }} />
        <div style={{ position: "absolute", top: 284, width: 1080, textAlign: "center", fontWeight: 500, fontSize: 92, lineHeight: 1.2, letterSpacing: "-.04em", color: "#fff", textShadow: "0 3px 10px rgba(0,0,0,.45),0 1px 3px rgba(0,0,0,.4)" }}>zihni</div>
      </>)}
      {panel("2", <><Glass t="zihni" y={1235} size={96} tint="rgba(255,236,200,.62)" f="brightness(1.4)" /><Glass t="tazelemek" y={1325} size={126} tint="rgba(255,176,40,.6)" f="brightness(1.4) saturate(1.25)" /></>)}
      {panel("3", <><Glass t="zihni" y={1235} size={96} tint="rgba(235,250,255,.55)" f="brightness(1.45)" /><Glass t="tazelemek" y={1325} size={126} tint="rgba(150,235,255,.52)" f="brightness(1.5)" /></>)}
    </AbsoluteFill>
  );
};
