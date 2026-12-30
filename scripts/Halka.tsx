import React, { useEffect, useState } from "react";
import { AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import facesJson from "./faces.json";
import { total } from "./matchcut";
// Süreç ve ara halkası (onaylandı): üç yay = üç 40 gün, iki boşluk = iki ara
const F = "PoppinsReel", faces = facesJson as Record<string, { top: number[] }>;
const SUREC = ["#101a4d", "#1c2f86", "#2f4fc0", "#a9c0ff"], ARA = ["#00545c", "#007f86", "#12a9a6", "#a8f3ea"];
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const, yum = { ...c, easing: Easing.inOut(Easing.cubic) }, cik = { ...c, easing: Easing.out(Easing.cubic) };
const BOS = 20, YAY = 120 - BOS;
const nok = (d: number, r: number) => [120 + r * Math.sin((d * Math.PI) / 180), 120 - r * Math.cos((d * Math.PI) / 180)];
const yay = (a: number, b: number, r = 92) => { const [x, y] = nok(a, r), [X, Y] = nok(b, r); return `M${x} ${y}A${r} ${r} 0 0 1 ${X} ${Y}`; };
type Kelime = { t: string; boy: number; kay: number; ref: number; a: number; b: number; ara?: boolean };
export const KELIME: Record<string, Kelime> = {
  "40_1": { t: "40 GÜN", boy: 250, kay: 0.08, ref: 3160, a: 3124, b: 3194 },
  ara: { t: "ARA", boy: 330, kay: -0.02, ref: 3315, a: 3268, b: 3342, ara: true },
  "40_2": { t: "40 GÜN", boy: 250, kay: 0.08, ref: 3414, a: 3386, b: 3443 },
  "40_3": { t: "40 GÜN", boy: 250, kay: 0.08, ref: 3560, a: 3540, b: 3583 },
  "120": { t: "120 GÜN", boy: 218, kay: 0.08, ref: 3750, a: 3713, b: 3814 },
};
type Soz = { a: number; b: number; k: string; x: number; boy: number; ust: number; w: [string, number, boolean?][]; alt?: boolean };
export const SOZ: Record<string, Soz> = {
  suresi: { a: 3083, b: 3194, k: "40_1", x: 175, boy: 84, ust: 92, w: [["Süresi", 3083], ["de", 3115]] },
  yenilir: { a: 3156, b: 3194, k: "40_1", x: 0, boy: 104, ust: 0, alt: true, w: [["yenilir.", 3156]] },
  hafta_1: { a: 3194, b: 3342, k: "ara", x: 235, boy: 82, ust: 92, w: [["1", 3194], ["hafta", 3216], ["10", 3239, true], ["gün", 3257, true]] },
  veriyorsunuz: { a: 3282, b: 3342, k: "ara", x: 0, boy: 96, ust: 0, alt: true, w: [["veriyorsunuz.", 3282]] },
  tekrardan_1: { a: 3344, b: 3443, k: "40_2", x: 175, boy: 84, ust: 92, w: [["Tekrardan", 3344]] },
  hafta_2: { a: 3443, b: 3513, k: "40_3", x: 175, boy: 84, ust: 92, w: [["1", 3443], ["hafta", 3458], ["10", 3479, true], ["gün,", 3489, true]] },
  tekrardan_2: { a: 3513, b: 3583, k: "40_3", x: 175, boy: 84, ust: 92, w: [["tekrardan", 3513]] },
  toplam: { a: 3583, b: 3814, k: "120", x: 165, boy: 72, ust: 112, w: [["Yani", 3583], ["yediğiniz", 3626], ["toplam", 3672, true]] },
  oluyor: { a: 3761, b: 3814, k: "120", x: 0, boy: 104, ust: 0, alt: true, w: [["oluyor.", 3761]] },
};
export const HALKA = { a: 3124, b: 3814 };
const yer = (q: Kelime) => { const k = total(q.ref); return faces[k.s.n].top[Number(k.n) - 1] * k.z + k.ty + (q.kay - 0.975) * q.boy; };
const son = (f: number, b: number) => interpolate(f, [b - 5, b], [1, 0], c);
const Cizim: React.FC<{ f: number }> = ({ f }) => {
  const dol = [[3124, 3156], [3386, 3414], [3540, 3566]].map((q) => interpolate(f, q, [0, 1], yum));
  const ara = f >= 3268 && f < 3386 ? 1 : f >= 3443 && f < 3540 ? 2 : 0, bas = ara === 1 ? 3268 : ara === 2 ? 3443 : f >= 3713 ? 3713 : f >= 3540 ? 3540 : f >= 3386 ? 3386 : 3124;
  const o = interpolate(f, [bas - 1, bas + 6], [0, 1], c), g = interpolate(f, [bas - 1, bas + 9], [0.86, 1], cik), yuzyirmi = f >= 3713;
  const boya = (n: string, q: string[]) => <linearGradient id={n} gradientUnits="userSpaceOnUse" x1="20" y1="20" x2="220" y2="200"><stop offset="0" stopColor={q[0]} /><stop offset=".48" stopColor={q[1]} /><stop offset=".6" stopColor={q[2]} /><stop offset=".605" stopColor={q[3]} /><stop offset=".72" stopColor={q[3]} /><stop offset=".725" stopColor={q[2]} /><stop offset="1" stopColor={q[1]} /></linearGradient>;
  const [x, y] = nok(ara * 120, 92);
  return <svg width={262} height={262} viewBox="0 0 240 240" style={{ overflow: "visible" }}><defs>{boya("hs", SUREC)}{boya("ha", ARA)}</defs>
    {[0, 1, 2].map((i) => <React.Fragment key={i}><path d={yay(i * 120 + BOS / 2, i * 120 + BOS / 2 + YAY)} fill="none" stroke="rgba(255,255,255,.55)" strokeWidth={26} />{dol[i] > 0.01 ? <path d={yay(i * 120 + BOS / 2, i * 120 + BOS / 2 + YAY * dol[i])} fill="none" stroke="url(#hs)" strokeWidth={26} /> : null}</React.Fragment>)}
    {ara ? <circle cx={x} cy={y} r={15 * g} opacity={o} fill={ARA[2]} stroke="#fff" strokeWidth={5} /> : null}
    <g opacity={o} transform={`translate(120 120) scale(${g}) translate(-120 -120)`}>{ara ? <g fill="url(#ha)"><rect x={89} y={84} width={23} height={72} rx={5} /><rect x={128} y={84} width={23} height={72} rx={5} /></g>
      : <g fill={SUREC[1]} fontFamily={F} textAnchor="middle"><text x={118} y={133} fontSize={yuzyirmi ? 60 : 72} fontWeight={800} letterSpacing="-4">{yuzyirmi ? "120" : "40"}</text><text x={120} y={160} fontSize={28} fontWeight={500} letterSpacing="-1">gün</text></g>}</g></svg>;
};
/** kişinin arkasında: maskesi kadar oyulur, ayrı kişi klibi gerekmez */
const Arkada: React.FC<{ k: ReturnType<typeof total>; children: React.ReactNode }> = ({ k, children }) => {
  const m = staticFile(`maske/${k.s.n}/${k.n}.png`), b = `${1080 * k.z}px ${1920 * k.z}px`, p = `${k.tx}px ${k.ty}px`;
  return <><Img src={m} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} /><AbsoluteFill style={{ maskImage: `linear-gradient(#000,#000),url(${m})`, maskSize: `100% 100%,${b}`, maskPosition: `0 0,${p}`, maskRepeat: "no-repeat", maskComposite: "exclude" }}>{children}</AbsoluteFill></>;
};
export const HalkaSahne: React.FC<{ only?: string; zemin?: boolean }> = ({ only, zemin }) => {
  const f = useCurrentFrame(), [ok, set] = useState(false), [h] = useState(() => delayRender("font"));
  useEffect(() => { Promise.all([["ExtraBold", "800"], ["Medium", "500"]].map(([n, weight]) => new FontFace(F, `url(${staticFile(`Poppins-${n}.ttf`)})`, { weight }).load().then((x) => document.fonts.add(x)))).then(() => { set(true); continueRender(h); }); }, [h]);
  if (!ok) return null;
  const k = total(f), e = 255 / 78, kes = -118 / 78, var_ = (id: string, a: number, b: number) => f >= a && f < b && (!only || only === id);
  return <AbsoluteFill>
    {zemin ? <Img src={staticFile(`kare/${k.s.n}/${k.n}.jpg`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${k.tx}px,${k.ty}px) scale(${k.z})` }} /> : null}
    {Object.entries(KELIME).filter(([id, q]) => var_("k_" + id, q.a, q.b)).map(([id, q]) => { const ton = (q.ara ? ARA : SUREC).map(rgb), kare = staticFile(`bulanik/${k.s.n}/${k.n}.jpg`); return (
      <AbsoluteFill key={id} style={{ opacity: interpolate(f, [q.a - 1, q.a + 5], [0, 1], c) * son(f, q.b) }}>
        <svg width="0" height="0" style={{ position: "absolute" }}><filter id={"t" + id} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0 0.3 0.59 0.11 0 0 0.3 0.59 0.11 0 0 0 0 0 1 0" />
          <feComponentTransfer><feFuncR type="linear" slope={e} intercept={kes} /><feFuncG type="linear" slope={e} intercept={kes} /><feFuncB type="linear" slope={e} intercept={kes} /></feComponentTransfer>
          <feComponentTransfer>{[0, 1, 2].map((i) => React.createElement(["feFuncR", "feFuncG", "feFuncB"][i], { key: i, type: "table", tableValues: ton.map((t) => t[i]).join(" ") }))}</feComponentTransfer></filter></svg>
        <Img src={kare} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
        <Arkada k={k}><div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, boxSizing: "border-box", paddingTop: yer(q), textAlign: "center", whiteSpace: "nowrap", lineHeight: 1.25, fontFamily: F, fontWeight: 800, fontSize: q.boy, letterSpacing: "-.05em", backgroundImage: `linear-gradient(101deg,transparent 54%,rgba(255,255,255,.42) 54.7%,rgba(255,255,255,.34) 63%,transparent 63.8%),url(${kare})`, backgroundSize: `auto,${1080 * k.z}px ${1920 * k.z}px`, backgroundPosition: `0 0,${k.tx}px ${k.ty}px`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: `url(#t${id})` }}>{q.t}</div></Arkada>
      </AbsoluteFill>); })}
    {var_("halka", HALKA.a, HALKA.b) ? <Arkada k={k}><div style={{ position: "absolute", left: 782, top: 640, opacity: interpolate(f, [3123, 3131], [0, 1], c) * son(f, HALKA.b), transform: `scale(${interpolate(f, [3123, 3135], [0.88, 1], cik)})`, filter: "drop-shadow(0 6px 14px rgba(40,26,10,.28))" }}><Cizim f={f} /></div></Arkada> : null}
    {Object.entries(SOZ).filter(([id, q]) => var_("s_" + id, q.a, q.b)).map(([id, q]) => { const w = KELIME[q.k]; return (
      <div key={id} style={{ position: "absolute", left: q.x, width: q.alt ? 1080 : undefined, textAlign: q.alt ? "center" : "left", top: q.alt ? 1200 : yer(w) + w.boy * 0.28 - q.ust, fontSize: q.boy, fontFamily: F, fontWeight: 500, lineHeight: 1.25, letterSpacing: "-.05em", color: "#fff", whiteSpace: "pre", textShadow: "0 3px 10px rgba(0,0,0,.42)", opacity: son(f, q.b) }}>
        {q.w.map(([t, a, kalin], i) => <span key={i} style={{ fontWeight: kalin ? 800 : 500, opacity: interpolate(f, [a - 1, a + 5], [0, 1], c) }}>{(i ? " " : "") + t}</span>)}</div>); })}
  </AbsoluteFill>;
};
