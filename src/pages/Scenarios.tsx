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
  Award, 
  Check, 
  X, 
  HelpCircle, 
  ArrowRight,
  ShieldCheck,
  Zap,
  TrendingUp
} from "lucide-react";
import { ModelScenario } from "../types";
import { motion } from "motion/react";

interface ScenariosProps {
  scenarios: ModelScenario[];
}

export default function Scenarios({ scenarios }: ScenariosProps) {
  
  // Format for Recharts grouped bar comparison chart
  const chartData = scenarios.map((sc) => ({
    name: `Skenario ${sc.id}`,
    Recall: parseFloat((sc.recall * 100).toFixed(1)),
    Precision: parseFloat((sc.precision * 100).toFixed(1)),
    "F1-Score": parseFloat((sc.f1 * 100).toFixed(1)),
    AUC: parseFloat((sc.auc * 100).toFixed(1))
  }));

  const insightCards = [
    {
      title: "1. ADASYN Meningkatkan Recall Secara Eksponensial",
      desc: "Tanpa ADASYN (Skenario 1 dan 6), model XGBoost mengalami kebutaan data minoritas ( recall hanya 6% - 7%). Penggunaan penyeimbangan data ADASYN menaikkan recall hingga 25% (Skenario 2) — melipatgandakan peluang diagnosis dini keselamatan pasien sebesar 3.5× lipat.",
      icon: TrendingUp,
      color: "text-rose-400 border-rose-500/20 bg-rose-500/[0.02]"
    },
    {
      title: "2. Efek Negatif Tuning Tanpa Balancing (Imbalance Trap)",
      desc: "Menyetel hyperparameter (BayesSearchCV) pada dataset tidak seimbang tanpa ADASYN (Skenario 6) dapat menipu secara statistik: memberikan skor AUC tertinggi ( 0.715), Akurasi tertinggi ( 85%), namun recall terburuk (hanya 6%). Model menolak mendeteksi kelas minoritas demi mengutamakan kelas mayoritas.",
      icon: Zap,
      color: "text-amber-400 border-amber-500/20 bg-amber-500/[0.02]"
    },
    {
      title: "3. Konvergensi Fitur, ADASYN, dan Tuning Jadi Hasil Optimum",
      desc: "Skenario 2 menggabungkan seluruh komponen: penyaringan 10 fitur terkuat, ADASYN Over-sampling, dan BayesSearchCV Tuning. Ini menghasilkan keseimbangan harmonis: F1-score tertinggi (0.260), sensitivitas klinis optimal (Recall 25%), serta efisiensi beban training data.",
      icon: ShieldCheck,
      color: "text-cyan-400 border-cyan-500/20 bg-cyan-500/[0.02]"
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
      {/* Intro Header */}
      <div>
        <h1 className="font-display font-extrabold text-2xl text-white tracking-tight">
          6 Skenario Pemodelan & Hasil Penelitian
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Menampilkan matriks perbandingan komparatif dari 6 konfigurasi pengujian model penentu arsitektur terbaik untuk memecahkan ketidakseimbangan dataset Framingham.
        </p>
      </div>

      {/* Grouped Bar Chart of Scenarios metrics */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
        <div>
          <h3 className="font-display font-semibold text-sm text-white flex items-center space-x-1.5">
            <Award size={16} className="text-indigo-400 animate-pulse" />
            <span>Grafik Evaluasi Perbandingan Metrik (%)</span>
          </h3>
          <p className="text-[11px] text-slate-500 mt-1 leading-snug">
            Memetakan perbandingan seimbang antara Recall (Sensitivitas Pendeteksian Kasus Penyakit), Precision, F1-Score, dan AUC pada keenam skenario.
          </p>
        </div>

        <div className="h-80 mt-6">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#475569" fontSize={10} fontStyle="monospace" />
              <YAxis stroke="#475569" fontSize={10} fontStyle="monospace" />
              <Tooltip
                contentStyle={{ backgroundColor: "#0f1117", borderColor: "#2d3748", color: "#fff", fontSize: "11px", fontFamily: "monospace" }}
                formatter={(value: number) => [`${value}%`, "Skor"]}
              />
              <Legend iconSize={11} wrapperStyle={{ fontSize: "10px", marginTop: "10px" }} />
              <Bar dataKey="Recall" fill="#f43f5e" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Precision" fill="#3b82f6" radius={[3, 3, 0, 0]} />
              <Bar dataKey="F1-Score" fill="#f59e0b" radius={[3, 3, 0, 0]} />
              <Bar dataKey="AUC" fill="#818cf8" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Model scenarios comparisons details table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 bg-slate-950/40 border-b border-slate-800">
          <h2 className="font-display font-semibold text-sm text-white">
            Papan Matriks Perbandingan Skenario
          </h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3 font-semibold text-[10px] uppercase text-center w-14">Skenario</th>
                <th className="p-3 font-semibold text-[10px] uppercase text-center">ADASYN</th>
                <th className="p-3 font-semibold text-[10px] uppercase text-center">Tuned Hyperparams</th>
                <th className="p-3 font-semibold text-[10px] uppercase text-center">Seleksi Fitur</th>
                <th className="p-3 font-semibold text-[10px] uppercase text-center">Akurasi</th>
                <th className="p-3 font-semibold text-[10px] uppercase text-center">Recall (Sens.)</th>
                <th className="p-3 font-semibold text-[10px] uppercase text-center">Precision</th>
                <th className="p-3 font-semibold text-[10px] uppercase text-center">F1-Score</th>
                <th className="p-3 font-semibold text-[10px] uppercase text-center text-indigo-400">AUC (ROC)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900/50">
              {scenarios.map((sc) => (
                <tr 
                  key={sc.id} 
                  className={`transition-colors ${
                    sc.is_best 
                      ? "bg-slate-950/90 border-y border-teal-500/20 ring-1 ring-teal-500/10 font-bold" 
                      : (sc.id === 6 ? "bg-slate-950/30 font-medium" : "hover:bg-slate-800/30")
                  }`}
                >
                  <td className="p-3.5 text-center text-slate-350">
                    <span className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-xs ${
                      sc.is_best ? "bg-teal-500/20 text-teal-400 border border-teal-500/30 font-extrabold" : "bg-slate-900 text-slate-400 border border-slate-750"
                    }`}>
                      {sc.id}
                    </span>
                  </td>
                  <td className="p-3.5 text-center">
                    <div className="flex justify-center">
                      {sc.adasyn 
                        ? <Check className="text-teal-400 bg-teal-500/10 p-0.5 rounded border border-teal-500/20" size={16} /> 
                        : <X className="text-slate-500 bg-slate-850 p-0.5 rounded border border-slate-800" size={16} />
                      }
                    </div>
                  </td>
                  <td className="p-3.5 text-center">
                    <div className="flex justify-center">
                      {sc.tuning 
                        ? <Check className="text-purple-400 bg-purple-500/10 p-0.5 rounded border border-purple-500/20" size={16} /> 
                        : <X className="text-slate-500 bg-slate-850 p-0.5 rounded border border-slate-800" size={16} />
                      }
                    </div>
                  </td>
                  <td className="p-3.5 text-center">
                    <div className="flex justify-center">
                      {sc.feature_sel 
                        ? <Check className="text-cyan-400 bg-cyan-500/10 p-0.5 rounded border border-cyan-500/20" size={16} /> 
                        : <X className="text-slate-500 bg-slate-850 p-0.5 rounded border border-slate-800" size={16} />
                      }
                    </div>
                  </td>
                  <td className="p-3.5 text-center text-slate-400">{(sc.accuracy * 100).toFixed(0)}%</td>
                  <td className={`p-3.5 text-center text-sm ${sc.is_best ? "text-teal-400 font-extrabold" : "text-slate-300"}`}>
                    {(sc.recall * 100).toFixed(0)}%
                  </td>
                  <td className="p-3.5 text-center text-slate-350">{(sc.precision * 100).toFixed(0)}%</td>
                  <td className="p-3.5 text-center text-slate-100 font-semibold">{sc.f1.toFixed(3)}</td>
                  <td className={`p-3.5 text-center text-indigo-400 font-bold ${sc.id === 6 ? "bg-indigo-500/5 text-indigo-300 rounded border border-indigo-500/10" : ""}`}>
                    {sc.auc.toFixed(3)}
                    {sc.id === 6 && (
                      <span className="block text-[8px] text-indigo-400 font-semibold leading-tight font-mono mt-0.5">Highest AUC</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3 Analytics Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {insightCards.map((ins, i) => {
          const Icon = ins.icon;
          return (
            <div key={i} className={`border rounded-xl p-5 flex flex-col justify-between ${ins.color}`}>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Icon size={18} />
                  <h4 className="font-display font-semibold text-xs text-white uppercase tracking-wider">{ins.title}</h4>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">{ins.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
