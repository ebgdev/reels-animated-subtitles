// Kelimenin anlamına göre renk. c = renk, a = boyanın yoğunluğu (kalanı görüntü), b = parlaklık
type R = { c: string; a: number; b: number };
const r = (c: string, a = 0.7, b = 1): R => ({ c, a, b });
export const renk: Record<string, R> = {
  malzemeleri: r("150,62,14"), miktarda: r("255,214,150", 0.66, 1.3), "3_gram": r("255,190,90", 0.66, 1.3),
  sinameki_arka: r("70,100,8"), topalak_arka: r("104,52,18"), beyaz_biber_arka: r("255,238,186", 0.8, 1.12), ak_gunluk_arka: r("255,255,255", 0.84, 1.15), safran_arka: r("138,0,14", 0.78), od_agaci_arka: r("52,24,10", 0.76),
  iyice_dovup: r("236,205,160", 0.66, 1.3), toz: r("122,84,34", 0.74), toz_agirliginin: r("236,205,160", 0.66, 1.3), "3_kati": r("186,96,0", 0.76), bal_ekleyin: r("255,196,0", 0.72, 1.28), karistirin: r("255,168,40", 0.7, 1.28),
  "4_5_gram": r("150,84,10", 0.74), iki_kisma: r("255,226,170", 0.66, 1.3), sabah: r("255,205,90", 0.68, 1.3), aksam: r("170,165,255", 0.68, 1.25),
  "40_gun_1": r("20,58,120", 0.74), ara: r("185,228,255", 0.66, 1.3), "40_gun_2": r("140,190,255", 0.68, 1.3), "40_gun_3": r("140,190,255", 0.68, 1.3), "120_gun": r("14,44,104", 0.76),
  recete_degil: r("255,120,105", 0.72, 1.25), doktorunuza: r("150,242,222", 0.66, 1.3), zihin: r("72,34,140", 0.74), guclendirmek: r("255,165,200", 0.7, 1.28), yorumlarda: r("176,24,72", 0.76), bulusalim: r("255,180,140", 0.7, 1.28),
};
export const liste: Record<string, string> = { liste_sinameki: "#cde07c", liste_topalak: "#e6b48a", liste_beyaz_biber: "#fff0c4", liste_ak_gunluk: "#ffffff", liste_safran: "#ff5a55", liste_od_agaci: "#d8a672" };
