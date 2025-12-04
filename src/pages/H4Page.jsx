import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Users,
  BarChart3,
  CheckCircle2,
  XCircle,
  Info,
  BookOpen,
  Target,
  Lightbulb,
  Moon,
  ArrowRightCircle,
  AlertTriangle,
  Percent,
  TrendingUp,
} from "lucide-react";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Line,
  ComposedChart,
  Legend,
  ZAxis,
} from "recharts";
import Navbar from "../components/layout/Navbar";
import { useData } from "../hooks/useData";

/**
 * H4 Hipotez Sayfası - Aracılık Etkisi (Mediation Analysis)
 *
 * Hipotez: "Uyku kalitesi, dijital obezite ile akademik erteleme arasındaki
 * ilişkide kısmi aracı (partial mediator) rol oynamaktadır."
 *
 * Model: Dijital Obezite (X) → Uyku Bozukluğu (M) → Akademik Erteleme (Y)
 *
 * Baron & Kenny (1986) Adımları:
 * 1. X → Y ilişkisi anlamlı olmalı (c yolu)
 * 2. X → M ilişkisi anlamlı olmalı (a yolu)
 * 3. M → Y ilişkisi anlamlı olmalı (X kontrol edildiğinde) (b yolu)
 * 4. X → Y ilişkisi, M eklendiğinde azalmalı (c' < c) - kısmi aracılık
 *    veya anlamsız hale gelmeli - tam aracılık
 */

// Renk paleti
const COLORS = {
  primary: "#c9a227", // accent-gold - Dijital Obezite
  mediator: "#a855f7", // purple - Uyku Kalitesi
  outcome: "#2dd4bf", // accent-teal - Akademik Erteleme
  path: "#fb7185", // accent-coral - Yollar
  indirect: "#60a5fa", // blue - Dolaylı etki
};

/**
 * Ortalama hesaplama
 */
