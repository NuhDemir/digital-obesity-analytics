import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import responsesRouter from "./routes/responses.js";

// .env dosyasını yükle
dotenv.config();

// Express uygulaması oluştur
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB'ye bağlan
connectDB();

// Routes
app.use("/api/responses", responsesRouter);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Endpoint bulunamadı",
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error:
      process.env.NODE_ENV === "development" ? err.message : "Sunucu hatası",
  });
});

// Server'ı başlat
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║     Digital Obesity Analytics API Server                   ║
╠════════════════════════════════════════════════════════════╣
║  🚀 Server running on: http://localhost:${PORT}              ║
║  📊 API Endpoints:                                         ║
║     GET /api/responses        - Tüm yanıtlar               ║
║     GET /api/responses/stats  - İstatistikler              ║
║     GET /api/responses/gender-stats - Cinsiyet stats       ║
║     GET /api/responses/correlation - Korelasyon verisi     ║
║     GET /api/health           - Sağlık kontrolü            ║
╚════════════════════════════════════════════════════════════╝
  `);
});

export default app;
