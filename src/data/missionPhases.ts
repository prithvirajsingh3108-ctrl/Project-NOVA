export interface MissionPhase {
  id: string;
  name: string;
  order: number;
  description: string;
  instructions: string;
  requiredCommands: string[];
  telemetry: {
    status: string;
    speed: string; // e.g. "0 km/s"
    altitude?: string;
    distanceTraveled: string;
    eta?: string;
  };
}

export const MISSION_PHASES: MissionPhase[] = [
  {
    id: "pre-launch",
    name: "Pre-Launch",
    order: 1,
    description: "NOVA spacecraft is on the launch pad at Kennedy Space Center, Florida. Systems diagnostics are complete. Weather conditions are green for launch. Commander, state your pre-flight readiness or command the launch.",
    instructions: "Type 'launch' to ignite the main retro-boosters and begin ascent.",
    requiredCommands: ["launch", "status", "help"],
    telemetry: {
      status: "STANDBY ON LAUNCHPAD",
      speed: "0 km/s",
      altitude: "0 km",
      distanceTraveled: "0 km",
      eta: "Hold (T-Minus 00:02:00)"
    }
  },
  {
    id: "rocket-launch",
    name: "Rocket Launch",
    order: 2,
    description: "Thundering liftoff! The Merlin-core solid rocket boosters have ignited. Extreme G-force is acting on the crew cabin. Orbital insertion calculations are underway. Nova AI is monitoring stress tolerances.",
    instructions: "Type 'continue' to cross the atmosphere and establish a stable transition orbit.",
    requiredCommands: ["continue", "scan systems", "status", "help"],
    telemetry: {
      status: "ASCENDING (MAX-Q BOUND)",
      speed: "2.4 km/s",
      altitude: "48 km",
      distanceTraveled: "112 km",
      eta: "Orbit in T-Minus 4m 20s"
    }
  },
  {
    id: "earth-orbit",
    name: "Earth Orbit",
    order: 3,
    description: "Stable parking orbit achieved. Solar arrays are deployed and power generation is positive. Commander, we must perform the Trans-Mars Injection (TMI) burn to break free from Earth's gravity well.",
    instructions: "Type 'continue' to commence the TMI burn and start the Mars transit trajectory.",
    requiredCommands: ["continue", "scan systems", "status", "help"],
    telemetry: {
      status: "PARKING ORBIT STABILIZED",
      speed: "7.8 km/s",
      altitude: "405 km",
      distanceTraveled: "42,100 km",
      eta: "Transit Burn Window in 12m"
    }
  },
  {
    id: "mars-transfer",
    name: "Mars Transfer",
    order: 4,
    description: "Cruising in deep space. Earth is a pale blue dot receding from view. Deep space navigation vectors are locked. Crew is performing daily tasks, conducting microscopic research, and keeping fit. Radiation levels are moderate.",
    instructions: "Type 'continue' to advance transit distance. Be cautious: long deep-space voyages are susceptible to solar and debris incidents.",
    requiredCommands: ["continue", "scan systems", "status", "help"],
    telemetry: {
      status: "DEEP SPACE CRUISE",
      speed: "21.5 km/s",
      distanceTraveled: "54,200,000 km",
      eta: "Mars arrival in 142 days"
    }
  },
  {
    id: "deep-space-emergency",
    name: "Deep Space Emergency",
    order: 5,
    description: "RED ALERT! Radar detects hazards/malfunctions. A deep space emergency has been triggered! NOVA's sensor suite reports structural compromises. Systems require critical commander intervention.",
    instructions: "Evaluate the crisis: Use tactical commands ('repair', 'shield', 'reroute', 'stabilize') depending on the emergency type.",
    requiredCommands: ["repair", "shield", "reroute", "stabilize", "scan systems", "status"],
    telemetry: {
      status: "CRITICAL COMPROMISE WARNING",
      speed: "20.1 km/s",
      distanceTraveled: "142,500,000 km",
      eta: "Indeterminate (TRAJECTORY DEVIATING)"
    }
  },
  {
    id: "mars-orbit",
    name: "Mars Orbit",
    order: 6,
    description: "Mars is filling the cockpit screen! The Red Planet's rich rust-colored deserts are visible. We are performing the Mars Orbit Insertion (MOI) retro-burn to capture into a secure orbital altitude.",
    instructions: "Type 'continue' to complete the insertion burn and seek authorization for landing site descent.",
    requiredCommands: ["continue", "scan systems", "status", "help"],
    telemetry: {
      status: "APPROACHING MARS APOGEE",
      speed: "5.4 km/s",
      altitude: "1,200 km (Mars-centric)",
      distanceTraveled: "224,800,000 km",
      eta: "Orbit insertion lock in 8m"
    }
  },
  {
    id: "mars-landing",
    name: "Mars Landing",
    order: 7,
    description: "The 'Seven Minutes of Terror' has begun. Nova vessel enters the Martian atmosphere using a supersonic heat shield. Temperatures hit 1,500°C. Sky-crane retro-rockets are ready. Mission Control holds its collective breath.",
    instructions: "Type 'land' to ignite Mars descent boosters, jettison heatshield, and touch down in Jezero Crater.",
    requiredCommands: ["land", "stabilize", "status"],
    telemetry: {
      status: "TERM DESC_DESCENT SEQUENCE",
      speed: "120 m/s",
      altitude: "2.4 km (surface)",
      distanceTraveled: "225,300,000 km",
      eta: "Touchdown in T-Minus 82s"
    }
  },
  {
    id: "surface-mission",
    name: "Surface Mission",
    order: 8,
    description: "TOUCHDOWN CONFIRMED! Welcome to Mars, Commander! The dust is settling around Jezero Crater. Mars biosphere telemetry is nominal. Habitation module pressurization is complete. The first surface excursion is ready.",
    instructions: "Type 'explore' to perform the historic first EVA (Extravehicular Activity) and collect geologic core samples.",
    requiredCommands: ["explore", "status", "help"],
    telemetry: {
      status: "ON MARTIAN SURFACE",
      speed: "0 m/s",
      altitude: "0 m",
      distanceTraveled: "225,300,102 km",
      eta: "Surface Operation: Active"
    }
  },
  {
    id: "mission-complete",
    name: "Mission Complete",
    order: 9,
    description: "Mission complete! Humanity has successfully established the first AI-assisted Mars surface operation. You have navigated treacherous deep space, solved emergency situations, and landed on Mars.",
    instructions: "Congratulations, Mission Commander. Type 'reset mission' to command a new voyage.",
    requiredCommands: ["reset mission"],
    telemetry: {
      status: "MISSION SUCCESS - JEZERO HAB",
      speed: "0 m/s",
      altitude: "0 m",
      distanceTraveled: "225,300,102 km",
      eta: "None - Historical Success"
    }
  }
];
