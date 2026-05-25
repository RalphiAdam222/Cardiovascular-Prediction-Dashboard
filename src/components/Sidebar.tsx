import { 
  Heart, 
  Activity, 
  Settings, 
  Shuffle, 
  Cpu, 
  BarChart3, 
  LineChart, 
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from "lucide-react";
import { motion } from "motion/react";

interface SidebarProps {
  activeTab: number;
  setActiveTab: (tab: number) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  collapsed, 
  setCollapsed 
}: SidebarProps) {
  
  const menuItems = [
    { id: 1, label: "Overview", icon: Heart },
    { id: 2, label: "Exploratory Data Analysis", icon: BarChart3 },
    { id: 3, label: "Preprocessing", icon: Settings },
    { id: 4, label: "ADASYN Balancing", icon: Shuffle },
    { id: 5, label: "Feature Importance", icon: Cpu },
    { id: 6, label: "Skenario Perbandingan", icon: Activity },
    { id: 7, label: "Kurva ROC & Analisis", icon: LineChart },
    { id: 8, label: "Prediksi Risiko Kardio", icon: ShieldAlert },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 h-screen bg-[#1a1d27] border-r border-[#2d3748] flex flex-col justify-between transition-all duration-300 z-40 ${
        collapsed ? "w-20" : "w-72"
      }`}
    >
      <div className="flex flex-col flex-1 overflow-y-auto">
        {/* Header */}
        <div className="p-6 flex items-center justify-between border-b border-[#2d3748]">
          {!collapsed && (
            <div className="flex flex-col space-y-0.5">
              <h1 className="text-xl font-bold text-[#4f9cf9] tracking-tight">
                Framingham AI
              </h1>
              <p className="text-[10px] text-[#94a3b8] uppercase tracking-widest leading-none">
                Research Dashboard
              </p>
            </div>
          )}
          {collapsed && (
            <div className="mx-auto bg-red-400/10 p-2 rounded-lg border border-red-500/20">
              <Heart size={20} className="text-[#ef4444] animate-pulse" />
            </div>
          )}
          
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex p-1 rounded hover:bg-[#2d3748] text-slate-400 hover:text-white border border-[#2d3748]"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
 
        {/* Navigation */}
        <nav className="p-4 space-y-1.5 flex-1">
          {menuItems.map((item, idx) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const numStr = String(idx + 1).padStart(2, "0");
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center px-4 py-3 text-left transition-all group relative border-l-2 outline-none ${
                  isActive
                    ? "bg-[#0f1117] text-white border-[#4f9cf9] font-medium"
                    : "text-[#94a3b8] hover:text-white hover:bg-[#2d3748]/40 border-transparent"
                }`}
              >
                <div className="flex items-center space-x-3 w-full text-sm">
                  <span className={`text-[11px] font-mono shrink-0 transition-opacity ${isActive ? "text-[#4f9cf9] opacity-100" : "opacity-40"}`}>
                    {numStr}
                  </span>
                  <Icon
                    size={16}
                    className={`shrink-0 transition-transform ${
                      isActive ? "text-[#4f9cf9]" : "text-slate-500 group-hover:scale-110"
                    }`}
                  />
                  {!collapsed && (
                    <span className="text-xs truncate">{item.label}</span>
                  )}
                </div>
              </button>
            );
          })}
        </nav>
      </div>
 
      {/* Footer info containing investigator info */}
      <div className="p-6 bg-[#0f1117]/50 border-t border-[#2d3748]">
        {!collapsed ? (
          <div>
            <p className="text-[11px] text-[#94a3b8]">Investigator:</p>
            <p className="text-xs font-semibold text-white">Ralphi Adam Subekti</p>
            <p className="text-[10px] text-[#4f9cf9] mt-1">Universitas Telkom • 2025</p>
          </div>
        ) : (
          <div className="text-center text-[#4f9cf9] font-mono text-[10px] py-1">
            FHS
          </div>
        )}
      </div>
    </aside>
  );
}
