import { MissionPhase } from "./data/missionPhases";
import { EmergencyEvent } from "./data/emergencyEvents";

export interface ChatMessage {
  id: string;
  sender: "commander" | "nova" | "system" | "Mission Commander" | "Flight Engineer" | "Medical Officer" | "Scientist" | "Navigation Officer" | string;
  text: string;
  timestamp: string;
}

export interface MissionLogEntry {
  id: string;
  day: number;
  phaseName: string;
  message: string;
  type: "info" | "success" | "warning" | "danger";
  timestamp: string;
}

export interface Astronaut {
  name: string;
  role: "Commander" | "Engineer" | "Scientist" | "Medical Officer" | "Navigation Officer";
  health: number; // 0 - 100
  stress: number;  // 0 - 100
  morale: number;  // 0 - 100
  fatigue: number; // 0 - 100
  specialty: string;
  trait: string;
  descriptor: string;
  status: "Active" | "Incapacitated" | "Dedeceased";
}

export interface MissionObjective {
  id?: string;
  title: string;
  description: string;
  difficulty: "Standard" | "Hard" | "Extreme";
  scienceRequired: number;
  bonusGoal: string;
}

export interface SaveSlot {
  slotId: string;
  name: string;
  timestamp: string;
  day: number;
  phaseName: string;
  isComplete: boolean;
}

export interface MissionNotification {
  id: string;
  text: string;
  type: "info" | "success" | "warning" | "alert";
  timestamp: string;
}

export interface Discovery {
  name: string;
  classification: "Alien microorganism" | "Rare mineral" | "Atmospheric anomaly" | "Ancient structure";
  rarity: "Common" | "Rare" | "Epic" | "Legendary";
  description: string;
  sciencePoints: number;
  analysisReport: string;
  discoveredOnSol: number;
}

export interface StoryChoice {
  label: string;
  impactText: string;
  impact: {
    fuel: number;
    oxygen: number;
    crewHealth: number;
    science: number;
    risk: number;
  };
}

export interface StoryEvent {
  title: string;
  narration: string;
  description?: string;
  choices: StoryChoice[];
  resolved?: boolean;
  selectedLabel?: string;
}

export interface MissionState {
  missionDay: number;
  currentPhaseId: string;
  oxygen: number;
  fuel: number;
  crewHealth: number;
  distanceToMars: number;
  riskLevel: number;
  activeEmergencyId: string | null;
  missionLog: MissionLogEntry[];
  chatHistory: ChatMessage[];
  isMissionComplete: boolean;
  isStarted: boolean;

  // UPGRADED ADVANCED SYSTEMS STATE
  objective: MissionObjective;
  crew: Astronaut[];
  sciencePoints: number;
  emergenciesResolved: number;
  notifications: MissionNotification[];
  achievements: string[];
  endingType: "perfect" | "scientific_triumph" | "barely_alive" | "tragic_sacrifice" | "total_loss" | null;
  totalScienceGoalMet: boolean;

  // AI-POWERED EXTRA STATE MODULES
  missionType: "Mars Colony" | "Asteroid Mining" | "Moon Base" | "Europa Expedition" | "Deep Space Survey";
  discoveries: Discovery[];
  activeStoryEvent: StoryEvent | null;
  selectedDifficulty: "Standard" | "Hard" | "Extreme";
}
