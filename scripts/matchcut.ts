import { Easing, interpolate } from "remotion";
import facesJson from "./faces.json";
import yuzJson from "./yuz.json";
import { Seg, segs } from "./plan";
// /match-cut: yüz iki kesitte aynı yerde ve boyda buluşur, 6 karelik erime, sonra kadraj yumuşakça açılır
export const ONCE = 40, SONRA = 36, ERIME = 6, YAKIN = 1.15;
const faces = facesJson as Record<string, { x: number[]; y: number[]; top: number[] }>;
const yuz = yuzJson as Record<string, { a: number[]; b: number[] }>;
export type K = { z: number; tx: number; ty: number };
const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const, io = Easing.inOut(Easing.cubic);
export const cam = (s: Seg, i: number): K => {
  if (!s.follow) return { z: 1, tx: 0, ty: 0 };
  const z = 1.17 + (0.04 * i) / (s.b - s.a), p = faces[s.n];
  return { z, tx: Math.min(0, Math.max(1080 - 1080 * z, 540 - p.x[i] * z)), ty: Math.min(0, Math.max(1920 - 1920 * z, 872 - p.y[i] * z)) };
};
const on = (k: K, p: number[]) => [p[0] * k.z + k.tx, p[1] * k.z + k.ty, p[2] * k.z];
const clampT = (v: number, size: number, z: number) => Math.min(0, Math.max(size * (1 - z), v));
export const cuts = segs.slice(1).map((B, i) => {
  const A = segs[i], la = A.b - A.a - 1, ka = cam(A, la), kb = cam(B, 0);
  const ya = on(ka, yuz[A.n].b), yb = on(kb, yuz[B.n].a), s = ya[2] / yb[2];
  const m = Math.max(1, Math.min(YAKIN / s, Math.max(1.25, 1 / s))); // çıkan kesit son 40 karede hafifçe yaklaşır
  const px = ya[0], py = faces[A.n].top[la] * ka.z + ka.ty; // kafanın tepesi sabit: arkadaki kelime kapanmaz
  const O: K = { z: m, tx: px * (1 - m), ty: py * (1 - m) }, hedef = on(O, ya), r = hedef[2] / yb[2];
  const I: K = { z: r, tx: clampT(hedef[0] - yb[0] * r, 1080, r), ty: clampT(hedef[1] - yb[1] * r, 1920, r) };
  const son = on(I, yb);
  return { A, B, f: B.a, O, I, olcek: s, m, r, sapma: [son[0] - hedef[0], son[1] - hedef[1]] };
});
const mix = (k: K, a: number): K => ({ z: 1 + (k.z - 1) * a, tx: k.tx * a, ty: k.ty * a });
export const trans = (f: number): K => {
  for (const q of cuts) {
    if (f >= q.f - ONCE && f < q.f) return mix(q.O, interpolate(f, [q.f - ONCE, q.f - 1], [0, 1], { ...c, easing: io }));
    if (f >= q.f && f < q.f + SONRA) return mix(q.I, interpolate(f, [q.f + 2, q.f + SONRA - 1], [1, 0], { ...c, easing: io }));
  }
  return { z: 1, tx: 0, ty: 0 };
};
export const total = (f: number) => { // takip efekti + geçiş
  const s = segs.find((q) => f >= q.a && f < q.b)!, k = cam(s, f - s.a), t = trans(f);
  return { s, n: String(f - s.a + 1).padStart(4, "0"), z: k.z * t.z, tx: k.tx * t.z + t.tx, ty: k.ty * t.z + t.ty };
};
export const erime = (f: number) => { const q = cuts.find((x) => f >= x.f && f < x.f + ERIME); return q ? { o: interpolate(f - q.f, [-1, ERIME], [1, 0], c), f: q.f - 1 } : null; };
