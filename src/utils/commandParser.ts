/**
 * Pre-processes commander input and maps it to official system commands.
 * Encourages a clean terminal interface while being supportive of minor variations.
 */
export const COMMANDS = {
  START_MISSION: "start mission",
  LAUNCH: "launch",
  STATUS: "status",
  SCAN: "scan systems",
  CONTINUE: "continue",
  REPAIR: "repair",
  SHIELD: "shield",
  REROUTE: "reroute",
  STABILIZE: "stabilize",
  LAND: "land",
  EXPLORE: "explore",
  HELP: "help",
  RESET: "reset mission",
  ANALYZE: "analyze"
} as const;

export type SimulationCommand = typeof COMMANDS[keyof typeof COMMANDS] | "unknown";

export interface ParsedCommand {
  command: SimulationCommand;
  rawInput: string;
  arguments: string[];
}

export const parseCommand = (input: string): ParsedCommand => {
  const normalized = input.trim().toLowerCase();
  
  const parsed: ParsedCommand = {
    command: "unknown",
    rawInput: input,
    arguments: []
  };

  if (!normalized) return { ...parsed, command: "help" };

  // 1. Direct command match checks
  if (normalized === "start mission" || normalized === "start") {
    parsed.command = "start mission";
    return parsed;
  }
  if (normalized === "reset mission" || normalized === "reset" || normalized === "restart") {
    parsed.command = "reset mission";
    return parsed;
  }
  if (normalized === "launch" || normalized === "takeoff" || normalized === "ignite") {
    parsed.command = "launch";
    return parsed;
  }
  if (normalized === "status" || normalized === "telemetry" || normalized === "report" || normalized === "stats") {
    parsed.command = "status";
    return parsed;
  }
  if (normalized === "scan systems" || normalized === "scan" || normalized === "diagnostics" || normalized === "sensor") {
    parsed.command = "scan systems";
    return parsed;
  }
  if (normalized === "continue" || normalized === "next" || normalized === "proceed" || normalized === "advance") {
    parsed.command = "continue";
    return parsed;
  }
  if (normalized === "land" || normalized === "descend" || normalized === "touchdown") {
    parsed.command = "land";
    return parsed;
  }
  if (normalized === "explore" || normalized === "eva" || normalized === "survey" || normalized === "sample") {
    parsed.command = "explore";
    return parsed;
  }
  if (normalized === "help" || normalized === "commands" || normalized === "command list" || normalized === "?") {
    parsed.command = "help";
    return parsed;
  }
  if (normalized === "analyze" || normalized === "opinion" || normalized === "advisor" || normalized === "recommend") {
    parsed.command = "analyze";
    return parsed;
  }

  // 2. Keyword/Prefix matching (handles writing helper words e.g., "please repair", "repair the leak")
  if (normalized.startsWith("repair") || normalized.includes("repair")) {
    parsed.command = "repair";
    parsed.arguments = normalized.split(" ").filter(w => w !== "repair");
    return parsed;
  }
  if (normalized.startsWith("shield") || normalized.includes("shield") || normalized.includes("deflect") || normalized.includes("polarize")) {
    parsed.command = "shield";
    parsed.arguments = normalized.split(" ").filter(w => w !== "shield");
    return parsed;
  }
  if (normalized.startsWith("reroute") || normalized.includes("reroute") || normalized.includes("re-route") || normalized.includes("navigate") || normalized.includes("replot")) {
    parsed.command = "reroute";
    parsed.arguments = normalized.split(" ").filter(w => w !== "reroute");
    return parsed;
  }
  if (normalized.startsWith("stabilize") || normalized.includes("stabilize") || normalized.includes("stabilise") || normalized.includes("cool")) {
    parsed.command = "stabilize";
    parsed.arguments = normalized.split(" ").filter(w => w !== "stabilize");
    return parsed;
  }

  // 3. Fallback check for key command items anywhere in statement
  if (normalized.includes("launch")) {
    parsed.command = "launch";
  } else if (normalized.includes("status")) {
    parsed.command = "status";
  } else if (normalized.includes("scan")) {
    parsed.command = "scan systems";
  } else if (normalized.includes("continue")) {
    parsed.command = "continue";
  } else if (normalized.includes("land")) {
    parsed.command = "land";
  } else if (normalized.includes("explore")) {
    parsed.command = "explore";
  } else if (normalized.includes("help") || normalized.includes("instructions")) {
    parsed.command = "help";
  } else if (normalized.includes("reset") || normalized.includes("reboot")) {
    parsed.command = "reset mission";
  } else if (normalized.includes("analyze") || normalized.includes("recommend") || normalized.includes("advisor")) {
    parsed.command = "analyze";
  }

  return parsed;
};
