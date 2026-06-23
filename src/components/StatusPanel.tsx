import { motion } from "motion/react";
import { Wind, Zap, Heart, ShieldAlert, Navigation, Compass, Star, Award, User, Users } from "lucide-react";
import { MissionState, Astronaut } from "../types";
import { MISSION_PHASES } from "../data/missionPhases";
import { EMERGENCY_EVENTS } from "../data/emergencyEvents";

interface StatusPanelProps {
  state: MissionState;
}

export default function StatusPanel({ state }: StatusPanelProps) {
  const currentPhase = MISSION_PHASES.find(p => p.id === state.currentPhaseId) || MISSION_PHASES[0];
  const activeEmergency = EMERGENCY_EVENTS.find(e => e.id === state.activeEmergencyId);

  // Status color mappings
  const getResourceColorClass = (val: number) => {
    if (val > 60) return "bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.6)]";
    if (val > 25) return "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]";
    return "bg-rose-500 shadow-[0_0_8px_rgba(239,68,68,0.6)] animate-pulse";
  };

  const getResourceTextColor = (val: number) => {
    if (val > 60) return "text-cyan-400";
    if (val > 25) return "text-amber-400";
    return "text-rose-500 font-bold animate-pulse";
  };

  const getRiskColor = (val: number) => {
    if (val < 25) return "text-cyan-400";
    if (val < 55) return "text-yellow-400";
    return "text-orange-500 font-bold";
  };

  // Color mappings for Astronaut parameters
  const getAstronautStatusBadge = (ast: Astronaut) => {
    if (ast.status === "Incapacitated") {
      return <span className="text-[7.5px] bg-red-950/65 text-red-500 border border-red-800/40 px-1 py-0.2 rounded-xs">INCAP</span>;
    }
    if (ast.status === "Dedeceased" || ast.health <= 0) {
      return <span className="text-[7.5px] bg-red-950/80 text-rose-600 border border-red-950 px-1 py-0.2 rounded-xs">KIA</span>;
    }
    if (ast.stress > 70) {
      return <span className="text-[7.5px] bg-orange-950/50 text-orange-400 border border-orange-850 px-1 py-0.2 rounded-xs animate-pulse">PANIC</span>;
    }
    if (ast.fatigue > 75) {
      return <span className="text-[7.5px] bg-zinc-950 text-zinc-400 border border-zinc-800 px-1 py-0.2 rounded-xs">EXHAUSTED</span>;
    }
    return <span className="text-[7.5px] bg-emerald-950 text-emerald-400 border border-emerald-800/40 px-1 py-0.2 rounded-xs">STABLE</span>;
  };

  return (
    <div id="status-panel" className="bg-slate-900/60 border border-cyan-900/30 p-3 rounded-sm flex flex-col font-mono max-h-[500px] overflow-y-auto scroller-no-bar">
      
      {/* Vitals Panel Header */}
      <h2 className="text-[11px] font-bold border-b border-cyan-900/50 pb-1.5 mb-2.5 flex justify-between tracking-wider text-cyan-400">
        SYSTEM RESERVES <span className="text-[9px] text-cyan-600 font-normal">[TELEMETRY STREAM]</span>
      </h2>

      {/* Emergency Flash Panel */}
      {activeEmergency && (
        <motion.div 
          animate={{ borderColor: ["rgba(239, 68, 68, 0.2)", "rgba(239, 68, 68, 0.8)", "rgba(239, 68, 68, 0.2)"] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="bg-red-950/25 border border-red-900/50 p-2 rounded-sm mb-2.5 flex items-start gap-1.5 text-rose-400"
        >
          <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5 animate-bounce" />
          <div className="text-[9.5px]">
            <h4 className="font-bold uppercase tracking-wider">
              MALFUNCTION DETECTED: {activeEmergency.name.toUpperCase()}
            </h4>
            <p className="text-cyan-200/75 mt-0.5 leading-tight font-light">
              REMEDY SEQUENCE: Send command <span className="bg-red-950/80 text-white px-1 py-0.5 border border-red-500/30 rounded font-mono font-bold text-[8.5px]">{activeEmergency.remedyCommand.toUpperCase()}</span>
            </p>
          </div>
        </motion.div>
      )}

      {/* Core Resources Grid */}
      <div className="space-y-2 mb-4">
        
        {/* Resource: Oxygen */}
        <div>
          <div className="flex justify-between text-[9px] mb-0.5">
            <span className="flex items-center gap-1 uppercase text-cyan-200/70">
              <Wind className="w-3 h-3 text-cyan-500" />
              OXYGEN CIRCUIT
            </span>
            <span className={getResourceTextColor(state.oxygen)}>
              {state.oxygen}%
            </span>
          </div>
          <div className="h-1 w-full bg-slate-950 rounded-xs overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${state.oxygen}%` }}
              transition={{ duration: 0.5 }}
              className={`h-full ${getResourceColorClass(state.oxygen)}`}
            />
          </div>
        </div>

        {/* Resource: Fuel */}
        <div>
          <div className="flex justify-between text-[9px] mb-0.5">
            <span className="flex items-center gap-1 uppercase text-cyan-200/70">
              <Zap className="w-3 h-3 text-blue-400" />
              PROPELLANT FUEL
            </span>
            <span className={getResourceTextColor(state.fuel)}>
              {state.fuel}%
            </span>
          </div>
          <div className="h-1 w-full bg-slate-950 rounded-xs overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${state.fuel}%` }}
              transition={{ duration: 0.5 }}
              className={`h-full ${getResourceColorClass(state.fuel)}`}
            />
          </div>
        </div>

        {/* Resource: Crew Health */}
        <div>
          <div className="flex justify-between text-[9px] mb-0.5">
            <span className="flex items-center gap-1 uppercase text-cyan-200/70">
              <Heart className="w-3 h-3 text-emerald-500" />
              VITALITY INTEGRITY
            </span>
            <span className={getResourceTextColor(state.crewHealth)}>
              {state.crewHealth}%
            </span>
          </div>
          <div className="h-1 w-full bg-slate-950 rounded-xs overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${state.crewHealth}%` }}
              transition={{ duration: 0.5 }}
              className={`h-full ${getResourceColorClass(state.crewHealth)}`}
            />
          </div>
        </div>

      </div>

      {/* DYNAMIC MISSION OBJECTIVE PANEL */}
      <div className="bg-slate-950/70 p-2 border border-cyan-900/30 rounded-xs mb-4">
        <div className="text-[8.5px] text-cyan-500 uppercase flex items-center gap-1 font-bold">
          <Star className="w-3 h-3 text-orange-400 animate-spin" style={{ animationDuration: "12s" }} />
          Primary Objective: {state.objective.difficulty.toUpperCase()} MODE
        </div>
        <h3 className="text-[10px] text-white font-bold tracking-tight mt-1 uppercase">
          {state.objective.title}
        </h3>
        <p className="text-[8.5px] text-cyan-200/50 mt-1 leading-normal uppercase">
          {state.objective.description}
        </p>
        
        {/* Progress of science toward goal */}
        <div className="mt-2 pt-1 border-t border-cyan-950/70">
          <div className="flex justify-between text-[8px] mb-0.5 font-bold uppercase">
            <span className="text-cyan-400">Science gathered</span>
            <span className="text-orange-400">{state.sciencePoints} / {state.objective.scienceRequired} XP</span>
          </div>
          <div className="h-1 w-full bg-slate-900 rounded-xs overflow-hidden">
            <div 
              className="h-full bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.6)] transition-all duration-300"
              style={{ width: `${Math.min(100, (state.sciencePoints / state.objective.scienceRequired) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* CREW MANAGEMENT DASHBOARD */}
      <h2 className="text-[11px] font-bold border-b border-cyan-900/50 pb-1.5 mb-2 flex tracking-wider text-cyan-400">
        CREW DIRECTORY <span className="text-[8px] text-cyan-600 font-normal">[4 ACTIVE SIGNATURES]</span>
      </h2>

      <div className="space-y-1.5 mb-4">
        {state.crew.map((ast) => {
          const isDead = ast.status === "Incapacitated" || ast.health <= 0;
          return (
            <div 
              key={ast.role} 
              className={`p-1.5 rounded-xs border transition-all ${
                isDead ? "bg-slate-950/80 border-red-950/40 opacity-40" : "bg-slate-950/40 border-cyan-900/15 hover:border-cyan-500/10"
              }`}
            >
              <div className="flex justify-between items-center mb-1">
                <div>
                  <span className="text-[9.5px] font-bold text-white uppercase tracking-tight block">
                    {ast.name}
                  </span>
                  <span className="text-[7.5px] text-cyan-500/60 uppercase font-semibold">
                    {ast.role} // {ast.specialty}
                  </span>
                </div>
                {getAstronautStatusBadge(ast)}
              </div>

              {/* Status parameters grids */}
              {!isDead && (
                <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[7px] text-cyan-100/60 mt-1 uppercase font-mono">
                  <div className="flex items-center justify-between">
                    <span>HLT</span>
                    <span className="font-bold text-white font-mono">{Math.round(ast.health)}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>STR</span>
                    <span className={`font-bold ${ast.stress > 65 ? "text-orange-400 animate-pulse" : "text-white"}`}>{Math.round(ast.stress)}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>MOR</span>
                    <span className="font-bold text-white">{Math.round(ast.morale)}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>FTG</span>
                    <span className={`font-bold ${ast.fatigue > 75 ? "text-amber-500" : "text-white"}`}>{Math.round(ast.fatigue)}%</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* PERSISTENT GLOBAL ACHIEVEMENTS CHEST */}
      {state.achievements && state.achievements.length > 0 && (
        <div className="bg-cyan-900/10 p-2 border border-cyan-800/30 rounded-xs">
          <div className="text-[8.5px] font-bold text-cyan-400 flex items-center gap-1 uppercase tracking-wider mb-1.5">
            <Award className="w-3.5 h-3.5 text-cyan-400" />
            UNLOCKED FLIGHT DECORATIONS
          </div>
          <div className="flex flex-wrap gap-1">
            {state.achievements.map((medal) => (
              <span 
                key={medal} 
                className="text-[7.5px] bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 px-1.5 py-0.5 rounded-xs font-bold shadow-[0_0_5px_rgba(6,182,212,0.15)] uppercase"
              >
                🏅 {medal}
              </span>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
