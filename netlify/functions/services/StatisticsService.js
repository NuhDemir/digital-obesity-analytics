import { HypothesisService } from "./HypothesisService.js";

export class StatisticsService {
  static async getGeneralStats() {
    const data = await HypothesisService.getAllData();

    const totalResponses = data.length;
    if (totalResponses === 0) return { totalResponses: 0 };

    const avg = (key) => {
      const valid = data.filter((d) => d[key] != null);
      if (valid.length === 0) return 0;
      return valid.reduce((a, b) => a + b[key], 0) / valid.length;
    };

    return {
      totalResponses,
      avgDigitalObesity: avg("total_dijital_obezite"),
      avgProcrastination: avg("total_akademik_erteleme"),
      avgScreenTime: avg("ekran_suresi_saat"),
      // Add more stats as needed
    };
  }
}
