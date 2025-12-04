import express from "express";
import SurveyResponse from "../models/SurveyResponse.js";

const router = express.Router();

/**
 * GET /api/responses
 * Tüm anket yanıtlarını getir
 */
router.get("/", async (req, res) => {
  try {
    const responses = await SurveyResponse.find({}).lean();
    res.json({
      success: true,
      count: responses.length,
      data: responses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/responses/stats
 * İstatistikleri getir
 */
router.get("/stats", async (req, res) => {
  try {
    const stats = await SurveyResponse.getStatistics();
    const genderDist = await SurveyResponse.getGenderDistribution();

    res.json({
      success: true,
      data: {
        ...stats,
        genderDistribution: genderDist,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/responses/gender-stats
 * Cinsiyete göre detaylı istatistikler
 */
router.get("/gender-stats", async (req, res) => {
  try {
    const stats = await SurveyResponse.aggregate([
      {
        $group: {
          _id: "$cinsiyet_label",
          count: { $sum: 1 },
          avgDigitalObesity: { $avg: "$total_dijital_obezite" },
          avgProcrastination: { $avg: "$total_akademik_erteleme" },
          avgScreenTime: { $avg: "$ekran_suresi_saat" },
          minDigitalObesity: { $min: "$total_dijital_obezite" },
          maxDigitalObesity: { $max: "$total_dijital_obezite" },
          stdDevDigitalObesity: { $stdDevPop: "$total_dijital_obezite" },
        },
      },
      {
        $project: {
          gender: "$_id",
          count: 1,
          avgDigitalObesity: { $round: ["$avgDigitalObesity", 2] },
          avgProcrastination: { $round: ["$avgProcrastination", 2] },
          avgScreenTime: { $round: ["$avgScreenTime", 2] },
          minDigitalObesity: 1,
          maxDigitalObesity: 1,
          stdDevDigitalObesity: { $round: ["$stdDevDigitalObesity", 2] },
          _id: 0,
        },
      },
    ]);

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/responses/distribution/:field
 * Belirli bir alanın dağılımını getir
 */
router.get("/distribution/:field", async (req, res) => {
  try {
    const { field } = req.params;
    const allowedFields = [
      "cinsiyet_label",
      "sinif",
      "yas",
      "total_dijital_obezite",
      "total_akademik_erteleme",
    ];

    if (!allowedFields.includes(field)) {
      return res.status(400).json({
        success: false,
        error: `Geçersiz alan. İzin verilenler: ${allowedFields.join(", ")}`,
      });
    }

    const distribution = await SurveyResponse.aggregate([
      {
        $group: {
          _id: `$${field}`,
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      field,
      data: distribution,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/responses/correlation
 * Dijital Obezite ve Akademik Erteleme korelasyonu için veri
 */
router.get("/correlation", async (req, res) => {
  try {
    const data = await SurveyResponse.find(
      {
        total_dijital_obezite: { $ne: null },
        total_akademik_erteleme: { $ne: null },
      },
      {
        total_dijital_obezite: 1,
        total_akademik_erteleme: 1,
        cinsiyet_label: 1,
        ekran_suresi_saat: 1,
      }
    ).lean();

    res.json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
