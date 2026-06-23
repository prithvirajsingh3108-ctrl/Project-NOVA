import { Discovery, Astronaut } from "../types";
import { Award, Compass, Heart, HeartPulse, ShieldAlert, Sparkles, Database, CheckCircle2 } from "lucide-react";

interface SpaceResearchDatabaseProps {
  discoveries: Discovery[];
  crew: Astronaut[];
  sciencePoints: number;
}

export default function SpaceResearchDatabase({ discoveries, crew, sciencePoints }: SpaceResearchDatabaseProps) {
  
  // Custom rarity colors mapping
  const getRarityStyles = (rarity: string) => {
    switch (rarity) {
      case "Legendary":
        return "border-yellow-500/50 bg-yellow-950/20 text-yellow-400";
      case "Epic":
        return "border-purple-500/50 bg-purple-950/20 text-purple-400";
      case "Rare":
        return "border-blue-500/50 bg-blue-950/20 text-blue-400";
      default:
        return "border-zinc-500/30 bg-zinc-950/20 text-zinc-400";
    }
  };

  const getClassificationBadge = (classification: string) => {
    switch (classification) {
      case "Alien microorganism":
        return "🧬 MICROORGANISM";
      case "Rare mineral":
        return "💎 GEOLOGY FIND";
      case "Atmospheric anomaly":
        return "🌀 ATMOSPHERE";
      case "Ancient structure":
        return "🏛️ ARCHAEOLOGICAL";
      default:
        return "🔬 DISCOVERY";
    }
  };

  return (
    <div className="w-full h-full flex flex-col gap-4 overflow-y-auto pr-1 scroller-no-bar font-mono select-none" id="space-research-database">
      
      {/* HEADER STATISTICS DISPLAY */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 shrink-0">
        <div className="p-3 bg-slate-950/80 border border-cyan-900/40 rounded-xs text-center">
          <Database className="w-5 h-5 text-cyan-400 mx-auto mb-1" />
          <div className="text-[7.5px] text-cyan-500 uppercase tracking-widest font-bold">TOTAL DISCOVERIES FOUND</div>
          <div className="text-xl font-bold text-white pl-[0.15em] mt-1">{discoveries.length} UNITS</div>
        </div>
        <div className="p-3 bg-slate-950/80 border border-cyan-900/40 rounded-xs text-center">
          <Award className="w-5 h-5 text-orange-400 mx-auto mb-1" />
          <div className="text-[7.5px] text-cyan-500/70 uppercase tracking-widest font-bold">RESEARCH LEVEL COMPILATIONS</div>
          <div className="text-xl font-bold text-white pl-[0.15em] mt-1">LVL {Math.max(1, Math.floor(sciencePoints / 100))} STATUS</div>
        </div>
        <div className="p-3 bg-slate-950/80 border border-cyan-900/40 rounded-xs text-center">
          <Sparkles className="w-5 h-5 text-cyan-400 mx-auto mb-1" />
          <div className="text-[7.5px] text-cyan-500 uppercase tracking-widest font-bold">CUMULATIVE RESEARCH XP</div>
          <div className="text-xl font-bold text-cyan-400 pl-[0.15em] mt-1">{sciencePoints} XP</div>
        </div>
      </div>

      {/* CORE COLUMNS: FINDINGS REGISTER VS CREW DOSSIER */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3.5 items-stretch min-h-0">
        
        {/* LEFT COLUMN: ACTIVE GEOLOGY & BIOLOGICAL CATALOG */}
        <div className="bg-slate-950/40 p-3.5 border border-cyan-900/30 rounded-xs flex flex-col">
          <div className="flex justify-between items-center border-b border-cyan-900/30 pb-2 mb-3">
            <h3 className="text-[10px] font-black tracking-widest text-white uppercase flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              ASTROBIOLOGY & GEOLOGICAL FINDINGS CATALOG
            </h3>
            <span className="text-[7.5px] text-cyan-500 uppercase">CLASSIFIED</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[220px] md:max-h-full scroller-no-bar">
            {discoveries.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center text-cyan-500/40 h-full">
                <Compass className="w-8 h-8 opacity-45 mb-2 animate-bounce" />
                <p className="text-[8.5px] uppercase tracking-wider">No discoveries registered in local storage database.</p>
                <p className="text-[7px] max-w-xs mt-1.5 leading-normal">
                  DEPLOY SCANNING SHUNTS BY SUBMITTING "SCAN SYSTEMS" OR "EXPLORE" COMMANDS TO LOG NOVEL GEOLOGICAL, BIOLOGICAL, SCIENTIFIC EXTRACTIONS!
                </p>
              </div>
            ) : (
              discoveries.map((disc, idx) => (
                <div 
                  key={idx} 
                  className={`p-3 border rounded-xs transition-all duration-300 ${getRarityStyles(disc.rarity)}`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <span className="text-[7.5px] uppercase opacity-75 font-bold tracking-widest border border-current px-1 py-0.2 rounded-xs inline-block align-middle mr-1.5">
                        {getClassificationBadge(disc.classification)}
                      </span>
                      <span className="text-[7.5px] font-bold uppercase py-0.2 px-1 bg-white/10 rounded-xs inline-block align-middle">
                        {disc.rarity}
                      </span>
                    </div>
                    <span className="text-[8.5px] font-extrabold tracking-tight text-white">+{disc.sciencePoints} XP</span>
                  </div>
                  
                  <h4 className="text-[11px] font-black tracking-wider uppercase text-white mt-1.5">{disc.name}</h4>
                  <p className="text-[9px] text-cyan-100/80 leading-normal mt-1 leading-relaxed">{disc.description}</p>
                  
                  <div className="mt-2 bg-slate-950/60 p-2 border border-current/15 text-[7.5px] leading-relaxed text-cyan-400 font-mono">
                    <span className="font-bold text-white block uppercase mb-0.5">🔬 Specimen telemetry log // SOL {disc.discoveredOnSol}</span>
                    {disc.analysisReport}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: DETAILED CREW DOSSIER */}
        <div className="bg-slate-950/40 p-3.5 border border-cyan-900/30 rounded-xs flex flex-col">
          <div className="border-b border-cyan-900/30 pb-2 mb-3">
            <h3 className="text-[10px] font-black tracking-widest text-white uppercase flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              FLIGHT SPECIALIST CREW ROSTER STATISTICAL BIOMES
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3.5 scroller-no-bar">
            {crew.map((member, idx) => (
              <div key={idx} className="bg-slate-950 p-2.5 border border-cyan-900/25 rounded-xs space-y-2 select-none">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="text-[11px] font-extrabold text-white uppercase tracking-tight">{member.name}</h4>
                    <p className="text-[7.5px] text-cyan-500 uppercase font-semibold mt-0.5">
                      Role Flight Station: <span className="text-cyan-400 font-bold">{member.role}</span> // [{member.specialty}]
                    </p>
                  </div>
                  <span className={`text-[7.5px] border font-bold px-1 py-0.2 rounded-xs uppercase ${
                    member.status === "Active" ? "border-green-500 text-green-400 animate-pulse" : "border-red-500 text-red-400"
                  }`}>
                    {member.status}
                  </span>
                </div>

                <p className="text-[8px] leading-relaxed text-cyan-200/60 italic border-l border-cyan-500/40 pl-2">
                  Descriptor: "{member.descriptor}"
                </p>

                {/* Vitals micro meters */}
                <div className="grid grid-cols-2 gap-x-3.5 gap-y-1.5 border-t border-cyan-900/20 pt-2 text-[8px] font-mono">
                  {/* Health status */}
                  <div>
                    <div className="flex justify-between text-cyan-500/70 mb-0.5 uppercase">
                      <span>BIO INTEGRITY (HLT)</span>
                      <span className={member.health < 40 ? "text-red-400 font-bold animate-pulse" : "text-white"}>{member.health}%</span>
                    </div>
                    <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                      <div className={`h-full ${member.health < 40 ? "bg-red-500" : "bg-green-500"}`} style={{ width: `${member.health}%` }} />
                    </div>
                  </div>

                  {/* Stress monitor */}
                  <div>
                    <div className="flex justify-between text-cyan-500/70 mb-0.5 uppercase">
                      <span>PSYCHE LOAD (STR)</span>
                      <span className={member.stress > 60 ? "text-orange-400 font-bold animate-pulse" : "text-white"}>{Math.round(member.stress)}%</span>
                    </div>
                    <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                      <div className={`h-full ${member.stress > 60 ? "bg-red-500" : "bg-cyan-500"}`} style={{ width: `${member.stress}%` }} />
                    </div>
                  </div>

                  {/* Morale Level */}
                  <div>
                    <div className="flex justify-between text-cyan-500/70 mb-0.5 uppercase">
                      <span>TEAM MORALE (MRL)</span>
                      <span className={member.morale < 35 ? "text-red-400 font-bold animate-pulse" : "text-white"}>{Math.round(member.morale)}%</span>
                    </div>
                    <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                      <div className={`h-full ${member.morale < 35 ? "bg-red-500" : "bg-orange-500"}`} style={{ width: `${member.morale}%` }} />
                    </div>
                  </div>

                  {/* Fatigue Level */}
                  <div>
                    <div className="flex justify-between text-cyan-500/70 mb-0.5 uppercase">
                      <span>FATIGUE BUILD (FTG)</span>
                      <span className="text-white">{Math.round(member.fatigue)}%</span>
                    </div>
                    <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-500" style={{ width: `${member.fatigue}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
