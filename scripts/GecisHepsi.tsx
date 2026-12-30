import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { erime, total } from "./matchcut";
const Kare: React.FC<{ f: number; d: string; ext: string; o?: number }> = ({ f, d, ext, o = 1 }) => {
  const k = total(f);
  return <Img src={staticFile(`${d}/${k.s.n}/${k.n}.${ext}`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: o, transformOrigin: "0 0", transform: `translate(${k.tx}px,${k.ty}px) scale(${k.z})` }} />;
};
export const MatchCut: React.FC<{ maske?: boolean }> = ({ maske }) => {
  const f = useCurrentFrame(), e = erime(f);
  if (maske) return <AbsoluteFill><Kare f={f} d="maske" ext="png" o={e ? 1 - e.o : 1} /></AbsoluteFill>;
  return <AbsoluteFill style={{ background: "#000" }}><Kare f={f} d="kare" ext="jpg" />{e ? <Kare f={e.f} d="kare" ext="jpg" o={e.o} /> : null}</AbsoluteFill>;
};
