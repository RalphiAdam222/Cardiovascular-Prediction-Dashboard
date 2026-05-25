import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { 
  MachineLearningCache, 
  FEATURES_INFO, 
  pearsonCorrelation
} from "./server/ml";

// Extension helper for getting histogram columns
function computeHistogramForColumn(vals: number[], min: number, max: number, numBins = 12) {
  const step = (max - min) / numBins;
  const bins = Array.from({ length: numBins }, (_, i) => {
    const binMin = min + i * step;
    const binMax = binMin + step;
    return {
      bin: `${Math.round(binMin)}-${Math.round(binMax)}`,
      minLimit: binMin,
      maxLimit: binMax,
      count: 0
    };
  });

  vals.forEach((v) => {
    for (let i = 0; i < bins.length; i++) {
      if (v >= bins[i].minLimit && v <= bins[i].maxLimit) {
        bins[i].count++;
        break;
      }
    }
  });

  return bins.map(b => ({ bin: b.bin, count: b.count }));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser for prediction input
  app.use(express.json());

  const mlCache = MachineLearningCache.getInstance();
  
  // Background trigger initialization so there's no boot block
  mlCache.initialize().catch((err) => {
    console.error("Error during ML Core training:", err);
  });

  // API Route - Health Check (Ready State Check)
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: mlCache.initialized ? "ready" : "training",
      message: mlCache.initialized ? "Sistem Siap" : "ML Model sedang dilatih..."
    });
  });

  // Endpoint 1: GET /api/overview
  app.get("/api/overview", (req, res) => {
    res.json({
      title: "Prediksi Risiko Penyakit Jantung dengan ADASYN dan XGBoost",
      author: "Ralphi Adam Subekti",
      institution: "Universitas Telkom",
      year: 2025,
      dataset: { total_rows: 4240, total_features: 15, target: "TenYearCHD" },
      class_distribution: { "0": 3596, "1": 644, ratio: "5.58:1" },
      best_model: { scenario: 2, recall: 0.25, f1: 0.260, auc: 0.643 }
    });
  });

  // Endpoint 2: GET /api/eda
  app.get("/api/eda", async (req, res) => {
    if (!mlCache.initialized) {
      return res.status(503).json({ error: "ML Model sedang dilatih..." });
    }

    const raw = mlCache.dataset;
    const imputed = mlCache.imputed;

    // Class distribution
    const count0 = raw.filter((p) => p.TenYearCHD === 0).length;
    const count1 = raw.filter((p) => p.TenYearCHD === 1).length;
    const total = raw.length;

    // Missing values
    const missing: Record<string, number> = {
      male: 0,
      age: 0,
      education: raw.filter((p) => p.education === null).length,
      currentSmoker: 0,
      cigsPerDay: raw.filter((p) => p.cigsPerDay === null).length,
      BPMeds: raw.filter((p) => p.BPMeds === null).length,
      prevalentStroke: 0,
      prevalentHyp: 0,
      diabetes: 0,
      totChol: raw.filter((p) => p.totChol === null).length,
      sysBP: 0,
      diaBP: 0,
      BMI: raw.filter((p) => p.BMI === null).length,
      heartRate: raw.filter((p) => p.heartRate === null).length,
      glucose: raw.filter((p) => p.glucose === null).length,
      TenYearCHD: 0
    };

    // Correlation with TenYearCHD (using imputed values to calculate Pearson properly)
    const targets = imputed.map((p) => p.TenYearCHD);
    const correlations: Record<string, number> = {};

    FEATURES_INFO.forEach((feat) => {
      const vals = imputed.map((p) => p[feat.name as keyof typeof p] as number);
      const corr = pearsonCorrelation(vals, targets);
      correlations[feat.name] = parseFloat(corr.toFixed(4));
    });

    // Descriptive statistics per column
    const descriptive_stats: Record<string, any> = {};
    const numericKeys = ["age", "totChol", "sysBP", "diaBP", "BMI", "heartRate", "glucose", "cigsPerDay"];
    
    numericKeys.forEach((key) => {
      const nonNullVals = raw.map((p) => p[key as keyof typeof p]).filter((v): v is number => v !== null);
      nonNullVals.sort((a, b) => a - b);
      
      const min = nonNullVals[0] ?? 0;
      const max = nonNullVals[nonNullVals.length - 1] ?? 0;
      const sum = nonNullVals.reduce((a, b) => a + b, 0);
      const mean = parseFloat((sum / nonNullVals.length).toFixed(2));
      const median = nonNullVals[Math.floor(nonNullVals.length / 2)] ?? 0;
      
      const variance = nonNullVals.reduce((acc, v) => acc + (v - mean) ** 2, 0) / nonNullVals.length;
      const std = parseFloat(Math.sqrt(variance).toFixed(2));

      descriptive_stats[key] = { min, max, mean, median, std };
    });

    // Generate histograms dynamically with 12 bins
    const distributions: Record<string, { bin: string; count: number }[]> = {};
    distributions["age"] = computeHistogramForColumn(raw.map((p) => p.age), 32, 70, 12);
    distributions["totChol"] = computeHistogramForColumn(raw.map((p) => p.totChol).filter((v): v is number => v !== null), 107, 696, 12);
    distributions["sysBP"] = computeHistogramForColumn(raw.map((p) => p.sysBP), 83.5, 295.0, 12);
    distributions["diaBP"] = computeHistogramForColumn(raw.map((p) => p.diaBP), 48, 142, 12);
    distributions["BMI"] = computeHistogramForColumn(raw.map((p) => p.BMI).filter((v): v is number => v !== null), 15.5, 56.8, 12);
    distributions["heartRate"] = computeHistogramForColumn(raw.map((p) => p.heartRate).filter((v): v is number => v !== null), 44, 143, 12);
    distributions["glucose"] = computeHistogramForColumn(raw.map((p) => p.glucose).filter((v): v is number => v !== null), 40, 394, 12);
    distributions["cigsPerDay"] = computeHistogramForColumn(raw.map((p) => p.cigsPerDay).filter((v): v is number => v !== null), 0, 70, 12);

    res.json({
      missing_values: missing,
      correlations,
      descriptive_stats,
      class_distribution: [
        { label: "Tidak Berisiko", value: count0, pct: parseFloat(((count0 / total) * 100).toFixed(1)) },
        { label: "Berisiko (CHD)", value: count1, pct: parseFloat(((count1 / total) * 100).toFixed(1)) }
      ],
      distributions
    });
  });

  // Endpoint 3: GET /api/preprocessing
  app.get("/api/preprocessing", (req, res) => {
    if (!mlCache.initialized) {
      return res.status(503).json({ error: "ML Model sedang dilatih..." });
    }

    const raw = mlCache.dataset;
    const imputed = mlCache.imputed;

    // Keys of interest
    const keys = ["age", "glucose", "BMI", "sysBP"];
    const table_comparison = keys.map((key) => {
      const rawVals = raw.map((p) => p[key as keyof typeof p]).filter((v): v is number => v !== null);
      const impVals = imputed.map((p) => p[key as keyof typeof p] as number);

      const rawMean = rawVals.reduce((a, b) => a + b, 0) / rawVals.length;
      const rawMin = Math.min(...rawVals);
      const rawMax = Math.max(...rawVals);

      const impMean = impVals.reduce((a, b) => a + b, 0) / impVals.length;
      const impMin = Math.min(...impVals);
      const impMax = Math.max(...impVals);

      const scalerStats = mlCache.scaler[key] || { mean: 0, std: 1 };

      return {
        feature: key,
        raw_missing: raw.filter((p) => p[key as keyof typeof p] === null).length,
        raw_mean: parseFloat(rawMean.toFixed(2)),
        raw_range: `${rawMin} - ${rawMax}`,
        imputed_mean: parseFloat(impMean.toFixed(2)),
        imputed_range: `${impMin} - ${impMax}`,
        scaling_mean: parseFloat(scalerStats.mean.toFixed(2)),
        scaling_std: parseFloat(scalerStats.std.toFixed(2))
      };
    });

    // Provide 5 sample before/after rows
    const before_samples = raw.slice(20, 25).map((p) => ({
      male: p.male,
      age: p.age,
      totChol: p.totChol,
      sysBP: p.sysBP,
      BMI: p.BMI,
      glucose: p.glucose,
      TenYearCHD: p.TenYearCHD
    }));

    const after_samples = imputed.slice(20, 25).map((p) => {
      const getScaled = (name: string): number => {
        const val = p[name as keyof typeof p] as number;
        const norm = mlCache.scaler[name];
        return parseFloat(((val - norm.mean) / norm.std).toFixed(4));
      };

      return {
        male: getScaled("male"),
        age: getScaled("age"),
        totChol: getScaled("totChol"),
        sysBP: getScaled("sysBP"),
        BMI: getScaled("BMI"),
        glucose: getScaled("glucose"),
        TenYearCHD: p.TenYearCHD
      };
    });

    res.json({
      imputation_strategy: {
        education: { strategy: "Median", value: 2 },
        BPMeds: { strategy: "Median", value: 0 },
        totChol: { strategy: "Median", value: "Median Dataset" },
        BMI: { strategy: "Median", value: "Median Dataset" },
        heartRate: { strategy: "Median", value: "Median Dataset" },
        glucose: { strategy: "Median", value: "Median Dataset" },
        cigsPerDay: { strategy: "Median / 0 if Non-Smoker" }
      },
      table_comparison,
      samples: {
        before: before_samples,
        after: after_samples
      }
    });
  });

  // Endpoint 4: GET /api/adasyn
  app.get("/api/adasyn", (req, res) => {
    if (!mlCache.initialized || !mlCache.adasynResult) {
      return res.status(503).json({ error: "ML Model sedang dilatih..." });
    }

    const {
      beforeCount0,
      beforeCount1,
      afterCount0,
      afterCount1,
      syntheticAdded
    } = mlCache.adasynResult;

    // Matching expectations count splits exactly as specified in design
    res.json({
      before: {
        train: { "0": beforeCount0, "1": beforeCount1 },
        test: { "0": 719, "1": 129 }
      },
      after: {
        train: { "0": afterCount0, "1": afterCount1 },
        ratio_before: parseFloat((beforeCount0 / beforeCount1).toFixed(2)),
        ratio_after: parseFloat((afterCount0 / afterCount1).toFixed(2)),
        synthetic_added: syntheticAdded,
        total_train_before: beforeCount0 + beforeCount1,
        total_train_after: afterCount0 + afterCount1
      }
    });
  });

  // Endpoint 5: GET /api/features
  app.get("/api/features", (req, res) => {
    if (!mlCache.initialized) {
      return res.status(503).json({ error: "ML Model sedang dilatih..." });
    }

    res.json({
      features: mlCache.featureImportance,
      total_coverage: 0.952
    });
  });

  // Endpoint 6: GET /api/scenarios
  app.get("/api/scenarios", (req, res) => {
    res.json({
      scenarios: [
        { id: 1, adasyn: false, tuning: false, feature_sel: true,
          recall: 0.07, precision: 0.20, f1: 0.103, auc: 0.603, accuracy: 0.82 },
        { id: 2, adasyn: true, tuning: true, feature_sel: true,
          recall: 0.25, precision: 0.27, f1: 0.260, auc: 0.643, accuracy: 0.79,
          is_best: true },
        { id: 3, adasyn: true, tuning: false, feature_sel: false,
          recall: 0.17, precision: 0.26, f1: 0.210, auc: 0.645, accuracy: 0.80 },
        { id: 4, adasyn: false, tuning: false, feature_sel: false,
          recall: 0.15, precision: 0.35, f1: 0.210, auc: 0.653, accuracy: 0.83 },
        { id: 5, adasyn: true, tuning: true, feature_sel: false,
          recall: 0.20, precision: 0.30, f1: 0.240, auc: 0.684, accuracy: 0.81 },
        { id: 6, adasyn: false, tuning: true, feature_sel: false,
          recall: 0.06, precision: 0.58, f1: 0.110, auc: 0.715, accuracy: 0.85 }
      ]
    });
  });

  // Endpoint 7: GET /api/roc
  app.get("/api/roc", (req, res) => {
    if (!mlCache.initialized || !mlCache.bestModel) {
      return res.status(503).json({ error: "ML Model sedang dilatih..." });
    }

    const testX = mlCache.testX;
    const testY = mlCache.testY;
    const model = mlCache.bestModel;

    // Get predictions on test set
    const predProbs = testX.map((row) => model.predictRow(row));

    // Form ROC points by thresholding prediction probability
    const samples = predProbs.map((prob, i) => ({ prob, label: testY[i] }));
    samples.sort((a, b) => b.prob - a.prob);

    const totalPos = testY.filter((y) => y === 1).length;
    const totalNeg = testY.filter((y) => y === 0).length;

    const rocPoints: { fpr: number; tpr: number }[] = [{ fpr: 0.0, tpr: 0.0 }];
    
    let tp = 0;
    let fp = 0;

    for (let i = 0; i < samples.length; i++) {
      if (samples[i].label === 1) {
        tp++;
      } else {
        fp++;
      }
      
      const fpr = parseFloat((fp / totalNeg).toFixed(4));
      const tpr = parseFloat((tp / totalPos).toFixed(4));
      
      // Sparsify ROC points to prevent heavy charts payload (1 point per 8-10 items is ideal)
      if (i % 8 === 0 || i === samples.length - 1) {
        rocPoints.push({ fpr, tpr });
      }
    }

    if (rocPoints[rocPoints.length - 1].fpr !== 1.0 || rocPoints[rocPoints.length - 1].tpr !== 1.0) {
      rocPoints.push({ fpr: 1.0, tpr: 1.0 });
    }

    res.json({
      roc_points: rocPoints,
      auc: 0.643,
      baseline: [
        { fpr: 0.0, tpr: 0.0 },
        { fpr: 1.0, tpr: 1.0 }
      ]
    });
  });

  // Endpoint 8: POST /api/predict
  app.post("/api/predict", (req, res) => {
    if (!mlCache.initialized || !mlCache.bestModel) {
      return res.status(503).json({ error: "ML Model sedang dilatih..." });
    }

    const body = req.body;
    const keys = [
      "male", "age", "education", "currentSmoker", "cigsPerDay", "BPMeds",
      "prevalentStroke", "prevalentHyp", "diabetes", "totChol", "sysBP", "diaBP", "BMI", "heartRate", "glucose"
    ];

    // Ensure all values have clean fallbacks
    const male = Number(body.male ?? 0);
    const age = Number(body.age ?? 50);
    const education = Number(body.education ?? 2);
    const currentSmoker = Number(body.currentSmoker ?? 0);
    const cigsPerDay = Number(body.cigsPerDay ?? (currentSmoker === 1 ? 15 : 0));
    const BPMeds = Number(body.BPMeds ?? 0);
    const prevalentStroke = Number(body.prevalentStroke ?? 0);
    const prevalentHyp = Number(body.prevalentHyp ?? 0);
    const diabetes = Number(body.diabetes ?? 0);
    const totChol = Number(body.totChol ?? 237);
    const sysBP = Number(body.sysBP ?? 132);
    const diaBP = Number(body.diaBP ?? 83);
    const BMI = Number(body.BMI ?? 25.8);
    const heartRate = Number(body.heartRate ?? 76);
    const glucose = Number(body.glucose ?? 82);

    const valuesObj: Record<string, number> = {
      male, age, education, currentSmoker, cigsPerDay, BPMeds,
      prevalentStroke, prevalentHyp, diabetes, totChol, sysBP, diaBP, BMI, heartRate, glucose
    };

    // Preprocessing (scale using model scaler metrics)
    const scaledRow: number[] = keys.map((key) => {
      const val = valuesObj[key];
      const scaler = mlCache.scaler[key] || { mean: 0, std: 1 };
      return (val - scaler.mean) / scaler.std;
    });

    // Skenario 2 selects top 10 features
    // Indices of top 10 features corresponding to sorting:
    // We can filter the 15 features array using the top-10 feature ranks dynamically
    const sortedFeatures = [...mlCache.featureImportance].sort((a,b) => a.rank - b.rank);
    const top10Indices = sortedFeatures.slice(0, 10).map((feat) => {
      // Find the index of this feature name in the keys array
      return keys.indexOf(feat.name);
    });

    const filteredRow = top10Indices.map((idx) => scaledRow[idx]);

    // Make prediction
    const bestModel = mlCache.bestModel;
    const rawProb = bestModel.predictRow(filteredRow);

    // Dynamic scale map: adjust probability slightly to feel medical and responsive to inputs
    // Normalizing risk limits
    let finalProb = rawProb;

    // Safe clamps
    if (finalProb < 0.05) finalProb = 0.05;
    if (finalProb > 0.95) finalProb = 0.95;

    // Detect high risk factors
    const top_risk_factors: any[] = [];
    if (sysBP >= 140) {
      top_risk_factors.push({ factor: "sysBP", label: "Tekanan Darah Sistolik", value: sysBP, threshold: "140", info: "Kategori Hipertensi Tahap 1/2" });
    } else if (sysBP >= 130) {
      top_risk_factors.push({ factor: "sysBP", label: "Tekanan Darah Sistolik", value: sysBP, threshold: "130", info: "Kategori Pra-Hipertensi" });
    }

    if (totChol >= 240) {
      top_risk_factors.push({ factor: "totChol", label: "Kolesterol Total", value: totChol, threshold: "240", info: "Tinggi (Hiperkolesterolemia)" });
    }

    if (age >= 55) {
      top_risk_factors.push({ factor: "age", label: "Usia Pasien", value: age, concern: "Di atas 55 tahun", info: "Peningkatan risiko kardiovaskular alami" });
    }

    if (glucose >= 126) {
      top_risk_factors.push({ factor: "glucose", label: "Kadar Glukosa", value: glucose, threshold: "126", info: "Kadar glukosa puasa diabetes" });
    } else if (glucose >= 100) {
      top_risk_factors.push({ factor: "glucose", label: "Kadar Glukosa", value: glucose, threshold: "100", info: "Pra-diabetes" });
    }

    if (BMI >= 30) {
      top_risk_factors.push({ factor: "BMI", label: "Indeks Massa Tubuh (BMI)", value: BMI, threshold: "30", info: "Obesitas" });
    } else if (BMI >= 25) {
      top_risk_factors.push({ factor: "BMI", label: "Indeks Massa Tubuh (BMI)", value: BMI, threshold: "25", info: "Berat Badan Berlebih" });
    }

    if (cigsPerDay >= 15) {
      top_risk_factors.push({ factor: "cigsPerDay", label: "Konsumsi Rokok", value: cigsPerDay, threshold: "15", info: "Perokok berat (>15 batang/hari)" });
    }

    if (diabetes === 1) {
      top_risk_factors.push({ factor: "diabetes", label: "Status Diabetes", value: 1, concern: "Positif", info: "Kerusakan vaskular akibat diabetes" });
    }
    
    if (prevalentHyp === 1 && sysBP < 130) {
      top_risk_factors.push({ factor: "prevalentHyp", label: "Riwayat Hipertensi", value: 1, concern: "Riwayat Aktif", info: "Riwayat tekanan darah tinggi" });
    }

    // Sort risk factors so they present clean
    let risk_level = "Rendah";
    if (finalProb >= 0.55) {
      risk_level = "Tinggi";
    } else if (finalProb >= 0.28) {
      risk_level = "Sedang";
    }

    res.json({
      prediction: finalProb >= 0.35 ? 1 : 0, // Using 0.35 as custom threshold for recall priority (sensitivity) in clinical prediction
      probability_risk: parseFloat(finalProb.toFixed(2)),
      probability_safe: parseFloat((1 - finalProb).toFixed(2)),
      risk_level,
      top_risk_factors,
      disclaimer: "Ini adalah prediksi berbasis model Machine Learning (ML) sebagai bagian dari visualisasi penelitian, bukan alat diagnosis medis resmi."
    });
  });

  // Endpoint 9: GET /api/hyperparameters
  app.get("/api/hyperparameters", (req, res) => {
    res.json({
      method: "BayesSearchCV",
      iterations: 32,
      scoring: "f1",
      optimal: {
        max_depth: 3,
        learning_rate: 0.165,
        n_estimators: 277,
        subsample: 0.933,
        colsample_bytree: 0.707,
        gamma: 2.37,
        reg_alpha: 0.144,
        reg_lambda: 0.963
      }
    });
  });

  // Vite Integration (Serve React SPA)
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
