import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from "recharts";
import { 
  Scale, 
  ChevronRight, 
  Info,
  Layers,
  Sparkles,
  Zap
} from "lucide-react";
import { AdasynData } from "../types";
import { motion } from "motion/react";

interface AdasynProps {
  adasynData: AdasynData | null;
}

export default function ADASYN({ adasynData }: AdasynProps) {
  if (!adasynData) return null;

  // Grouped Bar Chart: Train vs Test Before ADASYN
  const splitDistributionData = [
    {
      group: "Data Latih (Train)",
      "Aman (Kelas 0)": adasynData.before.train["0"],
      "Berisiko (Kelas 1)": adasynData.before.train["1"]
    },
    {
      group: "Data Uji (Test)",
      "Aman (Kelas 0)": adasynData.before.test["0"],
      "Berisiko (Kelas 1)": adasynData.before.test["1"]
    }
  ];

  // Train Class Distribution: Before vs After ADASYN (balancing impact)
  const balancingComparisonData = [
    {
      classLabel: "Aman (Kelas 0)",
      "Sebelum ADASYN": adasynData.before.train["0"],
      "Setelah ADASYN": adasynData.after.train["0"]
    },
    {
      classLabel: "Berisiko (Kelas 1)",
      "Sebelum ADASYN": adasynData.before.train["1"],
      "Setelah ADASYN": adasynData.after.train["1"]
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
          Adaptive Synthetic Sampling (ADASYN)
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Menyeimbangkan proporsi kelas minoritas dalam data latihan secara berimbang dengan menghasilkan sampel sintetis di wilayah batas keputusan (boundary area).
        </p>
      </div>

      {/* 3 Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Metric 1 */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] font-mono tracking-wider uppercase">Ketidakseimbangan Awal</span>
            <Scale size={16} className="text-rose-400" />
          </div>
          <div>
            <h3 className="font-display text-2xl font-bold font-mono text-rose-400 leading-none">
              {adasynData.after.ratio_before.toFixed(2)} : 1
            </h3>
            <p className="text-[11px] text-slate-500 mt-1.5 leading-snug">
              Rasio tidak seimbang ekstrim berisiko serangan jantung 10 tahun (5.58× jumlah kelas aman).
            </p>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] font-mono tracking-wider uppercase">Rasio Setelah Balancing</span>
            <Scale size={16} className="text-cyan-400" />
          </div>
          <div>
            <h3 className="font-display text-2xl font-bold font-mono text-cyan-400 leading-none">
              {adasynData.after.ratio_after.toFixed(2)} : 1
            </h3>
            <p className="text-[11px] text-slate-500 mt-1.5 leading-snug">
              Distribusi kelas seimbang pasca-ADASYN, mempermudah model XGBoost mendeteksi pola klinis berisiko.
            </p>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] font-mono tracking-wider uppercase">Sampel Sintetis Ditambahkan</span>
            <Zap size={16} className="text-amber-400" />
          </div>
          <div>
            <h3 className="font-display text-2xl font-bold font-mono text-amber-500 leading-none">
              +{adasynData.after.synthetic_added.toLocaleString()}
            </h3>
            <p className="text-[11px] text-slate-500 mt-1.5 leading-snug">
              {adasynData.after.synthetic_added} sampel klinis baru disintesis secara cerdas di batas sebaran keputusan.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Grouped Bar Chart of split */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-sm text-white flex items-center space-x-1.5">
              <Layers size={16} className="text-slate-400" />
              <span>Distribusi Data Latih & Uji (Sebelum ADASYN)</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              Pembagian data 80% Latih (3,392 sampel) dan 20% Uji (848 sampel) secara terstratifikasi (stratified) untuk mengunci rasio imbalance awal.
            </p>
          </div>

          <div className="h-64 mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={splitDistributionData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="group" stroke="#475569" fontSize={10} fontStyle="monospace" />
                <YAxis stroke="#475569" fontSize={10} fontStyle="monospace" />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f1117", borderColor: "#2d3748", color: "#fff", fontSize: "11px", fontFamily: "monospace" }}
                />
                <Legend iconSize={11} wrapperStyle={{ fontSize: "10px", marginTop: "10px" }} />
                <Bar dataKey="Aman (Kelas 0)" fill="#4f9cf9" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Berisiko (Kelas 1)" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Before vs After ADASYN */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-sm text-cyan-400 flex items-center space-x-1.5">
              <Sparkles size={16} className="text-cyan-400" />
              <span>Dampak Balancing ADASYN Pada Data Latih</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              Memperlihatkan perbandingan volume kelas data latih sebelum penyeimbangan dibandingkan sesudah penyeimbangan adaptif ADASYN.
            </p>
          </div>

          <div className="h-64 mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={balancingComparisonData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="classLabel" stroke="#475569" fontSize={10} fontStyle="monospace" />
                <YAxis stroke="#475569" fontSize={10} fontStyle="monospace" />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f1117", borderColor: "#2d3748", color: "#fff", fontSize: "11px", fontFamily: "monospace" }}
                />
                <Legend iconSize={11} wrapperStyle={{ fontSize: "10px", marginTop: "10px" }} />
                <Bar dataKey="Sebelum ADASYN" fill="#475569" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Setelah ADASYN" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ADASYN Formula Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h3 className="font-display font-semibold text-sm text-white mb-3">
          Memahami Logika ADASYN (Adaptive Synthetic) vs SMOTE
        </h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs text-slate-400 leading-relaxed">
          <div className="lg:col-span-8 space-y-3">
            <p>
              Berbeda dengan <strong>SMOTE (Synthetic Minority Over-sampling Technique)</strong> yang menduplikasi sampel minoritas secara linear rata di sepanjang garis segmen tetangga, <strong>ADASYN</strong> menggunakan pendekatan berbobot adaptif:
            </p>
            <ol className="list-decimal pl-4 space-y-2">
              <li>
                Menghitung sebaran tetangga KNN (K = 5) untuk seluruh rekam pasien minoritas (y = 1).
              </li>
              <li>
                Menentukan nilai ketidakseimbangan lokal: r_i = delta_i / K, di mana delta_i adalah frekuensi tetangga mayoritas yang mengepung sampel minoritas tersebut.
              </li>
              <li>
                Mengubah r_i menjadi sebaran peluang kumulatif (r_hat_i). Ini memberikan bobot lebih tinggi kepada sampel minoritas yang <strong>sulit dipelajari</strong> (paling rapat terkepung oleh sampel kelas mayoritas di perbatasan diagnostik).
              </li>
              <li>
                Memfokuskan pembentukan sintetis terbanyak di wilayah tersulit tersebut dengan interpolasi matematika: s_i = x_i + lambda * (x_zi - x_i).
              </li>
            </ol>
          </div>

          <div className="lg:col-span-4 bg-slate-950 rounded-xl p-4 border border-slate-800 flex flex-col justify-center text-center font-mono space-y-2">
            <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider">Formula Sebaran Adaptif</span>
            <div className="text-white py-2 text-sm bg-slate-900 rounded border border-slate-850">
              G_i = r_hat_i * G
            </div>
            <p className="text-[10px] text-slate-500 leading-snug">
              G: Total target sintetis yang dibutuhkan (2.465)<br />
              r_hat_i: Bobot kerapatan batas pasien i<br />
              G_i: Kebutuhan sintetis lokal pasien i
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
