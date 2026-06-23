# 🌌 NOVA — AI-Powered Full-Stack Mars Mission Simulator

Welcome to the **NOVA Virtual Mars Mission Simulator**, an immersive, high-fidelity tactical flight simulation environment. The application places you in the captain's seat as the **Flight Commander**, backed by **NOVA (Neural Operations Virtual Assistant)** and a crew of 5 specialized officers, represented by a multi-agent Gemini AI system on the Express backend.

The simulator bridges **dynamic game-state survival systems** with **real-time outer-space telemetry databases** queried directly from NASA endpoints.

---

## 🚀 Architectural Overview

NOVA is designed as a full-stack, decoupled architecture leveraging a React-powered HUD on the client and a TypeScript Express server on the backend to guarantee API key security and high-efficiency data fetching.

```
       +-------------------------------------------------------------+
       |                  CLIENT - REACT INTERACTIVE HUD             |
       |  - Tactical Console   - Real-time Orbit Visualizers         |
       |  - Voice Synthesis    - Mission Command Input               |
       +------------------------------+------------------------------+
                                      |
                               HTTP   |   REST APIs
                                      v
       +-------------------------------------------------------------+
       |                  BACKEND - EXPRESS SERVER                   |
       |  - System & Route Controllers                               |
       |  - Lazy-loaded @google/genai SDK Orchestrator               |
       |  - NASA API Proxies (ISS, NEOWS Radar, Mars Rover Weather)  |
       +------------------------------+------------------------------+
                                      |
                +---------------------+---------------------+
                |                                           |
                v                                           v
       +-------------------+                       +------------------+
       |   GEMINI MODELS   |                       |     NASA API     |
       |  - 3.5 Flash      |                       |  - Space Tracker |
       |  - JSON Schemas   |                       |  - Asteroid Feed |
       +-------------------+                       +------------------+
```

---

## 📊 Double-Engine Simulation Architecture

NOVA operates on a **Double-Engine** pattern, aligning procedural simulation mechanics with live NASA telemetries:

### 1. Active Simulation State Engine
The application maintains a complex matrix of real-time survival and logistics factors on the client, persisting data to `localStorage` for uninterrupted mission preservation:
*   **💨 Oxygen Circulation**: Baselines at 100%. Structural breaches or environmental damage cause oxygen pressure depletion, requiring immediate engineer attention.
*   **⚡ Methane Propellant**: Liquid methane fuel spent during launch vectors, delta-v trajectory adjustments, and landing sky-crane burns. Keeping reserves healthy is vital for survival.
*   **🫀 Crew Biorhythms**: Tracks physical health, fatigue levels, and cognitive stress for each individual crew member. Radiation spikes or atmospheric drops drain health and spike stress.
*   **📈 Incident Risk**: A dynamic statistical coefficient based on current speed, solar shielding coverage, and planetary friction. Higher risk levels increase the frequency of emergencies.
*   **🛰️ Trajectory Delta**: Real-time positional tracking showing distance remaining to the targeted landing site (e.g. $225,300,000$ km to Jezero Crater).

### 2. Live Space Telemetry Proxies
When the Commander opens the **NASA SENSORS FEED** (NASA GPS Tracker), the backend initializes real-time proxy connections to stream live astronomical datasets:

| Endpoint | Target Feed | Captured Metadata Parameters | Fallback Mode |
| :--- | :--- | :--- | :--- |
| `/api/iss-telemetry` | **NASA ISS Tracker** | Latitude, Longitude, Altitude (KM), Orbital Velocity (KM/H), Visibility Status (Daylight vs. Eclipsed) | **High-Fidelity Math Emulator**: Computes accurate real-time sinusoidal orbit projections when offline. |
| `/api/asteroid-telemetry` | **NASA NEOWS Radar** | Name index, Estimated diameter (M), Relative flight velocity (KM/S), Lunar/Astronomical Miss Distance (AU), Potentially Hazardous Flag | **JPL Radar Cache**: Feeds actual historical threats (Apophis, Bennu, Toutatis) with real alert levels. |
| `/api/mars-telemetry` | **Mars Climate Station** | Accurate Martian Sol translation, Maximum/Minimum seasonal temperatures (°C), Atmospheric Surface Pressure (PA), Wind velocities, Radiation index (mSv/yr) | **Jezero Station Simulator**: Synthesizes diurnal pressure curves matching Mars exploration benchmarks. |

---

## 🤖 Multi-Agent Gemini Intelligence & Crew Communication

The core AI interaction loop runs through the `/api/chat` route, powered by the **Gemini 3.5 Flash** model with strict JSON schema definitions to return complex, multi-agent narratives.

### 1. The 5-Specialist Cognitive Bridge
Rather than returning a single monolithic AI message, Gemini acts as a neural bridge representing five highly trained space flight officers. Each officer possesses unique traits, distinct speaking styles, and designated mechanical roles:

