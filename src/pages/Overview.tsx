import { 
  BarChart3, 
  Layers, 
  TrendingUp, 
  Target, 
  ChevronRight,
  Info
} from "lucide-react";
import { ResearchOverview, ModelScenario } from "../types";
import { motion } from "motion/react";

interface OverviewProps {
  overviewData: ResearchOverview | null;
  scenarios: ModelScenario[];
  setActiveTab: (tab: number) => void;
}

export default function Overview({ overviewData, scenarios, setActiveTab }: OverviewProps) {
  if (!overviewData) return null;

  const flowSteps = [
    { name: "Dataset", desc: "4,240 baris Framingham Heart Study", icon: "📁", tab: null },
    { name: "EDA", desc: "Analisis missing values & korelasi klinis", icon: "📊", tab: 2 },
    { name: "Preprocessing", desc: "Imputasi median & StandardScaler", icon: "⚙️", tab: 3 },
    { name: "ADASYN", desc: "Balancing data latih minoritas (515 -> 2,980)", icon: "⚖️", tab: 4 },
    { name: "Feature Selection", desc: "Penyaringan top-10 fitur klinis terkuat", icon: "🎯", tab: 5 },
    { name: "XGBoost + Tuning", desc: "Optimasi Hyperparameter BayesSearchCV", icon: "💻", tab: 6 },
    { name: "ROC & Eval", desc: "Sensitivitas klinis & kurva diagnostik", icon: "📈", tab: 7 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-brand-blue/5 rounded-full blur-3xl -z-10" />
        
        <div className="space-y-4">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
            🏥 Visualisasi Tugas Akhir S1 Informatika
          </span>
          <h1 className="font-display font-extrabold text-2xl md:text-3xl lg:text-4xl text-white tracking-tight leading-tight max-w-4xl">
            Prediksi Risiko Penyakit Jantung dengan Adaptive Synthetic Sampling (ADASYN) dan Extreme Gradient Boosting (XGBoost) pada Dataset Framingham Heart Study
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl leading-relaxed">
            Menyajikan visualisasi komparatif hasil penelitian peningkatan performa diagnosis klinis model AI pada dataset yang tidak seimbang (imbalanced) melalui teknik oversampling ADASYN dan optimasi BayesSearchCV.
          </p>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-400 font-mono border-t border-slate-800/80 pt-4">
            <div>
              <span className="text-slate-500">Peneliti:</span> <strong className="text-slate-350">{overviewData.author}</strong>
            </div>
            <div>
              <span className="text-slate-500">Institusi:</span> <strong className="text-slate-350">{overviewData.institution}</strong>
            </div>
            <div>
              <span className="text-slate-500">Tahun:</span> <strong className="text-slate-350">{overviewData.year}</strong>
            </div>
            <div>
              <span className="text-slate-500">Dataset:</span> <strong className="text-slate-350">{overviewData.dataset.total_rows} Sampel ({overviewData.dataset.total_features} Atribut)</strong>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-mono font-medium tracking-wider uppercase">Total Sampel Pasien</span>
            <Layers size={18} className="text-indigo-400" />
          </div>
          <div>
            <h3 className="font-display text-2xl font-bold font-mono text-white leading-none">
              {overviewData.dataset.total_rows.toLocaleString()}
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">
              Data rekam klinis 10-tahun Framingham Study
            </p>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-mono font-medium tracking-wider uppercase">Kelas Minoritas (CHD)</span>
            <Target size={18} className="text-rose-400" />
          </div>
          <div>
            <div className="flex items-baseline space-x-2">
              <h3 className="font-display text-2xl font-bold font-mono text-rose-400 leading-none">
                {overviewData.class_distribution["1"]} samples
              </h3>
              <span className="text-xs font-mono text-rose-500">({overviewData.class_distribution.ratio.split(":")[1]}%)</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Rasio Ketidakseimbangan Ekstrem ({overviewData.class_distribution.ratio})
            </p>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-mono font-medium tracking-wider uppercase">Diagnosis Recall</span>
            <TrendingUp size={18} className="text-teal-400" />
          </div>
          <div>
            <div className="flex items-baseline space-x-2">
              <h3 className="font-display text-2xl font-bold font-mono text-teal-400 leading-none">
                7% ➔ 25%
              </h3>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-teal-500/10 text-teal-400 border border-teal-500/20">
                +3.5× Naik
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Sensitivitas pendeteksian dini meningkat drastis
            </p>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-mono font-medium tracking-wider uppercase">Best AUC Model</span>
            <BarChart3 size={18} className="text-amber-400" />
          </div>
          <div>
            <div className="flex items-baseline space-x-2">
              <h3 className="font-display text-2xl font-bold font-mono text-amber-400 leading-none">
                0.643
              </h3>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                Skenario 2
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              ADASYN + Feature Selection + Tuning
            </p>
          </div>
        </div>
      </div>

      {/* Research Flow RoadMap */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="font-display font-semibold text-lg text-white mb-4">
          Alur Pipeline Data Science & Metodologi Penelitian
        </h2>
        
        <div className="relative">
          {/* Connecting line */}
          <div className="absolute top-[34px] left-6 right-6 h-[2px] bg-slate-800 hidden lg:block -z-10" />
          
          <div className="grid grid-cols-1 py-1 lg:grid-cols-7 gap-6 lg:gap-4">
            {flowSteps.map((step, idx) => (
              <div 
                key={idx}
                className="group flex lg:flex-col items-center lg:text-center text-left bg-slate-950 lg:bg-transparent border lg:border-none border-slate-800 rounded-xl p-4 lg:p-0 cursor-pointer hover:bg-slate-900/60 transition-all"
                onClick={() => {
                  if (step.tab) setActiveTab(step.tab);
                }}
              >
                <div className="shrink-0 w-12 h-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-xl shadow-lg relative group-hover:border-indigo-400 transition-colors">
                  {step.icon}
                  {/* Number bubble */}
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-slate-850 border border-slate-700 text-[10px] font-mono text-slate-300 flex items-center justify-center">
                    {idx + 1}
                  </span>
                </div>
                
                <div className="lg:mt-3 ml-4 lg:ml-0 overflow-hidden">
                  <h4 className="font-semibold text-xs text-slate-200 group-hover:text-indigo-300 transition-colors">
                    {step.name}
                  </h4>
                  <p className="text-[10px] text-slate-500 leading-tight mt-1 truncate lg:line-clamp-2 lg:whitespace-normal">
                    {step.desc}
                  </p>
                </div>
                
                {idx < 6 && (
                  <ChevronRight className="ml-auto text-slate-600 block lg:hidden" size={16} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Comparison table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-semibold text-lg text-white">
              Hasil Komparasi Skenario Penelitian
            </h2>
            <p className="text-slate-400 text-xs mt-1">
              Membandingkan dampak pre-processing, penanganan imbalanced-data (ADASYN), dan hyperparameter tuning.
            </p>
          </div>
          <span className="inline-flex self-start md:self-auto items-center space-x-1.5 px-3 py-1 bg-slate-950 border border-slate-800 rounded-lg text-[11px] font-mono text-slate-400">
            <Info size={12} className="text-sky-400" />
            <span>Urut berdasarkan peningkatan Recall</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 border-b border-slate-800 text-slate-400">
              <tr>
                <th className="p-4 font-semibold text-[10px] uppercase">ID</th>
                <th className="p-4 font-semibold text-[10px] uppercase">ADASYN</th>
                <th className="p-4 font-semibold text-[10px] uppercase">Feature Selection</th>
                <th className="p-4 font-semibold text-[10px] uppercase">Bayes Tuning</th>
                <th className="p-4 font-semibold text-[10px] uppercase text-center">Recall (Sensitivitas)</th>
                <th className="p-4 font-semibold text-[10px] uppercase text-center">Precision</th>
                <th className="p-4 font-semibold text-[10px] uppercase text-center">F1-Score</th>
                <th className="p-4 font-semibold text-[10px] uppercase text-center">AUC (ROC)</th>
                <th className="p-4 font-semibold text-[10px] uppercase text-center">Akurasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900/60">
              {scenarios.map((sc) => (
                <tr 
                  key={sc.id} 
                  className={`transition-colors relative ${
                    sc.is_best 
                      ? "bg-slate-950 border-y border-teal-500/30 ring-1 ring-teal-500/20" 
                      : "hover:bg-slate-900"
                  }`}
                >
                  <td className="p-4 font-bold relative">
                    {sc.id}
                    {sc.is_best && (
                      <span className="absolute left-0 top-0 bottom-0 w-1 bg-teal-500" />
                    )}
                  </td>
                  <td className="p-4 text-slate-350">
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] ${
                      sc.adasyn ? "bg-teal-500/10 text-teal-400" : "bg-slate-830 text-slate-500"
                    }`}>
                      {sc.adasyn ? "YA (Imbalanced)" : "TIDAK"}
                    </span>
                  </td>
                  <td className="p-4 text-slate-350">
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] ${
                      sc.feature_sel ? "bg-cyan-500/10 text-cyan-400" : "bg-slate-830 text-slate-500"
                    }`}>
                      {sc.feature_sel ? "YA (Top 10)" : "TIDAK (15 Var)"}
                    </span>
                  </td>
                  <td className="p-4 text-slate-350">
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] ${
                      sc.tuning ? "bg-purple-500/10 text-purple-400" : "bg-slate-830 text-slate-500"
                    }`}>
                      {sc.tuning ? "YA (Tuned)" : "TIDAK (Default)"}
                    </span>
                  </td>
                  {/* Performance Indicators */}
                  <td className={`p-4 text-center font-semibold text-sm ${sc.recall > 0.15 ? "text-teal-400" : "text-slate-400"}`}>
                    {(sc.recall * 100).toFixed(0)}%
                  </td>
                  <td className="p-4 text-center text-slate-350">
                    {(sc.precision * 100).toFixed(0)}%
                  </td>
                  <td className="p-4 text-center font-semibold text-slate-200">
                    {sc.f1.toFixed(3)}
                  </td>
                  <td className="p-4 text-center text-indigo-400 font-semibold">
                    {sc.auc.toFixed(3)}
                  </td>
                  <td className="p-4 text-center text-slate-400">
                    {(sc.accuracy * 100).toFixed(0)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Highlight details card */}
        <div className="p-5 bg-slate-950/40 border-t border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-3 text-xs leading-relaxed max-w-4xl text-slate-400">
            <span className="text-xl">🎓</span>
            <p>
              <strong>Kesimpulan Penelitian:</strong> Skenario 2 <strong>(ADASYN + Feature Selection + BayesSearchCV Tuning)</strong> terpilih sebagai arsitektur model paling optimal. Teknik ADASYN menaikkan recall secara signifikan dari <strong>7% ke 25%</strong> (peningkatan diagnosis kasus berisiko sebesar 3.5×), mempertahankan F1-score tertinggi (0.260), dan memberikan efisiensi komputasi dari eliminasi 5 fitur sekunder.
            </p>
          </div>
          <button 
            onClick={() => setActiveTab(8)}
            className="shrink-0 px-4 py-2 bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-450 hover:to-indigo-450 text-white text-xs font-mono font-medium rounded-lg shadow-lg flex items-center space-x-1.5 self-start md:self-auto"
          >
            <span>Uji Prediksi Pasien</span>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
