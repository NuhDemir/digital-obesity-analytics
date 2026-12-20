/**
 * Sayfanın bölüm haritası — menü, içindekiler, bölüm göstergesi ve
 * bölüm başlıkları aynı kaynaktan beslenir.
 */
export const CHAPTERS = [
  { id: "icindekiler", n: 1, label: "Bu sayfada", desc: "Okuma sırası ve her bölümde ne bulacağınız." },
  { id: "acilis", n: 2, label: "Açılış", desc: "Anketin en çok onaylanan cümlesi.", nav: "Hikâye" },
  { id: "kavram", n: 3, label: "Kavram", desc: "Dijital obezite ne, ekran bağımlılığından farkı ne." },
  { id: "gun", n: 4, label: "24 saat", desc: "Bir öğrencinin gününde ekran ve uyku.", nav: "24 saat" },
  { id: "neden", n: 5, label: "Neden oluyor", desc: "Dört mekanizma ve anketteki karşılıkları." },
  { id: "yontem", n: 6, label: "Yöntem", desc: "Kimlere sorduk, veriyi nasıl temizledik, nasıl sınadık.", nav: "Yöntem" },
  { id: "bulgular", n: 7, label: "Bulgular", desc: "Altı hipotez: beklentimiz ve verinin cevabı.", nav: "Bulgular" },
  { id: "sonuc", n: 8, label: "Sonuç tablosu", desc: "Altı cevap tek tabloda." },
  { id: "mitler", n: 9, label: "Yanlış bilinenler", desc: "Dört yaygın inanış, verimizle yan yana." },
  { id: "diyet", n: 10, label: "Dijital diyet", desc: "Detoks yerine sürdürülebilir dört alışkanlık.", nav: "Diyet" },
  { id: "son", n: 11, label: "Son soru", desc: "Kapanış, künye ve araştırmanın sınırları." },
];

export const NAV_CHAPTERS = CHAPTERS.filter((c) => c.nav);

export const chapterById = (id) => CHAPTERS.find((c) => c.id === id);
