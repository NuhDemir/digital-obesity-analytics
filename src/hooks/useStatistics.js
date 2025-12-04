import { useMemo } from "react";

/**
 * Veri istatistiklerini hesaplayan custom hook
 */
export function useStatistics(data) {
  const statistics = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        avgDigitalObesity: 0,
        avgProcrastination: 0,
        avgScreenTime: 0,
        avgSleepQuality: 0,
        genderCounts: {},
        digitalObesityKeys: [],
        procrastinationKeys: [],
        minMax: {
          digitalObesity: { min: 0, max: 0 },
          procrastination: { min: 0, max: 0 },
          sleepQuality: { min: 0, max: 0 },
          screenTime: { min: 0, max: 0 },
        },
      };
    }

    // Soru anahtarlarını al
    const digitalObesityKeys = Object.keys(data[0]).filter((k) =>
      k.startsWith("do_")
    );
    const procrastinationKeys = Object.keys(data[0]).filter((k) =>
      k.startsWith("ae_")
    );

    // Ortalamalar
    const avgDigitalObesity = (
      data.reduce((s, r) => s + (r.total_dijital_obezite || 0), 0) / data.length
    ).toFixed(1);

    const avgProcrastination = (
      data.reduce((s, r) => s + (r.total_akademik_erteleme || 0), 0) /
      data.length
    ).toFixed(1);

    const avgScreenTime = (
      data.reduce((s, r) => s + (r.ekran_suresi_saat || 0), 0) / data.length
    ).toFixed(1);

    const avgSleepQuality = (
      data.reduce((s, r) => s + (r.psqi_genel_kalite || 0), 0) / data.length
    ).toFixed(1);

    // Cinsiyet dağılımı
    const genderCounts = data.reduce((acc, row) => {
      const gender = row.cinsiyet_label || "Bilinmiyor";
      acc[gender] = (acc[gender] || 0) + 1;
      return acc;
    }, {});

    // Min/Max değerler
    const digitalObesityValues = data.map((r) => r.total_dijital_obezite || 0);
    const procrastinationValues = data.map(
      (r) => r.total_akademik_erteleme || 0
    );
    const sleepQualityValues = data.map((r) => r.psqi_genel_kalite || 0);
    const screenTimeValues = data.map((r) => r.ekran_suresi_saat || 0);

    const minMax = {
      digitalObesity: {
        min: Math.min(...digitalObesityValues),
        max: Math.max(...digitalObesityValues),
      },
      procrastination: {
        min: Math.min(...procrastinationValues),
        max: Math.max(...procrastinationValues),
      },
      sleepQuality: {
        min: Math.min(...sleepQualityValues),
        max: Math.max(...sleepQualityValues),
      },
      screenTime: {
        min: Math.min(...screenTimeValues).toFixed(1),
        max: Math.max(...screenTimeValues).toFixed(1),
      },
    };

    return {
      avgDigitalObesity,
      avgProcrastination,
      avgScreenTime,
      avgSleepQuality,
      genderCounts,
      digitalObesityKeys,
      procrastinationKeys,
      minMax,
    };
  }, [data]);

  return statistics;
}
