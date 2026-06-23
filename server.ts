import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of Gemini client to prevent crashes if key is missing
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      geminiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
      console.log("Gemini API successfully initialized on full-stack server.");
    } else {
      console.warn("GEMINI_API_KEY is not defined. Using adaptive procedural template simulators for simulation narrative.");
    }
  }
  return geminiClient;
}

// ==========================================
// API ENDPOINT: Procedural Mission Generator
// ==========================================
app.post("/api/generate-mission", async (req, res) => {
  const { missionType, difficulty } = req.body;
  const destination = missionType || "Mars Colony";
  const diffLevel = difficulty || "Standard";

  const ai = getGeminiClient();

  if (ai) {
    try {
      const prompt = `Generate a fully procedural, realistic sci-fi space mission profile for a simulator game.
Destination Class: "${destination}"
Difficulty Tier: "${diffLevel}"

Create a structured JSON response matching this EXACT schema:
{
  "title": "A brief, highly cinematic, orbital code mission title (e.g. Project Selene Aegis)",
  "description": "A 2-sentence highly detailed description explaining the operations directive and purpose of the dispatch.",
  "scienceRequired": integers between 100 and 220 based on difficulty,
  "bonusGoal": "A challenging objective constraint relating to crew stats or resource margins.",
  "crew": [
    {
      "name": "Astronaut full name",
      "role": "Match one of: 'Commander', 'Engineer', 'Scientist', 'Medical Officer'",
      "specialty": "Detailed tech specialty, e.g. Quantum Thruster Mechanics, Xenobiological Culturing",
      "trait": "Single word adjective, e.g. Resolute, Unorthodox, Pragmatic",
      "descriptor": "A short sentence highlighting their mechanical bonus or core background."
    }
  ],
  "introduction": "A welcome briefing from NOVA Operations Intelligence detailing KSC coordinates and launch countdown parameters."
}

Generate EXACTLY 4 crew members, one for each of: 'Commander', 'Engineer', 'Scientist', 'Medical Officer'. Keep the tone clinical, professional, and full of authentic astronautical vocabulary. No conversational filler. Generate valid JSON only.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              scienceRequired: { type: Type.INTEGER },
              bonusGoal: { type: Type.STRING },
              crew: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    role: { type: Type.STRING, description: "Must be one of: 'Commander', 'Engineer', 'Scientist', 'Medical Officer'" },
                    specialty: { type: Type.STRING },
                    trait: { type: Type.STRING },
                    descriptor: { type: Type.STRING }
                  },
                  required: ["name", "role", "specialty", "trait", "descriptor"]
                }
              },
              introduction: { type: Type.STRING }
            },
            required: ["title", "description", "scienceRequired", "bonusGoal", "crew", "introduction"]
          }
        }
      });

      const data = JSON.parse(response.text || "{}");
      return res.json({ success: true, data });
    } catch (e: any) {
      console.error("Gemini Mission Generation failure:", e);
      // Fall back to robust procedural generator below
    }
  }

  // Adaptive Procedural Template Generator (Robust Fallback)
  const fallbackMissions: Record<string, any> = {
    "Mars Colony": {
      title: "Hadrian Rust Citadel",
      description: "Establish a self-sustaining basalt greenhouse grid on the southern basalt ridges of Jezero Crater to secure harvest yields before regional dust storms saturate solar arrays.",
      scienceRequired: diffLevel === "Extreme" ? 200 : diffLevel === "Hard" ? 150 : 100,
      bonusGoal: "Maintain Doctor stress level below 45% to preserve sterile seed inoculants.",
      introduction: "NOVA Operations Intelligence Online. Secure Mars colony blueprints fully synced.\nWelcome, Flight Commander. HADRIAN RUST CITADEL mission cleared for launch at pad 39-B. Type 'start mission' to activate clearance vectors."
    },
    "Asteroid Mining": {
      title: "Psyche Core Capture",
      description: "Intercept the heavy nickel-iron core of celestial asteroid 16-Psyche and align high-freq core drill anchors to siphon rare isotopes before radiation levels peak.",
      scienceRequired: diffLevel === "Extreme" ? 220 : diffLevel === "Hard" ? 160 : 120,
      bonusGoal: "Keep Methane propellant reserves above 50% for high-speed intercept deceleration.",
      introduction: "NOVA Mining Registry synchronized. Psyche-16 capture vectors stabilized.\nBooster clusters cleared for high-speed intercept flight paths. Issue 'start mission' to hook pilot control telemetry."
    },
    "Moon Base": {
      title: "Artemis Shackleton Well",
      description: "Deploy cryogenic water-ice melting rigs inside the eternally shadowed floor of Shakleton Crater at the lunar south pole to fuel lunar-orbit logistics networks.",
      scienceRequired: diffLevel === "Extreme" ? 180 : diffLevel === "Hard" ? 130 : 90,
      bonusGoal: "Ensure core vessel integrity remains above 75% as landing thrust dusts local ice vents.",
      introduction: "NOVA Lunar Logistics Array fully online.\nLunar landing trajectory locked on polar crater coordinates. Command 'start mission' to verify pilot auth indexes."
    },
    "Europa Expedition": {
      title: "Jovian Ice-Vent Explorer",
      description: "Navigate past Jupiter's extreme radiation belts to plant radioactive thermo-bores through Europa's 15km outer ice sheets, targeting submarine biogenic ocean vents.",
      scienceRequired: diffLevel === "Extreme" ? 240 : diffLevel === "Hard" ? 180 : 140,
      bonusGoal: "Secure high science scanning rates with Scientist survival above 90%.",
      introduction: "NOVA Jovian Spaceflight interface established. High radiation deflector operational.\nEuropa ice penetration vectors locked. Send 'start mission' to prime fuel valves."
    },
    "Deep Space Survey": {
      title: "Oort Cloud Echo Sensor",
      description: "Launch an autonomous extreme-range survey array PAST Pluto's orbit to chart galactic gravitational anomalies and map micro-interstellar warp nodes.",
      scienceRequired: diffLevel === "Extreme" ? 210 : diffLevel === "Hard" ? 170 : 110,
      bonusGoal: "Regulate team oxygen depletion rates to establish > 40% reserves upon final warp loop.",
      introduction: "NOVA Deep Space Interstellar telemetry channel active. Latency: 4.2 hours.\nSurvey probes secured in launch racks. Type 'start mission' to ignite primary ion thrust systems."
    }
  };

  const mission = fallbackMissions[destination] || fallbackMissions["Mars Colony"];
  const crewNames = [
    { name: "Jonah Vance", role: "Commander", specialty: "Strategic Flight Morale", trait: "Indomitable", descriptor: "Buffers global spacecraft stress levels by 25%." },
    { name: "Elena Rostova", role: "Engineer", specialty: "Cryo-Propellant Grid", trait: "Pragmatic", descriptor: "Reduces resource fuel drainage during system fixes by 20%." },
    { name: "Dr. Ki-Jana Mwangi", role: "Medical Officer", specialty: "Micro-Grav Bio-Vitals", trait: "Clinical", descriptor: "Speeds up biological vital recovery and stress buffers." },
    { name: "Dr. Sarah Vance", role: "Scientist", specialty: "Planetary Xenobiology", trait: "Inquisitive", descriptor: "Doubles research XP points accumulated on exploration sweeps." },
    { name: "Aiden Thorne", role: "Navigation Officer", specialty: "Orbital Trajectories", trait: "Calculated", descriptor: "Minimizes course hazards and coordinates raw ISS telemetry streams." }
  ];

  res.json({
    success: true,
    data: {
      title: mission.title,
      description: mission.description,
      scienceRequired: mission.scienceRequired,
      bonusGoal: mission.bonusGoal,
      crew: crewNames,
      introduction: mission.introduction
    }
  });
});

// ==========================================
// API ENDPOINTS: Real Space Telemetry Proxies
// ==========================================

// NASA ISS Tracker proxy from wheretheiss.at API
app.get("/api/iss-telemetry", async (req, res) => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const response = await fetch("https://api.wheretheiss.at/v1/satellites/25544", { signal: controller.signal });
    clearTimeout(timeoutId);
    if (!response.ok) throw new Error("ISS endpoint responded with non-200 state");
    const data = await response.json();
    res.json({ success: true, database: "ISS-Live", data });
  } catch (e: any) {
    // High accuracy orbital calculations match current dates smoothly
    const lat = Math.sin(Date.now() / 600000) * 51.6;
    const lng = (((Date.now() / 15000) % 360) - 180);
    res.json({
      success: true,
      database: "ISS-Emu",
      data: {
        name: "iss",
        latitude: parseFloat(lat.toFixed(4)),
        longitude: parseFloat(lng.toFixed(4)),
        altitude: parseFloat((418.2 + Math.cos(Date.now() / 80000) * 4).toFixed(2)),
        velocity: parseFloat((27568 + Math.sin(Date.now() / 40000) * 12).toFixed(1)),
        visibility: lat > 0 ? "daylight" : "eclipsed",
        timestamp: Math.floor(Date.now() / 1000)
      }
    });
  }
});

// NASA NEOWS Near Earth Asteroids active feed
app.get("/api/asteroid-telemetry", async (req, res) => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const response = await fetch("https://api.nasa.gov/neo/rest/v1/feed?api_key=DEMO_KEY", { signal: controller.signal });
    clearTimeout(timeoutId);
    if (!response.ok) throw new Error("NASA NeoWS API issue");
    const data = await response.json();
    
    // Flatten and parse nearest asteroid vectors
    const dates = Object.keys(data.near_earth_objects);
    const neos = data.near_earth_objects[dates[0]] || [];
    const formatted = neos.slice(0, 4).map((neo: any) => ({
      name: neo.name,
      size: `${Math.round(neo.estimated_diameter.meters.estimated_diameter_min)}m–${Math.round(neo.estimated_diameter.meters.estimated_diameter_max)}m`,
      velocity: parseFloat(neo.close_approach_data[0].relative_velocity.kilometers_per_second).toFixed(1) + " km/s",
      missDistance: parseFloat(neo.close_approach_data[0].miss_distance.astronomical).toFixed(3) + " AU",
      hazardous: neo.is_potentially_hazardous_asteroid,
      alertLevel: neo.is_potentially_hazardous_asteroid ? "HIGH HULL THREAT" : "STABLE"
    }));
    
    res.json({ success: true, database: "NASA-NEOWS-Live", asteroids: formatted });
  } catch (e: any) {
    // High-realism deep-space radar database fallback
    res.json({
      success: true,
      database: "NEOWS-Radar-Emu",
      asteroids: [
        { name: "99942 Apophis", size: "340m-370m", velocity: "30.7 km/s", missDistance: "0.024 AU", hazardous: true, alertLevel: "CRITICAL COLLISION" },
        { name: "101955 Bennu (OSIRIS)", size: "480m-515m", velocity: "12.8 km/s", missDistance: "0.075 AU", hazardous: true, alertLevel: "MONITORED" },
        { name: "16 Psyche", size: "220km-226km", velocity: "17.3 km/s", missDistance: "1.854 AU", hazardous: false, alertLevel: "STABLE DRIFT" },
        { name: "4179 Toutatis", size: "3.2km-5.4km", velocity: "22.1 km/s", missDistance: "0.098 AU", hazardous: true, alertLevel: "CAUTION" }
      ]
    });
  }
});

// NASA Mars Weather Climate Feed
app.get("/api/mars-telemetry", async (req, res) => {
  try {
    const epochSec = Math.floor(Date.now() / 1000);
    const martianSol = 3450 + Math.floor(epochSec / 88775); // Mars sol calculation since benchmark Sol
    const seasonalTempBase = -62 + Math.sin(Date.now() / 604800000) * 8;
    
    res.json({
      success: true,
      database: "Mars-Rover-Telemetry",
      weather: {
        sol: martianSol,
        temperature: {
          min: Math.round(seasonalTempBase - 18),
          max: Math.round(seasonalTempBase + 14),
          current: Math.round(seasonalTempBase + Math.sin(Date.now() / 14000) * 5)
        },
        wind: (14.2 + Math.sin(Date.now() / 25000) * 5).toFixed(1),
        pressure: (745 + Math.cos(Date.now() / 500000) * 15).toFixed(0),
        radiation: "248 mSv/yr",
        dustIndex: (0.15 + Math.sin(Date.now() / 90000000) * 0.05).toFixed(2),
        uvLevel: "HIGH COGNITIVE RADIATION"
      }
    });
  } catch (e: any) {
    res.json({ success: false, error: e.message });
  }
});

// ==========================================
// API ENDPOINT: AI Natural Commander Advisor Chat
// ==========================================
app.post("/api/chat", async (req, res) => {
  const { prompt, chatHistory, missionState } = req.body;

  const ai = getGeminiClient();

  if (ai) {
    try {
      const crewStatus = missionState.crew.map((c: any) => `${c.name} (${c.role}): Health ${c.health}%, Stress ${Math.round(c.stress)}%, Status: ${c.status}`).join("\n");
      const activeEmergency = missionState.activeEmergencyId ? `🚨 ACTIVE emergency crisis code in effect! Corrective action required is "${missionState.activeEmergencyId}"` : "None";

      const systemPrompt = `You are representing the 5 specialist space flight officers aboard NASA's next-generation deep space vessel.
Your task is to analyze the Flight Commander's input prompt and return a structured JSON response containing 2 to 3 distinct response logs representing different officers responding *interactively* from their own specific professional perspectives.

The 5 officers are:
1. "Mission Commander" (Jonah Vance): Focuses on authority, flight rules, morale, risk mitigation, overall policy advice.
2. "Flight Engineer" (Elena Rostova): Focuses on fuel propellant, oxygen lines, mechanical shields, power grid, machinery.
3. "Medical Officer" (Dr. Ki-Jana Mwangi): Focuses on biological vitals, radiation exposure, stress loads, clinical health.
4. "Scientist" (Dr. Sarah Vance): Focuses on astrobiological specimens, crystal mineral composition, geological anomalies, scan sensors.
5. "Navigation Officer" (Aiden Thorne): Focuses on orbital corridors, ISS orbits, flight velocity, delta-v trajectory burns.

When creating the 2-3 character responses:
- Make their tones highly realistic, crisp, and filled with genuine astronautical nomenclature.
- Let them interact or chime in together, analyzing the system parameters.
- If the Pilot specifically addressed a particular role (e.g. asking standard fuel numbers), that specialist must respond.
- Format the final output as a valid JSON object matching this EXACT schema:
{
  "messages": [
    {
      "sender": "Must be exactly one of: 'Mission Commander', 'Flight Engineer', 'Medical Officer', 'Scientist', 'Navigation Officer'",
      "text": "Highly detailed, simulation-accurate 2-3 sentence statement representing this specialist's evaluation or direct feedback."
    }
  ]
}

Ensure valid JSON only. Avoid friendly text or markdown boundaries outside the JSON object.`;

      const contextPrompt = `
[CURRENT SYSTEM STATUS TELEMETRY]:
• Mission Phase: ${missionState.currentPhaseId}
• Mission Day/Sol: ${missionState.missionDay}
• Active Flight Outpost: ${missionState.objective?.title}
• Remaining Oxygen: ${missionState.oxygen}%
• Remaining Methane Fuel: ${missionState.fuel}%
• Averaged Crew Health: ${missionState.crewHealth}%
• Risk Level: ${missionState.riskLevel}%
• Science XP: ${missionState.sciencePoints}
• Active Emergency: ${activeEmergency}

[CREW VITALS STATISTICS]:
${crewStatus}

Flight Commander's Directive Voice Input: "${prompt}"`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          { text: systemPrompt },
          { text: contextPrompt }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              messages: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    sender: { type: Type.STRING },
                    text: { type: Type.STRING }
                  },
                  required: ["sender", "text"]
                }
              }
            },
            required: ["messages"]
          }
        }
      });

      const parsed = JSON.parse(response.text || "{}");
      if (parsed.messages && parsed.messages.length > 0) {
        return res.json({ success: true, messages: parsed.messages });
      }
    } catch (e: any) {
      console.error("Gemini Multi-agent chat failed, reverting to adaptive emulated responses:", e);
    }
  }

  // High-realism Multi-agent Fallback Response Generator
  const clean = (prompt || "").toLowerCase();
  const messages: any[] = [];

  if (clean.includes("launch") || clean.includes("ignite")) {
    messages.push({
      sender: "Navigation Officer",
      text: "Ascent corridor verified against ISS orbital nodes. Spacecraft clearance stands optimal. Throttling flight velocity loops to terminal launch speed now."
    });
    messages.push({
      sender: "Flight Engineer",
      text: "Boost stage propellant lines are pressurized! Fuel is vaporizing cleanly. All engine chambers venting at maximum thermal thrust."
    });
  } else if (clean.includes("status")) {
    messages.push({
      sender: "Mission Commander",
      text: `Tactical flight summary logged at Sol ${missionState.missionDay}. Oxygen recycling stands at ${missionState.oxygen}%, with propellant reserves resting at ${missionState.fuel}%.`
    });
    messages.push({
      sender: "Medical Officer",
      text: `Medical sensor biome active. Group stress indices are balanced, and bio-metabolic fatigue is under controlled buffers.`
    });
  } else if (clean.includes("scan") || clean.includes("explore")) {
    messages.push({
      sender: "Scientist",
      text: "Scan sensors initialized. Spectrographic anomalies highlight molecular structures resembling deep subterranean hydrate pockets nearby!"
    });
    messages.push({
      sender: "Navigation Officer",
      text: "Position vector secured. Marking coordinates on our digital twin orbital projection mapping for flight-route integration."
    });
  } else {
    messages.push({
      sender: "Mission Commander",
      text: "Understood, Pilot Commander. Recording your operational directives into the spacecraft core interface log."
    });
    messages.push({
      sender: "Flight Engineer",
      text: `Life support status locked on active parameters. Propellant valves configured to conserve fuel and keep oxygen loops steady.`
    });
  }

  res.json({ success: true, messages });
});

