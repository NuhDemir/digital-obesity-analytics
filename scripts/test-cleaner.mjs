import { cleanData } from "../src/utils/dataCleaner.js";

// Mock data simulating what PapaParse returns
const mockRawData = [
  {
    Cinsiyet: "1",
    Yaş: "22",
    "Sosyal medyada paylaşımım olumlu bir yorum veya beğeni aldığında kendimi daha iyi hissederim.":
      "5", // do_1 -> ego
    "Sosyal medyadaki kendi paylaşımlarımı beğenirim.": "4", // do_2 -> ego
    "Sosyal medyada paylaşımlarım beğenildiğinde bu öz saygımı artırır.": "3", // do_3 -> ego
    "Sosyal medyada paylaştığım fotoğrafların aldığı beğenileri takip etmekten hoşlanırım.":
      "2", // do_4 -> ego
    "Arama motorlarında kendi adımı aratırım.": "1", // do_5 -> ego
    "Bir iş üzerinde çalışmayı bıraktığımda dijital medyada (sosyal medya, e-ticaret siteleri, web siteleri vb.) vakit geçirmekten hoşlanırım.":
      "5", // do_6 -> ego

    // Dependency items (do_7 - do_14)
    "Sosyal medyada paylaştığım fotoğraflara bakmaktan kendimi alamam.": "5", // do_7

    // Procrastination items
    "Daha önemli bir işim olmamasına rağmen gereksiz yere akademik görevlerimi ertelerim.":
      "4", // ae_1
  },
];

console.log("Running cleanData test...");
const cleaned = cleanData(mockRawData);

console.log("Cleaned Data Result:");
console.log(JSON.stringify(cleaned[0], null, 2));

if (cleaned[0].sub_ego !== undefined) {
  console.log("SUCCESS: sub_ego is present:", cleaned[0].sub_ego);
} else {
  console.error("FAILURE: sub_ego is missing!");
}

if (cleaned[0].sub_dependency !== undefined) {
  console.log("SUCCESS: sub_dependency is present:", cleaned[0].sub_dependency);
} else {
  console.error("FAILURE: sub_dependency is missing!");
}
