import { motion } from "motion/react";
import { Terminal, Database } from "lucide-react";
import { MissionState, MissionLogEntry } from "../types";

interface MissionLogProps {
  logs: MissionLogEntry[];
}

export default function MissionLog({ logs }: MissionLogProps) {
  // Styles for log categories matching High Density
  const getLogStyles = (type: MissionLogEntry["type"]) => {
    switch (type) {
      case "success":
        return {
          bg: "bg-cyan-950/20 border-cyan-900/20",
          indicator: "bg-cyan-400 shadow-[0_0_6px_rgba(6,182,212,0.6)]",
          text: "text-cyan-400"
        };
      case "warning":
        return {
          bg: "bg-orange-950/20 border-orange-500/20",
          indicator: "bg-orange-500 shadow-[0_0_6px_rgba(249,115,22,0.6)]",
          text: "text-orange-400"
        };
      case "danger":
        return {
          bg: "bg-red-950/30 border-red-500/30",
          indicator: "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.7)] animate-pulse",
          text: "text-red-400"
        };
      case "info":
      default:
        return {
          bg: "bg-slate-950/45 border-cyan-900/10",
          indicator: "bg-cyan-600 shadow-[0_0_4px_rgba(8,145,178,0.3)]",
          text: "text-cyan-300"
        };
    }
  };

  return (
    <div id="mission-log" className="bg-slate-900/60 border border-cyan-900/30 p-3 rounded-sm flex flex-col h-48 relative overflow-hidden font-mono">
      
      {/* File Header Details */}
      <div className="flex items-center justify-between border-b border-cyan-900/50 pb-2 mb-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <Terminal className="w-3 h-3 text-cyan-400 animate-pulse" />
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
            SYSTEMS LOG
          </h3>
        </div>
        <div className="flex items-center gap-1 text-[8px] text-cyan-600">
          <Database className="w-2.5 h-2.5" />
          RECS: {logs.length}
        </div>
      </div>

      {/* Log Feed Scrolling Box */}
      <div className="flex-1 overflow-y-auto pr-0.5 space-y-1 text-[9px] scroller-no-bar">
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-cyan-700 text-center uppercase tracking-wider">
            <span>[LOGGER SYSTEM STANDBY]</span>
            <span className="text-[7.5px] mt-0.5">Telemetry stream offline</span>
          </div>
        ) : (
          logs.map((log) => {
            const styles = getLogStyles(log.type);
            return (
              <motion.div 
                key={log.id}
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                className={`border p-1.5 rounded-sm flex items-center justify-between gap-2 leading-tight ${styles.bg}`}
              >
                <div className="flex items-center gap-1.5 truncate">
                  {/* Glowing core state dot */}
                  <span className={`w-1 h-1 rounded-full shrink-0 ${styles.indicator}`} />
                  
                  {/* Mission progress and log text */}
                  <div className="flex items-center gap-1 truncate text-cyan-200/80">
                    <span className="text-[8px] text-orange-400 font-bold shrink-0">
                      [{log.timestamp}]
                    </span>
                    <span className="text-cyan-600 text-[8px] font-semibold shrink-0 uppercase">
                      {log.phaseName}
                    </span>
                    <span className="truncate">
                      {log.message}
                    </span>
                  </div>
                </div>

                {/* Day marker */}
                <span className="text-cyan-500/50 text-[7.5px] font-bold shrink-0 select-none">
                  DAY {log.day}
                </span>

              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
