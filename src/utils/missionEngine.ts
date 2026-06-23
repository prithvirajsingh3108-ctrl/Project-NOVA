import { MissionState, ChatMessage, MissionLogEntry, Astronaut, MissionObjective, MissionNotification } from "../types";
import { MISSION_PHASES, MissionPhase } from "../data/missionPhases";
import { EMERGENCY_EVENTS, EmergencyEvent } from "../data/emergencyEvents";
import { ParsedCommand } from "./commandParser";
import { saveMissionState, saveGlobalAchievement } from "./storage";

// Unique ID Generator
const generateId = (): string => Math.random().toString(36).substring(2, 11);

// Standard Time Clock Split
const getTimestamp = (): string => {
  const now = new Date();
  return now.toTimeString().split(" ")[0];
};

// Available Mission Objectives
export const OBJECTIVES_POOL: MissionObjective[] = [
  {
    title: "Subsurface Cryo-Aquifer Mapping",
    description: "Drill for liquid brine aquifers in Jezero Crater to supply fuel synthesis for future return flight.",
    difficulty: "Standard",
    scienceRequired: 100,
    bonusGoal: "Secure crew morale > 75% for optimal boring rig stabilization."
  },
  {
    title: "Fossilized Microbial Excavation",
    description: "Extract core sediment fossils from the clay mounds of the Jezero ancient river delta.",
    difficulty: "Hard",
    scienceRequired: 150,
    bonusGoal: "Maintain Scientist's stress < 40% to preserve sterile microscopy logs."
  },
  {
    title: "High-Frequency Seismic Alignment",
    description: "Plant heavy broadband seismometers near volcanic tectonic fractures is critical.",
    difficulty: "Extreme",
    scienceRequired: 200,
    bonusGoal: "Ensure Engineer survivability to secure accurate core calibrations."
  },
  {
    title: "Orbital Deep-Laser Comms Chain",
    description: "Deploy a constellation of micro-satellites around Mars apogee to route data past solar storms.",
    difficulty: "Standard",
    scienceRequired: 80,
    bonusGoal: "Optimize fuel propellant to maintain > 45% upon orbit insertion."
  }
];

// Curated pool of astronauts
export const generateCrew = (): Astronaut[] => [
  {
    name: "Alex Reynolds",
    role: "Commander",
    health: 100,
    stress: 12,
    morale: 95,
    fatigue: 10,
    specialty: "Guidance & Pilotage",
    trait: "Resolute",
    descriptor: "Keeps team morale high. Reduces global stress accumulation.",
    status: "Active"
  },
  {
    name: "Elena Rostova",
    role: "Engineer",
    health: 100,
    stress: 15,
    morale: 90,
    fatigue: 15,
    specialty: "Reactor Cryogenics",
    trait: "Methodical",
    descriptor: "Repairs consume 15% less fuel. Keeps ship integrity stable.",
    status: "Active"
  },
  {
    name: "Dr. Ki-Jana Mwangi",
    role: "Scientist",
    health: 100,
    stress: 18,
    morale: 88,
    fatigue: 12,
    specialty: "Sedimentary Astrobiology",
    trait: "Inquisitive",
    descriptor: "Doubles research science obtained from environmental anomalies.",
    status: "Active"
  },
  {
    name: "Dr. Sarah Vance",
    role: "Medical Officer",
    health: 100,
    stress: 10,
    morale: 92,
    fatigue:  8,
    specialty: "Micro-Gravity Trauma",
    trait: "Calculated",
    descriptor: "Regulates bio-vitals. Accelerates crew health regeneration during transit.",
    status: "Active"
  },
  {
    name: "Aiden Thorne",
    role: "Navigation Officer",
    health: 100,
    stress: 14,
    morale: 91,
    fatigue: 11,
    specialty: "Slingshot Mechanics",
    trait: "Analytical",
    descriptor: "Minimizes delta-v drift costs and maps outer atmospheric entries.",
    status: "Active"
  }
];

// Fresh simulation setup with random parameters
export const generateFreshMissionState = (): MissionState => {
  const objective = OBJECTIVES_POOL[Math.floor(Math.random() * OBJECTIVES_POOL.length)];
  const crew = generateCrew();
  
  return {
    missionDay: 1,
    currentPhaseId: "pre-launch",
    oxygen: 100,
    fuel: 100,
    crewHealth: 100,
    distanceToMars: 225300000,
    riskLevel: 5,
    activeEmergencyId: null,
    missionLog: [],
    chatHistory: [],
    isMissionComplete: false,
    isStarted: false,
    
    objective,
    crew,
    sciencePoints: 0,
    emergenciesResolved: 0,
    notifications: [],
    achievements: [],
    endingType: null,
    totalScienceGoalMet: false,

    missionType: "Mars Colony",
    discoveries: [],
    activeStoryEvent: null,
    selectedDifficulty: "Standard"
  };
};

export const DEFAULT_MISSION_STATE = generateFreshMissionState();

// Initial advisor welcome greeting
export const getNovaInitialGreeting = (state: MissionState): ChatMessage[] => [
  {
    id: generateId(),
    sender: "nova",
    text: `NOVA Operations Intelligence Online. Fully synchronized secure satellite link.\n\nGreetings, Flight Commander. Voyager is cleared for launch at Kennedy Space Center Pad 39-B.\n\n🎯 **PRIMARY MISSION OBJECTIVE:** [${state.objective.title.toUpperCase()}]\n**Description:** ${state.objective.description}\n**Science Goal:** ${state.objective.scienceRequired} research points.\n**Bonus Constraint:** ${state.objective.bonusGoal}\n\nOur specialized 4-person astronaut crew is standing by at quarters. Input **'start mission'** to establish pilot clearance levels and begin primary pre-flight synchronization.`,
    timestamp: getTimestamp()
  }
];