function calculateMean(values) {
  if (!values.length) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

/**
 * Standart sapma hesaplama
 */
function calculateStdDev(values) {
  if (values.length < 2) return 0;
  const mean = calculateMean(values);
  const squaredDiffs = values.map((v) => Math.pow(v - mean, 2));
  return Math.sqrt(
    squaredDiffs.reduce((a, b) => a + b, 0) / (values.length - 1)
  );
}

/**
 * Pearson Korelasyon Hesaplama
 */
function calculatePearsonCorrelation(xValues, yValues) {
  const n = xValues.length;
  if (n < 3) return { r: 0, pValue: 1, isSignificant: false };

  const xMean = calculateMean(xValues);
  const yMean = calculateMean(yValues);

  let numerator = 0;
  let sumXSquared = 0;
  let sumYSquared = 0;

  for (let i = 0; i < n; i++) {
    const xDiff = xValues[i] - xMean;
    const yDiff = yValues[i] - yMean;
    numerator += xDiff * yDiff;
    sumXSquared += xDiff * xDiff;
    sumYSquared += yDiff * yDiff;
  }

  const denominator = Math.sqrt(sumXSquared * sumYSquared);
  const r = denominator === 0 ? 0 : numerator / denominator;

  // t-değeri ve p-değeri hesaplama
  const tValue = (r * Math.sqrt(n - 2)) / Math.sqrt(1 - r * r);
  const df = n - 2;
  const absT = Math.abs(tValue);

  let pValue;
  if (df > 30) {
    const z = absT;
    const p = Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
    pValue = Math.min(1, 2 * p * (1 + 0.33 * z + 0.04 * z * z));
  } else {
    const x = df / (df + tValue * tValue);
    pValue = Math.min(1, x);
  }

  return {
    r,
    pValue,
    isSignificant: pValue < 0.05,
    n,
  };
}

/**
 * Basit Lineer Regresyon Hesaplama
 */
function calculateSimpleRegression(xValues, yValues) {
  const n = xValues.length;
  if (n < 3) return null;

  const xMean = calculateMean(xValues);
  const yMean = calculateMean(yValues);

  let ssXY = 0,
    ssXX = 0,
    ssYY = 0;
  for (let i = 0; i < n; i++) {
    const xDiff = xValues[i] - xMean;
    const yDiff = yValues[i] - yMean;
    ssXY += xDiff * yDiff;
    ssXX += xDiff * xDiff;
    ssYY += yDiff * yDiff;
  }

  const beta = ssXX === 0 ? 0 : ssXY / ssXX;
  const intercept = yMean - beta * xMean;

  // R-squared
  const ssTot = ssYY;
  let ssRes = 0;
  for (let i = 0; i < n; i++) {
    const predicted = intercept + beta * xValues[i];
    ssRes += Math.pow(yValues[i] - predicted, 2);
  }
  const rSquared = ssTot === 0 ? 0 : 1 - ssRes / ssTot;

  // Standard error and t-value
  const mse = ssRes / (n - 2);
  const seBeta = Math.sqrt(mse / ssXX);
  const tValue = seBeta === 0 ? 0 : beta / seBeta;

  // Approximate p-value
  const df = n - 2;
  const absT = Math.abs(tValue);
  let pValue;
  if (df > 30) {
    const z = absT;
    const p = Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
    pValue = Math.min(1, 2 * p * (1 + 0.33 * z + 0.04 * z * z));
  } else {
    const x = df / (df + tValue * tValue);
    pValue = Math.min(1, x);
  }

  // Standardized beta
  const xStd = calculateStdDev(xValues);
  const yStd = calculateStdDev(yValues);
  const standardizedBeta = xStd === 0 || yStd === 0 ? 0 : beta * (xStd / yStd);

  return {
    beta,
    standardizedBeta,
    intercept,
    rSquared,
    tValue,
    pValue,
    isSignificant: pValue < 0.05,
    n,
    seBeta,
  };
}

/**
 * Çoklu Regresyon Hesaplama (2 bağımsız değişken)
 * Y = b0 + b1*X1 + b2*X2
 */
function calculateMultipleRegression(x1Values, x2Values, yValues) {
  const n = x1Values.length;
  if (n < 4) return null;

  // Ortalamalar
  const x1Mean = calculateMean(x1Values);
  const x2Mean = calculateMean(x2Values);
  const yMean = calculateMean(yValues);

  // Varyans ve kovaryanslar
  let ssX1 = 0,
    ssX2 = 0,
    ssY = 0;
  let ssX1X2 = 0,
    ssX1Y = 0,
    ssX2Y = 0;

  for (let i = 0; i < n; i++) {
    const x1Diff = x1Values[i] - x1Mean;
    const x2Diff = x2Values[i] - x2Mean;
    const yDiff = yValues[i] - yMean;

    ssX1 += x1Diff * x1Diff;
    ssX2 += x2Diff * x2Diff;
    ssY += yDiff * yDiff;
    ssX1X2 += x1Diff * x2Diff;
    ssX1Y += x1Diff * yDiff;
    ssX2Y += x2Diff * yDiff;
  }

  // Beta katsayıları (matris çözümü)
  const denom = ssX1 * ssX2 - ssX1X2 * ssX1X2;
  if (denom === 0) return null;

  const b1 = (ssX2 * ssX1Y - ssX1X2 * ssX2Y) / denom;
  const b2 = (ssX1 * ssX2Y - ssX1X2 * ssX1Y) / denom;
  const b0 = yMean - b1 * x1Mean - b2 * x2Mean;

  // R-squared
  let ssRes = 0;
  for (let i = 0; i < n; i++) {
    const predicted = b0 + b1 * x1Values[i] + b2 * x2Values[i];
    ssRes += Math.pow(yValues[i] - predicted, 2);
  }
  const rSquared = ssY === 0 ? 0 : 1 - ssRes / ssY;

  // Standard errors ve t değerleri
  const mse = ssRes / (n - 3);
  const covMatrix = [
    [ssX2 / denom, -ssX1X2 / denom],
    [-ssX1X2 / denom, ssX1 / denom],
  ];

  const seB1 = Math.sqrt(mse * covMatrix[0][0]);
  const seB2 = Math.sqrt(mse * covMatrix[1][1]);

  const t1 = seB1 === 0 ? 0 : b1 / seB1;
  const t2 = seB2 === 0 ? 0 : b2 / seB2;

  // p-değerleri
  const df = n - 3;
  function approxPValue(t, df) {
    const absT = Math.abs(t);
    if (df > 30) {
      const z = absT;
      const p = Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
      return Math.min(1, 2 * p * (1 + 0.33 * z + 0.04 * z * z));
    } else {
      const x = df / (df + t * t);
      return Math.min(1, x);
    }
  }

  const p1 = approxPValue(t1, df);
  const p2 = approxPValue(t2, df);

  // Standardized betas
  const x1Std = calculateStdDev(x1Values);
  const x2Std = calculateStdDev(x2Values);
  const yStd = calculateStdDev(yValues);

  const stdB1 = yStd === 0 ? 0 : b1 * (x1Std / yStd);
  const stdB2 = yStd === 0 ? 0 : b2 * (x2Std / yStd);

  return {
    b0,
    b1,
    b2,
    stdB1,
    stdB2,
    rSquared,
    t1,
    t2,
    p1,
    p2,
    isB1Significant: p1 < 0.05,
    isB2Significant: p2 < 0.05,
    n,
    seB1,
    seB2,
  };
}

/**
 * Sobel Test - Dolaylı etkinin anlamlılığı
 * z = (a * b) / sqrt(b² * SEa² + a² * SEb²)
 */
function calculateSobelTest(a, seA, b, seB) {
  const ab = a * b;
  const seAB = Math.sqrt(b * b * seA * seA + a * a * seB * seB);
  const z = seAB === 0 ? 0 : ab / seAB;

  // z'den p-değeri (normal dağılım)
  const absZ = Math.abs(z);
  const pValue =
    2 * (1 - 0.5 * (1 + Math.sign(absZ) * (1 - Math.exp((-absZ * absZ) / 2))));

  // Daha doğru yaklaşım
  const approxP =
    ((2 * Math.exp(-0.5 * absZ * absZ)) / Math.sqrt(2 * Math.PI)) *
    (1 + 0.33 * absZ);

  return {
    z,
    pValue: Math.min(1, Math.max(0, approxP)),
    isSignificant: absZ > 1.96,
    indirectEffect: ab,
    seIndirect: seAB,
  };
}

// Custom Tooltip for Scatter Plot
function CustomTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-forest-800/95 backdrop-blur-sm p-4 rounded-lg shadow-xl border border-cream-dark/20">
        <div className="space-y-1 text-sm">
          <p className="text-cream-muted">
            Dijital Obezite:{" "}
            <span className="text-accent-gold font-semibold">
              {data.x?.toFixed(1)}
            </span>
          </p>
          <p className="text-cream-muted">
            Uyku Kalitesi:{" "}
            <span className="text-purple-400 font-semibold">
              {data.m?.toFixed(1)}
            </span>
          </p>
          <p className="text-cream-muted">
            Akademik Erteleme:{" "}
            <span className="text-accent-teal font-semibold">
              {data.y?.toFixed(1)}
            </span>
          </p>
        </div>
      </div>
    );
  }
  return null;
}

