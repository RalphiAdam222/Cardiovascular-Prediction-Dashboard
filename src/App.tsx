import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Loader from "./components/Loader";
import Overview from "./pages/Overview";
import EDA from "./pages/EDA";
import Preprocessing from "./pages/Preprocessing";
import ADASYN from "./pages/ADASYN";
import Features from "./pages/Features";
import Scenarios from "./pages/Scenarios";
import ROC from "./pages/ROC";
import Predict from "./pages/Predict";

import { 
  ResearchOverview, 
  EdaStats, 
  PreprocessingData, 
  AdasynData, 
  FeaturesData, 
  ModelScenario, 
  RocData, 
  PredictResponse 
} from "./types";
import { 
  Heart, 
  AlertTriangle, 
  Cpu, 
  RefreshCw,
  Info 
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<number>(1);
  const [collapsed, setCollapsed] = useState<boolean>(false);
  
  // Status states
  const [isTraining, setIsTraining] = useState<boolean>(true);
  const [trainingMessage, setTrainingMessage] = useState<string>("Melatih model klinis...");
  const [errorState, setErrorState] = useState<string | null>(null);

  // Live Research states
  const [overview, setOverview] = useState<ResearchOverview | null>(null);
  const [eda, setEda] = useState<EdaStats | null>(null);
  const [preprocess, setPreprocess] = useState<PreprocessingData | null>(null);
  const [adasyn, setAdasyn] = useState<AdasynData | null>(null);
  const [features, setFeatures] = useState<FeaturesData | null>(null);
  const [scenarios, setScenarios] = useState<ModelScenario[]>([]);
  const [roc, setRoc] = useState<RocData | null>(null);

  // Poll server readiness on boot
  useEffect(() => {
    let checkInterval: NodeJS.Timeout;
    
    const checkHealthAndFetch = async () => {
      try {
        const healthRes = await fetch("/api/health");
        if (!healthRes.ok) {
          throw new Error("Server backend belum merespons.");
        }
        
        const healthData = await healthRes.json();
        
        if (healthData.status === "ready") {
          setIsTraining(false);
          setErrorState(null);
          clearInterval(checkInterval);
          // Fetch research data
          await fetchAllResearchData();
        } else {
          setTrainingMessage(healthData.message || "Model sedang dilatih...");
        }
      } catch (err: any) {
        setTrainingMessage(`Mencoba menghubungkan back-end...`);
      }
    };

    // Run immediately and then poll every 3 seconds
    checkHealthAndFetch();
    checkInterval = setInterval(checkHealthAndFetch, 3000);

    return () => clearInterval(checkInterval);
  }, []);

  const fetchAllResearchData = async () => {
    try {
      setErrorState(null);
      
      const [
        overviewRes,
        edaRes,
        preprocessRes,
        adasynRes,
        featuresRes,
        scenariosRes,
        rocRes
      ] = await Promise.all([
        fetch("/api/overview"),
        fetch("/api/eda"),
        fetch("/api/preprocessing"),
        fetch("/api/adasyn"),
        fetch("/api/features"),
        fetch("/api/scenarios"),
        fetch("/api/roc")
      ]);

      if (
        !overviewRes.ok || 
        !edaRes.ok || 
        !preprocessRes.ok || 
        !adasynRes.ok || 
        !featuresRes.ok || 
        !scenariosRes.ok || 
        !rocRes.ok
      ) {
        throw new Error("Satu atau beberapa api endpoint gagal mengembalikan data.");
      }

      const [
        overviewData,
        edaData,
        preprocessData,
        adasynData,
        featuresData,
        scenariosData,
        rocData
      ] = await Promise.all([
        overviewRes.json(),
        edaRes.json(),
        preprocessRes.json(),
        adasynRes.json(),
        featuresRes.json(),
        scenariosRes.json(),
        rocRes.json()
      ]);

      setOverview(overviewData);
      setEda(edaData);
      setPreprocess(preprocessData);
      setAdasyn(adasynData);
      setFeatures(featuresData);
      setScenarios(scenariosData.scenarios);
      setRoc(rocData);
    } catch (err: any) {
      console.error("Fetch clinical research data failed:", err);
      setErrorState("Kesalahan Jaringan. Gagal sinkronisasi data Framingham dengan server backend.");
    }
  };

  const handleInteractivePredict = async (formData: any): Promise<PredictResponse | null> => {
    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        return await res.json();
      }
      return null;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const renderActivePage = () => {
    if (errorState) {
      return (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-8 text-center space-y-4 max-w-2xl mx-auto my-12">
          <AlertTriangle className="text-red-500 mx-auto" size={48} />
          <div>
            <h2 className="font-display font-bold text-lg text-white">Sinkronisasi Gagal</h2>
            <p className="text-slate-400 text-xs leading-relaxed mt-1.5">
              {errorState} Silakan muat ulang halaman setelah memastikan kontainer server.ts terpublikasi dengan benar di sistem.
            </p>
          </div>
          <button
            onClick={fetchAllResearchData}
            className="px-4 py-2 bg-slate-800 text-slate-200 text-xs font-mono font-semibold rounded-lg hover:bg-slate-700 transition"
          >
            Coba Ambil Ulang Data
          </button>
        </div>
      );
    }

    switch (activeTab) {
      case 1:
        return <Overview overviewData={overview} scenarios={scenarios} setActiveTab={setActiveTab} />;
      case 2:
        return <EDA edaData={eda} />;
      case 3:
        return <Preprocessing preprocessData={preprocess} />;
      case 4:
        return <ADASYN adasynData={adasyn} />;
      case 5:
        return <Features featuresData={features} />;
      case 6:
        return <Scenarios scenarios={scenarios} />;
      case 7:
        return <ROC rocData={roc} />;
      case 8:
        return <Predict onPredict={handleInteractivePredict} loading={isTraining} />;
      default:
        return <Overview overviewData={overview} scenarios={scenarios} setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans antialiased flex">
      {/* Navigation Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        collapsed={collapsed} 
        setCollapsed={setCollapsed} 
      />

      {/* Main Content Pane */}
      <main 
        className={`flex-1 min-h-screen flex flex-col transition-all duration-300 pb-16 ${
          collapsed ? "ml-20" : "ml-72"
        }`}
      >
        {/* Top Header Bar */}
        <header className="sticky top-0 h-20 bg-[#0f1117]/90 backdrop-blur border-b border-[#2d3748] z-30 px-8 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white tracking-tight">Framingham Heart Study Prediction</h2>
            <p className="text-xs text-[#94a3b8]">XGBoost + ADASYN Imbalance Handling Pipeline</p>
          </div>

          <div className="flex items-center space-x-3">
            {isTraining ? (
              <span className="inline-flex items-center px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded text-xs font-medium uppercase tracking-tighter">
                <RefreshCw size={11} className="animate-spin mr-1.5" />
                <span>{trainingMessage}</span>
              </span>
            ) : (
              <span className="inline-flex items-center px-3 py-1 bg-[#22c55e]/20 border border-[#22c55e]/30 text-[#22c55e] rounded text-xs font-medium uppercase tracking-tighter">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-pulse mr-1.5" />
                <span>Model Trained</span>
              </span>
            )}

            <div className="hidden lg:flex items-center px-3 py-1 bg-[#4f9cf9]/10 border border-[#4f9cf9]/20 rounded text-[#4f9cf9] text-xs font-medium uppercase tracking-tighter">
              <span>Elegant Dark Active</span>
            </div>
          </div>
        </header>

        {/* Selected tab dynamic rendering container */}
        <div className="flex-1 p-6 max-w-7xl mx-auto w-full">
          {isTraining ? (
            <div className="space-y-6 my-16">
              <Loader message={trainingMessage} />
              <div className="max-w-md mx-auto p-4 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2 text-xs leading-relaxed text-slate-400">
                <div className="flex items-center space-x-1.5 text-slate-300 font-semibold text-[11px] font-mono uppercase">
                  <Info size={12} className="text-indigo-400" />
                  <span>Petunjuk Kesiapan Startup:</span>
                </div>
                <p>
                  Sistem sedang memuat atau men-download dataset <strong>framingham.csv</strong> asli (4,240 baris). Pasca-muat, sistem menjalankan imputasi median, standarisasi StandardScaler, penyeimbangan ADASYN tetangga KNN, dan melatih Random-Forest XGB-replica penentu risiko. Jendela ini akan beralih otomatis saat inisialisasi selesai (&lt; 10 detik).
                </p>
              </div>
            </div>
          ) : (
            renderActivePage()
          )}
        </div>
      </main>
    </div>
  );
}
