import React, { useEffect, useState } from "react";
import { AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import face from "./face.json";

const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.out(Easing.cubic);
const F = "PoppinsReel";
export const CLEAR = 122; // 2.04 sn: görüntü ve ses netleşir
const SORUN = 187, SENDE = 206, DEGIL = 229;

// only: tek bir parçayı ayrı klip olarak verir (picture | cutout | kelime adı); boşsa hepsi birlikte
type W = { t: string; at: number; end?: number; y: number; size: number; diff?: boolean; x?: number };
export const words: Record<string, W> = {
  dusuncelerin: { t: "Düşüncelerin", at: -12, end: 184, y: 332, size: 92 },
  bulaniklastiysa: { t: "bulanıklaştıysa", at: 66, end: 184, y: 428, size: 103, diff: true },
  sorun: { t: "sorun", at: SORUN, y: 276, size: 92, x: -190 },
  sende: { t: "SENDE", at: SENDE, y: 316, size: 254, diff: true },
  degil: { t: "değil.", at: DEGIL, y: 1172, size: 215, diff: true },
};
export const Open3: React.FC<{ only?: string; at?: number }> = ({ only, at }) => {
  const cur = useCurrentFrame(), f = at ?? cur;
  const { fps } = useVideoConfig();
  const [ready, set] = useState(false);
  const [h] = useState(() => delayRender("font"));
  useEffect(() => {
    Promise.all([["ExtraBold", "800"], ["Medium", "500"]].map(([n, weight]) => new FontFace(F, `url(${staticFile(`Poppins-${n}.ttf`)})`, { weight }).load().then((x) => document.fonts.add(x))))
      .then(() => { set(true); continueRender(h); });
  }, [h]);
  if (!ready) return null;
  const i = Math.min(f, 259);
  const n = String(i + 1).padStart(4, "0");
  const p = (at: number) => spring({ frame: f - at, fps, config: { damping: 18, stiffness: 240, mass: 0.6 } });
  const zoom = interpolate(f, [0, 260], [1.14, 1.18]) + 0.04 * p(CLEAR) + 0.06 * p(SENDE);
  const tx = Math.min(0, Math.max(1080 - 1080 * zoom, 540 - face.x[i] * zoom));
  const ty = Math.min(0, Math.max(1920 - 1920 * zoom, 885 - face.y[i] * zoom));
  // yüz ilk saniyede seçilir, "bulanık"ta zirve, 2.04 sn'de net
  const blur = interpolate(f, [0, 66, 84, CLEAR - 4, CLEAR + 5], [6, 5, 13, 11, 0], c);
  const split = interpolate(f, [0, 66, 84, CLEAR - 4, CLEAR + 5], [16, 14, 34, 30, 0], c) * (1 + 0.25 * Math.sin(f / 9));
  const sat = interpolate(f, [CLEAR - 4, CLEAR + 5], [0.65, 1.05], c);
  const layer = (ext: "jpg" | "png") => (
    <AbsoluteFill style={{ filter: `blur(${blur}px) saturate(${sat})` }}>
      {[-1, 1].map((d) => (split < 0.5 && d > 0 ? null : (
        <Img key={d} src={staticFile(`acilis/${n}.${ext}`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0",
          transform: `translate(${tx + d * split}px,${ty + d * split * 0.2}px) scale(${zoom})`, opacity: d > 0 ? 0.5 : 1 }} />
      )))}
    </AbsoluteFill>
  );
  // referans: bulanıktan yumuşak giriş, sıkı harf aralığı, görüntünün tersini alan renk
  const word = (id: string) => {
    const o = words[id], t = o.t;
    const a = interpolate(f - o.at, [0, 15], [0, 1], { ...c, easing: out });
    const e = o.end ? interpolate(f, [o.end - 9, o.end], [0, 1], c) : 0;
    if (f < o.at || e >= 1) return null;
    const pos = (f * 1.1) % 200;
    return (
      <div key={t} style={{ position: "absolute", left: 0, width: 1080, top: o.y, textAlign: "center", whiteSpace: "nowrap", lineHeight: 1.25, fontFamily: F, fontSize: o.size,
        fontWeight: o.diff ? 800 : 500, letterSpacing: o.diff ? "-0.055em" : "-0.04em", opacity: a * (1 - e), filter: `blur(${(1 - a) * 16 + e * 12}px)`,
        transform: `translate(${o.x ?? 0}px,${(1 - a) * 34 - e * 14}px) scale(${1 + (f - o.at) * 0.0003})`, mixBlendMode: o.diff && !only ? "difference" : "normal" }}>
        <span style={o.diff
          ? { backgroundImage: "linear-gradient(100deg,#c4ffff 0%,#ffffff 30%,#ffd2ff 60%,#ffffff 80%,#c4ffff 100%)", backgroundSize: "200% 100%", backgroundPosition: `${pos}% 0`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", padding: "0 .06em" }
          : { color: "#fff", textShadow: "0 3px 10px rgba(0,0,0,.45), 0 1px 3px rgba(0,0,0,.4)" }}>{t}</span>
      </div>
    );
  };
  if (only === "picture") return <AbsoluteFill style={{ background: "#000" }}>{layer("jpg")}</AbsoluteFill>;
  if (only === "cutout") return <AbsoluteFill>{layer("png")}</AbsoluteFill>;
  if (only) return <AbsoluteFill>{word(only)}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{ background: "#000", isolation: "isolate" }}>
      {layer("jpg")}
      {word("bulaniklastiysa")}
      {word("sende")}
      {layer("png")}
      {word("dusuncelerin")}
      {word("sorun")}
      {word("degil")}
    </AbsoluteFill>
  );
};
