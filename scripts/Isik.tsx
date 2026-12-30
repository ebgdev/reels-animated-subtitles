import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { total } from "./matchcut";
// "bir kısmı sabah, bir kısmı akşam": sabahta duvara pencereden güneş vurur, akşamda aynı pencere ay ışığına döner. Kare = timeline karesi.
export const GUN = 2936, GECE = 3006, BIT = 3078, SONU = 3094;
const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const, io = Easing.inOut(Easing.cubic);
const Pencere: React.FC<{ renk: string; x: number; y: number; egim: number; bulanik: number; f: number; yaprak: number }> = ({ renk, x, y, egim, bulanik, f, yaprak }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, filter: `blur(${bulanik}px)` }}>
    <defs><mask id={`m${renk.slice(1)}`}><rect width="1080" height="1920" fill="#fff" />
      <g transform={`rotate(${Math.sin(f / 26) * 1.6} 1080 120)`} fill="#000" opacity={yaprak}>
        {[[985, 140, 18], [1010, 300, -78], [880, 185, 14], [915, 355, -82], [775, 235, 8], [815, 400, -86], [670, 350, -28]].map(([a, b, r], i) => <ellipse key={i} cx={a} cy={b} rx={84} ry={31} transform={`rotate(${r + Math.sin(f / 19 + i) * 3} ${a} ${b})`} />)}
        <path d="M1100 150 Q900 250 700 335" stroke="#000" strokeWidth="9" fill="none" /></g></mask></defs>
    <g mask={`url(#m${renk.slice(1)})`}><g transform={`translate(${x} ${y}) skewY(${egim}) skewX(-9)`} fill={renk}>
      {[0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => <rect key={`${i}${j}`} x={i * 318} y={j * 330} width={292} height={304} />))}</g></g>
  </svg>
);
export const Isik: React.FC = () => {
  const f = useCurrentFrame(), k = total(f), tr: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${k.tx}px,${k.ty}px) scale(${k.z})` };
  const kare = staticFile(`kare/${k.s.n}/${k.n}.jpg`), m = `url(${staticFile(`maske/${k.s.n}/${k.n}.png`)})`;
  const kisi: React.CSSProperties = { maskImage: m, maskSize: `${1080 * k.z}px ${1920 * k.z}px`, maskPosition: `${k.tx}px ${k.ty}px`, maskRepeat: "no-repeat" };
  const o = Math.min(interpolate(f, [GUN, GUN + 18], [0, 1], { ...c, easing: io }), interpolate(f, [BIT, SONU], [1, 0], { ...c, easing: io })), g = interpolate(f, [GECE - 12, GECE + 14], [0, 1], { ...c, easing: io }); // g: 0 sabah, 1 gece
  const kay = interpolate(f, [GUN, BIT], [0, 1], c), top = <Img src={staticFile(`maske/${k.s.n}/${k.n}.png`)} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />;
  const kat = (gece: boolean) => (
    <AbsoluteFill style={{ isolation: "isolate" }}>
      <Img src={kare} style={{ ...tr, filter: gece ? "brightness(.4) saturate(.6) contrast(1.05)" : "brightness(.92) saturate(.98) contrast(1.06)" }} />
      <AbsoluteFill style={{ mixBlendMode: gece ? "soft-light" : "soft-light", background: gece ? "rgb(18,44,130)" : "linear-gradient(115deg,rgba(255,160,70,.7),rgba(255,200,150,.42) 60%,rgba(190,140,90,.4))" }} />
      {gece ? <AbsoluteFill style={{ mixBlendMode: "screen", background: "rgb(6,14,44)" }} /> : null}
      <AbsoluteFill style={{ mixBlendMode: gece ? "screen" : "overlay", opacity: gece ? 0.42 : 0.95 }}><Pencere renk={gece ? "#7fa6ff" : "#ffd9a6"} x={gece ? 60 + 40 * kay : 20 + 70 * kay} y={gece ? 40 : 60} egim={gece ? 9 : 12} bulanik={gece ? 13 : 8} f={f} yaprak={gece ? 0.75 : 0.8} /></AbsoluteFill>
      {gece ? null : <AbsoluteFill style={{ mixBlendMode: "screen", background: "radial-gradient(1100px 1000px at -6% 4%,rgba(255,214,130,.62),rgba(255,170,70,.18) 50%,transparent 75%)" }} />}
      <AbsoluteFill style={{ ...kisi, isolation: "isolate" }}>
        <Img src={kare} style={{ ...tr, filter: gece ? "brightness(.78) saturate(.78) contrast(1.06)" : "brightness(1.05) saturate(1.1) contrast(1.03)" }} />
        <AbsoluteFill style={{ mixBlendMode: "soft-light", background: gece ? "linear-gradient(100deg,rgba(70,120,255,.75),rgba(20,40,120,.8) 60%,rgba(10,16,60,.9))" : "linear-gradient(100deg,rgba(255,196,100,.85),rgba(255,190,110,.35) 50%,rgba(120,70,40,.4))" }} />
      </AbsoluteFill>
      {gece ? <AbsoluteFill style={{ background: "radial-gradient(900px 1200px at 50% 45%,transparent 55%,rgba(2,5,22,.55))" }} /> : null}
    </AbsoluteFill>
  );
  return <AbsoluteFill style={{ opacity: o }}>{top}{g < 1 ? kat(false) : null}{g > 0 ? <AbsoluteFill style={{ opacity: g }}>{kat(true)}</AbsoluteFill> : null}</AbsoluteFill>;
};