*   **👨‍✈️ Jonah Vance (Mission Commander)**: Focuses on crew safety, global directives, operational flight rules, and overall mission success.
*   **🔧 Elena Rostova (Flight Engineer)**: Analyzes fuel piping pressure, radiation shielding grids, thruster temperature valves, and mechanical hull stress.
*   **🩺 Dr. Ki-Jana Mwangi (Medical Officer)**: Monitors astronaut biosensors, metabolic rates, microgravity syndrome, radiation fatigue, and psychological stress.
*   **🔬 Dr. Sarah Vance (Scientist)**: Evaluates spectrographic sensor data, mineral anomalies, astrobiological samples, and drill core deposits.
*   **🛰️ Aiden Thorne (Navigation Officer)**: Calculates orbital rendezvous profiles, gravity assists, drift compensation, and maps real ISS trajectory overlays.

### 2. Cognitive Voice Uplink (Text-To-Speech)
The simulator integrates a local **Web Speech Voice Synthesis** module with customized parameters corresponding to each specialist officer's voice profile. When a response is received, the corresponding audio voice is automatically generated:

*   *Mission Commander*: Deep, slow, and commanding (`pitch: 0.95`, `rate: 0.95`)
*   *Flight Engineer*: Sharp, quick, and operational (`pitch: 1.05`, `rate: 1.10`)
*   *Medical Officer*: Calming, rhythmic, and clinical (`pitch: 1.20`, `rate: 0.95`)
*   *Scientist*: Enthusiastic, fast, and inquisitive (`pitch: 1.15`, `rate: 1.05`)
*   *Navigation Officer*: Precise, calculated, and serious (`pitch: 0.85`, `rate: 1.00`)

Commanders can easily mute or unmute the cognitive audio channel using the toggle in the **Crew Channels** dashboard.

### 3. Contextual Consultation Commands
On the **Crew** tab, you can click **CONSULT** next to any officer to auto-generate a context-rich, role-specific query directed to that specialist's systems.

---

## 🎮 Interface Architecture (Interactive Tabs)

The HUD Dashboard is a retro-futuristic dark neon space console divided into specialized tactical components:

1.  **CELESTIAL SCANNER (Visualizer)**: Displays interactive, animated orbital telemetry dials tracking oxygen, methane fuel, crew health, and distance.
2.  **RADAR MATRIX SWEEP (Radar)**: A custom animated pulse grid mapping near-vessel hazard threat levels.
3.  **GALAXY TRANSIT ORBITS (Map)**: Interactive vector-drawn orbit mapping illustrating your trajectory transit from Earth through Deep Space to Mars.
4.  **RESEARCH CACHE (Research)**: Stores all procedurally generated scientific findings gathered throughout exploration sweeps.
5.  **LEADERBOARD REGISTRY (Leaderboard)**: Ranks your science achievements against famous fictional and historical astronauts.
6.  **NASA SENSORS FEED (NASA GPS)**: Displays real-time ISS coordinates, NEOWS asteroid sweeps, and actual Martian weather.
7.  **CREW CHANNELS (Crew)**: Interactive console to toggle the voice synthesis engine, monitor individual health stats, and consult specialized agents.
8.  **NASA MISSION DEBRIEF (Debrief)**: Generates a complete flight analysis report upon landing or system failure.

---

## 🛠️ Procedural API Endpoints

The backend Express app includes robust, secure routes utilizing **structured output schemas** to build the sandbox:

*   **`POST /api/generate-mission`**: Creates custom campaigns (e.g. *Hadrian Rust Citadel*, *Psyche Core Capture*, *Artemis Shackleton Well*) adjusting science thresholds and bonus goals.
*   **`POST /api/discover`**: Generates rare and legendary scientific finds (e.g. *Radiotrophic Methanosarcina-M*, *Symmetrical Hexagonal Obsidian Stele*) based on the current exploration zone.
*   **`POST /api/story-tick`**: Triggers emergency branching plot nodes (e.g. *Solar Filament Flare Swell*, *Hydro-Heater Calcium Descaling*) where your choice immediately alters ship resources and risk levels.

---

## 📦 Installation & Developer Setup

### Prerequisites
*   Node.js (v18 or higher recommended)
*   npm (v9 or higher)

### 1. Clone & Install Dependencies
Navigate into the project root directory and run:
```bash
npm install
```

### 2. Configure Environment Secrets
Create a `.env` file in the root directory and add your Gemini API Key (do **not** prefix it with `VITE_` to ensure it remains protected on the backend):
```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

### 3. Start Development Server
```bash
npm run dev
```
The server will boot on port `3000`. Open `http://localhost:3000` in your browser.

### 4. Compiling & Building for Production
The production build bundles the React client into static assets and compiles the TypeScript Express backend into a single, optimized, standalone CommonJS module using `esbuild`:
```bash
npm run build
npm start
```

---

## 📄 Licensing & Distribution

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.

*Simulated Deep-Space Operations coordinated by NASA JPL Systems Simulation Branch.*
