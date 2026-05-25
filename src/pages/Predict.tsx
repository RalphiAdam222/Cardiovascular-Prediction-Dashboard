import React, { useState } from "react";
import { 
  Heart, 
  Activity, 
  ShieldAlert, 
  UserCheck, 
  Sparkles, 
  CheckCircle, 
  AlertCircle,
  RotateCcw,
  Scale,
  Stethoscope,
  ChevronRight,
  User,
  Info
} from "lucide-react";
import { PredictResponse } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface PredictProps {
  onPredict: (data: any) => Promise<PredictResponse | null>;
  loading: boolean;
}

export default function Predict({ onPredict, loading }: PredictProps) {
  // Setup default values (based on dataset averages)
  const defaultForm = {
    male: 0,
    age: 50,
    education: 2,
    currentSmoker: 0,
    cigsPerDay: 0,
    BPMeds: 0,
    prevalentStroke: 0,
    prevalentHyp: 0,
    diabetes: 0,
    totChol: 237,
    sysBP: 132,
    diaBP: 83,
    BMI: 25.8,
    heartRate: 76,
    glucose: 82,
  };

  const [form, setForm] = useState(defaultForm);
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [localErr, setLocalErr] = useState<string | null>(null);

  // 3 Clinical Presets
  const presets = {
    low: {
      label: "👤 Pasien Rendah Risiko",
      desc: "Perempuan Muda, Tidak Merokok, BP Sehat",
      data: {
        male: 0,
        age: 35,
        education: 3,
        currentSmoker: 0,
        cigsPerDay: 0,
        BPMeds: 0,
        prevalentStroke: 0,
        prevalentHyp: 0,
        diabetes: 0,
        totChol: 180,
        sysBP: 110,
        diaBP: 72,
        BMI: 21.5,
        heartRate: 68,
        glucose: 74,
      }
    },
    moderate: {
      label: "👤 Pasien Sedang Risiko",
      desc: "Pria Paruh Baya, Perokok Ringan, Kolesterol Ringan",
      data: {
        male: 1,
        age: 48,
        education: 2,
        currentSmoker: 1,
        cigsPerDay: 10,
        BPMeds: 0,
        prevalentStroke: 0,
        prevalentHyp: 0,
        diabetes: 0,
        totChol: 228,
        sysBP: 134,
        diaBP: 84,
        BMI: 26.2,
        heartRate: 75,
        glucose: 86,
      }
    },
    high: {
      label: "👤 Pasien Tinggi Risiko",
      desc: "Lansia Laki-laki, Perokok Berat, Hipertensi Aktif & Diabetes",
      data: {
        male: 1,
        age: 64,
        education: 1,
        currentSmoker: 1,
        cigsPerDay: 25,
        BPMeds: 1,
        prevalentStroke: 0,
        prevalentHyp: 1,
        diabetes: 1,
        totChol: 284,
        sysBP: 168,
        diaBP: 98,
        BMI: 31.4,
        heartRate: 86,
        glucose: 154,
      }
    }
  };

  const handleApplyPreset = (presetType: "low" | "moderate" | "high") => {
    setForm(presets[presetType].data);
    setResult(null);
    setLocalErr(null);
  };

  const handleReset = () => {
    setForm(defaultForm);
    setResult(null);
    setLocalErr(null);
  };

  const handleChange = (key: string, value: number) => {
    setForm((prev) => {
      const updated = { ...prev, [key]: value };
      // Sync tobacco consumption
      if (key === "currentSmoker" && value === 0) {
        updated.cigsPerDay = 0;
      }
      if (key === "cigsPerDay" && value > 0) {
        updated.currentSmoker = 1;
      }
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalErr(null);
    try {
      const res = await onPredict(form);
      if (res) {
        setResult(res);
      } else {
        setLocalErr("Gagal mendapatkan respons prediksi dari server backend.");
      }
    } catch (err: any) {
      setLocalErr(err?.message || "Kesalahan koneksi saat menghubungi API prediksi.");
    }
  };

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
        <h1 className="font-display font-extrabold text-2xl text-white tracking-tight flex items-center space-x-2">
          <Stethoscope className="text-red-500 hover:scale-110 transition-transform cursor-pointer" />
          <span>Kalkulator Prediksi Risiko Kardiovaskular 10-Tahun</span>
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Uji interaktif menggunakan model optimal Skenario 2 (ADASYN + XGBoost RandomForest-TS). Isi rekam vitalitas pasien secara mandiri atau gunakan tombol pasang cepat pasien.
        </p>
      </div>

      {/* Patients quick preset buttons */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider block mb-2.5">
          Pasang Cepat Profil Diagnostik Pasien Acuan (Skenario Penelitian)
        </span>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(Object.keys(presets) as Array<keyof typeof presets>).map((key) => {
            const pr = presets[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleApplyPreset(key)}
                className="bg-slate-950 border border-slate-800/80 rounded-lg p-3 text-left hover:border-indigo-500/40 hover:bg-slate-900 transition-all group flex flex-col justify-between"
              >
                <div>
                  <h4 className="font-display font-semibold text-xs text-white group-hover:text-indigo-300 transition-colors">
                    {pr.label}
                  </h4>
                  <p className="text-[10px] text-slate-500 leading-tight mt-1">
                    {pr.desc}
                  </p>
                </div>
                <span className="text-[9px] font-mono text-slate-400 mt-2 flex items-center group-hover:text-cyan-400 transition-colors">
                  <span>Terapkan</span>
                  <ChevronRight size={10} className="ml-0.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form panel columns */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-8">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-5">
            <span className="text-xs font-mono font-bold text-slate-200">
              Form Rekam Indikator Pasien (15 Atribut Utama)
            </span>
            <button
              onClick={handleReset}
              className="px-2.5 py-1 text-[10px] font-mono rounded bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-705 border border-slate-750 flex items-center space-x-1"
            >
              <RotateCcw size={10} />
              <span>Reset Default</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
              
              {/* Feature 1: Male */}
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-820/50 flex items-center justify-between">
                <div>
                  <label className="text-xs font-semibold text-slate-200 block">Jenis Kelamin</label>
                  <span className="text-[10px] text-slate-500 font-mono">male (0 = P, 1 = L)</span>
                </div>
                <div className="flex space-x-1.5 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => handleChange("male", 0)}
                    className={`px-3 py-1.5 rounded font-bold ${form.male === 0 ? "bg-pink-500/10 text-pink-400 border border-pink-500/30" : "bg-slate-900 text-slate-500"}`}
                  >
                    Perempuan
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChange("male", 1)}
                    className={`px-3 py-1.5 rounded font-bold ${form.male === 1 ? "bg-blue-500/10 text-blue-400 border border-blue-500/30" : "bg-slate-900 text-slate-500"}`}
                  >
                    Laki-laki
                  </button>
                </div>
              </div>

              {/* Feature 2: Age slider */}
              <div className="space-y-1.5 bg-slate-950/40 p-3 rounded-lg border border-slate-800/80">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300 font-sans font-medium">Usia Pasien</span>
                  <span className="text-sky-400 font-bold">{form.age} Tahun</span>
                </div>
                <input
                  type="range"
                  min="32"
                  max="70"
                  value={form.age}
                  onChange={(e) => handleChange("age", parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-950 rounded cursor-pointer accent-sky-400"
                />
                <div className="flex justify-between text-[8px] font-mono text-slate-550">
                  <span>32 Th</span>
                  <span>70 Th</span>
                </div>
              </div>

              {/* Feature 3: Current Smoker toggle */}
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-820/50 flex items-center justify-between">
                <div>
                  <label className="text-xs font-semibold text-slate-200 block">Riwayat Perokok Aktif</label>
                  <span className="text-[10px] text-slate-500 font-mono">currentSmoker (0 / 1)</span>
                </div>
                <div className="flex space-x-1 bg-slate-900 p-1 rounded font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => handleChange("currentSmoker", 0)}
                    className={`px-3 py-1 rounded font-semibold ${form.currentSmoker === 0 ? "bg-slate-950 text-slate-300 shadow" : "text-slate-500"}`}
                  >
                    TIDAK
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChange("currentSmoker", 1)}
                    className={`px-3 py-1 rounded font-semibold ${form.currentSmoker === 1 ? "bg-amber-500/15 text-amber-400 border border-amber-500/20" : "text-slate-500"}`}
                  >
                    ROKOK
                  </button>
                </div>
              </div>

              {/* Feature 4: Cigs Per Day slider */}
              <div className={`space-y-1.5 bg-slate-950/40 p-3 rounded-lg border transition-opacity duration-300 ${form.currentSmoker === 0 ? "opacity-35 pointer-events-none" : "opacity-100"}`}>
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300 font-sans font-medium">Konsumsi Rokok Per Hari</span>
                  <span className="text-amber-400 font-bold">{form.cigsPerDay} Batang</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="70"
                  disabled={form.currentSmoker === 0}
                  value={form.cigsPerDay}
                  onChange={(e) => handleChange("cigsPerDay", parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-950 rounded cursor-pointer accent-amber-400"
                />
                <div className="flex justify-between text-[8px] font-mono text-slate-550">
                  <span>0 Batang</span>
                  <span>70 Batang</span>
                </div>
              </div>

              {/* Feature 5: BPMeds Toggle */}
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-820/50 flex items-center justify-between">
                <div>
                  <label className="text-xs font-semibold text-slate-200 block">Konsumsi Obat Tekanan Darah</label>
                  <span className="text-[10px] text-slate-500 font-mono">BPMeds (0 atau 1)</span>
                </div>
                <div className="flex space-x-1.5 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => handleChange("BPMeds", 0)}
                    className={`px-3 py-1.5 rounded font-bold ${form.BPMeds === 0 ? "bg-slate-900 border border-slate-800 text-slate-400" : "bg-purple-500/10 text-purple-400 border border-purple-500/30"}`}
                  >
                    TIDAK
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChange("BPMeds", 1)}
                    className={`px-3 py-1.5 rounded font-bold ${form.BPMeds === 1 ? "bg-red-500/10 text-red-500 border border-red-500/30" : "bg-slate-900 text-slate-500"}`}
                  >
                    YA (Meds)
                  </button>
                </div>
              </div>

              {/* Feature 6: Education Dropdown */}
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-820/50 flex items-center justify-between">
                <div>
                  <label className="text-xs font-semibold text-slate-200 block">Tingkat Pendidikan</label>
                  <span className="text-[10px] text-slate-500 font-mono">education (1 s/d 4)</span>
                </div>
                <select
                  value={form.education}
                  onChange={(e) => handleChange("education", parseInt(e.target.value))}
                  className="bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded px-2.5 py-1.5 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono"
                >
                  <option value={1}>1: Pendidikan Dasar</option>
                  <option value={2}>2: Menengah Atas / SMK</option>
                  <option value={3}>3: Diploma / Sarjana</option>
                  <option value={4}>4: Pascasarjana</option>
                </select>
              </div>

              {/* Feature 7: Prevalent Stroke */}
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-820/50 flex items-center justify-between">
                <div>
                  <label className="text-xs font-semibold text-slate-200 block">Riwayat Alami Stroke</label>
                  <span className="text-[10px] text-slate-500 font-mono">prevalentStroke (0 / 1)</span>
                </div>
                <div className="flex space-x-1.5 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => handleChange("prevalentStroke", 0)}
                    className={`px-3 py-1.5 rounded font-bold ${form.prevalentStroke === 0 ? "bg-slate-900 border border-slate-800 text-slate-400" : "bg-red-500/10 text-red-500 border border-red-500/30"}`}
                  >
                    TIDAK
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChange("prevalentStroke", 1)}
                    className={`px-3 py-1.5 rounded font-bold ${form.prevalentStroke === 1 ? "bg-red-500/15 text-red-500 border border-red-500/30 font-extrabold" : "bg-slate-900 text-slate-500"}`}
                  >
                    POSITIF STROKE
                  </button>
                </div>
              </div>

              {/* Feature 8: Prevalent Hyp */}
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-820/50 flex items-center justify-between">
                <div>
                  <label className="text-xs font-semibold text-slate-200 block">Punya Riwayat Hipertensi</label>
                  <span className="text-[10px] text-slate-500 font-mono">prevalentHyp (0 / 1)</span>
                </div>
                <div className="flex space-x-1.5 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => handleChange("prevalentHyp", 0)}
                    className={`px-3 py-1.5 rounded font-bold ${form.prevalentHyp === 0 ? "bg-slate-900 border border-slate-800 text-slate-400" : "bg-red-500/10 text-red-500 border border-red-500/30"}`}
                  >
                    NORMAL
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChange("prevalentHyp", 1)}
                    className={`px-3 py-1.5 rounded font-bold ${form.prevalentHyp === 1 ? "bg-red-500/15 text-red-500 border border-red-500/30 font-extrabold" : "bg-slate-900 text-slate-500"}`}
                  >
                    YA (Hipertensi)
                  </button>
                </div>
              </div>

              {/* Feature 9: Diabetes */}
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-820/50 flex items-center justify-between">
                <div>
                  <label className="text-xs font-semibold text-slate-200 block">Status Diabetes Aktif</label>
                  <span className="text-[10px] text-slate-500 font-mono">diabetes (0 / 1)</span>
                </div>
                <div className="flex space-x-1.5 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => handleChange("diabetes", 0)}
                    className={`px-3 py-1.5 rounded font-bold ${form.diabetes === 0 ? "bg-slate-900 border border-slate-800 text-slate-400" : "bg-red-500/10 text-red-500 border border-red-500/30"}`}
                  >
                    TIDAK
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChange("diabetes", 1)}
                    className={`px-3 py-1.5 rounded font-bold ${form.diabetes === 1 ? "bg-red-500/15 text-red-500 border border-red-500/30 font-extrabold" : "bg-slate-900 text-slate-500"}`}
                  >
                    POSITIF DIABETES
                  </button>
                </div>
              </div>

              {/* Feature 10: Total Cholesterol slider */}
              <div className="space-y-1.5 bg-slate-950/40 p-3 rounded-lg border border-slate-800/80">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300 font-sans font-medium">Kolesterol Total (totChol)</span>
                  <span className="text-sky-400 font-bold">{form.totChol} mg/dL</span>
                </div>
                <input
                  type="range"
                  min="107"
                  max="500"
                  value={form.totChol}
                  onChange={(e) => handleChange("totChol", parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-950 rounded cursor-pointer accent-sky-400"
                />
                <div className="flex justify-between text-[8px] font-mono text-slate-550">
                  <span>107 mg/dL (Aman)</span>
                  <span>500 mg/dL (Tinggi)</span>
                </div>
              </div>

              {/* Feature 11: SysBP slider */}
              <div className="space-y-1.5 bg-slate-950/40 p-3 rounded-lg border border-slate-800/80">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300 font-sans font-medium">Tekanan Darah Sistolik (sysBP)</span>
                  <span className="text-red-400 font-bold">{form.sysBP} mmHg</span>
                </div>
                <input
                  type="range"
                  min="83"
                  max="220"
                  value={form.sysBP}
                  onChange={(e) => handleChange("sysBP", parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-950 rounded cursor-pointer accent-red-400"
                />
                <div className="flex justify-between text-[8px] font-mono text-slate-550">
                  <span>83 mmHg</span>
                  <span>220 mmHg</span>
                </div>
              </div>

              {/* Feature 12: DiaBP slider */}
              <div className="space-y-1.5 bg-slate-950/40 p-3 rounded-lg border border-slate-800/80">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300 font-sans font-medium">Tekanan Darah Diastolik (diaBP)</span>
                  <span className="text-red-400 font-bold">{form.diaBP} mmHg</span>
                </div>
                <input
                  type="range"
                  min="48"
                  max="142"
                  value={form.diaBP}
                  onChange={(e) => handleChange("diaBP", parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-950 rounded cursor-pointer accent-red-400"
                />
                <div className="flex justify-between text-[8px] font-mono text-slate-550">
                  <span>48 mmHg</span>
                  <span>142 mmHg</span>
                </div>
              </div>

              {/* Feature 13: BMI slider */}
              <div className="space-y-1.5 bg-slate-950/40 p-3 rounded-lg border border-slate-800/80">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300 font-sans font-medium">Indeks Massa Tubuh (BMI)</span>
                  <span className="text-sky-400 font-bold">{form.BMI} kg/m²</span>
                </div>
                <input
                  type="range"
                  min="15"
                  max="52"
                  step="0.1"
                  value={form.BMI}
                  onChange={(e) => handleChange("BMI", parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-950 rounded cursor-pointer accent-sky-400"
                />
                <div className="flex justify-between text-[8px] font-mono text-slate-550">
                  <span>15 (Kurus)</span>
                  <span>52 (Obesitas)</span>
                </div>
              </div>

              {/* Feature 14: Heart rate slider */}
              <div className="space-y-1.5 bg-slate-950/40 p-3 rounded-lg border border-slate-800/80">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300 font-sans font-medium">Detak Jantung (heartRate)</span>
                  <span className="text-sky-400 font-bold">{form.heartRate} bpm</span>
                </div>
                <input
                  type="range"
                  min="44"
                  max="143"
                  value={form.heartRate}
                  onChange={(e) => handleChange("heartRate", parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-950 rounded cursor-pointer accent-sky-400"
                />
                <div className="flex justify-between text-[8px] font-mono text-slate-550">
                  <span>44 bpm</span>
                  <span>143 bpm</span>
                </div>
              </div>

              {/* Feature 15: Glucose slider */}
              <div className="space-y-1.5 bg-slate-950/40 p-3 rounded-lg border border-slate-800/80 md:col-span-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300 font-sans font-medium">Kadar Glukosa Puasa Dini</span>
                  <span className="text-amber-400 font-bold">{form.glucose} mg/dL</span>
                </div>
                <input
                  type="range"
                  min="40"
                  max="350"
                  value={form.glucose}
                  onChange={(e) => handleChange("glucose", parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-950 rounded cursor-pointer accent-amber-400"
                />
                <div className="flex justify-between text-[8px] font-mono text-slate-550">
                  <span>40 mg/dL (Rendah)</span>
                  <span>350 mg/dL (Kritis)</span>
                </div>
              </div>

            </div>

            {localErr && (
              <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-lg text-xs leading-relaxed text-red-400 flex items-start space-x-2">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{localErr}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-red-500 to-indigo-600 hover:from-red-450 hover:to-indigo-500 text-white font-display font-bold rounded-xl text-sm transition-all focus:ring-2 focus:ring-red-550/50 shadow-xl disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <RotateCcw className="animate-spin" size={16} />
                  <span>Kalkulasi Model AI Sedang Berjalan...</span>
                </>
              ) : (
                <>
                  <Heart className="fill-white/10 animate-pulse" size={18} />
                  <span>Evaluasi Diagnosa Risiko Kardio</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results output panel */}
        <div className="lg:col-span-4 space-y-6">
          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center space-y-4 min-h-[400px] flex flex-col justify-center"
              >
                <div className="mx-auto w-16 h-16 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center">
                  <User size={28} className="text-slate-600 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-sm text-white">Menunggu Formulir Pasien</h3>
                  <p className="text-xs text-slate-500 mt-1.5 max-w-xs mx-auto leading-relaxed">
                    Masukan rekam medis pasien di samping dan jalankan diagnosa untuk melihat probabilitas risiko jantung koroner 10-tahun.
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: "spring", duration: 0.4 }}
                className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6"
              >
                {/* Result header */}
                <div className="text-center font-display">
                  <span className="text-[10px] uppercase tracking-wider font-mono text-indigo-400 font-bold">Hasil Evaluasi Diagnosa</span>
                  
                  {/* Gauge representation */}
                  <div className="relative flex items-center justify-center my-6">
                    {/* Ring background */}
                    <div className="w-36 h-36 rounded-full border-8 border-slate-950" />
                    
                    {/* Highlighted portion */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-mono font-black text-white">
                        {(result.probability_risk * 100).toFixed(0)}%
                      </span>
                      <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest mt-0.5">Probabilitas</span>
                    </div>
                  </div>

                  {/* Badges for Risk Level */}
                  <div className="flex justify-center">
                    {result.risk_level === "Tinggi" && (
                      <span className="inline-flex items-center space-x-1.5 bg-red-500/10 border border-red-500/30 text-red-500 rounded-full px-4 py-1.5 text-xs font-bold font-sans">
                        <ShieldAlert size={14} />
                        <span>RISIKO SANGAT TINGGI</span>
                      </span>
                    )}
                    {result.risk_level === "Sedang" && (
                      <span className="inline-flex items-center space-x-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-500 rounded-full px-4 py-1.5 text-xs font-bold font-sans">
                        <AlertCircle size={14} />
                        <span>RISIKO MODERAT (SEDANG)</span>
                      </span>
                    )}
                    {result.risk_level === "Rendah" && (
                      <span className="inline-flex items-center space-x-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full px-4 py-1.5 text-xs font-bold font-sans">
                        <CheckCircle size={14} />
                        <span>RISIKO AMAN / RENDAH</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Patient Recommendation factors list */}
                <div className="space-y-3">
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">
                    Faktor Risiko Penunjang Terdeteksi:
                  </span>
                  
                  <div className="max-h-[220px] overflow-y-auto pr-1 space-y-2">
                    {result.top_risk_factors.length === 0 ? (
                      <div className="p-3 bg-slate-950 rounded border border-slate-820 font-mono text-[10px] text-emerald-400 text-center">
                        ✓ Tidak ada rekam fisik atau vital melompati ambang kritis.
                      </div>
                    ) : (
                      result.top_risk_factors.map((f, i) => (
                        <div key={i} className="bg-slate-950 p-2.5 rounded border border-slate-800/80 text-[10px] font-mono leading-relaxed space-y-0.5">
                          <div className="flex items-center justify-between text-white font-semibold">
                            <span>{f.label}</span>
                            <span className="text-amber-400">{f.value}</span>
                          </div>
                          <p className="text-slate-500 text-[9px]">{f.info}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Preset Guidance summary */}
                <div className="p-3 bg-slate-950 rounded-lg border border-slate-850 text-[10px] font-mono text-slate-400 leading-relaxed">
                  <span className="font-bold text-slate-300 block mb-1 uppercase tracking-wider">Metode Rujukan Medis:</span>
                  Keputusan rujukan menggunakan batas probabilitas rujukan klinis <strong>0.35 (optimal)</strong>. Jika prediksi probabilitas risiko jantung melebihi 35%, disarankan pemeriksaan lab lebih lanjut.
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Clinical medical disclaimer */}
          <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-850 flex items-start space-x-2 text-[10px] text-slate-500 leading-relaxed">
            <Info size={14} className="text-red-500/55 shrink-0 mt-0.5" />
            <p>
              <strong>DISCLAIMER KESEHATAN:</strong> Kalkulator ini adalah visualisasi hasil penelitian akademis S1 Ralphi Adam Subekti, Universitas Telkom. Prediksi yang dihasilkan ditujukan sebagai pembanding teknologi AI dan tidak dapat menggantikan peran diagnosis resmi, saran, maupun konsultasi medis profesional dari dokter ahli jantung terlatih.
            </p>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