export default function H4Page() {
  const { data, loading, error } = useData();

  // Aracılık (Mediation) Analizi
  const mediationAnalysis = useMemo(() => {
    if (!data || data.length === 0) return null;

    // Geçerli verileri filtrele
    // X: total_dijital_obezite
    // M: psqi_genel_kalite (uyku kalitesi - yüksek = kötü)
    // Y: total_akademik_erteleme
    const validData = data.filter(
      (d) =>
        d.total_dijital_obezite != null &&
        d.psqi_genel_kalite != null &&
        d.total_akademik_erteleme != null &&
        !isNaN(d.total_dijital_obezite) &&
        !isNaN(d.psqi_genel_kalite) &&
        !isNaN(d.total_akademik_erteleme)
    );

    if (validData.length < 20) return null;

    const xValues = validData.map((d) => Number(d.total_dijital_obezite));
    const mValues = validData.map((d) => Number(d.psqi_genel_kalite));
    const yValues = validData.map((d) => Number(d.total_akademik_erteleme));

    // Baron & Kenny Adımları

    // Adım 1: c yolu - X → Y (toplam etki)
    const pathC = calculateSimpleRegression(xValues, yValues);

    // Adım 2: a yolu - X → M
    const pathA = calculateSimpleRegression(xValues, mValues);

    // Adım 3 & 4: X ve M birlikte → Y (çoklu regresyon)
    const multipleReg = calculateMultipleRegression(xValues, mValues, yValues);

    // c' yolu (X'in M kontrol edildiğinde Y üzerindeki etkisi)
    const pathCPrime = multipleReg
      ? {
          beta: multipleReg.b1,
          standardizedBeta: multipleReg.stdB1,
          pValue: multipleReg.p1,
          isSignificant: multipleReg.isB1Significant,
          tValue: multipleReg.t1,
        }
      : null;

    // b yolu (M'nin X kontrol edildiğinde Y üzerindeki etkisi)
    const pathB = multipleReg
      ? {
          beta: multipleReg.b2,
          standardizedBeta: multipleReg.stdB2,
          pValue: multipleReg.p2,
          isSignificant: multipleReg.isB2Significant,
          tValue: multipleReg.t2,
        }
      : null;

    // Sobel Test - dolaylı etkinin anlamlılığı
    const sobelTest =
      pathA && pathB
        ? calculateSobelTest(
            pathA.beta,
            pathA.seBeta,
            pathB.beta,
            multipleReg?.seB2 || 0
          )
        : null;

    // Korelasyonlar
    const corrXY = calculatePearsonCorrelation(xValues, yValues);
    const corrXM = calculatePearsonCorrelation(xValues, mValues);
    const corrMY = calculatePearsonCorrelation(mValues, yValues);

    // Dolaylı etki = a * b
    const indirectEffect = pathA && pathB ? pathA.beta * pathB.beta : 0;

    // Toplam etki = c = c' + ab
    const totalEffect = pathC?.beta || 0;
    const directEffect = pathCPrime?.beta || 0;

    // Aracılık yüzdesi
    const mediationPercent =
      totalEffect !== 0 ? (indirectEffect / totalEffect) * 100 : 0;

    // Scatter plot için veri
    const scatterData = validData.map((d) => ({
      x: Number(d.total_dijital_obezite),
      m: Number(d.psqi_genel_kalite),
      y: Number(d.total_akademik_erteleme),
    }));

    return {
      n: validData.length,
      pathC,
      pathA,
      pathB,
      pathCPrime,
      sobelTest,
      corrXY,
      corrXM,
      corrMY,
      indirectEffect,
      directEffect,
      totalEffect,
      mediationPercent,
      scatterData,
      multipleReg,
    };
  }, [data]);

  // Hipotez sonucu
  const hypothesisResult = useMemo(() => {
    if (!mediationAnalysis) return null;

    const { pathC, pathA, pathB, pathCPrime, sobelTest, mediationPercent } =
      mediationAnalysis;

    // Baron & Kenny kriterleri
    const step1 = pathC?.isSignificant; // c yolu anlamlı
    const step2 = pathA?.isSignificant; // a yolu anlamlı
    const step3 = pathB?.isSignificant; // b yolu anlamlı (X kontrol edildiğinde)
    const step4 = pathCPrime
      ? Math.abs(pathCPrime.beta) < Math.abs(pathC?.beta || 0)
      : false; // c' < c

    // Aracılık türü
    let mediationType = "Aracılık Yok";
    if (step1 && step2 && step3) {
      if (!pathCPrime?.isSignificant) {
        mediationType = "Tam Aracılık";
      } else if (step4) {
        mediationType = "Kısmi Aracılık";
      }
    }

    // H4 destekleniyor mu (kısmi aracılık bekleniyor)
    const isSupported =
      mediationType === "Kısmi Aracılık" || mediationType === "Tam Aracılık";

    return {
      isSupported,
      mediationType,
      step1,
      step2,
      step3,
      step4,
      sobelSignificant: sobelTest?.isSignificant,
      mediationPercent,
    };
  }, [mediationAnalysis]);

  if (loading) {
    return (
      <div className="min-h-screen gradient-forest flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-cream-muted">Veriler yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen gradient-forest flex items-center justify-center">
        <div className="text-center text-red-400">
          <p>Hata: {error}</p>
        </div>
      </div>
    );
  }

  if (!mediationAnalysis) {
    return (
      <div className="min-h-screen gradient-forest flex items-center justify-center">
        <div className="text-center text-cream-muted">
          <p>Yeterli veri bulunamadı.</p>
        </div>
      </div>
    );
  }

  const {
    n,
    pathC,
    pathA,
    pathB,
    pathCPrime,
    sobelTest,
    corrXY,
    corrXM,
    corrMY,
    indirectEffect,
    directEffect,
    totalEffect,
    mediationPercent,
    scatterData,
  } = mediationAnalysis;

  return (
    <div className="min-h-screen gradient-forest relative overflow-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-20 pb-12">
        <div className="hero-spotlight" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          {/* Back Button */}
          <Link
            to="/hypotheses"
            className="inline-flex items-center gap-2 text-cream-muted hover:text-cream-light transition-colors mb-8 mt-4"
          >
            <ArrowLeft size={20} />
            <span>Hipotezlere Dön</span>
          </Link>

          {/* Hero Content */}
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
            {/* Left - Text Content */}
            <div className="flex-1 space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/20 border border-purple-500/30">
                <span className="text-purple-400 font-semibold">H4</span>
                <span className="text-cream-muted text-sm">
                  Aracılık Etkisi
                </span>
              </div>

              {/* Title */}
              <h1 className="fluid-4xl font-heading text-cream-light leading-tight">
                Uyku Kalitesinin
                <br />
                <span className="text-purple-400">Aracı Rolü</span>
              </h1>

              {/* Description */}
              <p className="fluid-lg text-cream-muted max-w-xl">
                Uyku kalitesi, dijital obezite ile akademik erteleme arasındaki
                ilişkide kısmi aracı (partial mediator) rol oynamaktadır.
              </p>

              {/* Quick Stats */}
              <div className="flex flex-wrap gap-4 pt-4">
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <Users className="w-5 h-5 text-purple-400" />
                  <span className="text-cream-light font-medium">{n}</span>
                  <span className="text-cream-muted text-sm">Katılımcı</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <Moon className="w-5 h-5 text-accent-gold" />
                  <span className="text-cream-light font-medium">PSQI</span>
                  <span className="text-cream-muted text-sm">Uyku Ölçeği</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-700/50 border border-cream-dark/10">
                  <ArrowRightCircle className="w-5 h-5 text-accent-teal" />
                  <span className="text-cream-light font-medium">
                    Mediasyon
                  </span>
                  <span className="text-cream-muted text-sm">Analiz</span>
                </div>
              </div>
            </div>

            {/* Right - Image */}
            <div className="flex-1 flex justify-center lg:justify-end">
              <div className="relative">
                <div className="absolute -inset-8 bg-gradient-to-r from-purple-500/20 via-forest-400/15 to-accent-gold/20 rounded-full blur-3xl opacity-60" />
                <img
                  src="/assets/hypotesis/h4.png"
                  alt="H4 Aracılık Etkisi"
                  className="relative z-10 w-[300px] lg:w-[400px] xl:w-[450px] h-auto drop-shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 px-4 sm:px-6">
        <div className="container mx-auto">
          {/* Mediation Model Visualization */}
          <div className="h1-card mb-12">
            <h3 className="fluid-xl font-heading text-cream-light mb-6 text-center">
              Aracılık Modeli
            </h3>
            <p className="text-cream-muted text-sm mb-8 text-center">
              Baron & Kenny (1986) Aracılık Analizi - Dijital Obezite → Uyku
              Bozukluğu → Akademik Erteleme
            </p>

            {/* Model Diagram */}
            <div className="relative max-w-4xl mx-auto py-8">
              {/* Mediator (top center) */}
              <div className="flex justify-center mb-12">
                <div className="p-6 rounded-2xl bg-purple-500/20 border-2 border-purple-500/50 text-center min-w-[180px]">
                  <Moon className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                  <h4 className="text-cream-light font-semibold">
                    Uyku Kalitesi
                  </h4>
                  <p className="text-purple-400 text-sm">(M) Aracı Değişken</p>
                </div>
              </div>

              {/* X and Y with paths */}
              <div className="flex justify-between items-center">
                {/* X - Independent Variable */}
                <div className="p-6 rounded-2xl bg-accent-gold/20 border-2 border-accent-gold/50 text-center min-w-[180px]">
                  <BarChart3 className="w-8 h-8 text-accent-gold mx-auto mb-2" />
                  <h4 className="text-cream-light font-semibold">
                    Dijital Obezite
                  </h4>
                  <p className="text-accent-gold text-sm">
                    (X) Bağımsız Değişken
                  </p>
                </div>

                {/* Y - Dependent Variable */}
                <div className="p-6 rounded-2xl bg-accent-teal/20 border-2 border-accent-teal/50 text-center min-w-[180px]">
                  <Target className="w-8 h-8 text-accent-teal mx-auto mb-2" />
                  <h4 className="text-cream-light font-semibold">
                    Akademik Erteleme
                  </h4>
                  <p className="text-accent-teal text-sm">
                    (Y) Bağımlı Değişken
                  </p>
                </div>
              </div>

              {/* Path Labels */}
              <div className="absolute inset-0 pointer-events-none">
                {/* a path (X → M) */}
                <div className="absolute top-[35%] left-[18%] transform -translate-y-1/2">
                  <div
                    className={`px-3 py-1 rounded-full text-sm font-mono ${
                      pathA?.isSignificant
                        ? "bg-green-500/30 text-green-400"
                        : "bg-red-500/30 text-red-400"
                    }`}
                  >
                    a = {pathA?.beta?.toFixed(3) || "N/A"}
                  </div>
                </div>

                {/* b path (M → Y) */}
                <div className="absolute top-[35%] right-[18%] transform -translate-y-1/2">
                  <div
                    className={`px-3 py-1 rounded-full text-sm font-mono ${
                      pathB?.isSignificant
                        ? "bg-green-500/30 text-green-400"
                        : "bg-red-500/30 text-red-400"
                    }`}
                  >
                    b = {pathB?.beta?.toFixed(3) || "N/A"}
                  </div>
                </div>

                {/* c path (X → Y, total effect) */}
                <div className="absolute bottom-[15%] left-1/2 transform -translate-x-1/2">
                  <div
                    className={`px-3 py-1 rounded-full text-sm font-mono ${
                      pathC?.isSignificant
                        ? "bg-green-500/30 text-green-400"
                        : "bg-red-500/30 text-red-400"
                    }`}
                  >
                    c = {pathC?.beta?.toFixed(3) || "N/A"} (toplam)
                  </div>
                </div>

                {/* c' path (direct effect) */}
                <div className="absolute bottom-[2%] left-1/2 transform -translate-x-1/2">
                  <div
                    className={`px-3 py-1 rounded-full text-sm font-mono ${
                      pathCPrime?.isSignificant
                        ? "bg-amber-500/30 text-amber-400"
                        : "bg-blue-500/30 text-blue-400"
                    }`}
                  >
                    c' = {pathCPrime?.beta?.toFixed(3) || "N/A"} (doğrudan)
                  </div>
                </div>
              </div>
            </div>

            {/* Effect Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
              <div className="p-4 rounded-xl bg-forest-800/50 border border-cream-dark/10 text-center">
                <p className="text-cream-muted text-sm mb-1">Toplam Etki (c)</p>
                <p className="text-2xl font-bold text-accent-gold">
                  {totalEffect.toFixed(3)}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-forest-800/50 border border-cream-dark/10 text-center">
                <p className="text-cream-muted text-sm mb-1">
                  Dolaylı Etki (a×b)
                </p>
                <p className="text-2xl font-bold text-purple-400">
                  {indirectEffect.toFixed(3)}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-forest-800/50 border border-cream-dark/10 text-center">
                <p className="text-cream-muted text-sm mb-1">
                  Doğrudan Etki (c')
                </p>
                <p className="text-2xl font-bold text-accent-teal">
                  {directEffect.toFixed(3)}
                </p>
              </div>
            </div>
          </div>

          {/* Results Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {/* Mediation Percentage */}
            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">Aracılık Oranı</span>
                <Percent className="w-5 h-5 text-purple-400" />
              </div>
              <div className="text-4xl font-bold text-purple-400 mb-2">
                %{Math.abs(mediationPercent).toFixed(1)}
              </div>
              <p className="text-cream-muted text-sm">Dolaylı etki oranı</p>
            </div>

            {/* Sobel Test */}
            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">Sobel Test</span>
                <TrendingUp className="w-5 h-5 text-accent-gold" />
              </div>
              <div
                className={`text-4xl font-bold mb-2 ${
                  sobelTest?.isSignificant ? "text-green-400" : "text-red-400"
                }`}
              >
                z = {sobelTest?.z?.toFixed(2) || "N/A"}
              </div>
              <p
                className={`text-sm ${
                  sobelTest?.isSignificant ? "text-green-400" : "text-red-400"
                }`}
              >
                {sobelTest?.isSignificant ? "Anlamlı (p < .05)" : "Anlamsız"}
              </p>
            </div>

            {/* Mediation Type */}
            <div className="h1-stat-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">Aracılık Türü</span>
                <ArrowRightCircle className="w-5 h-5 text-accent-teal" />
              </div>
              <div className="text-2xl font-bold text-accent-teal mb-2">
                {hypothesisResult?.mediationType || "-"}
              </div>
              <p className="text-cream-muted text-sm">Baron & Kenny kriteri</p>
            </div>

            {/* Hypothesis Result */}
            <div
              className={`h1-stat-card ${
                hypothesisResult?.isSupported
                  ? "ring-2 ring-green-500/50"
                  : "ring-2 ring-red-500/50"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-cream-muted text-sm">Hipotez Sonucu</span>
                {hypothesisResult?.isSupported ? (
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-400" />
                )}
              </div>
              <div
                className={`text-2xl font-bold mb-2 ${
                  hypothesisResult?.isSupported
                    ? "text-green-400"
                    : "text-red-400"
                }`}
              >
                {hypothesisResult?.isSupported
                  ? "DESTEKLENİYOR"
                  : "DESTEKLENMİYOR"}
              </div>
              <p className="text-cream-muted text-sm">
                {hypothesisResult?.isSupported
                  ? "H4 hipotezi kabul edildi"
                  : "H4 hipotezi reddedildi"}
              </p>
            </div>
          </div>

          {/* Baron & Kenny Steps */}
          <div className="h1-card mb-12">
            <h3 className="fluid-xl font-heading text-cream-light mb-6">
              Baron & Kenny (1986) Adımları
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Step 1 */}
              <div
                className={`p-5 rounded-xl border ${
                  hypothesisResult?.step1
                    ? "bg-green-500/10 border-green-500/30"
                    : "bg-red-500/10 border-red-500/30"
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  {hypothesisResult?.step1 ? (
                    <CheckCircle2 className="w-6 h-6 text-green-400" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-400" />
                  )}
                  <h4 className="text-cream-light font-semibold">
                    Adım 1: c yolu (X → Y)
                  </h4>
                </div>
                <p className="text-cream-muted text-sm mb-2">
                  Dijital obezite, akademik ertelemeyi anlamlı şekilde
                  yordamalıdır.
                </p>
                <div className="text-sm font-mono">
                  <span className="text-cream-muted">β = </span>
                  <span className="text-accent-gold">
                    {pathC?.beta?.toFixed(3)}
                  </span>
                  <span className="text-cream-muted ml-2">p = </span>
                  <span
                    className={
                      pathC?.isSignificant ? "text-green-400" : "text-red-400"
                    }
                  >
                    {pathC?.pValue < 0.001
                      ? "< .001"
                      : pathC?.pValue?.toFixed(3)}
                  </span>
                </div>
              </div>

              {/* Step 2 */}
              <div
                className={`p-5 rounded-xl border ${
                  hypothesisResult?.step2
                    ? "bg-green-500/10 border-green-500/30"
                    : "bg-red-500/10 border-red-500/30"
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  {hypothesisResult?.step2 ? (
                    <CheckCircle2 className="w-6 h-6 text-green-400" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-400" />
                  )}
                  <h4 className="text-cream-light font-semibold">
                    Adım 2: a yolu (X → M)
                  </h4>
                </div>
                <p className="text-cream-muted text-sm mb-2">
                  Dijital obezite, uyku kalitesini anlamlı şekilde yordamalıdır.
                </p>
                <div className="text-sm font-mono">
                  <span className="text-cream-muted">β = </span>
                  <span className="text-purple-400">
                    {pathA?.beta?.toFixed(3)}
                  </span>
                  <span className="text-cream-muted ml-2">p = </span>
                  <span
                    className={
                      pathA?.isSignificant ? "text-green-400" : "text-red-400"
                    }
                  >
                    {pathA?.pValue < 0.001
                      ? "< .001"
                      : pathA?.pValue?.toFixed(3)}
                  </span>
                </div>
              </div>

              {/* Step 3 */}
              <div
                className={`p-5 rounded-xl border ${
                  hypothesisResult?.step3
                    ? "bg-green-500/10 border-green-500/30"
                    : "bg-red-500/10 border-red-500/30"
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  {hypothesisResult?.step3 ? (
                    <CheckCircle2 className="w-6 h-6 text-green-400" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-400" />
                  )}
                  <h4 className="text-cream-light font-semibold">
                    Adım 3: b yolu (M → Y | X)
                  </h4>
                </div>
                <p className="text-cream-muted text-sm mb-2">
                  Uyku kalitesi, X kontrol edildiğinde Y'yi yordamalıdır.
                </p>
                <div className="text-sm font-mono">
                  <span className="text-cream-muted">β = </span>
                  <span className="text-accent-teal">
                    {pathB?.beta?.toFixed(3)}
                  </span>
                  <span className="text-cream-muted ml-2">p = </span>
                  <span
                    className={
                      pathB?.isSignificant ? "text-green-400" : "text-red-400"
                    }
                  >
                    {pathB?.pValue < 0.001
                      ? "< .001"
                      : pathB?.pValue?.toFixed(3)}
                  </span>
                </div>
              </div>

              {/* Step 4 */}
              <div
                className={`p-5 rounded-xl border ${
                  hypothesisResult?.step4
                    ? "bg-green-500/10 border-green-500/30"
                    : "bg-amber-500/10 border-amber-500/30"
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  {hypothesisResult?.step4 ? (
                    <CheckCircle2 className="w-6 h-6 text-green-400" />
                  ) : (
                    <AlertTriangle className="w-6 h-6 text-amber-400" />
                  )}
                  <h4 className="text-cream-light font-semibold">
                    Adım 4: c' &lt; c (Azalma)
                  </h4>
                </div>
                <p className="text-cream-muted text-sm mb-2">
                  M eklendiğinde X→Y ilişkisi azalmalıdır.
                </p>
                <div className="text-sm font-mono">
                  <span className="text-cream-muted">c' = </span>
                  <span className="text-accent-coral">
                    {pathCPrime?.beta?.toFixed(3)}
                  </span>
                  <span className="text-cream-muted ml-2">
                    ({pathCPrime?.isSignificant ? "anlamlı" : "anlamsız"})
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Scatter Plot Section */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-12">
            <div className="xl:col-span-2 h1-card">
              <h3 className="fluid-xl font-heading text-cream-light mb-6">
                Değişkenler Arası İlişki
              </h3>
              <p className="text-cream-muted text-sm mb-6">
                Her nokta bir katılımcıyı temsil eder. Renk yoğunluğu uyku
                kalitesini gösterir.
              </p>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart
                    margin={{ top: 20, right: 30, bottom: 40, left: 40 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(232, 220, 196, 0.1)"
                    />
                    <XAxis
                      dataKey="x"
                      type="number"
                      name="Dijital Obezite"
                      tick={{ fontSize: 12, fill: "#b8a88c" }}
                      stroke="rgba(232, 220, 196, 0.3)"
                      label={{
                        value: "Dijital Obezite Skoru",
                        position: "bottom",
                        offset: 25,
                        fill: "#b8a88c",
                        fontSize: 12,
                      }}
                    />
                    <YAxis
                      dataKey="y"
                      type="number"
                      name="Akademik Erteleme"
                      tick={{ fontSize: 12, fill: "#b8a88c" }}
                      stroke="rgba(232, 220, 196, 0.3)"
                      label={{
                        value: "Akademik Erteleme Skoru",
                        angle: -90,
                        position: "insideLeft",
                        offset: 10,
                        fill: "#b8a88c",
                        fontSize: 12,
                      }}
                    />
                    <ZAxis
                      dataKey="m"
                      type="number"
                      range={[40, 200]}
                      name="Uyku Kalitesi"
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Scatter
                      data={scatterData}
                      fill="#a855f7"
                      fillOpacity={0.6}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Correlation Matrix */}
            <div className="h1-card">
              <h4 className="fluid-lg font-heading text-cream-light mb-4">
                Korelasyon Matrisi
              </h4>
              <div className="space-y-4">
                {/* X ↔ Y */}
                <div className="p-4 rounded-xl bg-forest-800/50 border border-cream-dark/10">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-cream-light text-sm">X ↔ Y</span>
                    <span
                      className={`text-sm ${
                        corrXY?.isSignificant
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {corrXY?.isSignificant ? "★" : ""}
                    </span>
                  </div>
                  <p className="text-cream-muted text-xs mb-1">
                    Dijital Obezite ↔ Akademik Erteleme
                  </p>
                  <p className="text-2xl font-bold text-accent-gold">
                    r = {corrXY?.r?.toFixed(3)}
                  </p>
                </div>

                {/* X ↔ M */}
                <div className="p-4 rounded-xl bg-forest-800/50 border border-cream-dark/10">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-cream-light text-sm">X ↔ M</span>
                    <span
                      className={`text-sm ${
                        corrXM?.isSignificant
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {corrXM?.isSignificant ? "★" : ""}
                    </span>
                  </div>
                  <p className="text-cream-muted text-xs mb-1">
                    Dijital Obezite ↔ Uyku Kalitesi
                  </p>
                  <p className="text-2xl font-bold text-purple-400">
                    r = {corrXM?.r?.toFixed(3)}
                  </p>
                </div>

                {/* M ↔ Y */}
                <div className="p-4 rounded-xl bg-forest-800/50 border border-cream-dark/10">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-cream-light text-sm">M ↔ Y</span>
                    <span
                      className={`text-sm ${
                        corrMY?.isSignificant
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {corrMY?.isSignificant ? "★" : ""}
                    </span>
                  </div>
                  <p className="text-cream-muted text-xs mb-1">
                    Uyku Kalitesi ↔ Akademik Erteleme
                  </p>
                  <p className="text-2xl font-bold text-accent-teal">
                    r = {corrMY?.r?.toFixed(3)}
                  </p>
                </div>

                <p className="text-cream-muted text-xs text-center">
                  ★ p &lt; 0.05
                </p>
              </div>
            </div>
          </div>

          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {/* What is Mediation */}
            <div className="h1-info-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-purple-500/20">
                  <BookOpen className="w-6 h-6 text-purple-400" />
                </div>
                <h4 className="fluid-lg font-heading text-cream-light">
                  Aracılık Nedir?
                </h4>
              </div>
              <p className="text-cream-muted text-sm leading-relaxed">
                Aracılık (mediation), bağımsız değişkenin (X) bağımlı değişkeni
                (Y) nasıl etkilediğini açıklayan mekanizmayı araştırır. Aracı
                değişken (M), X'in Y üzerindeki etkisini kısmen veya tamamen
                açıklar.
              </p>
            </div>

            {/* Partial vs Full Mediation */}
            <div className="h1-info-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-accent-gold/20">
                  <Lightbulb className="w-6 h-6 text-accent-gold" />
                </div>
                <h4 className="fluid-lg font-heading text-cream-light">
                  Kısmi vs Tam Aracılık
                </h4>
              </div>
              <div className="space-y-2 text-sm">
                <p className="text-cream-muted">
                  <span className="text-green-400 font-semibold">
                    Tam Aracılık:
                  </span>{" "}
                  M eklendiğinde X→Y ilişkisi anlamsız hale gelir.
                </p>
                <p className="text-cream-muted">
                  <span className="text-amber-400 font-semibold">
                    Kısmi Aracılık:
                  </span>{" "}
                  M eklendiğinde X→Y ilişkisi azalır ama hala anlamlıdır.
                </p>
              </div>
            </div>

            {/* Practical Meaning */}
            <div className="h1-info-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-accent-teal/20">
                  <Info className="w-6 h-6 text-accent-teal" />
                </div>
                <h4 className="fluid-lg font-heading text-cream-light">
                  Pratik Anlam
                </h4>
              </div>
              <p className="text-cream-muted text-sm leading-relaxed">
                Bu sonuçlar, dijital obezite ile akademik erteleme arasındaki
                ilişkinin bir kısmının uyku kalitesi üzerinden gerçekleştiğini
                gösterir. Yani, aşırı dijital kullanım uyku kalitesini bozar ve
                bu da erteleme davranışını artırır.
              </p>
            </div>
          </div>

          {/* Methodology Note */}
          <div className="h1-card">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-forest-600/50">
                <AlertTriangle className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <h4 className="fluid-lg font-heading text-cream-light mb-2">
                  Metodolojik Notlar
                </h4>
                <div className="text-cream-muted text-sm leading-relaxed space-y-2">
                  <p>
                    <strong className="text-cream-light">
                      Baron & Kenny Yöntemi:
                    </strong>{" "}
                    Aracılık etkisi, Baron ve Kenny'nin (1986) dört adımlı
                    yaklaşımı ile test edilmiştir. Bu yöntem, regresyon
                    analizlerinin ardışık uygulanmasını içerir.
                  </p>
                  <p>
                    <strong className="text-cream-light">Sobel Test:</strong>{" "}
                    Dolaylı etkinin (a×b) istatistiksel anlamlılığı Sobel testi
                    ile değerlendirilmiştir. z &gt; 1.96 değeri, dolaylı etkinin
                    anlamlı olduğunu gösterir.
                  </p>
                  <p>
                    <strong className="text-cream-light">
                      Uyku Kalitesi Ölçümü:
                    </strong>{" "}
                    PSQI (Pittsburgh Uyku Kalitesi İndeksi) kullanılmıştır.
                    Yüksek puanlar kötü uyku kalitesini gösterir (1 = Çok iyi, 4
                    = Çok kötü).
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-12 pt-8 border-t border-cream-dark/20">
            <Link
              to="/hypotheses/h3"
              className="btn-outline inline-flex items-center gap-2"
            >
              <ArrowLeft size={18} />
              H3: Grup Karşılaştırması
            </Link>
            <Link
              to="/hypotheses/h5"
              className="btn-primary inline-flex items-center gap-2"
            >
              H5: Eşik Değer Analizi
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
