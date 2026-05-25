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
  Cpu, 
  Layers, 
  User, 
  Heart, 
  TrendingUp,
  Activity,
  Award
} from "lucide-react";
import { FeaturesData } from "../types";
import { motion } from "motion/react";

interface FeaturesProps {
  featuresData: FeaturesData | null;
}

export default function Features({ featuresData }: FeaturesProps) {
  if (!featuresData) return null;

  // Take top 10 features for display, rest clustered as group or shown in table
  const top10 = featuresData.features.slice(0, 10);
  
  // Format for horizontal bar chart
  const barChartData = top10.map((f, i) => ({
    name: f.label,
    index: f.name,
    score: parseFloat((f.score * 100).toFixed(2)),
    rank: i + 1
  }));

  // Categories count
  const categoryCounts = featuresData.features.reduce((acc, f) => {
    acc[f.category] = (acc[f.category] || 0) + f.score;
    return acc;
  }, {} as Record<string, number>);

  const categoryLabelMap: Record<string, string> = {
    demografis: "Atribut Demografis",
    kardiovaskular: "Atribut Fisiologis/Kardio",
    "gaya hidup": "Atribut Gaya Hidup"
  };

  const categoryColors: Record<string, string> = {
    demografis: "#3b82f6", // blue
    kardiovaskular: "#ef4444", // red
    "gaya hidup": "#10b981" // green
  };

  const donutChartData = Object.entries(categoryCounts).map(([cat, score]) => ({
    name: categoryLabelMap[cat] || cat,
    score: parseFloat((score * 100).toFixed(1)),
    color: categoryColors[cat] || "#64748b"
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      {/* Description */}
      <div>
        <h1 className="font-display font-extrabold text-2xl text-white tracking-tight">
          Feature Importance (Seleksi Fitur Terkuat)
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Menampilkan peringkat kontribusi 10 fitur klinis terkuat yang menyaring bobot prediktif model XGBoost pada dataset Framingham.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Horizontal Bar Chart of top 10 */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-8 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-sm text-white flex items-center space-x-1.5">
              <Cpu size={16} className="text-indigo-400 animate-spin-slow" />
              <span>Saringan Top 10 Fitur Terbaik (Bobot Peringkat)</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              Berdasarkan tingkat pembagian simpul pada Decision Trees. Usia, Tekanan Darah Sistolik, dan Detak Jantung menduduki peringkat klinis tertinggi.
            </p>
          </div>

          <div className="h-80 mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barChartData}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis type="number" stroke="#475569" fontSize={10} fontStyle="monospace" />
                <YAxis dataKey="name" type="category" stroke="#475569" fontSize={10} width={130} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f1117", borderColor: "#2d3748", color: "#fff", fontSize: "11px", fontFamily: "monospace" }}
                  formatter={(value: number) => [`${value}% Weights`, "Kontribusi"]}
                />
                <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                  {barChartData.map((entry, index) => {
                    // Gradient color from blue to slate relative to rank
                    const colors = [
                      "#3b82f6", // Top 1
                      "#4f46e5",
                      "#6366f1",
                      "#818cf8",
                      "#93c5fd",
                      "#a5b4fc",
                      "#cbd5e1",
                      "#94a3b8",
                      "#64748b",
                      "#475569" // Top 10
                    ];
                    return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Contribution Donut */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-4 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-sm text-white flex items-center space-x-1.5">
              <Layers size={16} className="text-teal-400" />
              <span>Kontribusi Kategori Variabel</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              Bagaimana kontribusi gabungan parameter fungsionalitas (fisiologis/kardio, jender/usia, gaya hidup) menopang pengambilan keputusan.
            </p>
          </div>

          <div className="h-56 relative flex items-center justify-center mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="score"
                >
                  {donutChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f1117", borderColor: "#2d3748", color: "#fff", fontSize: "11px", fontFamily: "monospace" }}
                  formatter={(value: number) => [`${value}%`, "Kontribusi Kategori"]}
                />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Center Label */}
            <div className="absolute text-center">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest leading-none">Kumulatif</span>
              <p className="font-display font-bold text-lg text-white">{(featuresData.total_coverage * 100).toFixed(1)}%</p>
              <span className="text-[9px] text-teal-400 font-mono font-semibold">10 Fitur</span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs font-mono border-t border-slate-800/60 pt-4 mt-2">
            {donutChartData.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-400 text-[11px]">{item.name}</span>
                </div>
                <span className="text-white font-bold text-[11px]">{item.score}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Feature List Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 bg-slate-950/40 border-b border-slate-800 flex items-center justify-between">
          <h3 className="font-display font-semibold text-sm text-white flex items-center space-x-1.5">
            <Award size={15} className="text-indigo-400" />
            <span>Peringkat Detail 15 Fitur Framingham Heart Study</span>
          </h3>
          <span className="text-[10px] font-mono text-cyan-400 px-2 py-0.5 rounded bg-cyan-400/5 border border-cyan-400/10 font-bold">
            Total Bobot: 100%
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3 font-semibold text-[10px] uppercase text-center w-12">Rank</th>
                <th className="p-3 font-semibold text-[10px] uppercase">Nama Atribut</th>
                <th className="p-3 font-semibold text-[10px] uppercase">Terjemahan Indonesia</th>
                <th className="p-3 font-semibold text-[10px] uppercase">Kategori Atribut</th>
                <th className="p-3 font-semibold text-[10px] uppercase text-right">Skor Bobot</th>
                <th className="p-3 font-semibold text-[10px] uppercase text-right">Penyaringan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900/40">
              {featuresData.features.map((f) => {
                const isSelected = f.rank <= 10;
                let bgBadge = "bg-blue-500/10 text-blue-400 border-blue-500/20";
                if (f.category === "kardiovaskular") bgBadge = "bg-red-500/10 text-red-400 border-red-500/20";
                if (f.category === "gaya hidup") bgBadge = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";

                return (
                  <tr key={f.name} className={`hover:bg-slate-800/40 ${isSelected ? "" : "opacity-55"}`}>
                    <td className="p-3 text-center text-slate-300 font-bold bg-slate-950/20 border-r border-slate-800/50">{f.rank}</td>
                    <td className="p-3 font-semibold text-slate-200">
                      {f.name}
                    </td>
                    <td className="p-3 text-slate-400 font-normal">{f.label}</td>
                    <td className="p-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] border ${bgBadge}`}>
                        {f.category.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-3 text-right text-indigo-400 font-extrabold">{(f.score * 100).toFixed(2)} %</td>
                    <td className="p-3 text-right">
                      {isSelected ? (
                        <span className="inline-block text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                          ✓ TERPILIH
                        </span>
                      ) : (
                        <span className="inline-block text-[9px] font-semibold px-1.5 py-0.5 rounded bg-slate-800 text-slate-500">
                          - DIELIMINASI
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