/**
 * Calculations for Crew daily metabolic consumption, stress drift, and health recovery
 */
export const tickCrewMetrics = (state: MissionState, elapsedDays: number): MissionState => {
  const newState = { ...state };
  
  // Identify key advisor modifiers
  const isCommanderActive = state.crew.find(c => c.role === "Commander")?.status === "Active";
  const isEngineerActive = state.crew.find(c => c.role === "Engineer")?.status === "Active";
  const isScientistActive = state.crew.find(c => c.role === "Scientist")?.status === "Active";
  const isMedicActive = state.crew.find(c => c.role === "Medical Officer")?.status === "Active";

  // Global stress rate multiplier
  let stressGrowth = 1.0;
  if (isCommanderActive) stressGrowth -= 0.2; // Commander steadies nerves
  if (state.activeEmergencyId) stressGrowth += 1.5; // active emergencies inflate stress
  if (state.oxygen < 40) stressGrowth += 2.0;

  // Compute stats for each crew member
  newState.crew = state.crew.map((ast) => {
    if (ast.status === "Incapacitated" || ast.status === "Dedeceased") {
      return ast;
    }

    const updated = { ...ast };

    // Fatigue increases over time
    updated.fatigue = Math.min(100, updated.fatigue + (elapsedDays * 1.5));
    
    // Stress drift
    const fatigueFactor = updated.fatigue > 70 ? 2 : 0.8;
    updated.stress = Math.min(100, Math.max(0, updated.stress + (elapsedDays * fatigueFactor * stressGrowth)));

    // Morale drift
    let moraleChange = -0.5 * elapsedDays;
    if (state.activeEmergencyId) moraleChange -= 3 * elapsedDays;
    if (updated.stress > 65) moraleChange -= 1.5 * elapsedDays;
    updated.morale = Math.min(100, Math.max(10, updated.morale + moraleChange));

    // Health decay from oxygen starvation, high fatigue, or stress
    let healthFactor = 0;
    if (state.oxygen < 30) healthFactor -= 5 * elapsedDays;
    if (updated.stress > 90) healthFactor -= 2 * elapsedDays;
    if (updated.fatigue > 95) healthFactor -= 1 * elapsedDays;

    // Doctor Vance's trauma medicine heals active crew
    if (isMedicActive && state.oxygen >= 70 && !state.activeEmergencyId) {
      healthFactor += 3 * elapsedDays;
    }

    updated.health = Math.min(100, Math.max(0, updated.health + healthFactor));

    if (updated.health <= 0) {
      updated.status = "Incapacitated";
      updated.health = 0;
    }

    return updated;
  });

  // Re-calculate general hull/vessel health representing aggregated crew survival
  const activeCount = newState.crew.filter(c => c.status === "Active").length;
  const healthSum = newState.crew.reduce((acc, c) => acc + c.health, 0) / 4;
  newState.crewHealth = Math.round(healthSum);

  return newState;
};

// Push an overlay notification to the animated feed
export const appendNotification = (state: MissionState, text: string, type: MissionNotification["type"]): MissionNotification[] => {
  const alert: MissionNotification = {
    id: generateId(),
    text,
    type,
    timestamp: getTimestamp()
  };
  return [alert, ...state.notifications.slice(0, 15)];
};

/**
 * Score Calculator module evaluating final performance metrics (Survival/Science/Resource)
 */
export const computeFinalScores = (state: MissionState) => {
  const survivedCount = state.crew.filter(c => c.status === "Active").length;
  
  // 1. Survival Score (Max 100)
  const survivalScore = survivedCount * 25;

  // 2. Resource Score (Max 100)
  const resourceScore = Math.round((state.oxygen + state.fuel) / 2);

  // 3. Science Score (Max 100)
  const scienceScore = Math.min(100, Math.round((state.sciencePoints / state.objective.scienceRequired) * 100));

  // 4. Crew Score (Max 100)
  const totalMorale = state.crew.reduce((sum, c) => sum + c.morale, 0) / 4;
  const totalStress = state.crew.reduce((sum, c) => sum + c.stress, 0) / 4;
  const crewScore = Math.round(Math.max(0, (totalMorale - totalStress + 100) / 2));

  // Cumulative
  const totalSaves = Math.round((survivalScore * 0.4) + (scienceScore * 0.3) + (resourceScore * 0.15) + (crewScore * 0.15));

  let grade = "F";
  if (totalSaves >= 95) grade = "S";
  else if (totalSaves >= 85) grade = "A";
  else if (totalSaves >= 70) grade = "B";
  else if (totalSaves >= 55) grade = "C";
  else if (totalSaves >= 40) grade = "D";

  return {
    survivalScore,
    resourceScore,
    scienceScore,
    crewScore,
    composite: totalSaves,
    grade,
    survivedCount
  };
};

/**
 * Main state reducer for the simulation platform.
 */
