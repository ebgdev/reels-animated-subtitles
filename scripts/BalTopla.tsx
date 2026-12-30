import React, { useEffect, useState } from "react";
import { AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { total } from "./matchcut";
import { mlz } from "./Topla";
// "bal ekleyin": altı malzeme aşağıda dizilir, bal kaşığı ortalarına düşer, hepsi sallanıp yana açılır. Kare = timeline karesi.
const F = "PoppinsReel", c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const BAS = 2312, SON = 2371; const UC = 12, SU = 20, IN = BAS + UC + SU, Y = 1468;
const golge = "drop-shadow(0 10px 12px rgba(4,8,22,.5))";
const yay = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-t / 7) * (Math.cos(t / 4) + 0.55 * Math.sin(t / 4)));
export const BalTopla: React.FC<{ only?: string; zemin?: boolean }> = ({ only, zemin }) => {
  const f = useCurrentFrame(), [ok, set] = useState(false), [h] = useState(() => delayRender("font"));
  useEffect(() => { new FontFace(F, `url(${staticFile("Poppins-SemiBold.ttf")})`, { weight: "600" }).load().then((x) => { document.fonts.add(x); set(true); continueRender(h); }); }, [h]);
  if (!ok) return null;
  const k = total(f), n = f - BAS, t = f - IN, cik = interpolate(f, [SON - 8, SON], [1, 0], c), acik = f >= BAS && f < SON;
  const kisi = `url(${staticFile(`maske/${k.s.n}/${k.n}.png`)})`;
  const ark: React.CSSProperties = { maskImage: `linear-gradient(#000,#000), ${kisi}`, maskSize: `100% 100%, ${1080 * k.z}px ${1920 * k.z}px`, maskPosition: `0 0, ${k.tx}px ${k.ty}px`, maskRepeat: "no-repeat", maskComposite: "exclude" };
  const a = interpolate(n, [0, 14], [0, 1], { ...c, easing: Easing.out(Easing.back(1.25)) }), o = interpolate(n, [0, 7], [0, 1], c), u = interpolate(n, [UC, UC + SU], [0, 1], c);
  const dis = Easing.out(Easing.quad)(interpolate(u, [0, 0.4], [0, 1], c)), yat = Easing.in(Easing.cubic)(interpolate(u, [0.45, 1], [0, 1], c)), dus = Easing.in(Easing.quad)(u), e = t < 0 ? 0 : Math.exp(-t / 12), w = Math.sin(t / 2.7);
  const fx = 200 - (1 - a) * 90, x1 = fx + (125 - fx) * dis, x = x1 + (540 - x1) * yat, y = 800 + (1 - a) * 150 + (Y - 20 - 800) * dus - e * Math.abs(Math.sin(t / 5.4)) * 26;
  const boy = 430 * (0.45 + 0.55 * a) * (1 - dis) + 215 * dis, r = (1 - a) * -26 + 22 * Math.sin(Math.PI * u) + e * w * 14, q = e * Math.cos(t / 2.7) * 0.18, on = interpolate(u, [0.36, 0.5], [0, 1], c), et = interpolate(t, [0, 9], [0, 1], c);
  const im = (op: number) => <Img src={staticFile("foto/bal.png")} style={{ position: "absolute", left: x - boy / 2, top: y - boy / 2, width: boy, height: boy, objectFit: "contain", opacity: o * op * cik, transform: `rotate(${r}deg) scale(${1 + q},${1 - q})`, filter: golge }} />;
  return (
    <AbsoluteFill>
      {zemin ? <Img src={staticFile(`kare/${k.s.n}/${k.n}.jpg`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${k.tx}px,${k.ty}px) scale(${k.z})` }} /> : null}
      {acik && (!only || only === "digerleri") ? mlz.map((m, i) => {
        const yon = i < 3 ? -1 : 1, sira = i < 3 ? 2 - i : i - 3, g = interpolate(n - sira * 2, [0, 13], [0, 1], { ...c, easing: Easing.out(Easing.back(1.4)) }), uz = 1 / (1 + sira * 0.45), v = Math.sin((t - sira * 2) / 2.7) * (t > sira * 2 ? Math.exp(-(t - sira * 2) / 13) : 0) * uz;
        const X = 540 + yon * (72 + sira * 135 + (92 - sira * 12) * yay(t + 6 - sira)), b = 142;
        return <Img key={m.id} src={staticFile(`foto/${m.id}.png`)} style={{ position: "absolute", left: X - b / 2, top: Y - b / 2 + (1 - g) * 90 + Math.sin(f / 13 + i * 2) * 3 - Math.abs(v) * 30, width: b, height: b, objectFit: "contain", opacity: Math.min(1, Math.max(0, g)) * cik, transform: `rotate(${v * 16 * yon + Math.sin(f / 10 + i * 1.9) * 2.4}deg) scale(${1 + v * 0.08},${1 - v * 0.08})`, filter: golge }} />;
      }) : null}
      {acik && (!only || only === "bal") ? <>
        <Img src={staticFile(`maske/${k.s.n}/${k.n}.png`)} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
        {on < 1 ? <AbsoluteFill style={ark}>{im(1)}</AbsoluteFill> : null}{on > 0 ? im(on) : null}
        {et > 0 ? <div style={{ position: "absolute", left: 340, width: 400, top: Y + 98 + (1 - et) * 14, textAlign: "center", fontFamily: F, fontWeight: 600, fontSize: 44, letterSpacing: "-.03em", color: "#ffd23c", opacity: et * cik, textShadow: "0 0 5px rgba(5,9,25,.85),0 2px 10px rgba(5,9,25,.85)" }}>Bal</div> : null}</> : null}
    </AbsoluteFill>
  );
};
