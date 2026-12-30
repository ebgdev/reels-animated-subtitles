import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { total } from "./matchcut";
// Süzülen malzeme fotoğrafı: önde büyük, karşı tarafta uzakta ve bulanık bir eşi. Kare = timeline karesi.
const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const, FPS = 60000 / 1001;
export type Fo = { id: string; s: number; e: number; yan: "sol" | "sag"; boy: number };
export const fotolar: Fo[] = [
  { id: "sinameki", s: 19.9, e: 21.3, yan: "sol", boy: 440 }, { id: "topalak", s: 21.35, e: 22.42, yan: "sag", boy: 400 }, { id: "beyaz_biber", s: 22.44, e: 23.95, yan: "sol", boy: 440 },
  { id: "ak_gunluk", s: 23.98, e: 25.17, yan: "sag", boy: 380 }, { id: "safran", s: 25.2, e: 26.6, yan: "sol", boy: 440 }, { id: "od_agaci", s: 27.2, e: 28.55, yan: "sag", boy: 400 }, { id: "bal", s: 38.64, e: 39.56, yan: "sol", boy: 480 },
];
export const fa = (q: Fo) => Math.round(q.s * FPS) - 4, fb = (q: Fo) => Math.round(q.e * FPS);
const Parca: React.FC<{ q: Fo; f: number; x: number; y: number; boy: number; uzak?: boolean }> = ({ q, f, x, y, boy, uzak }) => {
  const n = f - fa(q) - (uzak ? 5 : 0), len = fb(q) - fa(q), left = fb(q) - f;
  if (n < 0) return null;
  const a = interpolate(n, [0, 26], [0, 1], { ...c, easing: Easing.out(Easing.back(1.25)) }), o = interpolate(n, [0, 9], [0, 1], c), e = interpolate(left, [1, 12], [1, 0], { ...c, easing: Easing.in(Easing.quad) });
  const yon = x < 540 ? -1 : 1, faz = uzak ? 1.7 : 0;
  const dy = Math.sin(n / 17 + faz) * (uzak ? 9 : 14) - (n / len) * 24, dx = Math.sin(n / 29 + faz) * 7, rot = yon * (1 - a) * 28 + Math.sin(n / 23 + faz) * 5;
  const blur = (uzak ? 4 : 0) + (1 - o) * 10 + e * 10;
  return <Img src={staticFile(`foto/${q.id}.png`)} style={{ position: "absolute", left: x - boy / 2, top: y - boy / 2, width: boy, height: boy, objectFit: "contain", opacity: o * (1 - e) * (uzak ? 0.85 : 1),
    transform: `translate(${dx + yon * (1 - a) * 90}px,${dy + (1 - a) * 170 - e * 60}px) rotate(${rot}deg) scale(${0.45 + 0.55 * a - 0.12 * e})`, filter: `blur(${blur}px) ${uzak ? "" : "drop-shadow(0 18px 22px rgba(30,18,6,.42))"}` }} />;
};
export const Foto: React.FC<{ only?: string; zemin?: boolean }> = ({ only, zemin }) => {
  const f = useCurrentFrame(), live = fotolar.filter((q) => (only ? q.id === only : true) && f >= fa(q) && f < fb(q));
  const k = total(f), t = zemin ? k : null;
  // kişi maskesi: fotoğraf kafanın ve omzun arkasından süzülür
  const kisi = `url(${staticFile(`maske/${k.s.n}/${k.n}.png`)})`;
  const ark: React.CSSProperties = { WebkitMaskImage: `linear-gradient(#000,#000), ${kisi}`, maskImage: `linear-gradient(#000,#000), ${kisi}`, maskSize: `100% 100%, ${1080 * k.z}px ${1920 * k.z}px`, maskPosition: `0 0, ${k.tx}px ${k.ty}px`, maskRepeat: "no-repeat", maskComposite: "exclude" };
  return (
    <AbsoluteFill>
      {t ? <Img src={staticFile(`kare/${t.s.n}/${t.n}.jpg`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${t.tx}px,${t.ty}px) scale(${t.z})` }} /> : null}
      {live.length ? <Img src={staticFile(`maske/${k.s.n}/${k.n}.png`)} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} /> : null}
      <AbsoluteFill style={live.length ? ark : undefined}>{live.map((q) => { const sol = q.yan === "sol"; return <React.Fragment key={q.id}><Parca q={q} f={f} uzak x={sol ? 850 : 150} y={sol ? 650 : 640} boy={170} /><Parca q={q} f={f} x={sol ? 215 : 815} y={sol ? 790 : 770} boy={q.boy} /></React.Fragment>; })}</AbsoluteFill>
    </AbsoluteFill>
  );
};
