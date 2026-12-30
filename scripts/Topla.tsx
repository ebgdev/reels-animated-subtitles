import React, { useEffect, useState } from "react";
import { AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { liste } from "./anlam";
import { total } from "./matchcut";
// Malzeme söylenince kafanın arkasında süzülür, sonra aşağı düşer; her düşen, toplananları sallar ve yer açtırır. Kare = timeline karesi.
const F = "PoppinsReel", c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const SON = 1737, UCUS = 36, SURE = 26;
type M = { id: string; ad: string; a: number; yan: "sol" | "sag"; boy: number };
export const mlz: M[] = [
  { id: "sinameki", ad: "Sinameki", a: 1189, yan: "sol", boy: 440 }, { id: "topalak", ad: "Topalak", a: 1276, yan: "sag", boy: 400 }, { id: "beyaz_biber", ad: "Beyaz biber", a: 1341, yan: "sol", boy: 440 },
  { id: "ak_gunluk", ad: "Ak günlük", a: 1433, yan: "sag", boy: 380 }, { id: "safran", ad: "Safran", a: 1506, yan: "sol", boy: 440 }, { id: "od_agaci", ad: "Öd ağacı", a: 1626, yan: "sag", boy: 400 },
];
const inis = (i: number) => mlz[i].a + UCUS + SURE, K = 178;
const yer = (n: number, i: number): [number, number] => {
  const ust = Math.min(n, 3), alt = n - ust, y0 = n > 3 ? 1215 : 1300;
  return i < 3 ? [540 + (i - (ust - 1) / 2) * 252, y0] : [540 + (i - 3 - (alt - 1) / 2) * 252, 1450];
};
const yay = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-t / 8) * (Math.cos(t / 5) + 0.6 * Math.sin(t / 5)));
const konum = (i: number, f: number): [number, number] => {
  const p = yer(i + 1, i);
  for (let k = i + 1; k < mlz.length; k++) { const s = yay(f - (inis(k) - 9)), A = yer(k, i), B = yer(k + 1, i); p[0] += (B[0] - A[0]) * s; p[1] += (B[1] - A[1]) * s; }
  return p;
};
const jiggle = (i: number, f: number) => { // her inişte sönen sallanma + sürekli çok hafif kıpırtı
  let r = Math.sin(f / 11 + i * 1.9) * 2.2, y = Math.sin(f / 14 + i * 2.3) * 3, sx = 1, sy = 1;
  for (let k = i; k < mlz.length; k++) {
    const t = f - inis(k); if (t < 0) continue;
    const kendi = k === i, uz = kendi ? 1 : 1 / (1 + Math.hypot(yer(k + 1, i)[0] - yer(k + 1, k)[0], yer(k + 1, i)[1] - yer(k + 1, k)[1]) / 420), e = Math.exp(-t / 13) * uz, w = Math.sin(t / 2.7);
    r += e * w * 13 * (i % 2 ? -1 : 1); y -= e * Math.abs(Math.sin(t / 5.4)) * (kendi ? 26 : 20); sx += e * Math.cos(t / 2.7) * (kendi ? 0.2 : 0.07); sy -= e * Math.cos(t / 2.7) * (kendi ? 0.2 : 0.07);
  }
  return { r, y, sx, sy };
};
const golge = "drop-shadow(0 10px 12px rgba(4,8,22,.5))";
const Urun: React.FC<{ i: number; f: number }> = ({ i, f }) => {
  const m = mlz[i], n = f - m.a; if (n < 0 || f >= SON) return null;
  const sol = m.yan === "sol", yon = sol ? -1 : 1, src = staticFile(`foto/${m.id}.png`), k = total(f);
  const a = interpolate(n, [0, 24], [0, 1], { ...c, easing: Easing.out(Easing.back(1.25)) }), o = interpolate(n, [0, 9], [0, 1], c);
  const fx = (sol ? 215 : 815) + Math.sin(n / 29) * 7 + yon * (1 - a) * 90, fy = (sol ? 790 : 770) + Math.sin(n / 17) * 14 + (1 - a) * 170, fr = yon * (1 - a) * 28 + Math.sin(n / 23) * 5;
  const u = interpolate(n, [UCUS, UCUS + SURE], [0, 1], c), dus = Easing.in(Easing.quad)(u), yat = Easing.in(Easing.cubic)(interpolate(u, [0.45, 1], [0, 1], c)), dis = Easing.out(Easing.quad)(interpolate(u, [0, 0.4], [0, 1], c)), kx = fx + ((sol ? 125 : 955) - fx) * dis, [hx, hy] = konum(i, f), j = jiggle(i, f);
  // hepsi en sonda ortada birleşir: sıradaki söz "Tüm malzemeleri iyice dövüp"
  const b = interpolate(f, [SON - 20 + i, SON - 4], [0, 1], { ...c, easing: Easing.in(Easing.cubic) }), yok = interpolate(f, [SON - 7, SON - 1], [1, 0], c);
  const x0 = kx + (hx - kx) * yat, y0 = fy - 46 * Math.sin(Math.PI * Math.min(1, u * 1.5)) * (u < 0.67 ? 1 : 0) + (hy - fy) * dus, x = x0 + (540 - x0) * b, y = y0 + (1310 - y0) * b + (u >= 1 ? j.y : 0) * (1 - b);
  const boy = m.boy * (0.45 + 0.55 * a) * (1 - dis) + K * dis, r = fr * (1 - u) + (u >= 1 ? j.r : yon * -24 * Math.sin(Math.PI * u)) + b * 160 * (i % 2 ? 1 : -1), s = 1 - 0.7 * b, on = interpolate(u, [0.36, 0.5], [0, 1], c);
  const im = (op: number, key: string) => <Img key={key} src={src} style={{ position: "absolute", left: x - boy / 2, top: y - boy / 2, width: boy, height: boy, objectFit: "contain", opacity: o * op * yok, transform: `rotate(${r}deg) scale(${(u >= 1 ? j.sx : 1) * s},${(u >= 1 ? j.sy : 1) * s})`, filter: `${o < 1 ? `blur(${(1 - o) * 10}px) ` : ""}${u > 0.4 ? golge : "drop-shadow(0 18px 22px rgba(30,18,6,.42))"}` }} />;
  const kisi = `url(${staticFile(`maske/${k.s.n}/${k.n}.png`)})`;
  const ark: React.CSSProperties = { maskImage: `linear-gradient(#000,#000), ${kisi}`, maskSize: `100% 100%, ${1080 * k.z}px ${1920 * k.z}px`, maskPosition: `0 0, ${k.tx}px ${k.ty}px`, maskRepeat: "no-repeat", maskComposite: "exclude" };
  const et = interpolate(f - inis(i), [0, 10], [0, 1], { ...c, easing: Easing.out(Easing.cubic) });
  const eo = n - 5, eA = interpolate(eo, [0, 24], [0, 1], { ...c, easing: Easing.out(Easing.cubic) }), eB = interpolate(eo, [42, 58], [1, 0], c);
  return (
    <AbsoluteFill>
      <Img src={staticFile(`maske/${k.s.n}/${k.n}.png`)} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
      {eo > 0 && eB > 0 ? <AbsoluteFill style={ark}><Img src={src} style={{ position: "absolute", left: (sol ? 850 : 150) - 85, top: 560 + Math.sin(eo / 17 + 1.7) * 9 + (1 - eA) * 90, width: 170, height: 170, objectFit: "contain", opacity: 0.85 * eA * eB, transform: `rotate(${Math.sin(eo / 23) * 6}deg)`, filter: `blur(${4 + (1 - eB) * 8}px)` }} /></AbsoluteFill> : null}
      {on < 1 ? <AbsoluteFill style={ark}>{im(1, "a")}</AbsoluteFill> : null}
      {on > 0 ? im(on, "b") : null}
      {et > 0 ? <div style={{ position: "absolute", left: x0 - 200, width: 400, top: y0 + 70 + (1 - et) * 16, textAlign: "center", fontFamily: F, fontWeight: 600, fontSize: 38, letterSpacing: "-.03em", color: liste[`liste_${m.id}`], opacity: et * (1 - interpolate(f, [SON - 20, SON - 12], [0, 1], c)), textShadow: "0 0 5px rgba(5,9,25,.85),0 2px 10px rgba(5,9,25,.85)" }}>{m.ad}</div> : null}
    </AbsoluteFill>
  );
};
export const Topla: React.FC<{ only?: string; zemin?: boolean }> = ({ only, zemin }) => {
  const f = useCurrentFrame(), [ok, set] = useState(false), [h] = useState(() => delayRender("font"));
  useEffect(() => { new FontFace(F, `url(${staticFile("Poppins-SemiBold.ttf")})`, { weight: "600" }).load().then((x) => { document.fonts.add(x); set(true); continueRender(h); }); }, [h]);
  if (!ok) return null; const k = total(f);
  return (
    <AbsoluteFill>
      {zemin ? <Img src={staticFile(`kare/${k.s.n}/${k.n}.jpg`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${k.tx}px,${k.ty}px) scale(${k.z})` }} /> : null}
      {mlz.map((m, i) => (!only || only === m.id ? <Urun key={m.id} i={i} f={f} /> : null))}
    </AbsoluteFill>
  );
};
