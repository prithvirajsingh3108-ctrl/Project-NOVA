import { useState, useEffect } from "react";
import LandingPage from "./components/LandingPage";
import MissionSimulator from "./components/MissionSimulator";
import { MissionState, MissionLogEntry } from "./types";
import { loadMissionState, getActiveSlotId } from "./utils/storage";
import { DEFAULT_MISSION_STATE, getNovaInitialGreeting } from "./utils/missionEngine";

export default function App() {
  const [state, setState] = useState<MissionState>(DEFAULT_MISSION_STATE);
  const [initLoaded, setInitLoaded] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Load saved state on mount
  useEffect(() => {
    const activeSlotId = getActiveSlotId();
    const saved = loadMissionState(activeSlotId);
    
    if (saved) {
      setState(saved);
    } else {
      // Setup initial welcome greeting from NOVA
      const freshState = { ...DEFAULT_MISSION_STATE };
      const initialGreeting = getNovaInitialGreeting(freshState);
      const firstLog: MissionLogEntry = {
        id: "initial-log",
        day: 1,
        phaseName: "Pre-Launch",
        message: "NOVA Mars Flight Simulator initialized. Dynamic mission objectives populated.",
        type: "info",
        timestamp: new Date().toTimeString().split(" ")[0]
      };
      setState({
        ...freshState,
        chatHistory: initialGreeting,
        missionLog: [firstLog]
      });
    }
    setInitLoaded(true);
  }, []);

  const handleStartMission = async (destination: string, difficulty: string) => {
    setIsGenerating(true);
    try {
      const response = await fetch("/api/generate-mission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ missionType: destination, difficulty })
      });
      const resData = await response.json();
      
      if (resData.success && resData.data) {
        const prod = resData.data;

        // Custom crew objects mapped with health and default states
        const crewList = prod.crew.map((member: any) => ({
          name: member.name,
          role: member.role,
          specialty: member.specialty,
          trait: member.trait,
          descriptor: member.descriptor,
          health: 100,
          stress: 15,
          morale: 85,
          fatigue: 0,
          status: "Active" as const
        }));

        // Adjust fuel/oxy scaling by difficulty
        const oxyValue = difficulty === "Extreme" ? 85 : difficulty === "Hard" ? 95 : 100;
        const fuelValue = difficulty === "Extreme" ? 80 : difficulty === "Hard" ? 90 : 100;
        const riskVal = difficulty === "Extreme" ? 15 : difficulty === "Hard" ? 10 : 5;

        const freshState: MissionState = {
          ...DEFAULT_MISSION_STATE,
          isStarted: true,
          missionType: destination as any,
          selectedDifficulty: difficulty as any,
          oxygen: oxyValue,
          fuel: fuelValue,
          riskLevel: riskVal,
          objective: {
            id: `procedural-${Date.now()}`,
            title: prod.title,
            description: prod.description,
            scienceRequired: prod.scienceRequired,
            bonusGoal: prod.bonusGoal,
            difficulty: difficulty as any
          },
          crew: crewList,
          chatHistory: [
            {
              id: "nova-greeting",
              sender: "nova" as const,
              text: prod.introduction,
              timestamp: new Date().toTimeString().split(" ")[0]
            }
          ],
          missionLog: [
            {
              id: "initial-log",
              day: 1,
              phaseName: "Pre-Launch",
              message: `Aeronautical controls synced for sector: [${prod.title}]. Ready for launch ignition vectors.`,
              type: "success" as const,
              timestamp: new Date().toTimeString().split(" ")[0]
            }
          ],
          discoveries: [],
          activeStoryEvent: null
        };

        setState(freshState);
      }
    } catch (err) {
      console.error("Procedural Generation Error:", err);
      // Fallback with defaults
      setState((prev) => ({
        ...prev,
        isStarted: true,
        missionType: destination as any,
        selectedDifficulty: difficulty as any
      }));
    } finally {
      setIsGenerating(false);
    }
  };

  if (!initLoaded) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center font-mono text-cyan-400 text-xs">
        <div className="flex flex-col items-center gap-2">
          <span className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
          <span>SYNCHRONIZING SECURE NOVA PROTOCOLS...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      {!state.isStarted ? (
        <LandingPage onStartMission={handleStartMission} isLoading={isGenerating} />
      ) : (
        <MissionSimulator state={state} setState={setState} />
      )}
    </>
  );
}
