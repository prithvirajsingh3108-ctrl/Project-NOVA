import { useState } from "react";
import { motion } from "motion/react";
import { Rocket, ShieldAlert, Compass, Globe, Check, Award, Brain } from "lucide-react";

interface LandingPageProps {
  onStartMission: (destination: string, difficulty: string) => void;
  isLoading: boolean;
}

export default function LandingPage({ onStartMission, isLoading }: LandingPageProps) {
  const [selectedDest, setSelectedDest] = useState<string>("Mars Colony");
  const [selectedDiff, setSelectedDiff] = useState<string>("Standard");

  const destinations = [
    {
      id: "Mars Colony",
      name: "Mars Colony",
      icon: Globe,
      desc: "Establish greenhouses on Jezero Crater.",
      color: "border-orange-500/35 hover:border-orange-400 bg-orange-950/10 text-orange-400"
    },
    {
      id: "Asteroid Mining",
      name: "Asteroid Mining",
      icon: Rocket,
      desc: "Intercept 16-Psyche asteroid nickel core.",
      color: "border-purple-500/35 hover:border-purple-400 bg-purple-950/10 text-purple-400"
    },
    {
      id: "Moon Base",
      name: "Moon Base",
      icon: Compass,
      desc: "Siphon polar ice reserves in crater wells.",
      color: "border-slate-500/35 hover:border-slate-400 bg-slate-950/10 text-slate-300"
    },
    {
      id: "Europa Expedition",
      name: "Europa Expedition",
      icon: ShieldAlert,
      desc: "Bore through sub-crustal subglacial oceans.",
      color: "border-blue-500/35 hover:border-blue-400 bg-blue-950/10 text-blue-400"
    },
    {
      id: "Deep Space Survey",
      name: "Deep Space Survey",
      icon: Brain,
      desc: "Deploy extreme longitude Oort array loops.",
      color: "border-emerald-500/35 hover:border-emerald-400 bg-emerald-950/10 text-emerald-400"
    }
  ];

  const difficulties = ["Standard", "Hard", "Extreme"];

  const handleSubmit = () => {
    onStartMission(selectedDest, selectedDiff);
  };

  return (
    <div id="landing-page" className="relative min-h-screen flex items-center justify-center bg-slate-950 overflow-hidden panel-grid-bg px-4 py-8">
      
      {/* Immersive Background Details */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] rounded-full bg-cyan-600/10 blur-[130px] mars-glow pointer-events-none" />
      
      <div className="absolute top-6 right-6 flex gap-2 items-center font-mono text-[9px] text-cyan-500/70 uppercase tracking-widest select-none pointer-events-none">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
        NOVA CORE CLDR // PRO_ENGINE_V2_ACTIVE
      </div>

      <div className="absolute bottom-6 left-6 hidden md:block font-mono text-[9px] text-cyan-600/60 tracking-wider select-none pointer-events-none">
        NASA JET PROPULSION LABORATORY // AUTONOMOUS EXPLORATION SYSTEM v2.0
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative max-w-2xl w-full bg-slate-900/90 border border-cyan-900/50 rounded-xs p-6 md:p-8 shadow-[0_0_50px_rgba(6,182,212,0.1)] overflow-hidden"
      >
        {/* Futuristic Corner Anchors */}
        <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-cyan-500" />
        <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-cyan-500" />
        <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-cyan-500" />
        <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyan-500" />

        {/* Title & Branding */}
        <div className="text-center mb-6">
          <motion.div
            initial={{ tracking: "0.2em", opacity: 0 }}
            animate={{ tracking: "0.4em", opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="flex items-center justify-center gap-1"
          >
            <h1 className="text-3xl font-extrabold font-display text-white pl-[0.4em] tracking-widest glow-text-cyan">
              NOVA <span className="text-xs font-mono font-normal text-cyan-500 tracking-normal inline-block align-super -mt-1">SYS_V2</span>
            </h1>
          </motion.div>
          
          <p className="text-cyan-400 font-mono text-[10px] uppercase tracking-widest mt-1 font-semibold">
            Procedural Space Exploration Command Interface
          </p>

          <p className="text-cyan-200/50 text-[11px] mt-4 leading-relaxed font-mono max-w-lg mx-auto">
            Designate mission coordinates below. Our onboard neural mainframe (NOVA) will procedurally construct mission parameters, specialty assets, crew manifests, and unique orbital guidelines directly from high-fidelity telemetry databases.
          </p>
        </div>

        {/* SECTION 1: PROCEDURAL DESTINATION SELECTOR */}
        <div className="mb-5">
          <label className="block text-[10px] text-cyan-500/70 font-semibold tracking-wider uppercase mb-2 font-mono">
            ⚓ SELECT SECTOR FLIGHT COORDINATES
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-1.5">
            {destinations.map((dest) => {
              const IconComp = dest.icon;
              const isSelected = selectedDest === dest.id;
              return (
                <button
                  key={dest.id}
                  onClick={() => setSelectedDest(dest.id)}
                  className={`p-2.5 rounded-xs border text-left flex flex-col justify-between transition-all duration-300 relative cursor-pointer group ${
                    isSelected 
                      ? "border-cyan-400 bg-cyan-950/30 text-white shadow-[0_0_12px_rgba(6,182,212,0.15)]" 
                      : "border-cyan-900/30 bg-slate-950/40 text-cyan-400 hover:bg-slate-900"
                  }`}
                >
                  <div className="flex justify-between items-start w-full">
                    <IconComp className={`w-4 h-4 mb-2 ${isSelected ? "text-cyan-400 animate-pulse" : "text-cyan-500/50 group-hover:text-cyan-400"}`} />
                    {isSelected && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold tracking-wider uppercase truncate">{dest.name}</h4>
                    <p className="text-[7.5px] opacity-50 mt-1 leading-normal line-clamp-2">{dest.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* SECTION 2: DIFFICULTY SELECTOR */}
        <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] text-cyan-500/70 font-semibold tracking-wider uppercase mb-2 font-mono">
              ⚡ COMPUTE DIFFICULTY COEFFICIENTS
            </label>
            <div className="flex gap-1.5 p-1 bg-slate-950 border border-cyan-900/30 rounded-xs select-none">
              {difficulties.map((diff) => {
                const isSel = selectedDiff === diff;
                return (
                  <button
                    key={diff}
                    onClick={() => setSelectedDiff(diff)}
                    className={`flex-1 py-1.5 px-2.5 text-[10px] font-bold rounded-xs cursor-pointer tracking-wider transition-all uppercase text-center ${
                      isSel ? "bg-cyan-500 text-slate-950" : "text-cyan-400 hover:text-white"
                    }`}
                  >
                    {diff}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-3 bg-slate-950/70 border border-cyan-900/40 rounded-xs flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-1">
              <Award className="w-3.5 h-3.5 text-orange-400" />
              <span className="text-[9.5px] text-white font-bold uppercase tracking-widest">MISSION PARAMETERS:</span>
            </div>
            <p className="text-[7.5px] leading-relaxed text-cyan-500/75">
              • Target Science Goal: <span className="text-white font-bold">{selectedDiff === "Extreme" ? "210+ XP" : selectedDiff === "Hard" ? "150+ XP" : "100 XP"}</span><br />
              • Hazard Factor: <span className="text-white">{selectedDiff === "Extreme" ? "Severe (+25% risk spikes)" : selectedDiff === "Hard" ? "Escalated" : "Standard"}</span>
            </p>
          </div>
        </div>

        {/* Start Button */}
        <div className="flex justify-center flex-col items-center gap-3 font-mono">
          {isLoading ? (
            <div className="w-full py-3.5 bg-cyan-950/20 border border-cyan-500/20 rounded-xs flex items-center justify-center gap-3 text-cyan-400 text-xs">
              <span className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
              <span>DYNAMISING PROCEDURAL DATA VIA NOVA MAINFRM...</span>
            </div>
          ) : (
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              id="start-mission-btn"
              onClick={handleSubmit}
              className="w-full py-3.5 bg-cyan-950/40 hover:bg-cyan-900/40 text-cyan-400 hover:text-white font-mono text-xs tracking-widest font-bold uppercase rounded-xs border border-cyan-500/40 cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.1)] transition-all duration-300"
            >
              &gt; LAUNCH PROCEDURAL SYSTEM GENERATION
            </motion.button>
          )}
          
          <span className="text-[7.5px] text-cyan-600/70 tracking-widest uppercase">
            SECURE QUANTUM TRANSIT ENCRYPTION KEY REGISTERED
          </span>
        </div>

      </motion.div>
    </div>
  );
}
