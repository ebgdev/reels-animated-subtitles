import React, { useEffect, useState } from "react";
import { AbsoluteFill, Img, continueRender, delayRender, staticFile } from "remotion";
// Son kare: gerçek kitap kapağı (yeniden çizilmedi) + kaynak satırı. Renkler kapaktan ölçüldü.
const F = "PoppinsReel";
export const Kaynak: React.FC = () => {
  const [ok, set] = useState(false), [h] = useState(() => delayRender("font"));
  useEffect(() => { Promise.all([["ExtraBold", "800"], ["Medium", "500"], ["SemiBold", "600"]].map(([n, weight]) => new FontFace(F, `url(${staticFile(`Poppins-${n}.ttf`)})`, { weight }).load().then((x) => document.fonts.add(x)))).then(() => { set(true); continueRender(h); }); }, [h]);
  if (!ok) return null;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(101deg,#3a0f3c 0 62%,#451548 62.1% 74%,#3a0f3c 74.1%)", fontFamily: F, color: "#fff", textAlign: "center" }}>
      <AbsoluteFill style={{ background: "radial-gradient(760px 820px at 540px 690px,rgba(214,176,112,.34),transparent 72%)" }} />
      <div style={{ position: "absolute", top: 262, width: 1080, fontSize: 60, fontWeight: 500, letterSpacing: "-.03em", color: "#e2bf86" }}>Kaynak</div>
      <Img src={staticFile("kitap_kapak.png")} style={{ position: "absolute", left: 540 - 261, top: 372, width: 522, borderRadius: 6, boxShadow: "0 40px 70px rgba(0,0,0,.5),0 6px 16px rgba(0,0,0,.4)" }} />
      <div style={{ position: "absolute", top: 1150, width: 1080, fontSize: 88, fontWeight: 800, letterSpacing: "-.03em", lineHeight: 1.1 }}>Karabâdîn-i A’zam</div>
      <div style={{ position: "absolute", top: 1270, width: 1080, fontSize: 52, fontWeight: 500, letterSpacing: "-.035em" }}>Muhammed A’zam Han Çeştî</div>
      <div style={{ position: "absolute", top: 1358, width: 1080, fontSize: 52, fontWeight: 600, letterSpacing: "-.03em", color: "#e2bf86" }}>sayfa 330</div>
    </AbsoluteFill>
  );
};
