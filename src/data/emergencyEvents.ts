export interface EmergencyEvent {
  id: string;
  name: string;
  description: string;
  remedyCommand: "repair" | "shield" | "reroute" | "stabilize";
  impact: {
    oxygen: number;     // negative value means depletion
    fuel: number;       // negative value means depletion
    crewHealth: number; // negative value means penalty
    riskLevel: number;  // positive value means increase
  };
  remedyMessage: string;
  failMessage: string;
}

export const EMERGENCY_EVENTS: EmergencyEvent[] = [
  {
    id: "oxygen-leak",
    name: "Oxygen Leak",
    description: "PRESSURE DROPPING! A micro-fracture has occurred in cabin sector B-12. Primary life support is venting oxygen into the space vacuum.",
    remedyCommand: "repair",
    impact: {
      oxygen: -25,
      fuel: 0,
      crewHealth: -15,
      riskLevel: 30
    },
    remedyMessage: "Hull breached successfully sealed with standard carbon-mesh patch. Primary oxygen flow pressure has stabilized.",
    failMessage: "Breach unresolved. Continuous oxygen loss reported. Crew health is deteriorating due to hypoxic air supply."
  },
  {
    id: "solar-storm",
    name: "Solar Storm",
    description: "CORONAL MASS EJECTION IN BOUND! High-energy solar proton radiation is hitting the ship's skin. Radiation shields must be polarized immediately.",
    remedyCommand: "shield",
    impact: {
      oxygen: 0,
      fuel: 0,
      crewHealth: -25,
      riskLevel: 35
    },
    remedyMessage: "Super-polarizing deflector shield arrays complete. Solar radiation is deflected. Crew exposure levels declared safe.",
    failMessage: "Shields left unpolarized. Solar particles penetrate the secondary hull casing, subjecting crew to dangerous radiation."
  },
  {
    id: "navigation-error",
    name: "Navigation Error",
    description: "TRAJECTORY DEVIATION! Local interstellar wind or celestial alignment error has calculated an inaccurate velocity vector. We are drifting off course.",
    remedyCommand: "reroute",
    impact: {
      oxygen: 0,
      fuel: -20,
      crewHealth: 0,
      riskLevel: 25
    },
    remedyMessage: "Re-plotting trajectories using pulsar telemetry and deep star maps. Course corrected at minimal fuel cost.",
    failMessage: "Drifting continuous. Secondary navigation unit failed. Ship drifting further into the deep void."
  },
  {
    id: "engine-overheating",
    name: "Engine Overheating",
    description: "CRITICAL THERMAL RUNAWAY! Reaction chamber 3 temperature is soaring past 3,200 Kelvin. Threat of combustion manifold seal failure.",
    remedyCommand: "stabilize",
    impact: {
      oxygen: 0,
      fuel: -15,
      crewHealth: -10,
      riskLevel: 40
    },
    remedyMessage: "Liquid nitrogen coolant pressure increased, coolant cycle bypassed, and reaction Chamber 3 successfully stabilized.",
    failMessage: "Manifold seal melted. High thermal fatigue. Fuel was vented to prevent full craft destruction."
  },
  {
    id: "communication-blackout",
    name: "Communication Blackout",
    description: "HELIOSPHERE ELECTROMAGNETIC WAVE COLLISION! Direct transmission loop with Earth Mission Control is terminated. Static discharge is jamming receivers.",
    remedyCommand: "reroute",
    impact: {
      oxygen: -5,
      fuel: 0,
      crewHealth: -5,
      riskLevel: 20
    },
    remedyMessage: "Relayed communications via the Martian Mars Odyssey deep-space relay node. Stable telemetry back online.",
    failMessage: "Total radio silence persistent. Risk levels increased as we are flying blind without Earth ground supervision."
  },
  {
    id: "micrometeor-impact",
    name: "Micrometeor Impact",
    description: "HIGH VELOCITY COLLISION! A cluster of metal-silicate pebbles has penetrated the cargo bay and secondary solar panels. Fuel pipeline ruptured.",
    remedyCommand: "repair",
    impact: {
      oxygen: -15,
      fuel: -15,
      crewHealth: -10,
      riskLevel: 30
    },
    remedyMessage: "Bypassed damaged solar cells, welded the ruptured fuel pipeline, and isolated cargo compartment. Systems operational.",
    failMessage: "Persistent fuel and oxygen seep out. Damaged panel efficiency capped at 40%."
  }
];
