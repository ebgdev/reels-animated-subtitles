import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Open3 } from "./Open3";
// 0012 -> 0016: yüz iki karede aynı yerde ve boyda, 6 karelik erime, sonra kamera yumuşakça kendi kadrajına açılır
const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const S0 = 1.27524, X0 = -161.94, Y0 = -91.5; // yüz eşleştirmesinden ölçüldü
export const Gecis: React.FC = () => {
  const n = useCurrentFrame(); // 0 = timeline 260
  const a = interpolate(n, [2, 40], [1, 0], { ...c, easing: Easing.inOut(Easing.cubic) });
  const o = interpolate(n, [-1, 6], [1, 0], c);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Img src={staticFile(`kare/02/${String(n + 1).padStart(4, "0")}.jpg`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${X0 * a}px,${Y0 * a}px) scale(${1 + (S0 - 1) * a})` }} />
      {o > 0 ? <AbsoluteFill style={{ opacity: o }}><Open3 at={259} /></AbsoluteFill> : null}
    </AbsoluteFill>
  );
};
