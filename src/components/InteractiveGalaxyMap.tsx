import { useState } from "react";
import { motion } from "motion/react";
import { Info, Map, Compass, Globe, Sparkles } from "lucide-react";

interface InteractiveGalaxyMapProps {
  currentPhaseId: string;
  missionType: string;
  missionDay: number;
}

interface PlanetData {
  name: string;
  distance: string;
  temp: string;
  gravity: string;
  atmos: string;
  hazard: string;
  color: string;
}

export default function InteractiveGalaxyMap({ currentPhaseId, missionType, missionDay }: InteractiveGalaxyMapProps) {
  const [selectedPlanet, setSelectedPlanet] = useState<string | null>(null);

  const planets: Record<string, PlanetData> = {
    "Earth": {
      name: "Earth (Terra-0)",
      distance: "0.00 AU (Base Command)",
      temp: "15°C Mean",
      gravity: "1.00 G",
      atmos: "Nitrogen/Oxygen",
      hazard: "None (Home Base)",
      color: "bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.6)]"
    },
    "Moon": {
      name: "The Moon (Luna-1)",
      distance: "0.0026 AU",
      temp: "-20°C Mean",
      gravity: "0.16 G",
      atmos: "Exosphere (None)",
      hazard: "Regolith micro-dust abrasive hazards",
      color: "bg-slate-400 shadow-[0_0_15px_rgba(156,163,175,0.6)]"
    },
    "Mars": {
      name: "Mars (Ares-B)",
      distance: "1.52 AU",
      temp: "-62°C Mean",
      gravity: "0.38 G",
      atmos: "Carbon Dioxide (95%)",
      hazard: "Severe regional silica storms",
      color: "bg-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.6)]"
    },
    "Asteroid Belt": {
      name: "16-Psyche Core",
      distance: "2.92 AU",
      temp: "-110°C Mean",
      gravity: "0.001 G",
      atmos: "None (Vacuum)",
      hazard: "High-density micrometeoroid fragmentation",
      color: "bg-purple-400 shadow-[0_0_15px_rgba(192,132,252,0.6)]"
    },
    "Europa": {
      name: "Europa (Jovian-II)",
      distance: "5.20 AU",
      temp: "-160°C Mean",
      gravity: "0.13 G",
      atmos: "Thin molecular oxygen",
      hazard: "Extreme Jovian radiation belts",
      color: "bg-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.6)]"
    },
    "Titan": {
      name: "Titan (Cronian-VI)",
      distance: "9.58 AU",
      temp: "-179°C Mean",
      gravity: "0.14 G",
      atmos: "Dense hydrocarbons (Methane/Nitrogen)",
      hazard: "Cryo-methane fluid lakes & organic clouds",
      color: "bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.6)]"
    }
  };

  // Get active celestial target based on current mission selection
  const getActiveObjectiveTarget = (): string => {
    if (missionType.includes("Asteroid")) return "Asteroid Belt";
    if (missionType.includes("Moon")) return "Moon";
    if (missionType.includes("Europa")) return "Europa";
    if (missionType.includes("Survey") || missionType.includes("Deep Space") || missionType.includes("Titan")) return "Titan";
    return "Mars";
  };

  const targetPlanet = getActiveObjectiveTarget();

  // Calculate approximate ship position percentage from Earth to target
  const getShipProgress = () => {
    switch (currentPhaseId) {
      case "pre-launch":
      case "rocket-launch":
        return 0; // Earth
      case "earth-orbit":
        return 12;
      case "mars-transfer":
      case "transit":
        // dynamic transit slider up to 88%
        return Math.min(88, 15 + Math.round(missionDay * 5.5));
      case "mars-orbit":
        return 90;
      case "mars-landing":
      case "surface-mission":
      case "mission-complete":
        return 100; // Arrived
      default:
        return 50;
    }
  };

  const progress = getShipProgress();

  return (
    <div className="w-full flex flex-col md:flex-row gap-4 h-full relative" id="interactive-galaxy-map">
      
      {/* LEFT: INTERACTIVE ORBITAL ENGINE DISPLAY */}
      <div className="flex-1 relative flex items-center justify-center bg-slate-950 rounded-xs border border-cyan-900/40 p-4 h-[250px] md:h-full min-h-[250px] overflow-hidden select-none">
        
        {/* Radar Scans background */}
        <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle, #0891b2 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
        
        {/* Orbital concentric loops */}
        <div className="absolute w-[80px] h-[80px] rounded-full border border-cyan-900/15 pointer-events-none" />
        <div className="absolute w-[130px] h-[130px] rounded-full border border-cyan-900/20 pointer-events-none" />
        <div className="absolute w-[180px] h-[180px] rounded-full border border-cyan-900/25 pointer-events-none" />
        <div className="absolute w-[230px] h-[230px] rounded-full border border-cyan-900/15 pointer-events-none" />
        <div className="absolute w-[280px] h-[280px] rounded-full border border-cyan-900/10 pointer-events-none animate-spin" style={{ animationDuration: "120s" }} />

        {/* Dynamic Ship Migration Line from Earth (Center region) to Target (Outer ring region) */}
        <svg className="absolute inset-0 w-full h-full text-cyan-500/20 pointer-events-none" viewBox="0 0 300 200">
          <path d="M 60,100 Q 150,40 240,100" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
        </svg>

        {/* SUN (Core zero anchor) */}
        <motion.div 
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 6, repeat: Infinity }}
          className="absolute w-5 h-5 rounded-full bg-yellow-400 blur-[3px] shadow-[0_0_15px_yellow] z-10 select-none cursor-pointer"
          style={{ top: "45%", left: "47%" }}
        />

        {/* PLANET NODES PLOTTED */}
        {/* 1. Earth */}
        <button 
          onClick={() => setSelectedPlanet("Earth")}
          className="absolute w-3.5 h-3.5 rounded-full bg-blue-500 z-20 cursor-pointer shadow-[0_0_8px_cyan] flex items-center justify-center"
          style={{ top: "50%", left: "15%" }}
        >
          <span className="absolute -bottom-4 text-[7px] text-cyan-400 font-bold uppercase tracking-widest font-mono">EARTH</span>
        </button>

        {/* 2. Moon (Rotating Earth) */}
        <button 
          onClick={() => setSelectedPlanet("Moon")}
          className="absolute w-2 h-2 rounded-full bg-slate-400 z-20 cursor-pointer flex items-center justify-center hover:scale-125 transition"
          style={{ top: "44%", left: "12%" }}
        >
          <span className="absolute -bottom-3 text-[6px] text-cyan-600 font-normal tracking-wide">LUNA</span>
        </button>

        {/* 3. Mars */}
        <button 
          onClick={() => setSelectedPlanet("Mars")}
          className={`absolute w-3 h-3 rounded-full bg-orange-600 z-20 cursor-pointer ${targetPlanet === "Mars" ? "ring-2 ring-cyan-400 animate-pulse" : "opacity-60"} flex items-center justify-center`}
          style={{ top: "35%", left: "38%" }}
        >
          <span className="absolute -bottom-4 text-[7px] text-orange-400 font-bold tracking-widest font-mono">MARS</span>
        </button>

        {/* 4. Asteroid Belt (Scatter items) */}
        <button 
          onClick={() => setSelectedPlanet("Asteroid Belt")}
          className={`absolute w-3 h-3 rounded-full bg-purple-500 z-20 cursor-pointer ${targetPlanet === "Asteroid Belt" ? "ring-2 ring-cyan-400 animate-pulse" : "opacity-60"} flex items-center justify-center`}
          style={{ top: "65%", left: "55%" }}
        >
          <span className="absolute -bottom-4 text-[7px] text-purple-400 font-bold tracking-widest font-mono">PSYCHE-16</span>
        </button>

        {/* 5. Europa (Near Jupiter radius) */}
        <button 
          onClick={() => setSelectedPlanet("Europa")}
          className={`absolute w-3.5 h-3.5 rounded-full bg-cyan-300 z-20 cursor-pointer ${targetPlanet === "Europa" ? "ring-2 ring-cyan-400 animate-pulse" : "opacity-60"} flex items-center justify-center`}
          style={{ top: "25%", left: "70%" }}
        >
          <span className="absolute -bottom-4 text-[7px] text-cyan-300 font-bold tracking-widest font-mono">EUROPA</span>
        </button>

        {/* 6. Titan (Near Saturn radius) */}
        <button 
          onClick={() => setSelectedPlanet("Titan")}
          className={`absolute w-3 h-3 rounded-full bg-amber-500 z-20 cursor-pointer ${targetPlanet === "Titan" ? "ring-2 ring-cyan-400 animate-pulse" : "opacity-60"} flex items-center justify-center`}
          style={{ top: "72%", left: "80%" }}
        >
          <span className="absolute -bottom-4 text-[7px] text-amber-500 font-bold tracking-widest font-mono font-sans">TITAN</span>
        </button>

        {/* ACTIVE FLIGHT SHIP POINTER */}
        <motion.div 
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="absolute w-4 h-4 text-cyan-400 font-bold z-30 pointer-events-none flex items-center justify-center"
          style={{ 
            top: `${50 - progress * 0.25}%`, 
            left: `${15 + progress * 0.65}%` 
          }}
        >
          <div className="relative">
            <span className="absolute -top-3 text-[7.5px] bg-slate-900 border border-cyan-400 text-white font-bold px-1 py-0.2 rounded-xs select-none">NOVA-1</span>
            <span className="w-2.5 h-2.5 bg-cyan-400 rounded-sm shadow-[0_0_12px_cyan] rotate-45 border-2 border-white block" />
            <span className="absolute inset-0 rounded-full bg-cyan-400 animate-ping -m-1 pointer-events-none" />
          </div>
        </motion.div>

        {/* Calibration Grid details */}
        <div className="absolute top-2 left-2 text-[7px] text-cyan-600 uppercase select-none font-mono">
          RADIAL SCALE: Log AU // SYS GRID
        </div>
        <div className="absolute bottom-2 right-2 flex items-center gap-1.5 text-[7px] text-cyan-500 font-bold uppercase select-none font-mono bg-slate-900/60 p-1 border border-cyan-900/30">
          <Map className="w-2.5 h-2.5 text-cyan-400" />
          ACTIVE FLIGHT PROGRESS: {progress}%
        </div>
      </div>

      {/* RIGHT: REAL-TIME SEC-ASTRO DOSSIER CARD */}
      <div className="w-full md:w-52 shrink-0 bg-slate-950 p-3 rounded-xs border border-cyan-900/40 flex flex-col justify-between font-mono">
        <div>
          <div className="text-[8px] text-cyan-600 uppercase tracking-widest mb-1.5 font-bold flex items-center gap-1 border-b border-cyan-900/30 pb-1.5">
            <Info className="w-2.5 h-2.5 text-cyan-400" />
            Astro-Geological Dossier
          </div>

          {selectedPlanet ? (
            <div className="space-y-2 select-none animate-fadeIn">
              <h3 className="text-xs uppercase font-extrabold text-white">{planets[selectedPlanet].name}</h3>
              <div className="space-y-1.5 text-[8.5px] uppercase text-cyan-100">
                <div>• Dist: <span className="text-cyan-400 font-bold">{planets[selectedPlanet].distance}</span></div>
                <div>• Temp: <span className="text-cyan-400 font-bold">{planets[selectedPlanet].temp}</span></div>
                <div>• Grav: <span className="text-cyan-400 font-bold">{planets[selectedPlanet].gravity}</span></div>
                <div>• Atm: <span className="text-cyan-400 font-bold truncate block max-w-full">{planets[selectedPlanet].atmos}</span></div>
              </div>
              <div className="p-2 bg-slate-900 border border-yellow-500/20 text-[7px] uppercase tracking-wide text-orange-400 leading-normal rounded-xs mt-1.5">
                ☠️ Hazard alert: <span className="text-white block mt-0.5">{planets[selectedPlanet].hazard}</span>
              </div>
            </div>
          ) : (
            <div className="space-y-2 select-none text-center py-6 text-cyan-500/50 uppercase text-[8px] leading-relaxed italic">
              Click any celestial body on the orbital map grid to compile tactical environmental data.
            </div>
          )}
        </div>

        {selectedPlanet && (
          <button 
            onClick={() => setSelectedPlanet(null)}
            className="w-full py-1.5 bg-cyan-950 border border-cyan-800 text-cyan-400 font-bold text-[8px] uppercase tracking-wider rounded-xs cursor-pointer hover:bg-cyan-900 mt-3"
          >
            Clear Dossier
          </button>
        )}
      </div>

    </div>
  );
}
