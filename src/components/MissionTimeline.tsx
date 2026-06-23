import { MISSION_PHASES } from "../data/missionPhases";
import { MissionState } from "../types";

interface MissionTimelineProps {
  state: MissionState;
}

export default function MissionTimeline({ state }: MissionTimelineProps) {
  const currentPhaseIndex = MISSION_PHASES.findIndex(p => p.id === state.currentPhaseId);
  const currentPhase = MISSION_PHASES[currentPhaseIndex] || MISSION_PHASES[0];
  
  // Calculate exact percentage based on current milestone index
  const progressPercent = Math.round(
    ((currentPhaseIndex) / (MISSION_PHASES.length - 1)) * 100
  );

  return (
    <div id="mission-timeline" className="h-24 bg-slate-900/60 border border-cyan-900/30 p-3 rounded-sm font-mono flex flex-col justify-between select-none">
      
      {/* Top Labels */}
      <div className="flex justify-between text-[9px] px-1 font-bold">
        <span className="text-cyan-500">EARTH DEPART</span>
        <span className="text-cyan-200/50 uppercase">TRAJECTORY INDEX: {currentPhase.name}</span>
        <span className="text-orange-500">MARS ARRIVAL</span>
      </div>

      {/* Progress Bar with Location Indicator Node */}
      <div className="relative h-3 bg-slate-950 rounded-full border border-cyan-900/30 mx-1 overflow-visible">
        {/* Dynamic gradient bar matching theme */}
        <div 
          className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-900 to-cyan-500 rounded-full transition-all duration-700"
          style={{ width: `${progressPercent}%` }}
        />
        
        {/* Real-time slider pinpoint node */}
        <div 
          className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white rounded-full border-2 border-cyan-500 shadow-[0_0_10px_white] transition-all duration-700"
          style={{ left: `${progressPercent}%` }}
        />
      </div>

      {/* Dynamic Status Bottom Bar */}
      <div className="flex justify-between px-1 text-[8px] font-bold">
        <span className="opacity-50">STG: {currentPhaseIndex + 1} / {MISSION_PHASES.length}</span>
        <span className="text-cyan-400 animate-pulse uppercase">FLIGHT VECTOR STATUS: PROCEEDING AS SCHEDULED</span>
        <span className="opacity-50">ETA: SOL {state.missionDay + 22}</span>
      </div>

    </div>
  );
}
