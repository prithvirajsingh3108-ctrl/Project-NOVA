import * as React from "react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Rocket, RotateCcw, ShieldAlert, Wifi, Globe, Compass, Navigation, 
  Save, FolderOpen, Award, Bell, Activity, RefreshCw, Star, Info, ChevronRight, CheckCircle2, Map, Database,
  Volume2, VolumeX, Radio, Cpu
} from "lucide-react";
import { MissionState, ChatMessage, SaveSlot, Astronaut } from "../types";
import StatusPanel from "./StatusPanel";
import MissionTimeline from "./MissionTimeline";
import MissionLog from "./MissionLog";
import ChatPanel from "./ChatPanel";
import InteractiveGalaxyMap from "./InteractiveGalaxyMap";
import SpaceResearchDatabase from "./SpaceResearchDatabase";
import LeaderboardPanel from "./LeaderboardPanel";
import MissionDebriefReport from "./MissionDebriefReport";
import { 
  saveMissionState, 
  loadMissionState, 
  getSaveSlotsList, 
  deleteSaveSlot, 
  SaveSlotMetadata,
  getActiveSlotId
} from "../utils/storage";
import { 
  generateFreshMissionState, 
  runMissionEngine, 
  getNovaInitialGreeting, 
  computeFinalScores 
} from "../utils/missionEngine";
import { parseCommand } from "../utils/commandParser";

interface MissionSimulatorProps {
  state: MissionState;
  setState: React.Dispatch<React.SetStateAction<MissionState>>;
}

