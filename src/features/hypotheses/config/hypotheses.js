/**
 * Altı hipotezin içeriği: soru, beklenti, yöntem, sonuç ve sınırlılık.
 * Saf veri + sayıyı metne çeviren fonksiyonlar; grafik bağı yok (bkz. charts/registry.jsx).
 * Yeni hipotez eklemek için buraya bir nesne, registry.jsx dosyasına bir grafik satırı eklenir.
 */
import { fmt, pct, pval } from "@/shared/lib/format";

const sigWord = (p) => (p != null && p < 0.05 ? "anlamlı" : "anlamsız");

export const HYPOTHESES = [
  {
    id: "h1",
    img: "/assets/web/h1.webp",
    expect: "Beklentimiz: dijital obezite arttıkça erteleme de artar.",
    matched: true,
    answer: (s) => `Evet. r = ${fmt(s.h1.r)}, ${pval(s.h1.p)}`,
    code: "H1",
    method: "Korelasyon",
    question: "Dijital obezite puanı yükseldikçe ders erteleme de artıyor mu?",
    why: "Araştırmanın ana sorusu bu. Diğer beş hipotez, bu ilişkinin hangi parçadan, hangi yoldan ve kimde daha güçlü geldiğini soruyor.",
    methodText:
      "Pearson korelasyonu iki puanın birlikte ne kadar hareket ettiğini −1 ile +1 arasında bir sayıyla gösterir. 0 ilişki olmadığı, +1 kusursuz birlikte artış demek. Davranış bilimlerinde 0,3 orta, 0,5 güçlü ilişki kabul edilir (Cohen, 1988).",
    badge: () => ({ kind: "yes", label: "Destekleniyor" }),
    metric: (s) => ({ value: s.h1.r, decimals: 2, prefix: "r = ", label: `${s.h1.n} öğrenci, ${pval(s.h1.p)}` }),
    summary: (s) =>
      `Evet. İki puan birlikte yükseliyor. Erteleme puanlarındaki farkın yaklaşık ${pct(s.h1.r2)}'i dijital obeziteyle birlikte değişiyor.`,
    meaning: (s) =>
      `Grafikteki her nokta bir öğrenci. Sağa gidildikçe (dijital obezite arttıkça) noktalar yukarı tırmanıyor. r = ${fmt(s.h1.r)} sosyal bilimlerde güçlü sayılan bir değer. Yine de bu bir birliktelik: telefonun ertelemeye yol açtığını tek başına kanıtlamaz. Erteleme eğilimi olan biri boşluğu telefonla da dolduruyor olabilir.`,
    limits:
      "Veri tek seferde toplandı ve öz bildirime dayanıyor. Neden-sonuç yönünü ayırmak için aynı kişileri zaman içinde izlemek gerekir.",
    facts: (s) => [
      ["Korelasyon (r)", fmt(s.h1.r, 3)],
      ["Açıklanan varyans (r²)", pct(s.h1.r2, 1)],
      ["Örneklem (n)", s.h1.n],
      ["Anlamlılık", pval(s.h1.p)],
    ],
  },
  {
    id: "h2",
    img: "/assets/web/h2.webp",
    expect: "Beklentimiz: bağımlılık ve ego sörfü öne çıkar.",
    matched: true,
    answer: (s) => `Bağımlılık en güçlü parça; model R² = ${fmt(s.h2?.modelSummary?.rSquared)}`,
    code: "H2",
    method: "Çoklu regresyon",
    question: "Dijital obezitenin hangi parçası ertelemeyle en çok bağlantılı?",
    why: "Dijital obezite ölçeği beş alt boyuttan oluşuyor. Hepsinin aynı ağırlıkta olup olmadığını bilmek, müdahalenin nereye yapılacağını belirliyor.",
    methodText:
      "Beş alt boyutu aynı modele koyduk. Regresyon her birinin, diğer dördü sabit tutulduğunda ertelemeye ne kadar katkı yaptığını ölçer. β (beta) bu katkının standart birimdeki büyüklüğü. Katsayılar JASP çıktısından alındı.",
    badge: () => ({ kind: "yes", label: "Destekleniyor" }),
    metric: (s) => {
      const top = [...(s.h2?.results || [])].sort((a, b) => b.beta - a.beta)[0];
      return { value: top?.beta, decimals: 2, prefix: "β = ", label: `${top?.name ?? ""} en güçlü parça` };
    },
    summary: (s) =>
      `Beş alt boyut birlikte ertelemedeki farkın ${pct(s.h2?.modelSummary?.rSquared, 1)}'ini açıklıyor. Ağırlığın çoğunu bağımlılık taşıyor. Ego sörfü küçük ama anlamlı. Diğer üçü anlamlı çıkmadı.`,
    meaning: () =>
      "Bağımlılık maddeleri telefondan uzak kalınca huzursuzlanmayı ve sürekli kontrol etme isteğini ölçüyor. Ego sörfü kendi paylaşımlarının aldığı beğenileri takip etmek. İnternete her yerden erişebilmek, çok içerik yüklemek ya da bilgi kaynağı olarak kullanmak ertelemeyle anlamlı bir bağ kurmuyor.",
    limits:
      "Alt boyutlar birbiriyle ilişkili olduğu için katsayılar örnekleme duyarlı. Farklı bir öğrenci grubunda sıralama değişebilir.",
    facts: (s) => {
      const m = s.h2?.modelSummary || {};
      return [
        ["Model R²", pct(m.rSquared, 1)],
        ["Düzeltilmiş R²", pct(m.adjustedRSquared, 1)],
        [`F(${m.dfRegression ?? "—"}, ${m.dfResidual ?? "—"})`, fmt(m.fValue, 2)],
        ...(s.h2?.results || []).map((r) => [`β ${r.name}`, `${fmt(r.beta, 3)} · ${sigWord(r.pValue)}`]),
      ];
    },
  },
  {
    id: "h3",
    img: "/assets/web/h3.webp",
    expect: "Beklentimiz: riskli grubun not ortalaması anlamlı ölçüde düşük çıkar.",
    matched: false,
    answer: (s) => `Hayır. Not ortalamaları ${fmt(s.h3?.groups?.lowRisk?.mean)} ve ${fmt(s.h3?.groups?.highRisk?.mean)}`,
    code: "H3",
    method: "Grup karşılaştırması (ANOVA)",
    question: "Dijital obezitesi yüksek öğrencilerin not ortalaması daha mı düşük?",
    why: "Erteleme bir davranış, not ise sonuç. Telefonla bağlantılı ertelemenin karneye yansıyıp yansımadığını görmek istedik.",
    methodText:
      "Öğrencileri dijital obezite ortalamasına göre iki gruba ayırdık ve not ortalamalarını karşılaştırdık. ANOVA iki ortalama arasındaki farkın tesadüfle açıklanıp açıklanamayacağına bakar. p değeri ,05'in altındaysa fark anlamlı sayılır.",
    badge: () => ({ kind: "no", label: "Desteklenmedi" }),
    metric: (s) => {
      const g = s.h3?.groups;
      return {
        value: g ? Math.abs(g.lowRisk.mean - g.highRisk.mean) : null,
        decimals: 2,
        suffix: " puan",
        label: "Not ortalamaları arasındaki fark",
      };
    },
    summary: (s) => {
      const g = s.h3?.groups;
      return `Hayır. Düşük risk grubunun not ortalaması ${fmt(g?.lowRisk?.mean)}, yüksek risk grubununki ${fmt(
        g?.highRisk?.mean
      )}. Aradaki fark istatistik olarak anlamsız.`;
    },
    meaning: () =>
      "Dijital obezite ertelemeyle bağlantılı görünüyor ama bu henüz notlara yansımıyor. Öğrenciler ertelenen işi sınav öncesi telafi ediyor olabilir. Not ortalaması da çok sayıda başka etkenden etkileniyor.",
    limits:
      "Gruplar eşit büyüklükte değil. Not ortalaması öz bildirime dayanıyor ve bölümlere göre not dağılımı farklı.",
    facts: (s) => {
      const g = s.h3?.groups || {};
      const a = s.h3?.anova || {};
      return [
        [g.lowRisk?.label ?? "Düşük risk", `${fmt(g.lowRisk?.mean)} (n = ${g.lowRisk?.n ?? "—"})`],
        [g.highRisk?.label ?? "Yüksek risk", `${fmt(g.highRisk?.mean)} (n = ${g.highRisk?.n ?? "—"})`],
        [`F(${a.dfBetween ?? "—"}, ${a.dfWithin ?? "—"})`, fmt(a.fValue, 3)],
        ["Sonuç", "p > ,05 · anlamsız"],
      ];
    },
  },
  {
    id: "h4",
    img: "/assets/web/h4.webp",
    expect: "Beklentimiz: uyku bozukluğu ilişkinin bir kısmını taşır.",
    matched: false,
    answer: (s) => `İki halka anlamlı, köprü değil. Dolaylı etki ${pval(s.h4?.significance?.indirectEffect?.pValue)}`,
    code: "H4",
    method: "Aracılık analizi",
    question: "Telefon uykuyu bozuyor, kötü uyku da ertelemeyi mi artırıyor?",
    why: "Gece ekranı uykuyu, kötü uyku da ertesi günün enerjisini etkiliyorsa, ilişkinin bir kısmı uyku üzerinden geçiyor olabilir.",
    methodText:
      "Aracılık analizi A'nın C'yi B üzerinden etkileyip etkilemediğini sınar. a yolu dijital obezite → uyku, b yolu uyku → erteleme. Dolaylı etki a × b. Uyku kalitesi puanında yüksek değer kötü uyku demek. Katsayılar JASP çıktısından alındı.",
    badge: () => ({ kind: "no", label: "Desteklenmedi · eğilim var" }),
    metric: (s) => ({
      value: s.h4?.significance?.indirectEffect?.pValue,
      decimals: 3,
      prefix: "p = ",
      label: "Dolaylı etki ,05 sınırını geçemedi",
    }),
    summary: (s) => {
      const g = s.h4?.significance || {};
      return `Zincirin iki halkası ayrı ayrı anlamlı: dijital obezite uykuyu kötüleştiriyor (${pval(
        g.pathA?.pValue
      )}), kötü uyku ertelemeyi artırıyor (${pval(g.pathB?.pValue)}). Uykunun aradaki köprü olduğunu gösteren dolaylı etki ise sınırın altında kaldı.`;
    },
    meaning: (s) =>
      `İlişkinin yalnızca yaklaşık ${pct((s.h4?.effects?.percentMediated ?? 0) / 100)}'i uyku üzerinden geçiyor. Dijital obezite ile erteleme arasındaki bağın büyük kısmı doğrudan. Uykunun rolü yok denemez; bu örneklem onu kesin göstermeye yetmedi.`,
    limits:
      "Uyku tek bir kalite sorusu ve beyan edilen saatlerle ölçüldü. Daha büyük bir örneklem ve ayrıntılı bir uyku ölçeğiyle sonuç değişebilir.",
    facts: (s) => {
      const h = s.h4 || {};
      const g = h.significance || {};
      return [
        ["a yolu (DO → uyku)", `${fmt(h.paths?.a, 3)} · ${pval(g.pathA?.pValue)}`],
        ["b yolu (uyku → erteleme)", `${fmt(h.paths?.b, 3)} · ${pval(g.pathB?.pValue)}`],
        ["Doğrudan etki (c′)", `${fmt(h.paths?.cPrime, 3)} · ${pval(g.pathCPrime?.pValue)}`],
        ["Dolaylı etki (a×b)", `${fmt(h.effects?.indirect, 3)} · ${pval(g.indirectEffect?.pValue)}`],
        ["Model R²", pct(h.modelFit?.rSquared, 1)],
      ];
    },
  },
  {
    id: "h5",
    img: "/assets/web/h5.webp",
    expect: "Beklentimiz: yaklaşık 4 saatte bir kırılma görürüz.",
    matched: false,
    answer: () => "Evet, ama 4 değil 6 saatte",
    code: "H5",
    method: "Eşik analizi",
    question: "Ekran süresinin 'buradan sonrası farklı' denebilecek bir sınırı var mı?",
    why: "Bir sınır varsa öğrencilere 'şu kadar saatin altında kal' gibi somut bir hedef verilebilir.",
    methodText:
      "Öğrencileri telefonlarının gösterdiği günlük ekran süresine göre ikişer saatlik gruplara ayırdık ve her grubun erteleme ortalamasına baktık. Düz bir artış eşik olmadığını, belirli bir noktadan sonra gelen sıçrama eşik olduğunu gösterir.",
    badge: () => ({ kind: "yes", label: "Destekleniyor · eşik 6 saat" }),
    metric: () => ({ value: 6, decimals: 0, suffix: " saat", label: "Ertelemenin sıçradığı nokta" }),
    summary: (s) => {
      const b = Object.fromEntries(s.h5.bins.map((x) => [x.label, x]));
      return `2 ile 6 saat arasında erteleme yerinde sayıyor (${fmt(b["2–4"]?.ae)} ve ${fmt(
        b["4–6"]?.ae
      )}). 6 saati geçen grupta ${fmt(b["6–8"]?.ae)}'e, 8 saati geçende ${fmt(b["8–10"]?.ae)}'e çıkıyor.`;
    },
    meaning: (s) =>
      `Bizim verimizde kırılma 6 saat civarında. Katılımcıların ${pct(
        s.screen.over6
      )}'si bu sınırın üzerinde. Ekran süresinin kendisi ertelemeyle zayıf ilişkili (r = ${fmt(
        s.rScreenAE
      )}); etkisi belli bir yoğunluktan sonra belirginleşiyor.`,
    limits: (s) =>
      `0–2 saat grubunda yalnızca ${s.h5.bins[0].n} kişi var, bu grup yorumlanmadı. Gruplar arası farklar için ayrıca bir anlamlılık testi yapılmadı; bulgu betimsel.`,
    facts: (s) => s.h5.bins.map((b) => [`${b.label} saat (n = ${b.n})`, fmt(b.ae)]),
  },
  {
    id: "h6",
    img: "/assets/web/h6.webp",
    expect: "Beklentimiz: FoMO yüksekse ilişki güçlenir.",
    matched: false,
    answer: (s) => `Ters yönde. Düşük FoMO r = ${fmt(s.h6.low.r)}, yüksek FoMO r = ${fmt(s.h6.high.r)}`,
    code: "H6",
    method: "Moderasyon",
    question: "Gelişmeleri kaçırma korkusu (FoMO) bu ilişkiyi güçlendiriyor mu?",
    why: "FoMO (fear of missing out), başkalarının yaşadığı bir şeyi kaçırma kaygısı. Bu kaygısı yüksek olanlarda telefonun ertelemeye etkisinin daha güçlü olacağını düşündük.",
    methodText:
      "Moderasyon, üçüncü bir değişkenin iki değişken arasındaki ilişkinin gücünü değiştirip değiştirmediğine bakar. Öğrencileri FoMO puanına göre ikiye ayırdık ve her grupta korelasyonu ayrı hesapladık. İki korelasyonun farkını Fisher z testiyle sınadık.",
    badge: () => ({ kind: "odd", label: "Beklenmedik yönde" }),
    metric: (s) => ({
      value: s.h6.high.r,
      decimals: 2,
      prefix: "r = ",
      label: `Yüksek FoMO grubunda (düşük grupta ${fmt(s.h6.low.r)})`,
    }),
    summary: (s) =>
      `Tersini bulduk. FoMO puanı düşük ${s.h6.low.n} öğrencide korelasyon ${fmt(s.h6.low.r)}. Yüksek ${
        s.h6.high.n
      } öğrencide ${fmt(s.h6.high.r)}'a düşüyor. Fark ${sigWord(s.h6.p)} (${pval(s.h6.p)}).`,
    meaning: () =>
      "FoMO'su yüksek öğrencilerde dijital obezite ve erteleme puanları zaten yüksek bir bölgede toplanıyor. Puanlar birbirine yakın olunca aralarındaki ilişki zayıf görünüyor. FoMO ilişkiyi güçlendirmiyor; bu grupta ertelemeyi açıklayan başka etkenler öne çıkıyor olabilir.",
    limits:
      "Ayrı bir FoMO ölçeği kullanmadık. FoMO puanını dijital obezite ölçeğinin üç maddesinin ortalamasıyla yaklaşık olarak hesapladık. Bu maddeler toplam puanın da içinde olduğu için sonuç temkinli okunmalı.",
    facts: (s) => [
      [`Düşük FoMO (n = ${s.h6.low.n})`, `r = ${fmt(s.h6.low.r, 3)} · ${pval(s.h6.low.p)}`],
      [`Yüksek FoMO (n = ${s.h6.high.n})`, `r = ${fmt(s.h6.high.r, 3)} · ${pval(s.h6.high.p)}`],
      ["Fark (Fisher z)", `${fmt(s.h6.z, 2)} · ${pval(s.h6.p)}`],
      ["FoMO maddeleri", "do_11, do_15, do_17"],
    ],
  },
];

export const findHypothesis = (id) => HYPOTHESES.find((h) => h.id === String(id).toLowerCase());

/** Alan bir fonksiyonsa study ile çağırır, değilse olduğu gibi döner */
export const resolve = (v, s) => (typeof v === "function" ? v(s) : v);
