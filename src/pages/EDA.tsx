import { useState } from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { 
  Info, 
  AlertTriangle, 
  TrendingUp, 
  Settings, 
  Activity,
  Heart
} from "lucide-react";
import { EdaStats } from "../types";
import { motion } from "motion/react";

interface EdaProps {
  edaData: EdaStats | null;
}

export default function EDA({ edaData }: EdaProps) {
  const [selectedFeature, setSelectedFeature] = useState<string>("age");

  if (!edaData) return null;

  const featureLabels: Record<string, string> = {
    age: "Usia",
    totChol: "Kolesterol Total",
    sysBP: "Tekanan Darah Sistolik",
    diaBP: "Tekanan Darah Diastolik",
    BMI: "Indeks Massa Tubuh (BMI)",
    heartRate: "Detak Jantung",
    glucose: "Kadar Glukosa",
    cigsPerDay: "Konsumsi Rokok Hari"
  };

  // Convert missing values into a chart-friendly format
  const missingData = Object.entries(edaData.missing_values)
    .filter(([_, count]) => count > 0)
    .map(([key, count]) => {
      const pct = parseFloat(((count / 4240) * 100).toFixed(1));
      return {
        feature: key,
        label: featureLabels[key] || key,
        count,
        pct,
        fill: pct > 5 ? "#ef4444" : "#f59e0b" // Red if > 5%
      };
    })
    .sort((a, b) => b.count - a.count);

  // Class distribution formatting
  const COLORS = ["#4f9cf9", "#ef4444"];

  // Pearson Correlation Data for chart
  const corrData = Object.entries(edaData.correlations)
    .map(([name, score]) => ({
      name,
      label: name === "male" ? "Laki-laki (Gender)" : (featureLabels[name] || name),
      score,
      val: Math.abs(score)
    }))
    .sort((a, b) => b.val - a.val);

  // Distribution chart for chosen feature
  const distData = edaData.distributions[selectedFeature] || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      {/* Intro Header */}
      <div>
        <h1 className="font-display font-extrabold text-2xl text-white tracking-tight">
          Exploratory Data Analysis (EDA)
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Analisis statistik primer 4,240 rekam klinis dataset Framingham untuk menyingkap korelasi antar-fitur fisik dan status risiko penyakit jantung koroner (TenYearCHD).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Box 1: Class Imbalance Donut */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-4 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-sm text-white flex items-center space-x-2">
              <Heart size={16} className="text-rose-500" />
              <span>Rasio Ketidakseimbangan Target (TenYearCHD)</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-1">
              Dataset Framingham mengalami tingkat ketidakseimbangan kelas ekstrem 5.58:1 (84.8% vs 15.2%).
            </p>
          </div>

          <div className="h-64 mt-4 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={edaData.class_distribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {edaData.class_distribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0f1117", borderColor: "#2d3748", color: "#fff", fontSize: "11px", fontFamily: "monospace" }} 
                  formatter={(value: number, name: string, props: any) => [`${value} pasien (${props.payload.pct}%)`, "Jumlah"]}
                />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Center annotation */}
            <div className="absolute text-center">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Rasio</span>
              <p className="font-display font-bold text-xl text-white">5.58 : 1</p>
              <span className="text-[10px] font-mono text-rose-400">Class Imbalanced</span>
            </div>
          </div>

          <div className="flex justify-around text-xs font-mono border-t border-slate-800/65 pt-4">
            <div className="text-center">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-brand-blue mr-1.5" />
              <span className="text-slate-400">Aman (84.8%)</span>
            </div>
            <div className="text-center">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-rose-500 mr-1.5" />
              <span className="text-rose-500">Berisiko CHD (15.2%)</span>
            </div>
          </div>
        </div>

        {/* Box 2: Missing Values Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-sm text-white flex items-center space-x-2">
                <AlertTriangle size={16} className="text-amber-500" />
                <span>Analisis Data Hilang (Missing Values)</span>
              </h3>
              <span className="text-[10px] font-mono text-red-500 px-2 py-0.5 rounded bg-red-500/10 border border-red-500/20 font-bold">
                Merah: &gt;5% Khawatir
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Atribut glukosa klinis memiliki missing value terbesar (388 baris / 9.2% keseluruhan), disusul tingkat pendidikan. Ini mengharuskan dilakukannya imputasi data.
            </p>
          </div>

          <div className="h-64 mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={missingData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis type="number" stroke="#475569" fontSize={10} fontStyle="monospace" />
                <YAxis dataKey="label" type="category" stroke="#475569" fontSize={10} width={130} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f1117", borderColor: "#2d3748", color: "#fff", fontSize: "11px", fontFamily: "monospace" }}
                  formatter={(value: number, name: string, props: any) => [`${value} baris (${props.payload.pct}%)`, "Data Hilang"]}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {missingData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="border-t border-slate-800/65 pt-4 text-xs flex items-center space-x-2 text-slate-400">
            <Info size={14} className="text-amber-500 shrink-0" />
            <p className="text-[10px] leading-snug">
              Imputasi median akan digunakan di tahap preprocessing sebelum standarisasi guna menangani data kosong dengan aman.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Box 3: Feature Distribution Selector histogram */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-7 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="font-display font-semibold text-sm text-white flex items-center space-x-2">
                <Activity size={16} className="text-teal-400" />
                <span>Distribusi Histogram Fitur Aktual</span>
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Frekuensi data asli pada 12 sekat data (bins)
              </p>
            </div>
            
            <select
              value={selectedFeature}
              onChange={(e) => setSelectedFeature(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono"
            >
              {Object.entries(featureLabels).map(([key, label]) => (
                <option key={key} value={key}>
                  {label} ({key})
                </option>
              ))}
            </select>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={distData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="bin" stroke="#475569" fontSize={9} fontStyle="monospace" />
                <YAxis stroke="#475569" fontSize={9} fontStyle="monospace" />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f1117", borderColor: "#2d3748", color: "#fff", fontSize: "11px", fontFamily: "monospace" }}
                  formatter={(value: number) => [value, "Jumlah Frekuensi"]}
                />
                <Bar dataKey="count" fill="#4f9cf9" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="text-[10px] text-slate-500 italic mt-3 font-mono">
            * Menampilkan histogram distribusi sebaran frekuensi untuk kolom &apos;{selectedFeature}&apos;.
          </p>
        </div>

        {/* Box 4: Correlation Table List */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-sm text-white flex items-center space-x-2">
              <TrendingUp size={16} className="text-indigo-400" />
              <span>Koefisien Korelasi vs TenYearCHD</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-1">
              Korelasi Pearson linier atribut vs penyakit jantung di masa depan 10 tahun.
            </p>
          </div>

          <div className="mt-4 overflow-y-auto max-h-[250px] pr-2 space-y-2.5">
            {corrData.map((c) => {
              const isPositive = c.score > 0;
              const widthPct = Math.min(100, Math.max(8, c.val * 350)); // Scale to display clearly
              return (
                <div key={c.name} className="flex items-center text-xs font-mono">
                  <span className="w-28 text-slate-350 truncate pr-2 text-[11px]">{c.label}</span>
                  <div className="flex-1 bg-slate-950/85 h-6 rounded overflow-hidden relative flex items-center">
                    <div 
                      className={`h-full rounded-r transition-all ${
                        isPositive ? "bg-red-500/10 border-r-2 border-red-500" : "bg-sky-500/10 border-r-2 border-sky-400"
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                    <span className="absolute left-2 text-[10px] text-slate-300 font-bold">
                      {isPositive ? "+" : ""}{c.score.toFixed(4)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-slate-800/65 pt-4 text-[10px] text-slate-500 font-mono mt-4 leading-tight">
            Usia (age), Tekanan Darah Sistolik (sysBP), dan Glukosa adalah prediktor linier terkuat terhadap risiko CHD 10-Tahun.
          </div>
        </div>
      </div>

      {/* Statistical Summary Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 bg-slate-950/40 border-b border-slate-800">
          <h3 className="font-display font-semibold text-sm text-white flex items-center space-x-1.5">
            <Settings size={15} className="text-indigo-400 animate-spin-slow" />
            <span>Rangkuman Statistik Deskriptif Atribut Kunci</span>
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3 font-semibold text-[10px] uppercase">Fitur Klinis</th>
                <th className="p-3 font-semibold text-[10px] uppercase text-right">Min</th>
                <th className="p-3 font-semibold text-[10px] uppercase text-right">Max</th>
                <th className="p-3 font-semibold text-[10px] uppercase text-right">Rata-Rata (Mean)</th>
                <th className="p-3 font-semibold text-[10px] uppercase text-right">Median</th>
                <th className="p-3 font-semibold text-[10px] uppercase text-right">Standar Deviasi (Std)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900/40">
              {Object.entries(edaData.descriptive_stats).map(([key, stat]) => (
                <tr key={key} className="hover:bg-slate-900/60">
                  <td className="p-3 font-semibold text-slate-200">
                    {featureLabels[key] || key} <span className="text-[10px] text-slate-550 font-normal">({key})</span>
                  </td>
                  <td className="p-3 text-right text-slate-350">{stat.min}</td>
                  <td className="p-3 text-right text-slate-350">{stat.max}</td>
                  <td className="p-3 text-right text-indigo-400 font-bold">{stat.mean}</td>
                  <td className="p-3 text-right text-purple-400 font-semibold">{stat.median}</td>
                  <td className="p-3 text-right text-slate-400">{stat.std}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