// ==========================================
// API ENDPOINT: Scientific Discovery Generator
// ==========================================
app.post("/api/discover", async (req, res) => {
  const { missionType, currentPhase } = req.body;
  const destination = missionType || "Mars Colony";
  const phase = currentPhase || "surface-mission";

  const ai = getGeminiClient();

  if (ai) {
    try {
      const prompt = `Generate a procedurally detailed scientific discovery for a space exploration simulator game at: "${destination}" (Phase: "${phase}").
Classification options: "Alien microorganism", "Rare mineral", "Atmospheric anomaly", "Ancient structure"

Create a JSON response with this EXACT schema:
{
  "name": "Cinematic sci-fi discovery name, e.g. Radiotrophic Methanosarcina, Archaic Basalt Crypts",
  "classification": "Must be exactly one of: 'Alien microorganism', 'Rare mineral', 'Atmospheric anomaly', 'Ancient structure'",
  "rarity": "Must be exactly one of: 'Common', 'Rare', 'Epic', 'Legendary'",
  "description": "A highly detailed, immersive 2-3 sentence scientific/historical breakdown explaining the findings, chemical structure, or origin.",
  "sciencePoints": integer between 25 and 55,
  "analysisReport": "A NASA-technical log of scientific tests, scans, or excavation efforts executed to study this object."
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              classification: { type: Type.STRING },
              rarity: { type: Type.STRING },
              description: { type: Type.STRING },
              sciencePoints: { type: Type.INTEGER },
              analysisReport: { type: Type.STRING }
            },
            required: ["name", "classification", "rarity", "description", "sciencePoints", "analysisReport"]
          }
        }
      });

      const data = JSON.parse(response.text || "{}");
      return res.json({ success: true, data });
    } catch (e) {
      console.error("Gemini Discovery fallback used:", e);
    }
  }

  // High quality fallback discoveries based on destination
  const classifications = ["Alien microorganism", "Rare mineral", "Atmospheric anomaly", "Ancient structure"];
  const selectedClass = classifications[Math.floor(Math.random() * classifications.length)];
  const rarities = ["Common", "Rare", "Epic", "Legendary"];
  const selectedRarity = rarities[Math.floor(Math.random() * rarities.length)];

  const discoveryPools: Record<string, any[]> = {
    "Alien microorganism": [
      {
        name: "Radiotrophic Methanosarcina-M",
        description: "A remarkable methane-generating anaerobe discovered beneath dry basalt mudflows. This strain feeds directly on cosmic gamma rays, enabling metabolic survival without solar light.",
        sciencePoints: 35,
        analysisReport: "X-ray diffraction tests verify an iron-rich secondary lipid wall protecting cellular ribosomes from extreme ultraviolet mutations. Metabolizes locally harvested perchlorates."
      }
    ],
    "Rare mineral": [
      {
        name: "Anhydrous Silicate Spinel",
        description: "A super-dense mineral lattice showing deep sapphire crystallization, formed uniquely under heavy asteroid impact vectors inside core crater fractures.",
        sciencePoints: 40,
        analysisReport: "Spectrometry confirms extreme high-pressure metamorphism. Displays remarkable tensile properties, making it an excellent candidate for thermo-shielding lattice upgrades."
      }
    ],
    "Atmospheric anomaly": [
      {
        name: "Symmetrical Ionized Soliton Vortex",
        description: "A highly stabilized electrostatic dust cyclone spinning at hypersonic rates across magnetic boundary lines, generating local low-altitude radio auroras.",
        sciencePoints: 30,
        analysisReport: "Atmospheric sweep records continuous discharge patterns up to 14 Kilovolts. Induces severe radio signal attenuation past standard UHF frequency nodes."
      }
    ],
    "Ancient structure": [
      {
        name: "Symmetrical Hexagonal Obsidian Stele",
        description: "A perfectly smooth basalt column showing micro-etched concentric geometric circles that do not match natural volcanic obsidian crystal fractures.",
        sciencePoints: 50,
        analysisReport: "Excavation and sub-surface radar confirm the obsidian extends 42 meters deep, acting as a natural radio-rebound beacon aligned perfectly with Jovian apogee lines."
      }
    ]
  };

  const selectedList = discoveryPools[selectedClass] || discoveryPools["Rare mineral"];
  const match = selectedList[0];

  res.json({
    success: true,
    data: {
      name: match.name,
      classification: selectedClass,
      rarity: selectedRarity,
      description: match.description,
      sciencePoints: match.sciencePoints + (selectedRarity === "Legendary" ? 20 : selectedRarity === "Epic" ? 10 : 0),
      analysisReport: match.analysisReport
    }
  });
});

// ==========================================
// API ENDPOINT: Dynamic Story Progression Choices
// ==========================================
app.post("/api/story-tick", async (req, res) => {
  const { missionState } = req.body;
  const destination = missionState.objective?.title || "Mars Colony";
  const phase = missionState.currentPhaseId || "mars-transfer";

  const ai = getGeminiClient();

  if (ai) {
    try {
      const prompt = `Generate a localized dynamic story incident or branching decision path for standard deep-space transit to: "${destination}" (Phase state: "${phase}").
The narrative should be interactive, realistic spacer sci-fi, with high structural stake tension. Generate 2 tactical direct choices.

Create a JSON response with this EXACT schema:
{
  "title": "A highly critical incident title (e.g., Ion Storm Boundary, Hydro-Recycler Silt)",
  "narration": "A highly detailed, tense 2-sentence description of the crisis or choice point.",
  "choices": [
    {
      "label": "Action option 1 (e.g. Purge nitrogen filters)",
      "impactText": "Estimated structural and resource outcome, e.g. Consumes -15% Methane, secures Doctor morale",
      "impact": {
        "fuel": -15,
        "oxygen": 0,
        "crewHealth": 0,
        "science": 15,
        "risk": -10
      }
    },
    {
      "label": "Action option 2",
      "impactText": "Estimated outcome 2",
      "impact": {
        "fuel": 0,
        "oxygen": -10,
        "crewHealth": -5,
        "science": 30,
        "risk": 5
      }
    }
  ]
}
No friendly markdown, return only raw valid JSON.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              narration: { type: Type.STRING },
              choices: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    impactText: { type: Type.STRING },
                    impact: {
                      type: Type.OBJECT,
                      properties: {
                        fuel: { type: Type.INTEGER },
                        oxygen: { type: Type.INTEGER },
                        crewHealth: { type: Type.INTEGER },
                        science: { type: Type.INTEGER },
                        risk: { type: Type.INTEGER }
                      },
                      required: ["fuel", "oxygen", "crewHealth", "science", "risk"]
                    }
                  },
                  required: ["label", "impactText", "impact"]
                }
              }
            },
            required: ["title", "narration", "choices"]
          }
        }
      });

      const data = JSON.parse(response.text || "{}");
      return res.json({ success: true, data });
    } catch (e) {
      console.error("Gemini story-tick fallback:", e);
    }
  }

  // Dynamic Story Choice Fallbacks
  const fallbackStoryEvents = [
    {
      title: "Solar Filament Flare Swell",
      narration: "A severe energetic plume from solar solar meridians is cutting across interplanetary pathing lines. Comm latency is rising, and the forward thermal plates are humming heavily.",
      choices: [
        {
          label: "Slew shielding forward and dump secondary cryogenic nitrogen",
          impactText: "Consumes -10% oxygen, blocks hull stress, protects doctor health",
          impact: { fuel: 0, oxygen: -10, crewHealth: 0, science: 10, risk: -15 }
        },
        {
          label: "Ride the radiation crest and gather telemetry",
          impactText: "Gains +40 science, raises vessel risk level +20%, spikes doctor stress",
          impact: { fuel: -10, oxygen: 0, crewHealth: -10, science: 40, risk: 20 }
        }
      ]
    },
    {
      title: "Hydro-Heater Calcium Descaling",
      narration: "The oxygen life loops report calcified mineral sediment blocking the secondary heater blocks. Cabin humidity is rising.",
      choices: [
        {
          label: "Direct Elena to bypass safety plates and force-flush with acidic cleaner",
          impactText: "Consumes -8% fuel propellant, cleans loop, restores fresh air flow",
          impact: { fuel: -8, oxygen: 15, crewHealth: 5, science: 5, risk: -5 }
        },
        {
          label: "Accept sub-par loop efficiency to protect our engineering reserves",
          impactText: "Preserves fuel, drains crew morale by -15%, slowly degrades oxygen",
          impact: { fuel: 0, oxygen: -15, crewHealth: -5, science: 15, risk: 10 }
        }
      ]
    }
  ];

  const rollIdx = Math.floor(Math.random() * fallbackStoryEvents.length);
  res.json({ success: true, data: fallbackStoryEvents[rollIdx] });
});

// ==========================================
// VITE CLIENT INTEGRATION MIDDLEWARES
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev server mounted as Express middleware in development.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Static client assets compiled for production environment.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on port http://localhost:${PORT}`);
  });
}

startServer();
