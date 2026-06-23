import React, { useState, useRef, useEffect } from "react";
import { Send, Terminal, Orbit, Sparkles } from "lucide-react";
import { ChatMessage, MissionState } from "../types";
import { MISSION_PHASES } from "../data/missionPhases";
import { EMERGENCY_EVENTS } from "../data/emergencyEvents";

interface ChatPanelProps {
  chatHistory: ChatMessage[];
  state: MissionState;
  onSendCommand: (cmdText: string) => void;
  isNovaTyping?: boolean;
}

export default function ChatPanel({ chatHistory, state, onSendCommand, isNovaTyping }: ChatPanelProps) {
  const [inputValue, setInputValue] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const currentPhase = MISSION_PHASES.find(p => p.id === state.currentPhaseId) || MISSION_PHASES[0];
  const activeEmergency = EMERGENCY_EVENTS.find(e => e.id === state.activeEmergencyId);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    onSendCommand(inputValue);
    setInputValue("");
  };

  // Click suggestions triggers directly
  const handleSuggestionClick = (cmd: string) => {
    onSendCommand(cmd);
  };

  // Formulate suggestion options based on state
  const getSuggestedCommands = (): string[] => {
    if (state.activeEmergencyId && activeEmergency) {
      return [activeEmergency.remedyCommand, "scan systems", "status"];
    }
    
    switch (state.currentPhaseId) {
      case "pre-launch":
        return ["launch", "help"];
      case "rocket-launch":
      case "earth-orbit":
      case "mars-transfer":
      case "mars-orbit":
        return ["continue", "scan systems", "status"];
      case "mars-landing":
        return ["land", "status"];
      case "surface-mission":
        return ["explore", "status"];
      case "mission-complete":
        return ["reset mission"];
      default:
        return ["help", "status"];
    }
  };

  const suggestions = getSuggestedCommands();

  return (
    <div id="chat-panel" className="bg-slate-900/60 border border-cyan-900/30 p-0 rounded-sm flex flex-col h-[400px] md:h-[480px] overflow-hidden font-mono select-none">
      
      {/* HUD Header Bar */}
      <div className="bg-cyan-900/20 p-3 border-b border-cyan-900/30 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
          <h2 className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-1.5">
            NOVA AI CORE
            <span className="text-[7.5px] border border-cyan-500/35 px-1 py-0.5 text-cyan-400 font-light">
              ONLINE
            </span>
          </h2>
        </div>
        <span className="text-[8.5px] text-cyan-500/60 font-semibold tracking-tighter">
          PORT // C-CHAN
        </span>
      </div>

      {/* Messages Scrolling Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-3 space-y-3 bg-slate-950/20 scroller-no-bar"
      >
        {chatHistory.map((msg) => {
          if (msg.sender === "system") {
            return (
              <div key={msg.id} className="space-y-1">
                <div className="bg-orange-950/20 p-2 border border-orange-500/20 rounded-sm text-orange-400 text-[10px] leading-relaxed italic">
                  SYSTEM RESPONSE: {msg.text}
                </div>
              </div>
            );
          }

          const isCommander = msg.sender === "commander";
          
          // Get specific visual HUD tags and colors per agent
          const getSenderDetails = (sender: string) => {
            switch (sender) {
              case "commander":
                return {
                  title: "PILOT COMMANDER OP-DIRECTIVE",
                  color: "text-white/70",
                  border: "border-r-2 border-white/50",
                  bg: "bg-slate-800/40 rounded-l-sm",
                  align: "text-right"
                };
              case "Mission Commander":
                return {
                  title: "MSN CDR // JONAH VANCE",
                  color: "text-amber-400",
                  border: "border-l-2 border-amber-500",
                  bg: "bg-amber-950/20 rounded-r-sm",
                  align: "text-left"
                };
              case "Flight Engineer":
                return {
                  title: "EV ENGR // ELENA ROSTOVA",
                  color: "text-blue-400",
                  border: "border-l-2 border-blue-500",
                  bg: "bg-blue-950/20 rounded-r-sm",
                  align: "text-left"
                };
              case "Medical Officer":
                return {
                  title: "MD OFR // DR. KI-JANA MWANGI",
                  color: "text-emerald-400",
                  border: "border-l-2 border-emerald-500",
                  bg: "bg-emerald-950/20 rounded-r-sm",
                  align: "text-left"
                };
              case "Scientist":
                return {
                  title: "SCI OFR // DR. SARAH VANCE",
                  color: "text-purple-400",
                  border: "border-l-2 border-purple-500",
                  bg: "bg-purple-950/20 rounded-r-sm",
                  align: "text-left"
                };
              case "Navigation Officer":
                return {
                  title: "NAV OFR // AIDEN THORNE",
                  color: "text-rose-400",
                  border: "border-l-2 border-rose-500",
                  bg: "bg-rose-950/20 rounded-r-sm",
                  align: "text-left"
                };
              default:
                return {
                  title: sender.toUpperCase() || "NOVA CORE SYSTEMS",
                  color: "text-cyan-400",
                  border: "border-l-2 border-cyan-500",
                  bg: "bg-cyan-950/40 rounded-r-sm",
                  align: "text-left"
                };
            }
          };

          const sDetails = getSenderDetails(msg.sender);

          return (
            <div 
              key={msg.id}
              className={`space-y-1 ${sDetails.align === "text-right" ? "text-right" : "text-left"}`}
            >
              {/* Sender label and time */}
              <div className={`flex items-center gap-1 font-mono text-[8px] justify-start ${sDetails.align === "text-right" ? "justify-end" : "justify-start"}`}>
                <span className={`tracking-widest font-black uppercase ${sDetails.color}`}>
                  {sDetails.title}
                </span>
                <span className="text-[7px] text-cyan-500 opacity-40">• {msg.timestamp}</span>
              </div>

              {/* Message frame */}
              <div 
                className={`
                  p-2 text-[10.5px] leading-relaxed text-cyan-100 rounded-sm inline-block max-w-[90%] text-left
                  ${sDetails.border} ${sDetails.bg}
                `}
                style={{
                  whiteSpace: "pre-line" // Renders formatting cleanly
                }}
              >
                {msg.text}
              </div>
            </div>
          );
        })}

        {isNovaTyping && (
          <div className="space-y-1 select-none text-left animate-pulse">
            <div className="flex items-center gap-1 font-mono text-[8.5px] text-cyan-500 tracking-tighter">
              <span className="uppercase tracking-widest font-black text-cyan-400">NOVA COGNITIVE COMMAND</span>
              <span>• TRANSMITTING DATA STREAM</span>
            </div>
            <div className="p-2.5 bg-cyan-900/10 border border-cyan-800/10 rounded-xs text-[10px] text-cyan-400 font-semibold tracking-wide flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping shrink-0" />
              NOVA mainframe processing orbital flight parameters...
            </div>
          </div>
        )}
      </div>

      {/* Suggested Command Terminal Overlay */}
      <div className="p-1 px-2.5 bg-black/20 border-t border-cyan-900/30 shrink-0 select-none">
        <div className="flex items-center gap-1.5 overflow-x-auto scroller-no-bar py-0.5">
          <span className="text-[8px] text-cyan-600/70 uppercase tracking-widest shrink-0">
            SUGGESTED COMMANDS:
          </span>
          {suggestions.map((cmd) => (
            <button
              key={cmd}
              onClick={() => handleSuggestionClick(cmd)}
              className="text-[8.5px] font-bold px-2 py-0.5 bg-cyan-950/30 hover:bg-cyan-900/30 border border-cyan-900/40 hover:border-cyan-400 text-cyan-400 hover:text-white rounded-xs cursor-pointer transition-all shrink-0 uppercase"
            >
              &gt; {cmd}
            </button>
          ))}
        </div>
      </div>

      {/* Input Formulation Form */}
      <form 
        onSubmit={handleSubmit}
        className="p-2 bg-black/40 border-t border-cyan-900/30 shrink-0 relative"
      >
        <div className="relative flex items-center">
          <span className="absolute left-2.5 text-cyan-500 text-[10px] select-none">&gt;</span>
          
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={state.activeEmergencyId ? "Emergency countermeasure input required..." : "ENTER SIMULATION COMMAND..."}
            className="w-full bg-slate-950 border border-cyan-900/50 pl-6 pr-10 py-1.5 rounded-xs text-[10.5px] leading-normal font-mono text-white focus:outline-none focus:border-cyan-400 placeholder:opacity-30 tracking-wider uppercase"
          />

          <button
            type="submit"
            className="absolute right-2 p-1 text-cyan-500 hover:text-white cursor-pointer transition"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
}
