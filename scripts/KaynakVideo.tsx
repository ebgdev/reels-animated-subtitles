import React, { useEffect, useState } from "react";
import { AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame } from "remotion";
// Son sahne: gerçek kitap kapağı üç boyutlu gelir, ışık geçer, yazılar açılır, sayfa 330'a sayar. 0-10. kare çapraz geçiş.
export const SURE = 200;
const F = "PoppinsReel", c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const, cik = Easing.bezier(0.16, 1, 0.3, 1), ALTIN = "#e2bf86", W = 522, H = Math.round((522 * 609) / 435), D = 58;
const ip = (f: number, a: number, b: number, x: number, y: number, e: (n: number) => number = cik) => interpolate(f, [a, b], [x, y], { ...c, easing: e });
const Satir: React.FC<{ f: number; a: number; t: string; stil: React.CSSProperties }> = ({ f, a, t, stil }) => (
  <div style={{ position: "absolute", width: 1080, whiteSpace: "pre", ...stil }}>{Array.from(t).map((h, i) => {
    const q = a + i * 1.1; return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: ip(f, q, q + 9, 0, 1), transform: `translateY(${ip(f, q, q + 24, 0.55, 0)}em) rotate(${ip(f, q, q + 24, 5, 0)}deg)`, filter: `blur(${ip(f, q, q + 12, 9, 0)}px)` }}>{h}</span>; })}</div>
);
export const KaynakVideo: React.FC = () => {
  const f = useCurrentFrame(), [ok, set] = useState(false), [h] = useState(() => delayRender("font"));
  useEffect(() => { Promise.all([["ExtraBold", "800"], ["Medium", "500"], ["SemiBold", "600"]].map(([n, weight]) => new FontFace(F, `url(${staticFile(`Poppins-${n}.ttf`)})`, { weight }).load().then((x) => document.fonts.add(x)))).then(() => { set(true); continueRender(h); }); }, [h]);
  if (!ok) return null;
  // çapraz geçiş: mor panel soldan, önünde ince altın şerit
  const w = ip(f, -1, 10, -420, 1560, Easing.inOut(Easing.quad)), kes = (x: number) => `polygon(-500px 0,${x}px 0,${x - 373}px 1920px,-900px 1920px)`;
  const ot = Easing.bezier(0.2, 0.75, 0.25, 1), don = ip(f, 4, 84, -78, 27, ot) + interpolate(f, [84, SURE], [0, -13], { ...c, easing: Easing.inOut(Easing.sin) }), eg = ip(f, 4, 84, 20, 5, ot), y = ip(f, 4, 58, 1150, 0, ot), z = ip(f, 4, 84, 1.45, 1, ot) * interpolate(f, [84, SURE], [1, 1.04], c);
  const isik = interpolate(f, [66, 108], [-70, 170], { ...c, easing: Easing.inOut(Easing.quad) }), parla = interpolate(f, [88, 128], [-30, 130], { ...c, easing: Easing.inOut(Easing.quad) }), sayfa = Math.round(ip(f, 74, 122, 1, 330, Easing.out(Easing.cubic)));
  const yuz: React.CSSProperties = { position: "absolute", backfaceVisibility: "hidden" };
  return (
    <AbsoluteFill style={{ fontFamily: F, color: "#fff", textAlign: "center" }}>
      <AbsoluteFill style={{ background: ALTIN, clipPath: kes(w + 46) }} />
      <AbsoluteFill style={{ background: "#3a0f3c", clipPath: kes(w), overflow: "hidden" }}>
        <AbsoluteFill style={{ background: "linear-gradient(101deg,transparent 0 62%,#4c1950 62.1% 74%,transparent 74.1%)", transform: `translateX(${interpolate(f, [0, SURE], [170, -190], c)}px) scaleX(1.5)` }} />
        <AbsoluteFill style={{ opacity: ip(f, 14, 60, 0, 1), background: `radial-gradient(${760 + 40 * Math.sin(f / 26)}px 820px at 540px 690px,rgba(214,176,112,.36),transparent 72%)` }} />
        {Array.from({ length: 26 }, (_, i) => { const r = (k: string) => random(k + i), b = 3 + r("b") * 8, v = 0.35 + r("v") * 1.1; return <div key={i} style={{ position: "absolute", left: r("x") * 1080 + 18 * Math.sin(f / 30 + i), top: ((r("y") * 1920 - f * v + 1920) % 1920), width: b, height: b, borderRadius: "50%", background: "#f3d9a4", opacity: ip(f, 12, 50, 0, 0.12 + r("o") * 0.4), filter: `blur(${b > 7 ? 3 : 0.8}px)` }} />; })}
        <Satir f={f} a={34} t="Kaynak" stil={{ top: 238, fontSize: 60, fontWeight: 500, letterSpacing: "-.03em", color: ALTIN }} />
        <AbsoluteFill style={{ perspective: 1700, perspectiveOrigin: "540px 740px" }}>
          <div style={{ position: "absolute", left: 540 - W / 2 - 10, top: 372 + H - 10, width: W + 20, height: 60, borderRadius: "50%", background: "rgba(12,0,14,.75)", filter: "blur(26px)", opacity: ip(f, 24, 58, 0, 1), transform: `translateX(${-don}px)` }} />
          <div style={{ position: "absolute", left: 540 - W / 2, top: 362, width: W, height: H, transformStyle: "preserve-3d", transform: `translateY(${y}px) scale(${z}) rotateX(${eg}deg) rotateY(${don}deg)` }}>
            <div style={{ ...yuz, width: W, height: H, transform: `translateZ(${D / 2}px)`, borderRadius: 4, overflow: "hidden" }}>
              <Img src={staticFile("kitap_kapak.png")} style={{ width: W, height: H, display: "block" }} />
              <AbsoluteFill style={{ background: "linear-gradient(270deg,rgba(0,0,0,.28),rgba(255,255,255,.12) 2.5%,rgba(0,0,0,.12) 5%,transparent 8%)" }} />
              <AbsoluteFill style={{ background: `linear-gradient(105deg,transparent ${isik - 24}%,rgba(255,246,222,.5) ${isik - 6}%,rgba(255,246,222,.62) ${isik}%,transparent ${isik + 14}%)`, mixBlendMode: "screen" }} />
            </div>
            <div style={{ ...yuz, left: (W - D) / 2, top: 5, width: D, height: H - 10, transform: `rotateY(-90deg) translateZ(${W / 2 - 5}px)`, background: "repeating-linear-gradient(90deg,#efe3c8 0 2px,#cdbb95 2px 3px)", boxShadow: "inset 0 0 14px rgba(60,30,10,.45)" }} />
            <div style={{ ...yuz, left: (W - D) / 2, top: 0, width: D, height: H, transform: `rotateY(90deg) translateZ(${W / 2}px)`, background: "linear-gradient(90deg,#32083a,#5a1660 45%,#2c0632)" }} />
            <div style={{ ...yuz, left: 5, top: (H - D) / 2, width: W - 10, height: D, transform: `rotateX(90deg) translateZ(${H / 2 - 5}px)`, background: "repeating-linear-gradient(0deg,#e8dabb 0 2px,#c4b08a 2px 3px)" }} />
          </div>
        </AbsoluteFill>
        <Satir f={f} a={50} t="Karabâdîn-i A’zam" stil={{ top: 1158, fontSize: 88, fontWeight: 800, letterSpacing: "-.03em", lineHeight: 1.15 }} />
        <div style={{ position: "absolute", top: 1158, width: 1080, fontSize: 88, fontWeight: 800, letterSpacing: "-.03em", lineHeight: 1.15, whiteSpace: "pre", opacity: f > 87 && f < 129 ? 1 : 0, color: "transparent", backgroundImage: `linear-gradient(101deg,transparent ${parla - 9}%,${ALTIN} ${parla - 8.5}%,${ALTIN} ${parla}%,transparent ${parla + 0.5}%)`, WebkitBackgroundClip: "text", backgroundClip: "text" }}>{Array.from("Karabâdîn-i A’zam").map((q, i) => <span key={i} style={{ display: "inline-block", whiteSpace: "pre" }}>{q}</span>)}</div>
        <Satir f={f} a={66} t="Muhammed A’zam Han Çeştî" stil={{ top: 1284, fontSize: 52, fontWeight: 500, letterSpacing: "-.03em" }} />
        <div style={{ position: "absolute", top: 1372, width: 1080, fontSize: 52, fontWeight: 600, letterSpacing: "-.02em", color: ALTIN, opacity: ip(f, 72, 82, 0, 1), transform: `scale(${interpolate(f, [118, 124, 134], [1, 1.09, 1], c)})`, fontVariantNumeric: "tabular-nums" }}>sayfa {sayfa}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