export const runMissionEngine = (
  state: MissionState,
  parsedCommand: ParsedCommand
): MissionState => {
  let newState = { ...state };
  const { command, rawInput } = parsedCommand;
  const currentPhaseIndex = MISSION_PHASES.findIndex(p => p.id === state.currentPhaseId);
  const currentPhase = MISSION_PHASES[currentPhaseIndex];

  // Helper: Append system logs
  const logMessage = (msg: string, type: MissionLogEntry["type"] = "info") => {
    const entry: MissionLogEntry = {
      id: generateId(),
      day: newState.missionDay,
      phaseName: currentPhase.name,
      message: msg,
      type,
      timestamp: getTimestamp()
    };
    newState.missionLog = [entry, ...newState.missionLog];
  };

  // Helper: Append chat dialog bubbles
  const addChat = (sender: "commander" | "nova" | "system", text: string) => {
    newState.chatHistory = [
      ...newState.chatHistory,
      {
        id: generateId(),
        sender,
        text,
        timestamp: getTimestamp()
      }
    ];
  };

  // Helper: Create animated notification popup
  const pushNotify = (text: string, type: MissionNotification["type"] = "info") => {
    newState.notifications = appendNotification(newState, text, type);
  };

  // Guard against command attempts before starting
  if (!state.isStarted && command !== "start mission" && command !== "help" && command !== "reset mission") {
    addChat("system", "SYSTEM DECK SYNC REJECTED. Interface code is locked.");
    addChat("nova", "Commander, please synchronize your local clearances first. Send **'start mission'** to engage flight authorization.");
    return newState;
  }

  // Handle Global Command: RESET MISSION
  if (command === "reset mission") {
    const refreshed = generateFreshMissionState();
    refreshed.isStarted = true;
    
    // Set landing messages
    refreshed.chatHistory = [
      {
        id: generateId(),
        sender: "system",
        text: "[NOVA DEEP CORE VIRTUAL ENVIRONMENT REBOOT COMPLETED]",
        timestamp: getTimestamp()
      },
      {
        id: generateId(),
        sender: "nova",
        text: `Command Terminal cleared. All telemetry recalibrated to Pre-Launch Sol 1.\n\n🎯 **TRANSIT TARGET OBJECTIVE:** [${refreshed.objective.title.toUpperCase()}]\n${refreshed.objective.description}\n\nOur astronauts: **Alex**, **Elena**, **Dr. Mwangi**, and **Dr. Vance** are secured in the launch cabin.\n\nSubmit **'launch'** to trigger boosters.`,
        timestamp: getTimestamp()
      }
    ];
    refreshed.missionLog = [{
      id: generateId(),
      day: 1,
      phaseName: "Pre-Launch",
      message: "NOVA Mars Flight Simulator initialized. Dynamic mission objectives populated.",
      type: "success",
      timestamp: getTimestamp()
    }];
    refreshed.notifications = [{
      id: generateId(),
      text: "Simulator Environment Reset",
      type: "success",
      timestamp: getTimestamp()
    }];
    return refreshed;
  }

  // Handle Global Command: START MISSION
  if (command === "start mission") {
    if (state.isStarted) {
      addChat("nova", `Clearance code already active. Voyager terminal is operating inside phase: ${currentPhase.name}.`);
      return newState;
    }
    newState.isStarted = true;
    logMessage("Flight Authority Synchronized. Commander cleared.", "success");
    pushNotify("Mission Control Synchronized", "success");
    addChat("commander", rawInput);
    addChat("nova", `Clearance received, Commander. High-definition telemetry channels are synchronized.\n\nStaged at Pad-39B: [${state.objective.title}].\n\nRecommended directive: Request secondary booster ignition by submitting **'launch'**.`);
    return newState;
  }

  // Register commander's transmission bubble
  addChat("commander", rawInput);

  // Check if mission has already failed permanently
  const checkFailure = state.oxygen <= 0 || state.fuel <= 0 || state.crewHealth <= 0 || state.crew.every(c => c.status !== "Active");
  if (checkFailure && (command as string) !== "reset mission") {
    addChat("system", "[CRITICAL PROTOCOL EXPIRED: LIFE SUPPORT CATASTROPHIC COLD LOCK]");
    addChat("nova", "Commander. Resources or team vitals have hit zero. Direct 'reset mission' is the only viable directive to bypass simulator safe-locks.");
    return newState;
  }

  // Handle Global Command: INSTRUCTIONS / HELP
  if (command === "help") {
    let msg = `🛰️ **NOVA SIMULATION DIRECTIVE OPERATIONS [PHASE: ${currentPhase.name.toUpperCase()}]**\n\n`;
    if (state.activeEmergencyId) {
      const emergency = EMERGENCY_EVENTS.find(e => e.id === state.activeEmergencyId);
      msg += `🚨 **ACTIVE CRISIS IN PROGRESS: [${emergency?.name.toUpperCase()}]**\n`;
      msg += `Solve this threat to proceed. Required counterbalance command: **'${emergency?.remedyCommand}'**.\n\n`;
    }
    msg += `**GLOBAL PLATFORM MOTIFS:**\n`;
    msg += `• **status**: Inquire resource budgets, trajectory miles, and crew mental stability levels.\n`;
    msg += `• **scan systems**: Diagnostic hardware sweeps. Gathers +20 research points when Scientist is Active.\n`;
    msg += `• **analyze**: Solicits NOVA Operations Intelligence to evaluate active stats, recommended course adjustments, and risks.\n`;
    msg += `• **reset mission**: Wipes active records, loads brand new random crew, objective, and restarts simulating.\n\n`;
    msg += `**ACTIVE NAVIGATION DIRECTIVE:**\n👉 **${currentPhase.instructions}**`;
    addChat("nova", msg);
    return newState;
  }

  // Handle Global Command: STATUS
  if (command === "status") {
    const activeCount = state.crew.filter(c => c.status === "Active").length;
    const statusText = `📊 **VESSEL SYSTEM TELEMETRY PROFILE // SOL ${state.missionDay}**
--------------------------------------------------
• **Mission Phase**: ${currentPhase.name}
• **Trajectory Speed**: ${currentPhase.telemetry.speed}
• **Flight Distance**: ${state.distanceToMars.toLocaleString()} KM to Target
• **Research Science Points**: ${state.sciencePoints} / ${state.objective.scienceRequired} XP
• **Active Safe-Crew count**: ${activeCount} / 4 astronauts online

**ATMOSPHERE CONSUMPTION RATE**:
• 💨 Oxygen Recirculation: **${state.oxygen}%**
• ⚡ Methane Core Fuel: **${state.fuel}%**
• 🫀 Average Team Vitals: **${state.crewHealth}%**
• 📈 Incident Hyper-risk index: **${state.riskLevel}%**

**CONSOL STATUS**: ${state.activeEmergencyId ? "⚠️ CRITICAL SYSTEM MALFUNCTION REPORTED" : "🟢 ALL FEED CHANNELS NORMAL"}`;
    
    addChat("nova", statusText);
    logMessage("Global status telemetry requested.", "info");
    pushNotify("Status Readout Synchronized", "info");
    return newState;
  }

  // Handle Global Command: SCAN SYSTEMS (Standard scanning with astrobiologist science modifiers)
  if (command === "scan systems") {
    let bonusScience = 20;
    const isScientistActive = state.crew.find(c => c.role === "Scientist")?.status === "Active";
    if (isScientistActive) {
      bonusScience += 15; // Scientist gives astrobiological scanner benefits
    }

    newState.sciencePoints += bonusScience;
    
    let report = `🔬 **DIAGNOSTIC TELEMETRY MATRIX & RESEARCH DATA**\n`;
    report += `--------------------------------------------------\n`;
    report += `• **Hull Core Lattice**: ${state.crewHealth > 80 ? "🟢 100% Solid Structure" : state.crewHealth > 45 ? "🟡 65% Superficial Thermal Erosion" : "🔴 24% Pressure Venting Plats"}\n`;
    report += `• **Fuel Pressure Valves**: Cryopumps maintaining steady ${state.fuel > 30 ? "🟢 nominal fluid pressure" : "🔴 unstable cavitation state"}\n`;
    report += `• **Cosmic Radiation Deflector**: Polarity index at ${state.activeEmergencyId === "solar-storm" ? "🔴 DE-POLARIZED" : "🟢 100% Deflection Ratio"}\n`;
    report += `• **Science Node Calibration**: Gained **+${bonusScience} Science XP** via local radiation sweep! total: **${newState.sciencePoints}/${state.objective.scienceRequired} XP**\n`;
    
    if (state.activeEmergencyId) {
      const emergency = EMERGENCY_EVENTS.find(e => e.id === state.activeEmergencyId);
      report += `\n⚠️ **ALERT REAR SENSORS SHUTDOWN BOUND:** ${emergency?.name} is draining hull assets! Type **'${emergency?.remedyCommand}'** to contain immediately.`;
    } else {
      report += `\n🟢 NOVA reports all life loops operate within NASA safe tolerances. Astro-diagnostics optimal.`;
    }

    addChat("nova", report);
    logMessage(`Diagnostics complete. Captured +${bonusScience} Science XP.`, "success");
    pushNotify(`System scan: +${bonusScience} Science`, "success");

    // Persist slots after major action
    saveMissionState(newState);
    return newState;
  }

  // Handle Global Command: ANALYZE - AI Mission Advisor Recommendation
  if (command === "analyze") {
    const isEngineerActive = state.crew.find(c => c.role === "Engineer")?.status === "Active";
    const isScientistActive = state.crew.find(c => c.role === "Scientist")?.status === "Active";
    const isMedicActive = state.crew.find(c => c.role === "Medical Officer")?.status === "Active";

    let advice = `🧠 **NOVA CORE OPERATIONS DECISION TREE REPORT**\n`;
    advice += `==================================================\n`;
    advice += `📊 **CURRENT EVALUATION**: Stage is ${currentPhase.name}. Objective is to establish [${state.objective.title}].\n\n`;
    
    // Resource Risks
    advice += `⚠️ **HARDWARE RISKS**:\n`;
    if (state.oxygen < 50) advice += `- **Hypoxia Hazard**: Oxygen level (${state.oxygen}%) is low. Restricting high-carbon exercises.\n`;
    if (state.fuel < 40) advice += `- **Propellant Starvation**: Methane reserves (${state.fuel}%) critical. Suggest limiting unnecessary orbital corrections.\n`;
    if (state.riskLevel > 50) advice += `- **Debris Warning**: Hyper-risk stands at ${state.riskLevel}%. Secondary shielding is straining.\n`;
    if (state.oxygen >= 50 && state.fuel >= 40 && state.riskLevel <= 50) {
      advice += `- Standard flight vectors holding safe margins. Material supplies solid.\n`;
    }

    advice += `\n👨‍🚀 **CREW STATUS AUDIT**:\n`;
    state.crew.forEach((ast) => {
      advice += `- **${ast.name} (${ast.role})**: Health: ${ast.health}%, Stress: ${Math.round(ast.stress)}%, Morale: ${Math.round(ast.morale)}% [${ast.status}]\n`;
    });

    // Special functional role alerts
    advice += `\n💡 **TACTICAL BLUEPRINTS UNLOCKED**:\n`;
    if (isEngineerActive) advice += `- **Reactor Engineer Online**: Passive shield deflection optimal. Stabilize routines cost less fuel.\n`;
    else advice += `- ⚠️ **Reactor Engineer Offline**: Warning. Structural failures could degrade fuel budgets faster by 50%.\n`;
    
    if (isMedicActive) advice += `- **Chief Doctor Online**: High stress surges are moderated. Survival rates optimized.\n`;
    else advice += `- ⚠️ **Chief Doctor Offline**: Health recovery parameters severed. Injury drifts are permanent.\n`;

    if (state.activeEmergencyId) {
      const emergency = EMERGENCY_EVENTS.find(e => e.id === state.activeEmergencyId);
      advice += `\n🛑 **IMMEDIATE EXECUTIVE DIRECTIVE**: Voyager system is blocked by [${emergency?.name.toUpperCase()}]. Submit the **'${emergency?.remedyCommand}'** countermeasure instantly to neutralize damage loop!`;
    } else {
      advice += `\n🎯 **RECOMMENDED ACTION**: System normal. Input **'continue'** to advance trajectory path codes.`;
    }

    addChat("nova", advice);
    logMessage("Advisor cognitive scan compiled.", "info");
    pushNotify("AI Operations Scan Complete", "info");
    return newState;
  }

  // ==================================================
  // EMERGENCY COUNTERMEASURE ACTIONS (ENGAGED THREATS)
  // ==================================================
  if (state.activeEmergencyId) {
    const emergency = EMERGENCY_EVENTS.find(e => e.id === state.activeEmergencyId)!;
    
    // Check if the commander issued the remedy command (or compatible variation)
    if (command === emergency.remedyCommand) {
      // Emergency successfully resolved
      newState.activeEmergencyId = null;
      newState.emergenciesResolved += 1;
      
      // Engineer modifier: methodically resolves, protecting propellant fuel
      const isEngineerActive = state.crew.find(c => c.role === "Engineer")?.status === "Active";
      let resFuelPenalty = 0;
      if (!isEngineerActive && emergency.remedyCommand === "stabilize") {
        resFuelPenalty = -10; // extra fuel cost since engineer has collapsed!
      }
      
      newState.fuel = Math.max(5, state.fuel + resFuelPenalty);
      newState.riskLevel = Math.max(5, state.riskLevel - 20);

      // Award Science XP for analyzing a space crisis
      newState.sciencePoints += 25;

      // Relief crew stress after resolution
      newState.crew = newState.crew.map(c => {
        if (c.status === "Active") {
          return {
            ...c,
            stress: Math.max(5, c.stress - 12),
            morale: Math.min(100, c.morale + 10)
          };
        }
        return c;
      });

      logMessage(`Emergency [${emergency.name}] neutralized. Gained +25 Science.`, "success");
      pushNotify(`${emergency.name} Dissipated!`, "success");

      // Set special dialog line representing the scientist or engineer chiming in!
      let crewChime = "";
      if (emergency.remedyCommand === "repair" && isEngineerActive) {
        const eng = state.crew.find(c => c.role === "Engineer")!;
        crewChime = `\noue Elena Rostova (Engineer): "Hull plates re-welded and secured, Captain. Nitrogen pressures balancing back to nominal. Excellent call!"`;
      } else if (emergency.remedyCommand === "shield" && state.crew.find(c => c.role === "Medical Officer")?.status === "Active") {
        const med = state.crew.find(c => c.role === "Medical Officer")!;
        crewChime = `\nSarah Vance (Medical Officer): "Shield deflection is active! Radiometers returning to safe baseline margins. Good work stabilizing the cabin environment."`;
      }

      addChat("nova", `🚀 **DEFENSIVE PROTOCOL NEUTRALIZED: ${emergency.name.toUpperCase()} SOLVED**\n\n${emergency.remedyMessage}\n\nOur telemetry sensors report stability restored. Gained +25 Science XP.${crewChime}\n\nRecommended: type **'continue'** to lock trajectory loops and advance our transit.`);
      
      // Try to check achievements
      if (newState.emergenciesResolved >= 3) {
        newState.achievements = saveGlobalAchievement("Emergency Master");
        pushNotify("🏆 Achievement Unlocked: Emergency Master", "success");
      }

      // Check if this was Phase 5, and advance the phase!
      if (state.currentPhaseId === "deep-space-emergency") {
        const nextPhase = MISSION_PHASES[currentPhaseIndex + 1];
        newState.currentPhaseId = nextPhase.id;
        newState.missionDay += 12;
        newState.distanceToMars = Math.max(3200000, state.distanceToMars - 35000000);
        newState = tickCrewMetrics(newState, 12);
        logMessage("Arrived at Mars Orbit Insertion capture zone.", "info");
      }

    } else {
      // Failed remedy execution
      // Apply resource damage penalty scaled up if key officer is dead
      const isEngineerActive = state.crew.find(c => c.role === "Engineer")?.status === "Active";
      const isMedicActive = state.crew.find(c => c.role === "Medical Officer")?.status === "Active";
      
      let mult = 1.0;
      if (!isEngineerActive) mult += 0.5; // faster integrity decay
      if (!isMedicActive) mult += 0.5; // faster vitals decay

      newState.oxygen = Math.max(0, state.oxygen + Math.round(emergency.impact.oxygen * 0.4 * mult));
      newState.fuel = Math.max(0, state.fuel + Math.round(emergency.impact.fuel * 0.4 * mult));
      newState.riskLevel = Math.min(100, state.riskLevel + 8);

      // Severe stress spikes across active crew
      newState.crew = newState.crew.map((c) => {
        if (c.status === "Active") {
          return {
            ...c,
            stress: Math.min(100, c.stress + 15),
            morale: Math.max(5, c.morale - 10)
          };
        }
        return c;
      });

      logMessage(`Remedy dispatch mismatch [${rawInput}]. Core strain expanding.`, "danger");
      pushNotify("Crisis Damage Sustained", "alert");

      // Check if this mismatch directly destroyed the ship
      const isCollapsed = newState.oxygen <= 0 || newState.fuel <= 0 || newState.crewHealth <= 0;
      if (isCollapsed) {
        newState.isMissionComplete = true;
        newState.endingType = "total_loss";
        newState.achievements = saveGlobalAchievement("Grounded");
        addChat("system", "[CRITICAL CORE COMPRESSION SYSTEM FAILURE]");
        addChat("nova", `🚨 **CATASTROPHIC CABIN DEPRESSURIZATION DETECTED** 🚨\n\nAtmospheric containment has collapsed completely. Solar particles has compromised our cryotanks.\n\n**MISSION RESULT: TERMINATED // LIFE LOSS**\n\nPlease submit **'reset mission'** to engage simulator core reboot overlays.`);
        logMessage("Crater orbit aborted. Crew catastrophic loss.", "danger");
      } else {
        addChat("nova", `⚠️ **PILOT WARNING ERROR!** Command '${rawInput}' failed to engage the appropriate countermeasure!\n\n${emergency.failMessage}\n\nOur ship is venting fuel/oxygen! Instruct the vehicle system to **'${emergency.remedyCommand}'** immediately before integrity collapses!`);
      }
    }
    
    saveMissionState(newState);
    return newState;
  }

  // ==================================================
  // STANDARD FLIGHT TRANSITIONS & MULTI-DAY TRANSIT CYCLE
  // ==================================================

  // Phase 1: Pre-Launch
  if (state.currentPhaseId === "pre-launch") {
    if (command === "launch") {
      newState.currentPhaseId = "rocket-launch";
      newState.missionDay = 2;
      newState.riskLevel = 15;
      newState.sciencePoints += 10;
      logMessage("Booster lift sequence engaged. G-Force peak: 3.1G.", "success");
      pushNotify("Voyager Ascending!", "success");
      addChat("nova", "🚀 **VOYAGER LIFT-OFF SUCCESSFUL!**\n\nSolid rocket booster cluster is firing with 100% capacity! The vessel is punching through maximum aerodynamic drag pressure coordinates (MAX-Q). G-forces are surging to 3.1G.\n\nCrew telemetry indices show elevated cardiac spikes, but general vitals remain green.\n\nRecommended: type **'continue'** to clear the outer troposphere and drop boosters.");
    } else {
      addChat("nova", "Voyager spacecraft is secured in rocket clamps on pad 39-B. Weather criteria are nominal. Commander, please issue the **'launch'** command to initiate booster ascent sequence.");
    }
    saveMissionState(newState);
    return newState;
  }

  // Phase 2: Rocket Launch
  if (state.currentPhaseId === "rocket-launch") {
    if (command === "continue") {
      newState.currentPhaseId = "earth-orbit";
      newState.missionDay = 4;
      newState.riskLevel = 8;
      newState.sciencePoints += 15;
      logMessage("Parking orbit injection successful.", "success");
      pushNotify("Earth Orbit Achieved", "success");
      addChat("nova", "🌍 **EARTH PARKING ORBIT LOCKED**\n\nMain rocket booster cores have jettisoned safely. Secondary vacuum solar collectors are fully deployed. The vessel has established a stable orbits track at 405KM altitude.\n\nDr. Sarah Mwangi points out Earth looks beautiful. We must prepare for deep space eject orbits. Type **'continue'** to trigger the Trans-Mars Injection burn.");
    } else {
      addChat("nova", "Propulsion fuel flow is stable. Ascending through atmospheric thermosphere. Type **'continue'** to capture orbital locking angles.");
    }
    saveMissionState(newState);
    return newState;
  }

  // Phase 3: Earth Orbit
  if (state.currentPhaseId === "earth-orbit") {
    if (command === "continue") {
      newState.currentPhaseId = "mars-transfer";
      newState.missionDay = 15;
      newState.distanceToMars = 180000000;
      newState.riskLevel = 10;
      newState.sciencePoints += 20;
      logMessage("Trans-Mars Injection burn fired.", "success");
      pushNotify("Mars Cruise Locked", "success");
      addChat("nova", "🌌 **TRANS-MARS INJECTION RETRO-BURN ENGAGED**\n\nThe orbital drive generated extreme vector force, freeing Voyager from Earth's gravity sphere. The flight trajectory is locked on Jezero coordinates.\n\nWe have entered the long, deep space cruising sector. Type **'continue'** to advance transit Sol days.");
    } else {
      addChat("nova", "Navigation computer holds calculations for space escape. Provide **'continue'** to commence critical TMI propulsion burn.");
    }
    saveMissionState(newState);
    return newState;
  }

  // Phase 4: Mars Transfer (Multi-Step transit simulation)
  if (state.currentPhaseId === "mars-transfer") {
    if (command === "continue") {
      // We will perform three step progresses during transit rather than a single jump,
      // creating an interactive voyage. Let's see how far on transit we are.
      const currentDist = state.distanceToMars;
      
      let nextTransitDayStep = 35;
      let targetDistance = 0;
      let transitionTriggerMessage = "";

      if (currentDist > 120000000) {
        // Block 1: Sol 15 -> Sol 50
        targetDistance = 115000000;
        nextTransitDayStep = 35;
        transitionTriggerMessage = "Cruising deep space. Earth is a tiny blue dust dot behind. Life support recycle loops holding stable. Crew performing science on cosmic meteoroids.";
      } else if (currentDist > 55000000) {
        // Block 2: Sol 50 -> Sol 85
        targetDistance = 50000000;
        nextTransitDayStep = 35;
        transitionTriggerMessage = "Midpoint transit mark passed. Deep space communications latency has climbed to 11 minutes. Martian surface details resolving on long-range telescopic arrays.";
      } else {
        // Block 3: Sol 85 -> Direct into Emergency or Mars Orbit!
        targetDistance = 4200000;
        nextTransitDayStep = 37;
      }

      newState.missionDay += nextTransitDayStep;
      newState.distanceToMars = targetDistance;
      
      // Calculate crew metabolism drift over travel period
      newState = tickCrewMetrics(newState, nextTransitDayStep);

      // Decrement O2/Fuel representing daily consumption
      // Engineer Methodical trait conserves reactor fuel
      const isEngineerActive = state.crew.find(c => c.role === "Engineer")?.status === "Active";
      const fuelCons = isEngineerActive ? 8 : 12;
      newState.oxygen = Math.max(5, state.oxygen - 10);
      newState.fuel = Math.max(5, state.fuel - fuelCons);

      // Roll weighted event indices for each transit jump!
      if (targetDistance > 0) {
        // We are still traveling in deep space! Roll dynamic events.
        const roll = Math.random();
        
        if (roll < 0.45) {
          // Dynamic Crisis Incident!
          newState.currentPhaseId = "deep-space-emergency";
          
          const selection = EMERGENCY_EVENTS[Math.floor(Math.random() * EMERGENCY_EVENTS.length)];
          newState.activeEmergencyId = selection.id;
          newState.riskLevel = Math.min(100, state.riskLevel + selection.impact.riskLevel);

          logMessage(`EMERGENCY: Vector interrupted by [${selection.name}]`, "danger");
          pushNotify(`CRISIS: ${selection.name}`, "alert");
          addChat("system", `⚠️ [SATELLITE DIAGNOSTICS ALERT: SENSORS PRESSURE BREACHED]`);
          addChat("nova", `🚨 **RED ALERT - MOTION HAZARD IDENTIFIED!**\n\n${selection.description}\n\nHull diagnostics report severe asset drainage!\n\nCaptain, our astronauts are panicking. We need the counter directive immediately:\nRequired Command: **'${selection.remedyCommand}'**`);
        } else if (roll < 0.75) {
          // Astrobiology Research Opportunity!
          const earnedScience = 30;
          newState.sciencePoints += earnedScience;
          logMessage(`Science capture: Cosmic Anomaly indexed. +${earnedScience} XP.`, "success");
          pushNotify(`Science Opportunity: +${earnedScience} XP`, "success");

          addChat("nova", `🔬 **NOVA ASTRO-RESEARCH NODE DETECTED**\n\nOur scanners captured a dense stellar particle dust cloud. Astrobiology sensor clusters deployed.\n\nGained **+${earnedScience} research science points** across our databases! Science is now **${newState.sciencePoints}/${state.objective.scienceRequired} XP**.\n\nElena points out that tracing meteor radiation yields high stellar chemistry logs.\n\nRecommended: Enter **'continue'** to carry on cruising.`);
        } else {
          // Crew Bonding Morale Incident!
          newState.crew = newState.crew.map(c => {
            if (c.status === "Active") {
              return {
                ...c,
                morale: Math.min(100, c.morale + 15),
                stress: Math.max(0, c.stress - 10)
              };
            }
            return c;
          });
          logMessage("Crew recreational micro-gravity meal. Morale rose.", "success");
          pushNotify("Crew Morale Improved", "info");
          addChat("nova", `👨‍🚀 **CREW RECREATIONAL COMPARTMENT BREAK SOLS**\n\nCommander Reynolds organized a movie screening of digital records and shared custom greenhouse rations. Mutual trust indices have recovered.\n\nAll active astronauts gained **+15 Morale** and dropped **-10 Stress**.\n\nRecommended: Enter **'continue'** to steer closer to target landing corridors.`);
        }
      } else {
        // Target distance hits 0 -> Cruising complete, arrived at Mars Orbit insertion altitude!
        newState.currentPhaseId = "mars-orbit";
        newState.sciencePoints += 25;
        logMessage("Arrived at low orbit parking insertion loop of Mars.", "success");
        pushNotify("Mars Approached!", "success");
        addChat("nova", `🔴 **MARS ORBIT INSERTION TRANSIT AREA REACHED**\n\nWe have finaly cruised across deep space! The crimson dunes of Mars and Jezero crater depth are fully filling pilot visual screens.\n\nNOVA has engaged deceleration thrusters. We must now stabilize into orbits. Type **'continue'** to perform the Insertion Burn core sequence.`);
      }
    } else {
      addChat("nova", `Voyager maintains standard velocity in interplanetary vacuum. Telemetry linked to Deep Space Array coordinates. Type **'continue'** to advance Sol weeks.`);
    }
    saveMissionState(newState);
    return newState;
  }

  // Phase 5: Deep Space Emergency (If they are stuck without active emergency id)
  if (state.currentPhaseId === "deep-space-emergency") {
    newState.currentPhaseId = "mars-orbit";
    addChat("nova", "Diagnostics normal. Trajectory re-mapped. Enter **'continue'** to capture orbital margins.");
    saveMissionState(newState);
    return newState;
  }

  // Phase 6: Mars Orbit
  if (state.currentPhaseId === "mars-orbit") {
    if (command === "continue") {
      newState.currentPhaseId = "mars-landing";
      newState.missionDay += 1;
      newState.distanceToMars = 1250;
      newState.riskLevel = 25;
      newState.sciencePoints += 15;
      logMessage("De-orbit engine burn engaged. Supersonic entry active.", "warning");
      pushNotify("Entering Atmosphere!", "alert");
      addChat("nova", "🌡️ **MARS ATMOSPHERIC DESCENT SEQUENCE ENGAGED**\n\nWe are diving into Mars' thin carbon atmosphere! Supersonic compression is generating severe friction temperatures (reaching 1,510°C) against our forward carbon shields.\n\nG-forces are hitting 2.8G. Crew is buckled up inside landing harnesses.\n\nAltitude is dropping past 5,000 meters. Submit **'land'** to activate the retro sky-crane docking engines.");
    } else {
      addChat("nova", "Holding capture orbit within gravitational sphere. Sensors analyzing ground landing vectors in Jezero Crater depth. Enter **'continue'** to de-orbit spacecraft.");
    }
    saveMissionState(newState);
    return newState;
  }

  // Phase 7: Mars Landing
  if (state.currentPhaseId === "mars-landing") {
    if (command === "land") {
      // Calculate active hazards based on remaining Fuel or Integrity
      const landingRoll = Math.random();
      
      newState.currentPhaseId = "surface-mission";
      newState.missionDay += 1;
      newState.distanceToMars = 0;
      newState.riskLevel = 5;
      newState.isMissionComplete = false;

      logMessage("STABLE VEHICLE TOUCHDOWN - Jezero Crater, Mars.", "success");
      pushNotify("Touchdown Confirmed!", "success");

      // Give high success achievement
      newState.achievements = saveGlobalAchievement("First Mars Landing");

      addChat("nova", "🚨 **TOUCHDOWN CONFIRMED! VOYAGER HAS LANDED ON MARS!** 🚨\n\nSky-crane retro cables released successfully. Local regolith cloud is settling around Jezero Crater coordinates.\n\nAll propulsion loops shut down. Core bio-domes are pressurized. We are standing by to step onto Mars.\n\nCommander, humanity's flag is ready. Provide the directive **'explore'** to conduct our first science EVA!");
    } else {
      addChat("nova", "ALTITUDE PASSING 1,200 METERS! Terminal radar has locked flat bedrock surfaces. Commander, issue the executive **'land'** command immediately to ignite descent engines!");
    }
    saveMissionState(newState);
    return newState;
  }

  // Phase 8: Surface Mission - EVA Phase
  if (state.currentPhaseId === "surface-mission") {
    if (command === "explore") {
      newState.isMissionComplete = true;
      newState.currentPhaseId = "mission-complete";
      
      // Calculate Science achievement scores
      newState.sciencePoints += 70; // Big bonus for Mars survey
      logMessage(`Historic EVA research complete. Found rich ancient biosignatures.`, "success");
      pushNotify("EVA Exploration complete!", "success");

      // Assess scores and grades
      const finalSaves = computeFinalScores(newState);

      // Determine Ending types
      if (finalSaves.survivedCount === 4 && newState.sciencePoints >= state.objective.scienceRequired) {
        newState.endingType = "perfect";
        newState.achievements = saveGlobalAchievement("No Casualties");
      } else if (newState.sciencePoints >= state.objective.scienceRequired) {
        newState.endingType = "scientific_triumph";
      } else if (finalSaves.survivedCount > 0) {
        newState.endingType = "barely_alive";
      } else {
        newState.endingType = "total_loss";
      }

      // Check achievement "Perfect Resource Management"
      if (newState.oxygen > 65 && newState.fuel > 65) {
        newState.achievements = saveGlobalAchievement("Perfect Resource Management");
        pushNotify("🏆 Achievement: Perfect Resource Management", "success");
      }

      // Trigger high research log completion
      addChat("nova", `🏆 **HISTORIC FIRST MARS EXCURSION COMPLETED**\n\n"You step down from the cockpit ladder. Under deep crimson skies, you plant your boots on ancient Martian regolith. Geological core drilling of Jezero delta mud deposits retrieved verified indicators of ancient life-form microbial lipids!"\n\nVoyager database logged **+70 Mars Science Points**. Total: **${newState.sciencePoints}/${state.objective.scienceRequired} XP**.\n\nNOVA has cataloged your total mission performance records.\n\nType **'reset mission'** to clear rosters and command another flight!`);
    } else {
      addChat("nova", "Air-lock cells checking green. Martian spacesuits fully pressurized. State the command **'explore'** to descend onto the surface.");
    }
    saveMissionState(newState);
    return newState;
  }

  // Custom chatbot chat entries (Fallbacks)
  const chatInput = rawInput.toLowerCase();
  let responseText = "";

  if (chatInput.includes("hello") || chatInput.includes("hey") || chatInput.includes("hi")) {
    responseText = "Command station link active. How can I assist you on this Flight Vector, Commander?";
  } else if (chatInput.includes("fuel") || chatInput.includes("propellant")) {
    responseText = `Liquid propellant holds at **${state.fuel}%**. All lines maintain target fuel pressure. Elena notes our consumption parameters look ideal for the next phase correction curves.`;
  } else if (chatInput.includes("crew") || chatInput.includes("astronaut") || chatInput.includes("team")) {
    responseText = `Our team is secure. Chief doctor Sarah reports team vitals are currently holding at **${state.crewHealth}%** stability average. Select **'analyze'** to review complete stress and fatigue readouts.`;
  } else if (chatInput.includes("oxygen") || chatInput.includes("air")) {
    responseText = `Survival gas reserves currently report **${state.oxygen}%** capacity. CO2 absorption scrubbers are functioning normally. Atmosphere index normal.`;
  } else if (chatInput.includes("mars") || chatInput.includes("jezero")) {
    responseText = `Mars represents humanity's next solar fortress. Jezero Crater ancient water delta mounds are the specific coordinates for our landing drill vectors. Distance: ${state.distanceToMars.toLocaleString()} KM.`;
  } else if (chatInput.includes("achievement") || chatInput.includes("trophy")) {
    responseText = `Voyager global storage tracks your unlocked accomplishments. Unlocked medals list: ${state.achievements.length > 0 ? state.achievements.join(", ") : "None verified yet. Navigate through deep space crises to claim medals."}`;
  } else {
    responseText = `Roger that, Flight Commander. NOVA received transmission: "${rawInput}".\n\nSimulation holds at stage: **${currentPhase.name}**. To query specific directives or rules, send **'help'**.`;
  }

  addChat("nova", responseText);
  saveMissionState(newState);
  return newState;
};
