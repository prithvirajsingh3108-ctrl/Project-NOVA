import { Award, Star, Trophy, Users, Shield, Rocket } from "lucide-react";

interface LeaderboardPanelProps {
  playerScienceScore: number;
  missionType: string;
  difficulty: string;
}

export default function LeaderboardPanel({ playerScienceScore, missionType, difficulty }: LeaderboardPanelProps) {
  
  // High quality list of challenging mock competitor commanders
  const leaderboardEntries = [
    { rank: 1, name: "Commander Elena Rostova", mission: "Lunar Shackleton Deep Well", score: 235, difficulty: "Extreme", active: false, badge: "🥇 GOLD MEDAL" },
    { rank: 2, name: "Commander Jonah Reynolds", mission: "16-Psyche Heavy Intercept", score: 195, difficulty: "Extreme", active: false, badge: "🥈 SILVER MEDAL" },
    { rank: 3, name: "Commander Sarah Vance", mission: "Hadrian Basalt Ridge Mars Colony", score: 170, difficulty: "Hard", active: false, badge: "🥉 BRONZE MEDAL" },
    { rank: 4, name: "Commander Mark Watney", mission: "Ares III Outpost Survival", score: 155, difficulty: "Extreme", active: false, badge: "🎖️ VALOR STRAP" },
    // Inject active player here dynamically!
    { rank: 5, name: "COMMANDER [PLAYER: YOU]", mission: `${missionType} Campaign`, score: playerScienceScore, difficulty: difficulty, active: true, badge: "🛰️ CURRENT TASK" },
    { rank: 6, name: "Commander Vance Miller", mission: "Titan Organic Methane Survey", score: 110, difficulty: "Standard", active: false, badge: "🎖️ SERVICE BADGE" },
    { rank: 7, name: "Commander Samantha Crisp", mission: "Artemis III Polar Station", score: 95, difficulty: "Standard", active: false, badge: "🎖️ SERVICE BADGE" }
  ];

  // Sort them dynamically by score to arrange the rankings based on player's performance!
  const sortedLeaderboard = [...leaderboardEntries].sort((a, b) => b.score - a.score);
  
  // Re-assign ranks dynamically after sorting
  const rankedLeaderboard = sortedLeaderboard.map((entry, index) => ({
    ...entry,
    rank: index + 1
  }));

  return (
    <div className="w-full h-full flex flex-col gap-4 overflow-y-auto pr-1 scroller-no-bar font-mono select-none" id="global-leaderboard">
      
      {/* GLOBAL TELEMETRY STATUS HUD LINE */}
      <div className="flex justify-between items-center bg-cyan-950/20 border border-cyan-900/30 p-2.5 rounded-xs shrink-0 select-none">
        <div className="flex items-center gap-2 text-[9px] text-cyan-400 font-bold uppercase">
          <Trophy className="w-3.5 h-3.5 text-yellow-400 animate-pulse" />
          COMM_NET SYNCHRONIZED GLOBAL LEADERBOARD // CH-NASA-LEAGUE
        </div>
        <span className="text-[7.5px] text-cyan-500 font-bold">SOL_INDEX: SYNC</span>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-3.5 items-stretch min-h-0">
        
        {/* LEFT COLUMN: GLOBAL LEADERBOARD STATS TABLE (COL-SPAN-8) */}
        <div className="col-span-1 md:col-span-8 bg-slate-950/40 p-3 border border-cyan-900/30 rounded-xs flex flex-col">
          <div className="border-b border-cyan-900/20 pb-1.5 mb-2.5 flex justify-between text-[7px] text-cyan-500 hover:text-white uppercase font-bold select-none">
            <span className="w-8 text-center">RANK</span>
            <span className="flex-1">FLIGHT COMMANDER NAME</span>
            <span className="w-[140px] hidden sm:block">MISSION EXCURSION SECTOR</span>
            <span className="w-16 text-center">DIFFICULT</span>
            <span className="w-16 text-right">XP ENG</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 scroller-no-bar">
            {rankedLeaderboard.map((item) => (
              <div 
                key={item.rank}
                className={`flex justify-between items-center py-2.5 px-3 border text-[9.5px] rounded-xs font-mono transition-all duration-300 ${
                  item.active 
                    ? "border-cyan-400 bg-cyan-950/30 text-white shadow-[0_0_12px_rgba(6,182,212,0.15)] font-bold font-sans" 
                    : "border-cyan-900/20 bg-slate-950 hover:bg-slate-900/80 text-cyan-400"
                }`}
              >
                {/* Ranking block */}
                <span className={`w-8 text-center font-bold font-sans ${
                  item.rank === 1 ? "text-yellow-400 font-extrabold" : item.rank === 2 ? "text-slate-300" : item.rank === 3 ? "text-amber-500" : "text-cyan-600/70"
                }`}>
                  #{item.rank}
                </span>

                {/* Name */}
                <span className="flex-1 font-bold truncate pl-2">
                  {item.name}
                  {item.active && <span className="text-[7px] text-cyan-300 ml-1.5 animate-pulse select-none">(YOU)</span>}
                </span>

                {/* Sector location */}
                <span className="w-[140px] hidden sm:block truncate opacity-80 text-[8.5px] uppercase">
                  {item.mission}
                </span>

                {/* Difficulty level */}
                <span className={`w-16 text-center text-[7.5px] font-black uppercase text-white px-1 py-0.2 rounded-xs bg-black/40 ${
                  item.difficulty === "Extreme" ? "text-red-400" : item.difficulty === "Hard" ? "text-orange-400" : "text-green-400"
                }`}>
                  {item.difficulty}
                </span>

                {/* XP Score */}
                <span className={`w-16 text-right font-extrabold ${item.active ? "text-cyan-400" : "text-white"}`}>
                  {item.score} XP
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: MEDAL CASES & ACHIEVEMENTS CHEST (COL-SPAN-4) */}
        <div className="col-span-1 md:col-span-4 bg-slate-950/40 p-3 border border-cyan-900/30 rounded-xs flex flex-col justify-between">
          <div>
            <div className="border-b border-cyan-900/30 pb-2 mb-3.5 flex items-center gap-1.5 font-bold text-[9px] uppercase text-white select-none">
              <Users className="w-3.5 h-3.5 text-cyan-400" />
              FLIGHT OFFICE COGNITIVE CHEST
            </div>
            
            <p className="text-[8px] text-cyan-500 leading-relaxed mb-4 uppercase">
              Secure medals by accumulating high science yields. Rank higher to lock down prestigious NASA flight commissions!
            </p>

            {/* Simulated target checklist */}
            <div className="space-y-2 select-none">
              <div className="p-2.5 bg-slate-950 border border-cyan-900/30 rounded-xs flex gap-2 items-center text-[8.5px] uppercase">
                <Shield className="w-5 h-5 text-yellow-400 shrink-0" />
                <div>
                  <h4 className="font-bold text-white leading-tight">SELENE MARGIN // GOLD</h4>
                  <p className="text-[7.5px] text-cyan-500 mt-0.5 font-semibold">Requirement: 200+ XP</p>
                </div>
              </div>
              <div className="p-2.5 bg-slate-950 border border-cyan-900/30 rounded-xs flex gap-2 items-center text-[8.5px] uppercase">
                <Rocket className="w-5 h-5 text-purple-400 shrink-0" />
                <div>
                  <h4 className="font-bold text-white leading-tight">ORBITAL APEX // SILVER</h4>
                  <p className="text-[7.5px] text-cyan-500 mt-0.5 font-semibold">Requirement: 140+ XP</p>
                </div>
              </div>
              <div className="p-2.5 bg-slate-950 border border-cyan-900/30 rounded-xs flex gap-2 items-center text-[8.5px] uppercase">
                <Star className="w-5 h-5 text-blue-400 shrink-0" />
                <div>
                  <h4 className="font-bold text-white leading-tight">CADET CORPS // BRONZE</h4>
                  <p className="text-[7.5px] text-cyan-500 mt-0.5 font-semibold">Requirement: 90+ XP</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-950/70 p-2 border border-cyan-900/40 text-[7px] leading-relaxed text-cyan-600 font-mono mt-3 text-center uppercase select-none">
            📡 Communications with NASA Houston flight registry intact. Updated Sol stats automatically cached.
          </div>
        </div>

      </div>

    </div>
  );
}
