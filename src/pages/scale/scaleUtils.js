// Tüm ölçekler ve maddeler (modüler veri kaynağı)
import { BookOpen, Brain, Moon } from "lucide-react";

export const SURVEY_SCALES = [
  {
    id: "digital_obesity",
    title: "Dijital Obezite Ölçeği",
    description:
      "Bireylerin dijital medya kullanım alışkanlıklarını ve bağımlılık düzeylerini ölçen 33 maddelik ölçek.",
    icon: Brain,
    color: "accent-gold",
    bgColor: "bg-accent-gold/20",
    borderColor: "border-accent-gold/30",
    items: [
      {
        code: "do_1",
        text: "Sosyal medyada paylaşımım olumlu bir yorum veya beğeni aldığında kendimi daha iyi hissederim.",
      },
      {
        code: "do_2",
        text: "Sosyal medyadaki kendi paylaşımlarımı beğenirim.",
      },
      {
        code: "do_3",
        text: "Sosyal medyada paylaşımlarım beğenildiğinde bu öz saygımı artırır.",
      },
      {
        code: "do_4",
        text: "Sosyal medyada paylaştığım fotoğrafların aldığı beğenileri takip etmekten hoşlanırım.",
      },
      { code: "do_5", text: "Arama motorlarında kendi adımı aratırım." },
      {
        code: "do_6",
        text: "Bir iş üzerinde çalışmayı bıraktığımda dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) vakit geçirmekten hoşlanırım.",
      },
      {
        code: "do_7",
        text: "Sosyal medyada paylaştığım fotoğraflara bakmaktan kendimi alamam.",
      },
      {
        code: "do_8",
        text: "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) bulunduğumda kendimi iyi hissederim.",
      },
      {
        code: "do_9",
        text: "Günlük hayatımı olumsuz etkilemesine rağmen sosyal medyada birkaç saat harcarım.",
      },
      { code: "do_10", text: "Uyanır uyanmaz sosyal medyayı kontrol ederim." },
      {
        code: "do_11",
        text: "Başka insanların sosyal medyada neler yaptığını merak ederim.",
      },
      {
        code: "do_12",
        text: "Ne zaman sıkılsam dijital medyayı (sosyal medya, e-ticaret siteleri, web siteleri vb.) kontrol ederim.",
      },
      {
        code: "do_13",
        text: "Günde 2 saatten fazla vaktimi dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) harcarım.",
      },
      {
        code: "do_14",
        text: "Sosyal medya hesabımın hacklenebileceği fikri beni tedirgin eder.",
      },
      {
        code: "do_15",
        text: "Günlük aktiviteleri yerine getirmek için dijital medya (sosyal medya, e-ticaret siteleri, web siteleri vb.) kullanımını ertelerim.",
      },
      {
        code: "do_16",
        text: "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) geçirilen süre bir önceki seferden daha az olmalıdır.",
      },
      {
        code: "do_17",
        text: "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) vakit geçirmek için daha az uyuyabilirim.",
      },
      {
        code: "do_18",
        text: "Dijital medya (sosyal medya, e-ticaret siteleri, web siteleri vb.) olmadan kendimi yalnız hissederim.",
      },
      {
        code: "do_19",
        text: "Dijital medya (sosyal medya, e-ticaret siteleri, web siteleri vb.), kişiyi günlük hayattan uzaklaştırmadan kullanılmalıdır.",
      },
      {
        code: "do_20",
        text: "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) vakit geçirmediğimde mutlu hissederim.",
      },
      {
        code: "do_21",
        text: "Sosyal medyada başkalarının paylaşımlarını okuyarak uzun zaman harcarım.",
      },
      {
        code: "do_22",
        text: "Dijital medya sayfalarını (sosyal medya, e-ticaret siteleri, web siteleri vb.) sürekli yenilerim.",
      },
      {
        code: "do_23",
        text: "Dijital medyayı (sosyal medya, e-ticaret siteleri, web siteleri vb.) kullanmayı bırakmak istememe rağmen bırakamıyorum.",
      },
      {
        code: "do_24",
        text: "İnternete erişemezsem (yavaş bağlantı, kesinti vb.) huzursuz hissetmem.",
      },
      {
        code: "do_25",
        text: "Dijital cihazların (telefon, bilgisayar, tablet vb.) şarjı bittiğinde endişelenmem.",
      },
      { code: "do_26", text: "Akıllı telefonumu kaybetmekten korkarım." },
      {
        code: "do_27",
        text: "Dijital medya (sosyal medya, e-ticaret siteleri, web siteleri vb.) bilgiye daha kolay ve hızlı erişim sağlar.",
      },
      {
        code: "do_28",
        text: "Boş vaktimi dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) geçirmekten hoşlanmam.",
      },
      {
        code: "do_29",
        text: "Zaman kavramını umursamadan dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) çok fazla içerik indiririm.",
      },
      {
        code: "do_30",
        text: "Günlük aktivitelerimin çoğu dijital medyayı (sosyal medya, e-ticaret siteleri, web siteleri vb.) içerir.",
      },
      {
        code: "do_31",
        text: "Dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) giderek daha az içerik tüketiyorum.",
      },
      {
        code: "do_32",
        text: "İnternette duyduğum bilgileri araştırır ve doğruluğunu teyit ederim.",
      },
      {
        code: "do_33",
        text: "Hasta olduğumu düşündüğümde, hastalığı internette araştırır ve internetten öğrendiğim bilgileri uygularım.",
      },
    ],
  },
  {
    id: "academic_procrastination",
    title: "Akademik Erteleme (Sorumsuzluk) Ölçeği",
    description:
      "Öğrencilerin akademik görevlerini erteleme eğilimlerini ölçen 19 maddelik ölçek.",
    icon: BookOpen,
    color: "accent-teal",
    bgColor: "bg-accent-teal/20",
    borderColor: "border-accent-teal/30",
    items: [
      {
        code: "ae_1",
        text: "Daha önemli bir işim olmamasına rağmen gereksiz yere akademik görevlerimi ertelerim.",
      },
      {
        code: "ae_2",
        text: "Plansız biri olduğum için akademik görevlerimi yapmayı son anlara kadar ertelerim.",
      },
      {
        code: "ae_3",
        text: "Çalışma motivasyonum düşük olduğu için ödev yapma ve sınavlara hazırlanma gibi görevlerimi yapmayı ertelerim.",
      },
      {
        code: "ae_4",
        text: "Gereksiz mazeretlerle sınavlara hazırlanmayı son güne kadar geciktiririm.",
      },
      {
        code: "ae_5",
        text: "Beni harekete geçirecek güç olmadığı için akademik görevlerimi yapmayı, başka güne ertelerim.",
      },
      {
        code: "ae_6",
        text: "İşlerimi öncelik sırasına göre belirlemediğim için akademik görevlerimi yapmayı son güne bırakırım.",
      },
      {
        code: "ae_7",
        text: "Ödev teslim tarihinin yaklaşmasına rağmen ödevlerimi yapma isteğim olmuyor.",
      },
      {
        code: "ae_8",
        text: "Akademik görevlerimi yapma isteğim olmadığı için onları yapmayı son anlara bırakırım.",
      },
      {
        code: "ae_9",
        text: "Vicdan azabı çeksem de zamanımın çoğunu ders çalışmak yerine keyif verici aktivitelerle geçiririm.",
      },
      {
        code: "ae_10",
        text: "Yetersiz güdülenmeden dolayı sınavlara son günlerde çalışırım.",
      },
      {
        code: "ae_11",
        text: "Kendime bu kez ders çalışmaya başlayacağım deyip de yine ders çalışmayan biriyim.",
      },
      { code: "ae_12", text: "Ben bir zaman israfçısıyım." },
      {
        code: "ae_13",
        text: "Çokça çaba harcattıran akademik görevleri yapmayı, son ana bırakırım.",
      },
      {
        code: "ae_14",
        text: "Sosyal aktivitelere (film izlemek, gezmek, oyun oynamak vb.) bolca zaman ayırdığım için akademik görevlerimi yapmayı son ana bırakırım.",
      },
      {
        code: "ae_15",
        text: "Önemli akademik görevlerimi bile son anlarda yaparım.",
      },
      {
        code: "ae_16",
        text: "Akademik görevlerimi yapmaya başladığımda, kendimi motive edemem.",
      },
      {
        code: "ae_17",
        text: "Başarısız olma kaygısından dolayı ders çalışma ya da sınavlara hazırlanma gibi sorumluluklarımı yapmayı geciktiririm.",
      },
      {
        code: "ae_18",
        text: "Sadece ders çalışmaya başlamak bile uzun zamanımı alır.",
      },
      {
        code: "ae_19",
        text: "Akademik görevlere ne kadar zaman ayıracağımı önceden planlarım.",
      },
    ],
  },
  {
    id: "sleep_quality",
    title: "Uyku Kalitesi Ölçeği",
    description:
      "Katılımcıların uyku alışkanlıklarını ve kalitesini değerlendiren 5 maddelik ölçek.",
    icon: Moon,
    color: "purple-400",
    bgColor: "bg-purple-500/20",
    borderColor: "border-purple-500/30",
    items: [
      {
        code: "uyku_yatis",
        text: "Geçen ay geceleri genellikle ne zaman yattınız?",
        type: "time",
      },
      {
        code: "uyku_dalma",
        text: "Geçen ay geceleri uykuya dalmanız genellikle ne kadar zaman aldı?",
        type: "duration",
      },
      {
        code: "uyku_kalkis",
        text: "Geçen ay sabahları genellikle ne zaman kalktınız?",
        type: "time",
      },
      {
        code: "uyku_suresi",
        text: "Geçen ay, geceleri kaç saat gerçekten uyudunuz?",
        type: "hours",
      },
      {
        code: "uyku_kalitesi",
        text: "Geçen ay, uyku kalitenizi tümüyle nasıl değerlendirebilirsiniz?",
        type: "quality",
      },
    ],
  },
];
// Ölçek yardımcı fonksiyonları ve sabitler

export const LIKERT_LABELS = [
  "Kesinlikle Katılmıyorum",
  "Katılmıyorum",
  "Kararsızım",
  "Katılıyorum",
  "Kesinlikle Katılıyorum",
];

export const LIKERT_SHORT = ["1", "2", "3", "4", "5"];
export const BAR_COLORS = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#10b981",
];

export function calculateItemStats(data, itemCode) {
  if (!data || data.length === 0) return null;
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let validCount = 0;
  let sum = 0;
  data.forEach((response) => {
    const value = response[itemCode];
    if (value >= 1 && value <= 5) {
      distribution[value]++;
      validCount++;
      sum += value;
    }
  });
  if (validCount === 0) return null;
  const mean = sum / validCount;
  const chartData = LIKERT_LABELS.map((label, index) => ({
    name: LIKERT_SHORT[index],
    fullName: label,
    count: distribution[index + 1],
    percentage: Math.round((distribution[index + 1] / validCount) * 100),
  }));
  return {
    distribution,
    validCount,
    mean: mean.toFixed(2),
    chartData,
  };
}