export default function MissionSimulator({ state, setState }: MissionSimulatorProps) {
  const [timeString, setTimeString] = useState("18:19:02");
  const [activeTab, setActiveTab] = useState<"visualizer" | "radar" | "galaxy_map" | "research" | "leaderboard" | "debrief" | "telemetry" | "crew_comm">("visualizer");
  const [saveSlotName, setSaveSlotName] = useState("");
  const [isSavesOpen, setIsSavesOpen] = useState(false);
  const [saveSlots, setSaveSlots] = useState<SaveSlotMetadata[]>([]);
  const [currentSlotId, setCurrentSlotId] = useState("slot_1");
  const [isNovaTyping, setIsNovaTyping] = useState(false);

  // Advanced NASA Telemetric Polling Variables
  const [issData, setIssData] = useState<any>(null);
  const [asteroidData, setAsteroidData] = useState<any[]>([]);
  const [marsWeather, setMarsWeather] = useState<any>(null);
  const [isTelemetryLoading, setIsTelemetryLoading] = useState(false);
  
  // Voice Feed audio flags
  const [voiceEnabled, setVoiceEnabled] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("nova_voice_mute") !== "true";
    }
    return false;
  });

  const toggleVoiceUplink = () => {
    const val = !voiceEnabled;
    setVoiceEnabled(val);
    localStorage.setItem("nova_voice_mute", val ? "false" : "true");
    if (val && typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const ut = new SpeechSynthesisUtterance("Vocal telemetry channel synchronized.");
      ut.rate = 1.0;
      window.speechSynthesis.speak(ut);
    }
  };

  // Poll actual space and rover logs periodically when telemetry tab is active
  const fetchTelemetryFeeds = async () => {
    setIsTelemetryLoading(true);
    try {
      const [issRes, astRes, marsRes] = await Promise.all([
        fetch("/api/iss-telemetry").then(r => r.json()),
        fetch("/api/asteroid-telemetry").then(r => r.json()),
        fetch("/api/mars-telemetry").then(r => r.json())
      ]);
      if (issRes.success && issRes.data) setIssData(issRes.data);
      if (astRes.success && astRes.asteroids) setAsteroidData(astRes.asteroids);
      if (marsRes.success && marsRes.weather) setMarsWeather(marsRes.weather);
    } catch (e) {
      console.warn("Could not retrieve real-time Space database proxy fields:", e);
    } finally {
      setIsTelemetryLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "telemetry") {
      fetchTelemetryFeeds();
      const interval = setInterval(fetchTelemetryFeeds, 10000);
      return () => clearInterval(interval);
    }
  }, [activeTab]);

  // Keep simulated GMT clock running
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setTimeString(now.toTimeString().split(' ')[0]);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync slots database list on open
  useEffect(() => {
    setSaveSlots(getSaveSlotsList());
    setCurrentSlotId(getActiveSlotId());
  }, [isSavesOpen]);

  // Trigger story choice incident from server-side
  const triggerStoryEvent = async (currentState: MissionState) => {
    try {
      const response = await fetch("/api/story-tick", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ missionState: currentState })
      });
      const data = await response.json();
      if (data.success && data.data) {
        setState(prev => {
          const updated = {
            ...prev,
            activeStoryEvent: {
              ...data.data,
              resolved: false
            }
          };
          saveMissionState(updated, currentSlotId, getSlotName(currentSlotId));
          return updated;
        });
      }
    } catch (e) {
      console.error("Story trigger error:", e);
    }
  };

  // Trigger procedural scientific discovery
  const triggerScientificDiscovery = async (missionType: string, phase: string) => {
    try {
      const res = await fetch("/api/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ missionType, currentPhase: phase })
      });
      const data = await res.json();
      if (data.success && data.data) {
        const disc = data.data;
        setState((curr) => {
          const findings = [...(curr.discoveries || [])];
          if (findings.some(f => f.name === disc.name)) return curr;

          const newDiscovery = {
            ...disc,
            discoveredOnSol: curr.missionDay
          };

          findings.push(newDiscovery);

          const notifications = [
            {
              id: Math.random().toString(),
              text: `Discovered: ${disc.name} (${disc.classification})!`,
              type: "success" as const,
              timestamp: new Date().toTimeString().split(" ")[0]
            },
            ...curr.notifications
          ];

          const chatHistory = [
            ...curr.chatHistory,
            {
              id: Math.random().toString(),
              sender: "system" as const,
              text: `🔬 **[NEW SCIENTIFIC REPORT TRANSMITTED]**\n**Finding**: ${disc.name}\n**Classification**: ${disc.classification} (${disc.rarity})\n**Overview**: ${disc.description}\n**Technical Analysis**: ${disc.analysisReport}\n\n*Awarded +${disc.sciencePoints} Science XP!*`,
              timestamp: new Date().toTimeString().split(" ")[0]
            }
          ];

          const updated = {
            ...curr,
            discoveries: findings,
            sciencePoints: curr.sciencePoints + disc.sciencePoints,
            notifications,
            chatHistory
          };

          saveMissionState(updated, currentSlotId, getSlotName(currentSlotId));
          return updated;
        });
      }
    } catch (e) {
      console.error("Discovery trigger failure:", e);
    }
  };

  // Resolve story selection impacts
  const handleStoryChoiceSelect = (choice: any, index: number) => {
    setState(prev => {
      if (!prev.activeStoryEvent) return prev;
      
      const updatedStory = {
        ...prev.activeStoryEvent,
        resolved: true,
        selectedLabel: choice.label
      };

      const newOxygen = Math.max(0, Math.min(100, prev.oxygen + choice.impact.oxygen));
      const newFuel = Math.max(0, Math.min(100, prev.fuel + choice.impact.fuel));
      const newHealth = Math.max(0, Math.min(100, prev.crewHealth + choice.impact.crewHealth));
      const newRisk = Math.max(0, Math.min(100, prev.riskLevel + choice.impact.risk));
      const newPoints = prev.sciencePoints + choice.impact.science;

      const now = new Date().toTimeString().split(" ")[0];
      const chatHistory = [
        ...prev.chatHistory,
        {
          id: Math.random().toString(),
          sender: "commander" as const,
          text: `Authorize directive: "${choice.label}"`,
          timestamp: now
        },
        {
          id: Math.random().toString(),
          sender: "nova" as const,
          text: `Roger that, Commander. Directive Authorized.\n**Impact Summary**:\n• Propellant impact: ${choice.impact.fuel > 0 ? "+" : ""}${choice.impact.fuel}%\n• Oxygen status: ${choice.impact.oxygen > 0 ? "+" : ""}${choice.impact.oxygen}%\n• Vitals effect: ${choice.impact.crewHealth > 0 ? "+" : ""}${choice.impact.crewHealth}%\n• Science compiled: +${choice.impact.science} XP`,
          timestamp: now
        }
      ];

      const firstLog = {
        id: Math.random().toString(),
        day: prev.missionDay,
        phaseName: prev.currentPhaseId,
        message: `Commander authorized directive: [${choice.label}]. Systems adjusted.`,
        type: "info" as const,
        timestamp: now
      };

      const updated = {
        ...prev,
        oxygen: newOxygen,
        fuel: newFuel,
        crewHealth: newHealth,
        riskLevel: newRisk,
        sciencePoints: newPoints,
        chatHistory,
        missionLog: [firstLog, ...prev.missionLog],
        activeStoryEvent: updatedStory
      };

      saveMissionState(updated, currentSlotId, getSlotName(currentSlotId));
      return updated;
    });
  };

  // Handle Command Submission
  const handleSendCommand = async (cmdText: string) => {
    const cleaned = cmdText.trim();
    if (!cleaned) return;
    const parsed = parseCommand(cleaned);

    let updatedState: MissionState;
    setState((prevState) => {
      updatedState = runMissionEngine(prevState, parsed);
      return updatedState;
    });

    if (cleaned.toLowerCase() === "reset mission" || cleaned.toLowerCase() === "abort") {
      return;
    }

    setIsNovaTyping(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: cleaned,
          chatHistory: updatedState!.chatHistory,
          missionState: updatedState!
        })
      });
      const data = await response.json();
      
      // Local Speech Synthesis triggers
      const playCrewVoice = (textStr: string, senderRole: string) => {
        if (typeof window === "undefined" || !window.speechSynthesis) return;
        const isMuted = localStorage.getItem("nova_voice_mute") === "true";
        if (isMuted) return;
        
        try {
          window.speechSynthesis.cancel();
          const cleanText = textStr.replace(/[#\*_🚨📊🔬⚡👨‍🚀]/g, "");
          const utterance = new SpeechSynthesisUtterance(cleanText);
          
          switch (senderRole) {
            case "Mission Commander":
              utterance.pitch = 0.95;
              utterance.rate = 0.95;
              break;
            case "Flight Engineer":
              utterance.pitch = 1.05;
              utterance.rate = 1.1;
              break;
            case "Medical Officer":
              utterance.pitch = 1.2;
              utterance.rate = 0.95;
              break;
            case "Scientist":
              utterance.pitch = 1.15;
              utterance.rate = 1.05;
              break;
            case "Navigation Officer":
              utterance.pitch = 0.85;
              utterance.rate = 1.0;
              break;
            default:
              utterance.pitch = 1.0;
              utterance.rate = 1.0;
          }
          window.speechSynthesis.speak(utterance);
        } catch (err) {
          console.warn("Speech synthesis failure:", err);
        }
      };

      if (data.success) {
        setState((currState) => {
          const history = [...currState.chatHistory];
          
          if (data.messages && data.messages.length > 0) {
            // Push each received specialist response
            data.messages.forEach((msg: any) => {
              history.push({
                id: Math.random().toString(),
                sender: msg.sender,
                text: msg.text,
                timestamp: new Date().toTimeString().split(" ")[0]
              });
            });
            
            // Speak the primary or latest officer response
            const voiceTarget = data.messages[data.messages.length - 1];
            if (voiceTarget) {
              setTimeout(() => playCrewVoice(voiceTarget.text, voiceTarget.sender), 100);
            }
          } else if (data.text) {
            // Fallback single stream
            const lastMsg = history[history.length - 1];
            if (lastMsg && lastMsg.sender === "nova") {
              history[history.length - 1] = {
                ...lastMsg,
                text: data.text
              };
            } else {
              history.push({
                id: Math.random().toString(),
                sender: "nova",
                text: data.text,
                timestamp: new Date().toTimeString().split(" ")[0]
              });
            }
            setTimeout(() => playCrewVoice(data.text, "nova"), 100);
          }

          const isScanningOrExploring = parsed.command === "explore" || parsed.command === "scan systems" || parsed.command === "analyze";
          const updated = {
            ...currState,
            chatHistory: history
          };

          if (isScanningOrExploring) {
            setTimeout(() => triggerScientificDiscovery(currState.missionType, currState.currentPhaseId), 500);
          }

          if ((parsed.command === "continue" || parsed.command === "explore") && Math.random() < 0.45) {
            setTimeout(() => triggerStoryEvent(updated), 800);
          }

          saveMissionState(updated, currentSlotId, getSlotName(currentSlotId));
          return updated;
        });
      }
    } catch (err) {
      console.error("Telemetry link error:", err);
    } finally {
      setIsNovaTyping(false);
    }
  };

  const getSlotName = (slotId: string): string => {
    const found = getSaveSlotsList().find(s => s.slotId === slotId);
    return found ? found.name : `Mission ${slotId.replace("slot_", "#")}`;
  };

  // Custom Quick Commands
  const handleQuickCommand = (cmd: string) => {
    handleSendCommand(cmd);
  };

  // Multiple Saved Missions managers
  const handleSaveToSlot = (slotId: string, customName: string) => {
    const finalName = customName.trim() || `Flight Slot ${slotId.replace("slot_", "# ")}`;
    saveMissionState(state, slotId, finalName);
    setSaveSlots(getSaveSlotsList());
    setCurrentSlotId(slotId);
    setSaveSlotName("");
    
    // Add success chat message
    setState(prev => {
      const logs = [...prev.missionLog];
      const entry = {
        id: Math.random().toString(),
        day: prev.missionDay,
        phaseName: "Telemetry",
        message: `Vessel telemetry record successfully cloned into [${finalName}] slot.`,
        type: "success" as const,
        timestamp: nowTime()
      };
      return {
        ...prev,
        missionLog: [entry, ...logs]
      };
    });
  };

  const handleLoadSlot = (slotId: string) => {
    const loaded = loadMissionState(slotId);
    if (loaded) {
      setState(loaded);
      setCurrentSlotId(slotId);
      setIsSavesOpen(false);
    } else {
      alert("Error. This slot does not contain active simulation telemetry.");
    }
  };

  const handleDeleteSlot = (slotId: string) => {
    if (slotId === "slot_1") {
      alert("System core safe-lock prevents removal of Primary Slot 1.");
      return;
    }
    const confirmDelete = window.confirm("Are you sure you want to erase this telemetry file?");
    if (confirmDelete) {
      deleteSaveSlot(slotId);
      setSaveSlots(getSaveSlotsList());
    }
  };

  const nowTime = () => new Date().toTimeString().split(" ")[0];

  // Global Hard Reset to Landing Page
  const handleWipeAndReset = () => {
    const confirmation = window.confirm("ABORT IMMINENT: Confirm full flight abort? All state grids in active memory will be permanently re-initialized.");
    if (confirmation) {
      const fresh = generateFreshMissionState();
      fresh.isStarted = false; // direct back to splash screen
      setState(fresh);
    }
  };

  // Start a fresh parallel slot campaign
  const handleStartFreshCampaign = () => {
    const freshSlotId = `slot_${Date.now()}`;
    const freshName = prompt("Enter a name for this new Mars expedition:", "Viking V Voyage") || "Dynamic Mars Exploration";
    const freshState = generateFreshMissionState();
    freshState.isStarted = true;
    
    // Set landing introduction greetings
    freshState.chatHistory = getNovaInitialGreeting(freshState);
    freshState.missionLog = [{
      id: "init-tag-log",
      day: 1,
      phaseName: "Pre-Launch",
      message: `New flight synchronizations recorded for slot: [${freshName}]. Ready for launch boosters.`,
      type: "success",
      timestamp: nowTime()
    }];

    // Save state is dynamic
    saveMissionState(freshState, freshSlotId, freshName);
    setCurrentSlotId(freshSlotId);
    setState(freshState);
    setIsSavesOpen(false);
  };

  const getGlobeStyles = () => {
    switch (state.missionType) {
      case "Asteroid Mining":
        return {
          gradient: "from-slate-600 via-zinc-800 to-slate-950",
          shadow: "shadow-[0_0_80px_rgba(156,163,175,0.25)]",
          border: "border-slate-500/20",
          name: "ASTEROID 16-PSYCHE VECTOR DETAIL"
        };
      case "Moon Base":
        return {
          gradient: "from-zinc-400 via-slate-600 to-slate-950",
          shadow: "shadow-[0_0_80px_rgba(203,213,225,0.25)]",
          border: "border-slate-400/20",
          name: "LUNAR SHACKLETON CRATER CRUST MAP"
        };
      case "Europa Expedition":
        return {
          gradient: "from-cyan-300 via-blue-800 to-slate-950",
          shadow: "shadow-[0_0_80px_rgba(6,182,212,0.25)]",
          border: "border-cyan-400/20",
          name: "EUROPA ICE VENT CRITICAL SHELF"
        };
      case "Deep Space Survey":
        return {
          gradient: "from-emerald-400 via-teal-900 to-slate-950",
          shadow: "shadow-[0_0_80px_rgba(16,185,129,0.25)]",
          border: "border-emerald-400/20",
          name: "OORT CLOUD ECHO RADIAN FLUX"
        };
      default:
        return {
          gradient: "from-orange-600 via-red-800 to-slate-950",
          shadow: "shadow-[0_0_80px_rgba(249,115,22,0.25)]",
          border: "border-orange-500/20",
          name: "CELESTIAL SYSTEM DETECTOR: MARS"
        };
    }
  };

  // Quick evaluation report helper values
  const report = computeFinalScores(state);

  return (
    <div id="mission-simulator" className="min-h-screen bg-slate-950 text-cyan-400 font-mono flex flex-col overflow-hidden select-none relative">
      
      {/* 1. TOP FLIGHT HUD DECK BAR */}
      <header className="h-14 border-b border-cyan-900/50 bg-slate-900/80 flex items-center justify-between px-4 md:px-6 shadow-[0_0_15px_rgba(0,0,0,0.5)] shrink-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border border-cyan-500/50 flex items-center justify-center bg-cyan-950/40">
            <div className="w-3.5 h-3.5 bg-cyan-500 rounded-sm animate-pulse" />
          </div>
          <div>
            <h1 className="text-xs md:text-sm font-bold tracking-widest text-white uppercase">
              NOVA MISSION CONTROL <span className="text-[8px] border border-cyan-500/30 text-cyan-400 px-1 py-0.2 rounded-xs">SOLS RUNTIME</span>
            </h1>
            <p className="text-[8.5px] uppercase tracking-tighter opacity-75 text-cyan-500">
              Expedition Registry: <span className="text-white font-bold">{getSlotName(currentSlotId).toUpperCase()}</span>
            </p>
          </div>
        </div>

        {/* Chrono status & quick controls */}
        <div className="flex items-center gap-4 md:gap-6 text-[10px] uppercase">
          <div className="hidden sm:flex flex-col items-end">
            <span className="opacity-50 text-[7px] tracking-widest">ASTRONAUTICAL METRICS</span>
            <span className="text-orange-400 font-bold">SOL {state.missionDay} // {timeString}</span>
          </div>

          {/* Persistent save desk triggers */}
          <button 
            onClick={() => setIsSavesOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-cyan-950/40 hover:bg-cyan-900/40 border border-cyan-800/40 hover:border-cyan-400 text-cyan-300 font-bold transition rounded-xs cursor-pointer text-[9px]"
          >
            <FolderOpen className="w-3 h-3 text-cyan-400" />
            SAVE DECKS
          </button>

          <button
            onClick={handleWipeAndReset}
            className="flex items-center gap-1.5 py-1.5 px-2.5 bg-red-950/30 hover:bg-red-900/20 border border-red-900/50 text-red-400 font-bold rounded-xs cursor-pointer transition text-[9px] uppercase"
          >
            <RotateCcw className="w-3 h-3" />
            ABORT
          </button>
        </div>
      </header>

      {/* 2. MAIN INTERFACE GRID DISPLAY - 12 Column Layout */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-1.5 p-1.5 overflow-y-auto md:overflow-hidden relative">
        
        {/* LEFT COLUMN PANEL: TELEMETRY & RESOURCES INDEX (COL-SPAN-3) */}
        <section className="col-span-1 md:col-span-3 flex flex-col gap-1.5 h-full overflow-hidden">
          <StatusPanel state={state} />
          <MissionLog logs={state.missionLog} />
        </section>

        {/* CENTER COLUMN: DUAL CELESTIAL/RADAR MATRIX & TIMELINES (COL-SPAN-6) */}
        <section className="col-span-1 md:col-span-6 flex flex-col gap-1.5 h-full overflow-hidden">
          
          {/* CELESTIAL NAV/RADAR CONTAINER SCREEN */}
          <div className="flex-1 min-h-[300px] bg-slate-950 border border-cyan-900/30 rounded-xs relative overflow-hidden flex flex-col justify-between p-3.5">
            
            {/* HUD Scanline & Grid backgrounds */}
            <div className="absolute inset-0 opacity-15 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle, #0891b2 1.2px, transparent 1.2px)", backgroundSize: "25px 25px" }} />
            <div className="absolute inset-0 bg-gradient-to-b from-cyan-950/10 via-transparent to-cyan-950/10 pointer-events-none" />

            {/* Visual Header Toggles */}
            <div className="flex justify-between items-center z-10 select-none flex-wrap gap-2">
              <div className="flex items-center gap-1.5 animate-pulse">
                <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
                <span className="text-[8px] text-cyan-400 font-bold tracking-widest uppercase truncate max-w-[120px] sm:max-w-none">
                  {activeTab === "visualizer" ? "CELESTIAL SCANNER" : activeTab === "radar" ? "RADAR MATRIX SWEEP" : activeTab === "galaxy_map" ? "GALAXY TRANSIT ORBITS" : activeTab === "research" ? "RESEARCH CACHE" : activeTab === "leaderboard" ? "LEADERBOARD REGISTRY" : activeTab === "telemetry" ? "NASA SENSORS FEED" : activeTab === "crew_comm" ? "CREW CHANNELS" : "NASA MISSION DEBRIEF"}
                </span>
              </div>
              <div className="flex flex-wrap gap-1 bg-slate-900/80 p-0.5 border border-cyan-900/40 rounded-xs">
                <button 
                  onClick={() => setActiveTab("visualizer")}
                  className={`text-[7.5px] font-bold px-2 py-0.5 cursor-pointer rounded-xs transition-all uppercase ${activeTab === "visualizer" ? "bg-cyan-500 text-slate-950" : "text-cyan-400 hover:text-white"}`}
                >
                  Globe
                </button>
                <button 
                  onClick={() => setActiveTab("radar")}
                  className={`text-[7.5px] font-bold px-2 py-0.5 cursor-pointer rounded-xs transition-all uppercase ${activeTab === "radar" ? "bg-cyan-500 text-slate-950" : "text-cyan-400 hover:text-white"}`}
                >
                  Radar
                </button>
                <button 
                  onClick={() => setActiveTab("galaxy_map")}
                  className={`text-[7.5px] font-bold px-2 py-0.5 cursor-pointer rounded-xs transition-all uppercase ${activeTab === "galaxy_map" ? "bg-cyan-500 text-slate-950" : "text-cyan-400 hover:text-white"}`}
                >
                  Map
                </button>
                <button 
                  onClick={() => setActiveTab("telemetry")}
                  className={`text-[7.5px] font-bold px-2 py-0.5 cursor-pointer rounded-xs transition-all uppercase ${activeTab === "telemetry" ? "bg-cyan-500 text-slate-950" : "text-cyan-400 hover:text-white"}`}
                >
                  NASA GPS
                </button>
                <button 
                  onClick={() => setActiveTab("crew_comm")}
                  className={`text-[7.5px] font-bold px-2 py-0.5 cursor-pointer rounded-xs transition-all uppercase ${activeTab === "crew_comm" ? "bg-cyan-500 text-slate-950" : "text-cyan-400 hover:text-white"}`}
                >
                  Crew
                </button>
                <button 
                  onClick={() => setActiveTab("research")}
                  className={`text-[7.5px] font-bold px-2 py-0.5 cursor-pointer rounded-xs transition-all uppercase ${activeTab === "research" ? "bg-cyan-500 text-slate-950" : "text-cyan-400 hover:text-white"}`}
                >
                  Research
                </button>
                <button 
                  onClick={() => setActiveTab("leaderboard")}
                  className={`text-[7.5px] font-bold px-2 py-0.5 cursor-pointer rounded-xs transition-all uppercase ${activeTab === "leaderboard" ? "bg-cyan-500 text-slate-950" : "text-cyan-400 hover:text-white"}`}
                >
                  League
                </button>
                <button 
                  onClick={() => setActiveTab("debrief")}
                  className={`text-[7.5px] font-bold px-2 py-0.5 cursor-pointer rounded-xs transition-all uppercase ${activeTab === "debrief" ? "bg-cyan-500 text-slate-950" : "text-cyan-400 hover:text-white"}`}
                >
                  Debrief
                </button>
              </div>
            </div>

            {/* MAIN CENTRAL RENDER CHANNELS */}
            <div className="flex-1 flex items-center justify-center z-10 w-full overflow-hidden mt-2 h-full max-h-[380px]">
              <AnimatePresence mode="wait">
                {activeTab === "visualizer" ? (
                  <motion.div 
                    key="globe-visual"
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="flex flex-col items-center justify-center text-center"
                  >
                    {/* Rotating Globe Projection */}
                    <div className={`relative w-40 h-40 md:w-44 md:h-44 rounded-full bg-gradient-to-br ${getGlobeStyles().gradient} ${getGlobeStyles().shadow} flex items-center justify-center p-0.5 border-2 ${getGlobeStyles().border}`}>
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 160, repeat: Infinity, ease: "linear" }}
                        className="absolute inset-0 rounded-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-25 mix-blend-overlay pointer-events-none"
                      />
                      
                      {/* Orbital flight path ring */}
                      <div className="absolute -inset-6 border border-dashed border-cyan-500/10 rounded-full animate-spin" style={{ animationDuration: "35s" }} />
                    </div>

                    <div className="mt-4">
                      <span className="text-orange-500 text-[9.5px] font-extrabold tracking-widest block uppercase font-display">
                        {getGlobeStyles().name} : {state.currentPhaseId.toUpperCase()}
                      </span>
                      <p className="text-[8px] text-white/50 tracking-wider uppercase mt-1">
                        TRAJECTORY SECTOR ALIGNMENT // COGNITIVE MAINNET SOL DAYS
                      </p>
                    </div>
                  </motion.div>
                ) : activeTab === "radar" ? (
                  <motion.div 
                    key="radar-visual"
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="relative w-44 h-44 md:w-48 md:h-48 flex items-center justify-center"
                  >
                    {/* Radial Sweep Target concentric circles */}
                    <svg className="absolute w-full h-full text-cyan-900/40 pointer-events-none" viewBox="0 0 200 200">
                      <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
                      <circle cx="100" cy="100" r="60" fill="none" stroke="currentColor" strokeWidth="1" />
                      <circle cx="100" cy="100" r="30" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 2" />
                      <line x1="100" y1="10" x2="100" y2="190" stroke="currentColor" strokeWidth="0.5" />
                      <line x1="10" y1="100" x2="190" y2="100" stroke="currentColor" strokeWidth="0.5" />
                    </svg>

                    {/* Concentric sweeping radial arm */}
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
                      className="absolute w-full h-full pointer-events-none z-10"
                      style={{
                        background: "conic-gradient(from 0deg, rgba(6, 182, 212, 0.15) 0deg, transparent 90deg, transparent 360deg)",
                        borderRadius: "50%"
                      }}
                    />

                    {/* Craft telemetry tracking nodes */}
                    <span className="absolute w-2.5 h-2.5 bg-cyan-400 rounded-full shadow-[0_0_8px_rgba(6,182,212,0.8)] animate-pulse" style={{ top: "35%", left: "45%" }} />
                    <span className="absolute w-1.5 h-1.5 bg-orange-400 rounded-full shadow-[0_0_5px_orange] opacity-70 animate-ping" style={{ top: "60%", left: "70%" }} />
                    
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/10 text-center font-mono text-[8px] text-cyan-500/70 select-none">
                      <span>RADAR ACTIVE</span>
                      <span className="font-bold text-white tracking-widest mt-0.5 font-sans">CORR: +122.4</span>
                    </div>
                  </motion.div>
                ) : activeTab === "galaxy_map" ? (
                  <motion.div
                    key="galaxy-map"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="w-full h-full"
                  >
                    <InteractiveGalaxyMap currentPhaseId={state.currentPhaseId} missionType={state.missionType || "Mars Colony"} missionDay={state.missionDay} />
                  </motion.div>
                ) : activeTab === "research" ? (
                  <motion.div
                    key="research"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="w-full h-full"
                  >
                    <SpaceResearchDatabase discoveries={state.discoveries || []} crew={state.crew} sciencePoints={state.sciencePoints} />
                  </motion.div>
                ) : activeTab === "leaderboard" ? (
                  <motion.div
                    key="leaderboard"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="w-full h-full"
                  >
                    <LeaderboardPanel playerScienceScore={state.sciencePoints} missionType={state.missionType || "Mars Colony"} difficulty={state.selectedDifficulty || "Standard"} />
                  </motion.div>
                ) : activeTab === "telemetry" ? (
                  <motion.div
                    key="telemetry-hub"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="w-full h-full flex flex-col justify-between overflow-y-auto pr-1"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full text-left font-mono">
                      {/* ISS POSITION */}
                      <div className="bg-slate-950 p-2.5 border border-cyan-500/20 rounded-xs flex flex-col justify-between min-h-[145px]">
                        <div>
                          <div className="flex items-center justify-between border-b border-cyan-900/30 pb-0.5 mb-1.5 text-[8.5px]">
                            <span className="text-[9px] font-bold text-white uppercase flex items-center gap-1">
                              <Radio className="w-2.5 h-2.5 text-cyan-400 animate-pulse" /> ISS POSITION
                            </span>
                            <span className="text-[6px] text-green-400 border border-green-500/30 px-1 py-0.2">REAL NASA</span>
                          </div>
                          {issData ? (
                            <div className="space-y-1 text-[8.5px] leading-tight">
                              <div className="flex justify-between"><span className="text-cyan-500/60 font-medium">LATITUDE:</span> <span className="text-white font-bold">{parseFloat(issData.latitude).toFixed(4)}°</span></div>
                              <div className="flex justify-between"><span className="text-cyan-500/60 font-medium">LONGITUDE:</span> <span className="text-white font-bold">{parseFloat(issData.longitude).toFixed(4)}°</span></div>
                              <div className="flex justify-between"><span className="text-cyan-500/60 font-medium">ALTITUDE:</span> <span className="text-white font-bold">{issData.altitude?.toFixed(1) || "419.6"} KM</span></div>
                              <div className="flex justify-between"><span className="text-cyan-500/60 font-medium">VELOCITY:</span> <span className="text-orange-400 font-bold">{issData.velocity?.toFixed(0) || "27591"} KM/H</span></div>
                              <div className="flex justify-between"><span className="text-cyan-500/60 font-medium">DAYLIGHT:</span> <span className="text-yellow-400 font-bold">{issData.visibility?.toUpperCase() || "DAYLIGHT"}</span></div>
                            </div>
                          ) : (
                            <p className="text-[8px] text-slate-500 italic mt-4 animate-pulse">Establishing proxy connection to NASA ground control...</p>
                          )}
                        </div>
                        {issData && (
                          <div className="mt-1 pt-1 border-t border-cyan-900/20 flex justify-between items-center text-[6.5px] text-slate-500">
                            <span>NORAD ID: 25544</span>
                            <span className="text-green-500 flex items-center gap-0.5">● SECURE FEED</span>
                          </div>
                        )}
                      </div>

                      {/* NEO ASTEROIDS */}
                      <div className="bg-slate-950 p-2.5 border border-red-500/20 rounded-xs flex flex-col justify-between min-h-[145px]">
                        <div>
                          <div className="flex items-center justify-between border-b border-red-900/30 pb-0.5 mb-1.5 text-[8.5px]">
                            <span className="text-[9px] font-bold text-white uppercase flex items-center gap-1">
                              <Compass className="w-2.5 h-2.5 text-red-500 animate-pulse" /> NEOWS RADAR
                            </span>
                            <span className="text-[6px] text-red-400 border border-red-500/30 px-1 py-0.2">ALERTS</span>
                          </div>
                          <div className="space-y-1 overflow-y-auto max-h-[105px] pr-1">
                            {asteroidData && asteroidData.length > 0 ? (
                              asteroidData.slice(0, 3).map((ast: any, idx: number) => (
                                <div key={idx} className="p-1 bg-slate-900/40 border border-slate-900/60 rounded-xs mb-1 text-[8px] leading-tight">
                                  <div className="flex justify-between font-bold text-red-200">
                                    <span className="truncate max-w-[80px]">ASTEROID {ast.name}</span>
                                    <span className={ast.is_hazard ? "text-red-400 font-black animate-pulse" : "text-green-400"}>
                                      {ast.is_hazard ? "WARN" : "SAFE"}
                                    </span>
                                  </div>
                                  <div className="flex justify-between text-slate-500 text-[6.5px] mt-0.5">
                                    <span>DIA: {ast.diameter_m?.toFixed(0) || "140"}M</span>
                                    <span>MISS: {(ast.miss_distance_km / 1e6).toFixed(1)}M KM</span>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <p className="text-[8px] text-slate-500 italic mt-4 animate-pulse">Establishing radar sweeps with Jet Propulsion Lab...</p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* MARS IN-SITU ROVER */}
                      <div className="bg-slate-950 p-2.5 border border-orange-500/20 rounded-xs flex flex-col justify-between min-h-[145px]">
                        <div>
                          <div className="flex items-center justify-between border-b border-orange-950/30 pb-0.5 mb-1.5 text-[8.5px]">
                            <span className="text-[9px] font-bold text-white uppercase flex items-center gap-1">
                              <Globe className="w-2.5 h-2.5 text-orange-400" /> MARS CLIMATE
                            </span>
                            <span className="text-[6px] text-orange-400 border border-orange-500/30 px-1 py-0.2">JEZERO STATION</span>
                          </div>
                          {marsWeather ? (
                            <div className="space-y-1 text-[8.5px] leading-tight">
                              <div className="flex justify-between"><span className="text-orange-500/60">MARS SOL:</span> <span className="text-white font-bold">{marsWeather.sol || "3845"}</span></div>
                              <div className="flex justify-between"><span className="text-orange-500/60">MIN TEMP:</span> <span className="text-blue-400 font-bold">{marsWeather.minTemp || "-81"}°C</span></div>
                              <div className="flex justify-between"><span className="text-orange-500/60">MAX TEMP:</span> <span className="text-red-400 font-bold">{marsWeather.maxTemp || "-15"}°C</span></div>
                              <div className="flex justify-between"><span className="text-orange-500/60">UV INDEX:</span> <span className="text-amber-400 font-bold">{marsWeather.uvIndex || "MODERATE"}</span></div>
                              <div className="flex justify-between"><span className="text-orange-500/60">PRESSURE:</span> <span className="text-white">{marsWeather.pressure || "740"} PA</span></div>
                            </div>
                          ) : (
                            <p className="text-[8px] text-slate-500 italic mt-4 animate-pulse">Establishing telemetry feeds to Mars Rover weather deck...</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : activeTab === "crew_comm" ? (
                  <motion.div
                    key="crew-comm"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="w-full h-full flex flex-col justify-between overflow-y-auto pr-1"
                  >
                    <div className="w-full text-left font-mono">
                      {/* Voice Syn Master Controls */}
                      <div className="flex items-center justify-between bg-slate-950 p-1.5 border border-cyan-800/20 mb-2 rounded-xs">
                        <div className="flex items-center gap-1.5">
                          <Cpu className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                          <div>
                            <p className="text-[8.5px] font-bold text-white uppercase">CREW COGNITIVE VOICE LINK</p>
                            <p className="text-[6.5px] text-slate-400">DIRECT ENCRYPTED RADIO TRANSMISSIONS. CLICK CONSULT TO START DIALOGUE.</p>
                          </div>
                        </div>
                        <button
                          onClick={toggleVoiceUplink}
                          className={`flex items-center gap-1 px-2.5 py-1 text-[7.5px] font-bold rounded-xs cursor-pointer transition uppercase ${voiceEnabled ? "bg-green-500/20 text-green-400 border border-green-500/40" : "bg-red-950/20 text-red-500 border border-red-950/30"}`}
                        >
                          {voiceEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                          {voiceEnabled ? "Voice: ON" : "Voice: OFF"}
                        </button>
                      </div>

                      {/* 5 Specialists */}
                      <div className="grid grid-cols-1 sm:grid-cols-5 gap-1.5">
                        {state.crew.map((officer, i) => {
                          const dispatchConsultMessage = () => {
                            let cmdText = "";
                            switch (officer.role) {
                              case "Commander":
                                cmdText = `${officer.name}, evaluate group stress levels and direct flight guidelines.`;
                                break;
                              case "Engineer":
                                cmdText = `${officer.name}, run structural life support tests and check nuclear exhaust valves.`;
                                break;
                              case "Medical Officer":
                                cmdText = `${officer.name}, analyze crew medical vitals and check radiation effects.`;
                                break;
                              case "Scientist":
                                cmdText = `${officer.name}, inspect subsurface core drills and check chemical microbiological reports.`;
                                break;
                              case "Navigation Officer":
                                cmdText = `${officer.name}, chart orbital entry vectors and check ISS spatial alignments.`;
                                break;
                              default:
                                cmdText = `Officer ${officer.name}, synthesize a briefing diagnostic.`;
                            }
                            handleSendCommand(cmdText);
                          };

                          const getBgBorderColor = (role: string) => {
                            if (role === "Commander") return "border-l-2 border-amber-500 bg-amber-950/10";
                            if (role === "Engineer") return "border-l-2 border-blue-500 bg-blue-950/10";
                            if (role === "Medical Officer") return "border-l-2 border-emerald-500 bg-emerald-950/10";
                            if (role === "Scientist") return "border-l-2 border-purple-500 bg-purple-950/10";
                            return "border-l-2 border-rose-500 bg-rose-950/10";
                          };

                          const getRoleLabelColor = (role: string) => {
                            if (role === "Commander") return "text-amber-400";
                            if (role === "Engineer") return "text-blue-400";
                            if (role === "Medical Officer") return "text-emerald-400";
                            if (role === "Scientist") return "text-purple-400";
                            return "text-rose-400";
                          };

                          return (
                            <div key={i} className={`p-1.5 bg-slate-950 border border-slate-900 rounded-xs flex flex-col justify-between min-h-[175px] ${getBgBorderColor(officer.role)}`}>
                              <div>
                                <p className={`text-[7px] font-black uppercase tracking-wider ${getRoleLabelColor(officer.role)}`}>{officer.role}</p>
                                <h3 className="text-[9px] font-bold text-white uppercase mt-1 leading-none truncate">{officer.name}</h3>
                                <p className="text-[6.5px] text-slate-500 uppercase font-bold mt-0.5 tracking-wider truncate">{officer.specialty}</p>
                                
                                <p className="text-[7px] text-slate-400 line-clamp-3 mt-1.5 font-light leading-normal border-t border-slate-900 pt-1 lowercase">
                                  {officer.descriptor || "Operational specialist standby."}
                                </p>
                              </div>

                              <div className="mt-2.5 pt-1.5 border-t border-slate-900">
                                <div className="text-[7.5px] flex justify-between">
                                  <span className="text-slate-500">HP:</span>
                                  <span className={officer.health > 40 ? "text-green-400 font-bold" : "text-red-400 font-bold"}>{officer.health}%</span>
                                </div>
                                <div className="text-[7.5px] flex justify-between mb-1.5">
                                  <span className="text-slate-500">STRESS:</span>
                                  <span className={officer.stress < 60 ? "text-green-400 font-bold" : "text-red-400 font-bold"}>{officer.stress}%</span>
                                </div>

                                <button 
                                  onClick={dispatchConsultMessage}
                                  className="w-full py-0.5 text-[7px] bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-cyan-400 font-black uppercase rounded-xs transition cursor-pointer text-center"
                                >
                                  CONSULT
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="debrief"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="w-full h-full"
                  >
                    <MissionDebriefReport state={state} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* REAL-TIME ANIMATED EVENTS & ALERTS TICKER HUD */}
            <div className="h-10 border-t border-cyan-900/30 pt-1.5 flex items-center justify-between z-10">
              <div className="flex items-center gap-1.5 shrink-0 select-none">
                <Bell className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
                <span className="text-[8px] text-cyan-500/60 uppercase">ACTIVE HUD LOGS:</span>
              </div>
              
              <div className="flex-1 px-4 overflow-hidden relative h-5">
                <AnimatePresence mode="popLayout">
                  {state.notifications && state.notifications.length > 0 ? (
                    <motion.div
                      key={state.notifications[0].id}
                      initial={{ y: 15, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -15, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="text-[8.5px] font-bold text-white uppercase flex items-center gap-1.5 truncate"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                      {state.notifications[0].text}
                    </motion.div>
                  ) : (
                    <div className="text-[8.5px] text-zinc-500 uppercase italic">All telemetry monitors operational. No alerts.</div>
                  )}
                </AnimatePresence>
              </div>

              <div className="text-[8.5px] text-cyan-500 font-bold shrink-0 uppercase select-none">
                ATT CONGRID: NORMAL
              </div>
            </div>

          </div>

          {/* TRAVEL MILESTONES TRAJECTORY BAR */}
          <MissionTimeline state={state} />

        </section>

        {/* RIGHT COLUMN: AI CONSOLE STREAM DESK & DIRECTIVE CONTROLS (COL-SPAN-3) */}
        <section className="col-span-1 md:col-span-3 flex flex-col gap-1.5 h-full overflow-hidden">
          
          <ChatPanel 
            chatHistory={state.chatHistory}
            state={state}
            onSendCommand={handleSendCommand}
            isNovaTyping={isNovaTyping}
          />

          {/* DIRECT ADMINISTRATIVE COMMAND KEYS MODULES */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-900/40 border border-cyan-900/30 rounded-xs select-none">
            <button 
              onClick={() => handleQuickCommand("analyze")}
              className="py-2.5 bg-slate-950/80 hover:bg-cyan-950/30 border border-cyan-900/40 hover:border-cyan-400 text-cyan-400 hover:text-white text-[9px] font-bold tracking-wider rounded-xs cursor-pointer transition uppercase flex items-center justify-center gap-1"
            >
              <Activity className="w-3 h-3 text-cyan-500" />
              ADVISOR SCAN
            </button>
            <button 
              onClick={() => handleQuickCommand("scan systems")}
              className="py-2.5 bg-slate-950/80 hover:bg-cyan-950/30 border border-cyan-900/40 hover:border-cyan-400 text-cyan-400 hover:text-white text-[9px] font-bold tracking-wider rounded-xs cursor-pointer transition uppercase flex items-center justify-center gap-1"
            >
              <Star className="w-3 h-3 text-cyan-500" />
              SWEEP SEC-H
            </button>
            <button 
              onClick={() => handleQuickCommand("status")}
              className="py-2.5 bg-slate-950/80 hover:bg-cyan-950/30 border border-cyan-900/40 hover:border-cyan-400 text-cyan-400 hover:text-white text-[9px] font-bold tracking-wider rounded-xs cursor-pointer transition uppercase flex items-center justify-center gap-1"
            >
              <Info className="w-3 h-3 text-cyan-500" />
              STATUS CHECK
            </button>
            <button 
              onClick={() => handleQuickCommand("continue")}
              className="py-2.5 bg-slate-950/80 hover:bg-cyan-950/30 border border-cyan-900/40 hover:border-cyan-400 text-cyan-400 hover:text-white text-[9px] font-bold tracking-wider rounded-xs cursor-pointer transition uppercase flex items-center justify-center gap-1"
            >
              <Rocket className="w-3 h-3 text-cyan-500" />
              PROMPT CYCLE
            </button>
          </div>

        </section>

      </main>

      {/* 2.5 DYNAMIC STORY INCIDENT CHOICE OVERLAY */}
      <AnimatePresence>
        {state.activeStoryEvent && !state.activeStoryEvent.resolved && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs z-30 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="max-w-md w-full bg-slate-900 border-2 border-red-500/50 p-5 rounded-xs shadow-[0_0_50px_rgba(239,68,68,0.2)] font-mono text-left select-none relative"
            >
              {/* Alert corners */}
              <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-red-500 animate-pulse" />
              <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-red-500 animate-pulse" />
              <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-red-500 animate-pulse" />
              <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-red-500 animate-pulse" />

              <div className="flex items-center gap-2 text-red-500 text-[10px] font-black uppercase tracking-widest border-b border-red-950 pb-2 mb-3">
                <ShieldAlert className="w-4 h-4 animate-bounce" />
                CRITICAL MISSION ADVISORY SPECIAL DIRECTIVE
              </div>

              <h3 className="text-xs font-black text-white uppercase tracking-tight leading-snug">
                {state.activeStoryEvent.title}
              </h3>
              
              <p className="text-[9.5px] text-cyan-100/90 leading-relaxed mt-2.5 mb-4 border-l border-cyan-500/30 pl-2">
                {state.activeStoryEvent.description}
              </p>

              <div className="text-[7.5px] text-cyan-500 font-bold tracking-wider uppercase mb-1.5 pl-1 select-none">
                SELECT OPERATIVE PLAN:
              </div>

              <div className="space-y-1.5">
                {state.activeStoryEvent.choices.map((choice, idx) => (
                  <button 
                    key={idx}
                    onClick={() => handleStoryChoiceSelect(choice, idx)}
                    className="w-full text-left p-3 bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-cyan-400 text-[9.5px] rounded-xs cursor-pointer text-white font-semibold transition group flex justify-between items-center"
                  >
                    <span className="flex-1 mr-2">{choice.label}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-cyan-500 group-hover:translate-x-0.5 transition shrink-0" />
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. PERSISTENT MULTIPLE SAVES SLOTS DRAWER OVERLAY */}
      <AnimatePresence>
        {isSavesOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/90 z-40 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="relative max-w-xl w-full bg-slate-900 border-2 border-cyan-500/50 rounded-xs p-6 shadow-[0_0_50px_rgba(6,182,212,0.15)] max-h-[90vh] flex flex-col"
            >
              {/* Corner tech details */}
              <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-cyan-500" />
              <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-cyan-500" />
              <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-cyan-500" />
              <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyan-500" />

              <div className="flex justify-between items-center border-b border-cyan-900/50 pb-3">
                <h2 className="text-sm font-black tracking-widest text-white uppercase flex items-center gap-1.5">
                  <FolderOpen className="w-4 h-4 text-cyan-400" />
                  Telemetry Flight Registry Slots
                </h2>
                <button 
                  onClick={() => setIsSavesOpen(false)}
                  className="text-xs bg-cyan-950 border border-cyan-800 hover:bg-cyan-900 px-2 py-1 text-cyan-400 font-bold transition rounded-xs cursor-pointer uppercase"
                >
                  Close [X]
                </button>
              </div>

              {/* SAVE CURRENT STATE block */}
              <div className="my-4 bg-slate-950 p-3 border border-cyan-900/40 rounded-xs flex flex-col gap-2 shrink-0">
                <h3 className="text-[10px] text-cyan-400 font-bold tracking-widest uppercase">
                  Clone active flight stats into telemetry chest
                </h3>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={saveSlotName} 
                    onChange={e => setSaveSlotName(e.target.value)} 
                    placeholder="Enter dynamic save description (e.g. Apollo Orbit)"
                    className="flex-1 bg-slate-900 border border-cyan-900/40 p-2 text-xs text-white uppercase rounded-xs focus:outline-none focus:border-cyan-400"
                  />
                  <div className="flex gap-1.5">
                    <button 
                      onClick={() => handleSaveToSlot("slot_1", saveSlotName)} 
                      className="px-3 bg-cyan-950 border border-cyan-500/40 hover:bg-cyan-500 hover:text-slate-950 text-cyan-400 text-[10px] font-bold rounded-xs transition cursor-pointer flex items-center gap-1 uppercase"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Save slot #1
                    </button>
                    <button 
                      onClick={() => handleSaveToSlot(`slot_${Date.now()}`, saveSlotName)} 
                      className="px-3 bg-cyan-950 border border-cyan-500/40 hover:bg-cyan-500 hover:text-slate-950 text-cyan-400 text-[10px] font-bold rounded-xs transition cursor-pointer flex items-center gap-1 uppercase"
                    >
                      <Save className="w-3.5 h-3.5" />
                      NEW SLOT
                    </button>
                  </div>
                </div>
              </div>

              {/* SAVES DIRECTORY LIST */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-1 scroller-no-bar">
                <h3 className="text-[10px] text-cyan-500 uppercase font-bold tracking-wider mb-2">Registered telemetry logs directory</h3>
                
                {saveSlots.map((slot) => {
                  const isActive = currentSlotId === slot.slotId;
                  return (
                    <div 
                      key={slot.slotId} 
                      className={`p-3 bg-slate-950 border rounded-xs transition-all flex items-center justify-between ${
                        isActive ? "border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.2)] bg-cyan-950/10" : "border-cyan-900/25 hover:border-cyan-800"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white uppercase tracking-tight font-sans">
                            {slot.name}
                          </span>
                          {isActive && (
                            <span className="text-[8px] bg-cyan-500 text-slate-950 px-1 py-0.2 rounded-xs font-bold">
                              ACTIVE TARGET
                            </span>
                          )}
                        </div>
                        <div className="text-[8.5px] text-cyan-500/60 mt-1 uppercase">
                          M_DAY: Sol {slot.day} // Phase: <span className="text-orange-400">{slot.phaseName}</span> // Recorded: {slot.timestamp}
                        </div>
                      </div>

                      <div className="flex gap-1.5 shrink-0">
                        <button 
                          onClick={() => handleLoadSlot(slot.slotId)}
                          className="px-2.5 py-1.5 bg-cyan-950 hover:bg-cyan-900 border border-cyan-800 text-cyan-400 text-[9px] font-bold rounded-xs transition cursor-pointer uppercase flex items-center gap-1"
                        >
                          <Star className="w-2.5 h-2.5" />
                          Resume
                        </button>
                        <button 
                          onClick={() => handleDeleteSlot(slot.slotId)}
                          disabled={slot.slotId === "slot_1"}
                          className="px-1.5 py-1.5 bg-red-950/20 hover:bg-red-900/20 border border-red-950 text-red-500 text-[9px] font-bold rounded-xs transition cursor-pointer disabled:opacity-20 uppercase"
                        >
                          Erase
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-cyan-900/30 flex justify-between shrink-0">
                <button 
                  onClick={handleStartFreshCampaign}
                  className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-[10px] font-bold tracking-wider rounded-xs cursor-pointer transition uppercase flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: "12s" }} />
                  Start Brand New Campaign
                </button>
                <div className="text-[8.5px] text-cyan-600 uppercase flex items-center">
                  VOY_FS ENGINE // MULTI SLOT LOAD ENABLEDED
                </div>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. PREMIUM NASA CAMPAIGN RESULTS STATUS CARD OVERLAY (COMPLETED EXCURSION/LOSS OVERLAYS) */}
      <AnimatePresence>
        {state.isMissionComplete && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-slate-950/95 z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.92, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: "spring", damping: 20 }}
              className="relative max-w-lg w-full bg-slate-900 border-2 border-cyan-500 rounded-sm p-6 md:p-8 shadow-[0_0_80px_rgba(6,182,212,0.25)] flex flex-col my-auto"
            >
              {/* Corner tech details */}
              <div className="absolute top-0 left-0 w-3.5 h-3.5 border-t-2 border-l-2 border-cyan-500" />
              <div className="absolute top-0 right-0 w-3.5 h-3.5 border-t-2 border-r-2 border-cyan-500" />
              <div className="absolute bottom-0 left-0 w-3.5 h-3.5 border-b-2 border-l-2 border-cyan-500" />
              <div className="absolute bottom-0 right-0 w-3.5 h-3.5 border-b-2 border-r-2 border-cyan-500" />

              <div className="text-center">
                <h1 className="text-lg md:text-xl font-black tracking-widest text-white uppercase flex items-center justify-center gap-2 mb-2">
                  <Award className="w-6 h-6 text-orange-400 animate-bounce" />
                  MISSION OPERATIONS REPORT
                </h1>

                {/* Performance Evaluation Core Grade Badge */}
                <div className="my-5 inline-block relative py-2 px-6 bg-slate-950 border border-cyan-800/40 rounded-sm">
                  <div className="text-[8px] text-cyan-500/60 uppercase tracking-widest">Composite Performance Grade</div>
                  <div className="text-5xl font-black text-rose-500 pl-0 font-sans tracking-wide mt-1 animate-pulse">
                    {report.grade}
                  </div>
                  <div className="text-[9px] text-cyan-300 font-bold uppercase mt-1">
                    Score Evaluation Index: {report.composite} / 100
                  </div>
                </div>

                <p className="text-xs text-cyan-200/80 leading-normal uppercase max-w-sm mx-auto mb-6">
                  {state.endingType === "perfect" 
                    ? `“NOVA DECLARES: COGNITIVE OVERDRAW SUCCESS. ALL 4 CREW RETURNED, WATER CORES MATRIX SECURED. UNPRECEDENTED HISTORIC ACHIEVEMENT.”`
                    : state.endingType === "scientific_triumph"
                    ? `“SCIENTIFIC APOTHEOSIS COMPLETE. DEEP BIOSIGNATURE EXTRACTIONS LOGGED UNDER HIGH DIVERSIFIED SPECIMENS.”`
                    : state.endingType === "barely_alive"
                    ? `“SURVIVAL THRESHOLDS SURVIVED. RE-ENTRY COMPLETED WITH MINIMAL ROSTER SURVIVABILITY RATINGS.”`
                    : `“FLIGHT ABORTED. THE SPACE VOID DEMANDED ULTIMATE COMPRESSIONS. SIMULATOR LOCK PREVENTS PROGRESS.”`
                  }
                </p>
              </div>

              {/* Categorical details list scores */}
              <div className="bg-slate-950 p-4 border border-cyan-900/45 rounded-xs space-y-3 mb-6">
                
                {/* Score section 1: Survival */}
                <div>
                  <div className="flex justify-between text-[9px] font-bold uppercase">
                    <span className="text-cyan-400">SURVIVAL METRIC</span>
                    <span className="text-white">{report.survivalScore} / 100 XP</span>
                  </div>
                  <div className="h-1 bg-slate-900 mt-1 rounded-sm overflow-hidden">
                    <div className="h-full bg-cyan-400" style={{ width: `${report.survivalScore}%` }} />
                  </div>
                  <p className="text-[8px] text-zinc-500 mt-0.5 uppercase">
                    Safeguarded {report.survivedCount} out of 4 crew members during planetary touchdown sequences.
                  </p>
                </div>

                {/* Score section 2: Science */}
                <div>
                  <div className="flex justify-between text-[9px] font-bold uppercase">
                    <span className="text-cyan-400">RESEARCH SCIENCE SUCCESS</span>
                    <span className="text-white">{state.sciencePoints} / {state.objective.scienceRequired} XP</span>
                  </div>
                  <div className="h-1 bg-slate-900 mt-1 rounded-sm overflow-hidden">
                    <div className="h-full bg-orange-400" style={{ width: `${Math.min(100, (state.sciencePoints / state.objective.scienceRequired) * 100)}%` }} />
                  </div>
                  <p className="text-[8px] text-zinc-500 mt-0.5 uppercase">
                    Analyzed sub-stratum zones capturing core sediment astrobiology organic records.
                  </p>
                </div>

                {/* Score section 3: Core Resources */}
                <div>
                  <div className="flex justify-between text-[9px] font-bold uppercase">
                    <span className="text-cyan-400">SUPPLIES PRESERVED</span>
                    <span className="text-white">{report.resourceScore} / 100 XP</span>
                  </div>
                  <div className="h-1 bg-slate-900 mt-1 rounded-sm overflow-hidden">
                    <div className="h-full bg-emerald-400" style={{ width: `${report.resourceScore}%` }} />
                  </div>
                  <p className="text-[8px] text-zinc-500 mt-0.5 uppercase">
                    Preserved O2 at {state.oxygen}% and Propellant fuel at {state.fuel}% upon exploration entry.
                  </p>
                </div>

              </div>

              {/* Reset simulator buttons */}
              <div className="flex flex-col gap-2 font-mono">
                <button 
                  onClick={() => handleQuickCommand("reset mission")}
                  className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold tracking-widest text-xs rounded-xs cursor-pointer transition uppercase"
                >
                  &gt; ENGAGE REBOOT SEQUENCE DIRECTIVE
                </button>
                <div className="text-[8px] text-center text-cyan-600 uppercase">
                  SIMULATION TERMINATED // FLIGHT ARCHIVE SUCCESSFUL
                </div>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. HUD FOOTER STATUS BAR */}
      <footer className="h-6 bg-cyan-900 text-slate-950 px-4 flex items-center justify-between text-[8px] md:text-[9.5px] font-bold uppercase shrink-0 select-none z-10">
        <div className="flex gap-4 md:gap-6">
          <span>A-CPU: 22%</span>
          <span>MEMORY BUFFER: NOMINAL</span>
          <span className="hidden sm:inline">OBJECTIVE MET: {state.sciencePoints >= state.objective.scienceRequired ? "YES // COMPLETE" : "INSUFFICIENT DATA"}</span>
          <span>ATMOSPHERE INTEGRITY: {state.oxygen > 40 ? "GREEN" : "CRITICAL WARNING"}</span>
        </div>
        <div className="flex gap-4">
          <span className="hidden sm:inline">LAT: 12.19°N // LONG: 77.52°E</span>
          <span className="animate-pulse">● SECURE SYNC LINK ENCRYPTED</span>
        </div>
      </footer>

    </div>
  );
}
