import { 
  CheckCircle2, 
  Settings, 
  HelpCircle, 
  ArrowRight,
  Info 
} from "lucide-react";
import { PreprocessingData } from "../types";
import { motion } from "motion/react";

interface PreprocessingProps {
  preprocessData: PreprocessingData | null;
}

export default function Preprocessing({ preprocessData }: PreprocessingProps) {
  if (!preprocessData) return null;

  const featureLabels: Record<string, string> = {
    age: "Usia",
    glucose: "Glukosa",
    BMI: "Indeks Massa Tubuh (BMI)",
    sysBP: "Tekanan Darah Sistolik",
    totChol: "Kolesterol Total",
    male: "Jenis Kelamin (Laki-laki)"
  };

  const steps = [
    {
      title: "1. Imputasi Missing Values",
      desc: "Data-data kosong (null/NaN) dideteksi dan diimputasi menggunakan nilai tengah (median) dari masing-masing kolom pada data latih guna menghindari bias akibat outliers.",
      tech: "sklearn.impute.SimpleImputer(strategy='median')"
    },
    {
      title: "2. Standardisasi Fitur (Z-Score Scaling)",
      desc: "Menyamakan skala satuan seluruh fitur agar rata-rata rentang data berpusat pada nilai 0 dengan deviasi standar 1. Langkah ini krusial bagi algoritma boosting (XGBoost) agar pembelajaran konvergen lebih cepat tanpa bias pada fitur berbasis satuan besar.",
      tech: "sklearn.preprocessing.StandardScaler()"
    },
    {
      title: "3. Feature Alignment",
      desc: "Memastikan hanya 15 fitur prediktor yang diteruskan ke tahap seleksi korelasi, merelasikan cigsPerDay menjadi 0 secara otomatis jika riwayat merokok currentSmoker bernilai 0.",
      tech: "DataFrame Custom Alignment"
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      {/* Page Header */}
      <div>
        <h1 className="font-display font-extrabold text-2xl text-white tracking-tight">
          Data Preprocessing & Standardisasi
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Alur pembersihan rekam klinis mulai dari penanganan nilai hilang (missing values) hingga penyelarasan skala seragam (standardisasi StandardScaler).
        </p>
      </div>

      {/* Explanatory Steps */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {steps.map((st, i) => (
          <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold text-sky-400 uppercase tracking-widest bg-sky-400/5 px-2 py-0.5 rounded border border-sky-400/10">
                Langkah {i + 1}
              </span>
              <h3 className="font-display font-semibold text-sm text-white">{st.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{st.desc}</p>
            </div>
            
            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center space-x-1.5 text-[10px] font-mono text-indigo-400">
              <Settings size={12} className="animate-spin-slow" />
              <span>{st.tech}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Comparison Before / After Stats Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-800">
          <h2 className="font-display font-semibold text-sm text-white">
            Analisis Metrik Sebelum vs Sesudah Standardisasi
          </h2>
          <p className="text-[11px] text-slate-500 mt-1">
            Menampilkan data hilang yang dibersihkan, perubahan rata-rata, dan perbandingan rentang skala asli dengan StandardScaler (z-score).
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3.5 font-semibold text-[10px] uppercase">Nama Atribut</th>
                <th className="p-3.5 font-semibold text-[10px] uppercase text-center">Missing Cleaned</th>
                <th className="p-3.5 font-semibold text-[10px] uppercase text-right">Rata-Rata Asli</th>
                <th className="p-3.5 font-semibold text-[10px] uppercase text-right">Rentang Asli</th>
                <th className="p-3.5 font-semibold text-[10px] uppercase text-right">Rata-Rata Imputasi</th>
                <th className="p-3.5 font-semibold text-[10px] uppercase text-right">Rentang Imputasi</th>
                <th className="p-3.5 font-semibold text-[10px] uppercase text-right">Scaled Mean (Z-score)</th>
                <th className="p-3.5 font-semibold text-[10px] uppercase text-right">Scaled Std (Z-score)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900/40">
              {preprocessData.table_comparison.map((tc) => (
                <tr key={tc.feature} className="hover:bg-slate-800/40">
                  <td className="p-3.5 font-medium text-slate-200">
                    {featureLabels[tc.feature] || tc.feature} <span className="text-[10px] text-slate-500">({tc.feature})</span>
                  </td>
                  <td className="p-3.5 text-center">
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-teal-500/10 text-teal-400 border border-teal-500/20">
                      <CheckCircle2 size={10} className="mr-0.5" />
                      {tc.raw_missing} baris
                    </span>
                  </td>
                  <td className="p-3.5 text-right text-slate-400">{tc.raw_mean}</td>
                  <td className="p-3.5 text-right text-slate-400 font-semibold">{tc.raw_range}</td>
                  <td className="p-3.5 text-right text-indigo-400 font-bold">{tc.imputed_mean}</td>
                  <td className="p-3.5 text-right text-indigo-400">{tc.imputed_range}</td>
                  <td className="p-3.5 text-right text-cyan-400 font-bold">~0.00</td>
                  <td className="p-3.5 text-right text-cyan-400 font-bold">1.00</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sample 5 Before / After Rows Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Before Scaling Samples */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-sm text-slate-200 flex items-center space-x-1.5">
              <span>📋 Sampel Baris Sebelum Standardisasi (Raw)</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-1">
              Data klinis rekam medis pasien dengan sebaran unit asli (tahun, mg/dL, mmHg, kg/m²).
            </p>
          </div>

          <div className="mt-4 space-y-2">
            {preprocessData.samples.before.map((row, idx) => (
              <div key={idx} className="bg-slate-950 p-2.5 rounded border border-slate-800/80 text-[10px] font-mono text-slate-350 flex justify-between items-center group hover:border-slate-700 transition-colors">
                <span>Pasien #{idx + 1}</span>
                <div className="flex gap-2">
                  <span className="text-slate-500">Usia:<span className="text-slate-300 ml-0.5">{row.age}</span></span>
                  <span className="text-slate-500">BP:<span className="text-slate-300 ml-0.5">{row.sysBP}</span></span>
                  <span className="text-slate-500">Kolest:<span className="text-slate-300 ml-0.5">{row.totChol ?? "NaN"}</span></span>
                  <span className="text-slate-500">BMI:<span className="text-slate-300 ml-0.5">{row.BMI ? row.BMI.toFixed(1) : "NaN"}</span></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* After Scaling Samples */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-sm text-cyan-400 flex items-center space-x-1.5">
              <span>🚀 Sampel Baris Sesudah Standardisasi (StandardScaler)</span>
            </h3>
            <p className="text-[11px] text-cyan-500/60 mt-1">
              Data klinis pasca-transformasi z-score, rentang berpusat pada 0 dengan deviasi standar 1.
            </p>
          </div>

          <div className="mt-4 space-y-2">
            {preprocessData.samples.after.map((row, idx) => (
              <div key={idx} className="bg-slate-950 p-2.5 rounded border border-cyan-500/10 text-[10px] font-mono text-cyan-400/90 flex justify-between items-center hover:border-cyan-500/20 transition-colors">
                <span>Pasien #{idx + 1} Scaled</span>
                <div className="flex gap-2">
                  <span>Usia:<span className="font-bold text-white ml-0.5">{row.age.toFixed(3)}</span></span>
                  <span>BP:<span className="font-bold text-white ml-0.5">{row.sysBP.toFixed(3)}</span></span>
                  <span>Kolest:<span className="font-bold text-white ml-0.5">{row.totChol.toFixed(3)}</span></span>
                  <span>BMI:<span className="font-bold text-white ml-0.5">{row.BMI.toFixed(3)}</span></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Preprocessing FAQ Info Box */}
      <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex items-start space-x-3 text-xs leading-relaxed max-w-5xl">
        <Info size={16} className="text-sky-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="font-semibold text-slate-200">Mengapa Standardisasi itu Penting dalam Model XGBoost?</h4>
          <p className="text-slate-400">
            Meskipun pohon keputusan secara teoretis independen terhadap skala fitur, penyeimbangan data latih dengan <strong>ADASYN (berbasis KNN jarak Euclidean)</strong> sangat sensitif terhadap skala satuan. Atribut bernilai besar seperti Kolesterol (totChol: 107-696) dapat mendominasi jarak dibandingkan Jender (male: 0-1) jika tidak discaling. StandardScaler menjamin bobot seimbang pada kalkulasi jarak tetangga ADASYN.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
