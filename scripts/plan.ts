// Tüm reel'in yazı planı. Her satır Resolve'da ayrı bir kliptir. Süreler timeline saniyesi.
export const FPS = 60000 / 1001;
export type Seg = { n: string; src: string; a: number; b: number; follow: boolean };
export const segs: Seg[] = [
  { n: "02", src: "0016a", a: 260, b: 494, follow: false }, { n: "03", src: "0016b", a: 494, b: 647, follow: false }, { n: "04", src: "0016c", a: 647, b: 803, follow: false },
  { n: "05", src: "0018", a: 803, b: 1189, follow: true }, { n: "06", src: "0020", a: 1189, b: 1713, follow: true }, { n: "07", src: "0024", a: 1713, b: 1964, follow: true },
  { n: "08", src: "0028", a: 1964, b: 2372, follow: true }, { n: "09", src: "0030", a: 2372, b: 2544, follow: true }, { n: "10", src: "0033", a: 2544, b: 3815, follow: true },
  { n: "11", src: "0035", a: 3815, b: 4118, follow: true }, { n: "12", src: "0043", a: 4118, b: 4494, follow: false },
];
// pos: top = kafanın üstünde küçük satır, back = kafanın arkasında dev kelime, sayı = önde, o y konumunda
export type Item = { id: string; seg: string; w: [string, number][]; end: number; pos: "top" | "back" | number; k?: boolean; size?: number; x?: number; lift?: number };
const i = (seg: string, id: string, w: [string, number][], end: number, pos: Item["pos"], k = false, size?: number, x?: number): Item => ({ seg, id, w, end, pos, k, size, x });
const L = 28.98, xl = -195, xr = 195;
export const items: Item[] = [
  i("02", "yuzyillar_once", [["Yüzyıllar", 4.42], ["önce", 4.9]], 6.5, "top"), i("02", "kadim", [["KADİM", 5.08]], 6.5, "back", true), i("02", "hekimlerin", [["hekimlerin", 5.5]], 6.5, 1170, true, 150),
  i("02", "zihni_tazelemek", [["zihni", 6.61], ["tazelemek", 7.0]], 8.84, 1150, true, 150), i("02", "icin_yazdigi", [["için", 7.8], ["yazdığı", 8.14]], 8.84, 1290, false, 84),
  i("03", "o_incelikli", [["o", 8.9], ["incelikli", 9.1]], 10.56, "top"), i("03", "formulun", [["FORMÜLÜN", 9.88]], 10.56, "back", true),
  i("04", "sayfasini_yeniden", [["sayfasını", 10.62], ["yeniden", 11.44], ["açmaya", 11.94]], 13.4, 1150, false, 84), i("04", "hazir_misin", [["hazır", 12.38], ["mısın?", 12.72]], 13.4, 1240, true, 170),
  i("05", "formul", [["Formül", 13.55]], 15.75, "top"), i("05", "malzemeleri", [["MALZEMELERİ", 14.06]], 15.75, "back", true),
  i("05", "esit", [["Eşit", 16.0]], 17.5, 1130, false, 90), i("05", "miktarda", [["miktarda", 16.32]], 17.5, 1220, true, 170),
  i("05", "ornegin_her_birisinden", [["örneğin", 17.6], ["her", 17.98], ["birisinden", 18.3]], 19.76, 1130, false, 84), i("05", "3_gram", [["3", 18.8], ["gram", 19.04]], 19.76, 1210, true, 210),
  i("06", "sinameki_arka", [["SİNAMEKİ", 19.9]], 21.25, "back", true), i("06", "topalak_arka", [["TOPALAK", 21.35]], 22.35, "back", true), i("06", "beyaz_biber_arka", [["BEYAZ BİBER", 22.44]], 23.88, "back", true),
  i("06", "ak_gunluk_arka", [["AK GÜNLÜK", 23.98]], 25.1, "back", true), i("06", "safran_arka", [["SAFRAN", 25.2]], 26.18, "back", true), i("06", "bulursaniz", [["bulursanız", 26.28]], 28.55, "top"), i("06", "od_agaci_arka", [["ÖD AĞACI", 27.2]], 28.55, "back", true),
  i("06", "liste_sinameki", [["Sinameki", 19.95]], L, 1160, false, 66, xl), i("06", "liste_topalak", [["Topalak", 21.4]], L, 1160, false, 66, xr), i("06", "liste_beyaz_biber", [["Beyaz biber", 22.49]], L, 1260, false, 66, xl),
  i("06", "liste_ak_gunluk", [["Ak günlük", 24.03]], L, 1260, false, 66, xr), i("06", "liste_safran", [["Safran", 25.25]], L, 1360, false, 66, xl), i("06", "liste_od_agaci", [["Öd ağacı", 27.25]], L, 1360, false, 66, xr),
  i("07", "tum_malzemeleri", [["Tüm", 29.18], ["malzemeleri", 29.42]], 31.15, 1130, false, 88), i("07", "iyice_dovup", [["iyice", 30.0], ["dövüp", 30.42]], 31.15, 1220, true, 170),
  i("07", "incecik", [["incecik", 31.27]], 32.76, "top"), i("07", "toz", [["TOZ", 31.72]], 32.76, "back", true), i("07", "hale_getirin", [["hale", 32.02], ["getirin.", 32.36]], 32.95, 1190, false, 100),
  i("08", "ardindan_toplam", [["Ardından", 33.39], ["toplam", 35.29]], 37.66, 1130, false, 88), i("08", "toz_agirliginin", [["toz", 35.88], ["ağırlığının", 36.5]], 37.66, 1220, true, 160),
  i("08", "3_kati", [["3 KATI", 37.8]], 38.57, "back", true), i("08", "kadar", [["kadar", 38.34]], 39.62, 1130, false, 88), i("08", "bal_ekleyin", [["bal", 38.64], ["ekleyin.", 38.96]], 39.62, 1215, true, 170),
  i("09", "kivamli_bir_malzeme", [["Kıvamlı", 39.72], ["bir", 40.18], ["malzeme", 40.36]], 43.2, 1110, false, 84), i("09", "elde_edene_kadar", [["elde", 40.72], ["edene", 41.1], ["kadar", 41.32]], 43.2, 1205, false, 84), i("09", "karistirin", [["karıştırın.", 41.58]], 43.2, 1295, true, 160),
  i("10", "her_gun", [["Her", 43.66], ["gün", 43.86]], 46.0, "top"), { ...i("10", "4_5_gram", [["4-5 GRAM", 44.02]], 46.0, "back", true), lift: 46 }, i("10", "yenilir_1", [["yenilir.", 45.12]], 46.0, 1190, false, 110),
  i("10", "bunu", [["Bunu", 46.08]], 48.4, 1110, false, 84), i("10", "iki_kisma", [["iki", 46.22], ["kısma", 46.48]], 48.4, 1190, true, 180), i("10", "bolebilirsiniz", [["bölebilirsiniz.", 46.88]], 48.4, 1390, false, 84),
  i("10", "bir_kismi_1", [["Bir", 48.62], ["kısmı", 48.74]], 51.35, 1090, false, 70), i("10", "sabah", [["sabah,", 49.16]], 51.35, 1140, true, 125), i("10", "bir_kismi_2", [["bir", 49.66], ["kısmı", 49.92]], 51.35, 1310, false, 70), i("10", "aksam", [["akşam.", 50.34]], 51.35, 1378, true, 125),
  i("10", "suresi_de", [["Süresi", 51.5], ["de", 52.04]], 53.28, "top"), i("10", "40_gun_1", [["40 GÜN", 52.18]], 53.28, "back", true), i("10", "yenilir_2", [["yenilir.", 52.72]], 53.28, 1190, false, 110),
  i("10", "1_hafta_10_gun_1", [["1", 53.36], ["hafta", 53.72], ["10", 54.1], ["gün", 54.4]], 55.75, 1110, false, 84), i("10", "ara", [["ara", 54.58]], 55.75, 1175, true, 200), i("10", "veriyorsunuz", [["veriyorsunuz.", 54.82]], 55.75, 1395, false, 84),
  i("10", "tekrardan_1", [["Tekrardan", 55.85]], 57.44, 1130, false, 88), i("10", "40_gun_2", [["40", 56.56], ["gün", 56.86]], 57.44, 1215, true, 200),
  i("10", "1_hafta_10_gun_2", [["1", 57.5], ["hafta", 57.76], ["10", 58.1], ["gün,", 58.28]], 59.78, 1090, false, 84), i("10", "tekrardan_2", [["tekrardan", 58.68]], 59.78, 1180, false, 84), i("10", "40_gun_3", [["40", 59.12], ["gün.", 59.42]], 59.78, 1255, true, 200),
  i("10", "yani_yediginiz_toplam", [["Yani", 59.84], ["yediğiniz", 60.56], ["toplam", 61.32]], 63.63, "top"), i("10", "120_gun", [["120 GÜN", 62.02]], 63.63, "back", true), i("10", "oluyor", [["oluyor.", 62.82]], 63.63, 1190, false, 110),
  i("11", "bu_bir", [["Bu", 64.28], ["bir", 64.4]], 66.0, 1130, false, 88), i("11", "recete_degil", [["reçete", 64.52], ["değil.", 64.9]], 66.0, 1215, true, 160),
  i("11", "kullanmadan_once", [["Kullanmadan", 66.17], ["önce", 66.64], ["mutlaka", 66.84]], 69.05, 1110, false, 80), i("11", "doktorunuza", [["doktorunuza", 67.36]], 69.05, 1195, true, 150), i("11", "danisin", [["danışın.", 68.04]], 69.05, 1365, false, 100),
  i("12", "peki_siz", [["Peki", 69.24], ["siz", 69.54], ["gün", 69.88], ["boyunca", 70.12]], 73.2, "top"), i("12", "zihin", [["ZİHİN", 70.56]], 73.2, "back", true), i("12", "guclendirmek", [["güçlendirmek", 70.92]], 73.2, 1130, true, 150), i("12", "icin_neler", [["için", 71.54], ["neler", 71.76], ["yapıyorsunuz?", 72.12]], 73.2, 1300, false, 80),
  i("12", "gelin", [["Gelin", 73.44]], 74.97, "top"), { ...i("12", "yorumlarda", [["YORUMLARDA", 73.66]], 74.97, "back", true), lift: 40 }, i("12", "bulusalim", [["buluşalım.", 74.14]], 74.97, 1170, true, 160),
];
export const LEAD = 4; // kare: yazı sesten çok az önce belirir
export const sf = (x: Item) => Math.round(x.w[0][1] * FPS) - LEAD;
export const ef = (x: Item) => Math.min(4494, Math.round(x.end * FPS));
