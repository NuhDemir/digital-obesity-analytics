import { HypothesisService } from "./HypothesisService.js";

export class StatisticsService {
  static async getGeneralStats() {
    const data = await HypothesisService.getAllData();

    if (!data || data.length === 0) {
      return {
        totalResponses: 0,
        avgDigitalObesity: 0,
        avgProcrastination: 0,
        avgScreenTime: 0,
        genderStats: { male: 0, female: 0 }
      };
    }

    const totalResponses = data.length;

    const avg = (key) => {
      const valid = data.filter((d) => d[key] != null && !isNaN(d[key]));
      if (valid.length === 0) return 0;
      const sum = valid.reduce((a, b) => a + Number(b[key]), 0);
      return Math.round((sum / valid.length) * 100) / 100;
    };

    const countGender = (val) => data.filter(d => d.cinsiyet === val).length;

    return {
      totalResponses,
      avgDigitalObesity: avg("do_ortalama") || avg("total_dijital_obezite"),
      avgProcrastination: avg("ae_ortalama") || avg("total_akademik_erteleme"),
      avgScreenTime: avg("ekran_suresi_saat"),
      genderStats: {
        male: countGender(2),
        female: countGender(1)
      }
    };
  }
}
