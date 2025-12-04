import mongoose from "mongoose";

/**
 * Anket Yanıtı Şeması
 * Google Forms'dan gelen tüm yanıtları saklayan model
 */
const SurveyResponseSchema = new mongoose.Schema(
  {
    // Demografik Bilgiler
    cinsiyet: {
      type: Number,
      enum: [1, 2], // 1: Kadın, 2: Erkek
      required: true,
    },
    cinsiyet_label: {
      type: String,
      enum: ["Kadın", "Erkek"],
      required: true,
    },
    yas: {
      type: Number,
      min: 16,
      max: 100,
    },
    sinif: {
      type: Number,
      min: 1,
      max: 6,
    },
    gno: {
      type: Number,
      min: 0,
      max: 4,
    },

    // Ekran Süresi
    ekran_suresi_saat: {
      type: Number,
      min: 0,
      max: 24,
    },

    // Dijital Obezite Ölçeği (33 madde)
    // Her madde 1-5 arası Likert değer alır
    do_1: { type: Number, min: 1, max: 5 },
    do_2: { type: Number, min: 1, max: 5 },
    do_3: { type: Number, min: 1, max: 5 },
    do_4: { type: Number, min: 1, max: 5 },
    do_5: { type: Number, min: 1, max: 5 },
    do_6: { type: Number, min: 1, max: 5 },
    do_7: { type: Number, min: 1, max: 5 },
    do_8: { type: Number, min: 1, max: 5 },
    do_9: { type: Number, min: 1, max: 5 },
    do_10: { type: Number, min: 1, max: 5 },
    do_11: { type: Number, min: 1, max: 5 },
    do_12: { type: Number, min: 1, max: 5 },
    do_13: { type: Number, min: 1, max: 5 },
    do_14: { type: Number, min: 1, max: 5 },
    do_15: { type: Number, min: 1, max: 5 },
    do_16: { type: Number, min: 1, max: 5 },
    do_17: { type: Number, min: 1, max: 5 },
    do_18: { type: Number, min: 1, max: 5 },
    do_19: { type: Number, min: 1, max: 5 },
    do_20: { type: Number, min: 1, max: 5 },
    do_21: { type: Number, min: 1, max: 5 },
    do_22: { type: Number, min: 1, max: 5 },
    do_23: { type: Number, min: 1, max: 5 },
    do_24: { type: Number, min: 1, max: 5 },
    do_25: { type: Number, min: 1, max: 5 },
    do_26: { type: Number, min: 1, max: 5 },
    do_27: { type: Number, min: 1, max: 5 },
    do_28: { type: Number, min: 1, max: 5 },
    do_29: { type: Number, min: 1, max: 5 },
    do_30: { type: Number, min: 1, max: 5 },
    do_31: { type: Number, min: 1, max: 5 },
    do_32: { type: Number, min: 1, max: 5 },
    do_33: { type: Number, min: 1, max: 5 },

    // Akademik Erteleme Ölçeği (19 madde)
    ae_1: { type: Number, min: 1, max: 5 },
    ae_2: { type: Number, min: 1, max: 5 },
    ae_3: { type: Number, min: 1, max: 5 },
    ae_4: { type: Number, min: 1, max: 5 },
    ae_5: { type: Number, min: 1, max: 5 },
    ae_6: { type: Number, min: 1, max: 5 },
    ae_7: { type: Number, min: 1, max: 5 },
    ae_8: { type: Number, min: 1, max: 5 },
    ae_9: { type: Number, min: 1, max: 5 },
    ae_10: { type: Number, min: 1, max: 5 },
    ae_11: { type: Number, min: 1, max: 5 },
    ae_12: { type: Number, min: 1, max: 5 },
    ae_13: { type: Number, min: 1, max: 5 },
    ae_14: { type: Number, min: 1, max: 5 },
    ae_15: { type: Number, min: 1, max: 5 },
    ae_16: { type: Number, min: 1, max: 5 },
    ae_17: { type: Number, min: 1, max: 5 },
    ae_18: { type: Number, min: 1, max: 5 },
    ae_19: { type: Number, min: 1, max: 5 },

    // Uyku Verileri
    uyku_yatis: { type: String }, // Saat formatı
    uyku_dalma_suresi: { type: Number }, // Dakika
    uyku_kalkis: { type: String }, // Saat formatı
    uyku_suresi: { type: Number }, // Saat
    uyku_kalitesi: { type: Number, min: 1, max: 4 }, // 1: Çok kötü, 2: Oldukça kötü, 3: Oldukça iyi, 4: Çok iyi

    // Hesaplanmış Toplam Skorlar
    total_dijital_obezite: {
      type: Number,
    },
    do_ortalama: {
      type: Number,
    },
    total_akademik_erteleme: {
      type: Number,
    },
    ae_ortalama: {
      type: Number,
    },

    // Dikkat Kontrolü
    dikkat_kontrolu_gecti: {
      type: Boolean,
      default: true,
    },

    // Meta Bilgiler
    importedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    collection: "survey_responses",
  }
);

// Cinsiyet label'ı otomatik set eden middleware
SurveyResponseSchema.pre("save", async function () {
  if (this.cinsiyet === 1) {
    this.cinsiyet_label = "Kadın";
  } else if (this.cinsiyet === 2) {
    this.cinsiyet_label = "Erkek";
  }
});

// Virtual: Dijital Obezite Ortalaması
SurveyResponseSchema.virtual("avg_dijital_obezite").get(function () {
  if (!this.total_dijital_obezite) return null;
  return (this.total_dijital_obezite / 29).toFixed(2);
});

// Virtual: Akademik Erteleme Ortalaması
SurveyResponseSchema.virtual("avg_akademik_erteleme").get(function () {
  if (!this.total_akademik_erteleme) return null;
  return (this.total_akademik_erteleme / 12).toFixed(2);
});

// JSON çıktısına virtual alanları dahil et
SurveyResponseSchema.set("toJSON", { virtuals: true });
SurveyResponseSchema.set("toObject", { virtuals: true });

// İstatistik metodları
SurveyResponseSchema.statics.getStatistics = async function () {
  const stats = await this.aggregate([
    {
      $group: {
        _id: null,
        totalResponses: { $sum: 1 },
        avgDigitalObesity: { $avg: "$total_dijital_obezite" },
        avgProcrastination: { $avg: "$total_akademik_erteleme" },
        avgScreenTime: { $avg: "$ekran_suresi_saat" },
        minDigitalObesity: { $min: "$total_dijital_obezite" },
        maxDigitalObesity: { $max: "$total_dijital_obezite" },
        minProcrastination: { $min: "$total_akademik_erteleme" },
        maxProcrastination: { $max: "$total_akademik_erteleme" },
      },
    },
  ]);

  const genderStats = await this.aggregate([
    {
      $group: {
        _id: "$cinsiyet_label",
        count: { $sum: 1 },
        avgDigitalObesity: { $avg: "$total_dijital_obezite" },
        avgProcrastination: { $avg: "$total_akademik_erteleme" },
        avgScreenTime: { $avg: "$ekran_suresi_saat" },
      },
    },
  ]);

  return {
    overall: stats[0] || {},
    byGender: genderStats,
  };
};

// Cinsiyet dağılımı
SurveyResponseSchema.statics.getGenderDistribution = async function () {
  return this.aggregate([
    {
      $group: {
        _id: "$cinsiyet_label",
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        gender: "$_id",
        count: 1,
        _id: 0,
      },
    },
  ]);
};

const SurveyResponse = mongoose.model("SurveyResponse", SurveyResponseSchema);

export default SurveyResponse;
