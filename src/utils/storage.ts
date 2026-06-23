import { MissionState } from "../types";

const ACTIVE_SLOT_KEY = "nova_active_slot_id";
const SLOTS_LIST_KEY = "nova_save_slots_list";

export interface SaveSlotMetadata {
  slotId: string;
  name: string;
  timestamp: string;
  day: number;
  phaseName: string;
  isComplete: boolean;
}

// Save the active game state to the currently selected slot
export const saveMissionState = (state: MissionState, slotId: string = "slot_1", name: string = "Apollo Mars Transit"): void => {
  try {
    const storageKey = `nova_save_slot_${slotId}`;
    localStorage.setItem(storageKey, JSON.stringify(state));
    localStorage.setItem(ACTIVE_SLOT_KEY, slotId);

    // Update metadata list
    const slots = getSaveSlotsList();
    const existingIndex = slots.findIndex(s => s.slotId === slotId);
    
    const metadata: SaveSlotMetadata = {
      slotId,
      name,
      timestamp: new Date().toLocaleDateString() + " " + new Date().toTimeString().split(" ")[0],
      day: state.missionDay,
      phaseName: state.currentPhaseId,
      isComplete: state.isMissionComplete
    };

    if (existingIndex >= 0) {
      slots[existingIndex] = metadata;
    } else {
      slots.push(metadata);
    }

    localStorage.setItem(SLOTS_LIST_KEY, JSON.stringify(slots));
  } catch (error) {
    console.error("NOVA Storage Failure: Save failed.", error);
  }
};

// Retrieve slots directory
export const getSaveSlotsList = (): SaveSlotMetadata[] => {
  try {
    const list = localStorage.getItem(SLOTS_LIST_KEY);
    return list ? JSON.parse(list) : [
      {
        slotId: "slot_1",
        name: "Standard Campaign",
        timestamp: "Initial Slot",
        day: 0,
        phaseName: "pre-launch",
        isComplete: false
      }
    ];
  } catch (e) {
    return [];
  }
};

// Retrieve currently active slot ID
export const getActiveSlotId = (): string => {
  return localStorage.getItem(ACTIVE_SLOT_KEY) || "slot_1";
};

// Load a specific slot
export const loadMissionState = (slotId: string = "slot_1"): MissionState | null => {
  try {
    const storageKey = `nova_save_slot_${slotId}`;
    const data = localStorage.getItem(storageKey);
    if (!data) return null;
    return JSON.parse(data) as MissionState;
  } catch (error) {
    console.error("NOVA Storage Failure: Unparseable data.", error);
    return null;
  }
};

// Delete a saving slot
export const deleteSaveSlot = (slotId: string): void => {
  try {
    localStorage.removeItem(`nova_save_slot_${slotId}`);
    let slots = getSaveSlotsList();
    slots = slots.filter(s => s.slotId !== slotId);
    localStorage.setItem(SLOTS_LIST_KEY, JSON.stringify(slots));
  } catch (e) {
    console.error("NOVA Storage Failure: Unable to delete slot.", e);
  }
};

export const clearMissionState = (slotId: string = "slot_1"): void => {
  try {
    localStorage.removeItem(`nova_save_slot_${slotId}`);
  } catch (error) {
    console.error("NOVA Storage Failure: Clear failed.", error);
  }
};

// Global achievements persistent tracking (outside individual save slots)
const ACHIEVEMENTS_KEY = "nova_global_achievements";

export const getGlobalAchievements = (): string[] => {
  try {
    const data = localStorage.getItem(ACHIEVEMENTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

export const saveGlobalAchievement = (id: string): string[] => {
  try {
    const current = getGlobalAchievements();
    if (!current.includes(id)) {
      current.push(id);
      localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(current));
    }
    return current;
  } catch (e) {
    return [];
  }
};
