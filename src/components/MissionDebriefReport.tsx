import { Printer, ShieldAlert, Award, FileText, CheckCircle2 } from "lucide-react";
import { MissionState, Discovery } from "../types";

interface MissionDebriefReportProps {
  state: MissionState;
}

export default function MissionDebriefReport({ state }: MissionDebriefReportProps) {
  
  // Calculate debrief values exactly based on state
  const crewAlive = state.crew.filter(c => c.status === "Active").length;
  
  const calculateComposites = () => {
    const survivalPoints = crewAlive * 25;
    const resourcePoints = Math.round((state.oxygen + state.fuel) / 2) * 0.4;
    const sciencePoints = Math.min(40, Math.round(state.sciencePoints * 0.25));
    const rawTotal = Math.round(survivalPoints + resourcePoints + sciencePoints);
    const score = Math.max(0, Math.min(100, rawTotal));
    
    let grade = "C";
    if (score >= 95) grade = "A+";
    else if (score >= 85) grade = "A";
    else if (score >= 70) grade = "B";
    else if (score >= 50) grade = "C";
    else if (score >= 35) grade = "D";
    else grade = "F";

    return { score, grade, survivalPoints, resourcePoints, sciencePoints };
  };

  const { score, grade } = calculateComposites();

  const handlePrint = () => {
    window.print();
  };

  const nowString = new Date().toUTCString();

  return (
    <div className="w-full h-full flex flex-col gap-4 overflow-y-auto pr-1 scroller-no-bar font-mono select-none" id="mission-debrief">
      
      {/* ACTION HEADER ROW */}
      <div className="flex justify-between items-center bg-slate-900 p-2.5 border border-cyan-900/35 rounded-xs shrink-0 select-none print:hidden">
        <div className="flex items-center gap-1.5 text-[8.5px] text-cyan-400 font-bold uppercase">
          <FileText className="w-3.5 h-3.5 text-cyan-400" />
          NASA FLIGHT DEBRIEF SYSTEM // PRINT-READY COMPILATION
        </div>
        <button 
          onClick={handlePrint}
          className="px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-[9px] rounded-xs cursor-pointer transition uppercase flex items-center gap-1.5 shadow-[0_0_10px_rgba(6,182,212,0.15)]"
        >
          <Printer className="w-3.5 h-3.5 text-slate-950" />
          Print / Save PDF Report
        </button>
      </div>

      {/* NASA CLASSIFIED DEBRIEF PRINT RECORD */}
      <div className="bg-white text-slate-950 p-6 md:p-8 rounded-xs border-2 border-slate-300 font-mono shadow-[0_0_20px_rgba(0,0,0,0.8)] relative print:p-0 print:border-none print:shadow-none print:bg-white text-left selection:bg-slate-200 select-text max-w-2xl mx-auto w-full flex-grow flex flex-col justify-between">
        
        {/* TOP CLASSIFIED BADGE STAMPS */}
        <div className="absolute top-4 right-4 border border-rose-600 border-2 text-rose-600 font-black px-1.5 py-0.2 rounded-xs text-[7px] uppercase tracking-widest leading-none rotate-2 select-none">
          CLASSIFIED // SPECIAL COGNITIVE LEVEL 5
        </div>

        <div className="space-y-4">
          
          {/* LETTERHEAD */}
          <div className="border-b-2 border-slate-900 pb-3 text-center">
            <h1 className="text-sm font-black tracking-widest uppercase text-slate-950">
              NATIONAL AERONAUTICS AND SPACE ADMINISTRATION
            </h1>
            <p className="text-[7.5px] uppercase tracking-tighter text-slate-700 pl-0 mt-0.5">
              JPL Autonomous Spaceflight Operations Office // Pasadena, CA Deep Space Complex
            </p>
          </div>

          {/* TELEMETRY DEBRIEF METADATA */}
          <div className="grid grid-cols-2 gap-4 text-[8.5px] uppercase border-b border-dashed border-slate-300 pb-4">
            <div className="space-y-1">
              <div><span className="font-bold text-slate-500">SYSTEM ID:</span> JPL-OPS-DEC-{state.objective?.title.slice(0, 3).toUpperCase()}-9402</div>
              <div><span className="font-bold text-slate-500">EXCURSION SECTOR:</span> {state.missionType}</div>
              <div><span className="font-bold text-slate-500">STATUS LEVEL:</span> ACTIVE FLIGHT COMMAND SYSTEM</div>
              <div><span className="font-bold text-slate-500">DIFFICULTY CLASSIF:</span> {state.selectedDifficulty} TIER</div>
            </div>
            <div className="space-y-1 text-right">
              <div><span className="font-bold text-slate-500">RECORD TIME:</span> {nowString}</div>
              <div><span className="font-bold text-slate-500">COMPILER CORE:</span> NOVA NEURAL INTELLIGENCE</div>
              <div><span className="font-bold text-slate-500">TOTAL SOL DAYS:</span> SOL {state.missionDay} LOGGED</div>
              <div><span className="font-bold text-slate-500">MISSION TITLE:</span> <span className="font-bold">{state.objective?.title}</span></div>
            </div>
          </div>

          {/* OVERVIEW CONTENT NARRATIVE */}
          <div className="space-y-2">
            <h2 className="text-[10px] font-black border-l-2 border-slate-950 pl-1.5 uppercase">
              1. COMMAND FLIGHT REPORT EXPLANATION:
            </h2>
            <p className="text-[8.5px] text-slate-800 leading-relaxed indent-4 text-justify">
              This document indexes telemetry and bio-sensory extractions representing flight operations conducted during the {state.objective?.title} ({state.missionType}). Serving in the role of Flight Commander, the recipient maintained operational coordinates during deep space, orbit, landing, and surface operations under the close technical coordination of NOVA.
            </p>
          </div>

          {/* FLIGHT EFFICIENCY METRICS (GRADINGS) */}
          <div className="space-y-2">
            <h2 className="text-[10px] font-black border-l-2 border-slate-950 pl-1.5 uppercase">
              2. MISSION PERFORMANCE COMPILATIONS:
            </h2>
            
            <div className="grid grid-cols-3 gap-2 py-2 items-center">
              <div className="col-span-1 p-3 bg-slate-100 rounded-xs border border-slate-300 text-center relative select-none">
                <span className="text-[7px] text-slate-500 block uppercase font-bold">FLIGHT GRADE</span>
                <span className="text-4xl font-black text-rose-600 block pl-0 font-sans tracking-wide mt-1">{grade}</span>
                <span className="text-[7.5px] font-bold text-slate-700 uppercase block mt-1">EVALUATOR</span>
              </div>
              
              <div className="col-span-2 text-[8.5px] space-y-1.5 uppercase pl-2">
                <div>• Crew Survival index: <span className="font-bold text-slate-900">{crewAlive} of 4 ACTIVE</span></div>
                <div>• Consumables oxygen reserves: <span className="font-bold text-slate-900">{state.oxygen}% HELD</span></div>
                <div>• Propellant propellant volume: <span className="font-bold text-slate-900">{state.fuel}% RESERVED</span></div>
                <div>• Cumulative intelligence points: <span className="font-bold text-slate-900">{state.sciencePoints} XP COMPIL</span></div>
                <div>• Performance score ratio: <span className="font-bold text-rose-600">{score} / 100 WEIGHTED</span></div>
              </div>
            </div>
          </div>

          {/* BIOLOGICAL & CHEMICAL EXTRAPOLATION DIRECTORY */}
          <div className="space-y-2 flex-grow">
            <h2 className="text-[10px] font-black border-l-2 border-slate-950 pl-1.5 uppercase">
              3. COLLECTED SCIENTIFIC INVENTORIES:
            </h2>
            
            {state.discoveries.length === 0 ? (
              <div className="p-3 bg-slate-50 border border-slate-300 text-slate-500 italic text-[8px] uppercase select-none text-center">
                * No alien microorganisms, rare minerals, or ancient structures recorded during this expedition logs register.
              </div>
            ) : (
              <div className="border border-slate-300 divide-y divide-slate-200">
                {state.discoveries.map((disc, idx) => (
                  <div key={idx} className="p-2 text-[8px] uppercase flex justify-between items-start">
                    <div>
                      <span className="font-bold text-slate-950 block">{disc.name}</span>
                      <span className="text-[7px] text-slate-500">{disc.classification} // {disc.rarity} rarity Specimen</span>
                    </div>
                    <span className="font-bold text-emerald-800">+{disc.sciencePoints} XP</span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* SECURE SIGNATURE SEAL ACTION */}
        <div className="pt-6 border-t-2 border-slate-900 mt-6 grid grid-cols-2 gap-4 text-[7px] uppercase font-bold text-slate-700">
          <div>
            <div className="italic font-normal mb-8 text-[7.5px] text-slate-500 font-sans">Electronically Executed: JPL-AUTH-SEC-5</div>
            <div className="border-t border-slate-900 pt-1">
              Flight Director / Mission Administration Code
            </div>
          </div>
          <div className="text-right">
            <div className="italic font-normal mb-8 text-[7.5px] text-slate-500 font-sans">Authenticated Terminal index: {state.objective?.id}</div>
            <div className="border-t border-slate-900 pt-1">
              Onboard NOVA Intelligent Mainframe Core
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
