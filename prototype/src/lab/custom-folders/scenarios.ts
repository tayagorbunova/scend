import type { Stamp } from "@scend/contracts";
import { NEW_FOLDER_COLOUR, type Making } from "./making";
import { getMockFolders, type Folder } from "./mock-folders";

export const DRAFTS_ID = "drafts";

// What a state seeds; the shelf stays interactive from there.
export type Scenario = {
  folders: Folder[];
  openId: string | null;
  making: Making | null;
  isDeleteAsked: boolean;
  isLeaveAsked: boolean;
  isEmptyErrorShown: boolean;
  isColourOpen: boolean;
  preview: { id: string; kind: "hover" | "focus" } | null;
};

const SHELF_FOLDERS = 4;
const MANY_FOLDERS = 12;

function newFolder(changes: Partial<Making> = {}): Making {
  return { editing: null, name: "", colour: NEW_FOLDER_COLOUR, picked: [], query: "", ...changes };
}

function editFolder(folder: Folder, changes: Partial<Making> = {}): Making {
  return {
    editing: folder.id,
    name: folder.name,
    colour: folder.colour,
    picked: folder.stamps.map((stamp) => stamp.id),
    query: "",
    ...changes,
  };
}

export function getScenario(state: string, saved: Stamp[], folders = getMockFolders(saved, SHELF_FOLDERS)): Scenario {
  const [summer, , dateNight] = folders;
  const base: Scenario = {
    folders,
    openId: null,
    making: null,
    isDeleteAsked: false,
    isLeaveAsked: false,
    isEmptyErrorShown: false,
    isColourOpen: false,
    preview: null,
  };

  switch (state) {
    case "hover":
      return { ...base, preview: summer ? { id: summer.id, kind: "hover" } : null };
    case "focus":
      return { ...base, preview: summer ? { id: summer.id, kind: "focus" } : null };
    case "open":
      return { ...base, openId: summer?.id ?? null };
    case "empty":
      return { ...base, openId: dateNight?.id ?? null };
    case "drafts":
      return { ...base, openId: DRAFTS_ID };
    case "delete":
      return { ...base, openId: summer?.id ?? null, isDeleteAsked: true };
    case "none":
      return { ...base, folders: [] };
    case "many":
      return { ...base, folders: getMockFolders(saved, MANY_FOLDERS) };
    case "making":
      return { ...base, making: newFolder() };
    case "picking":
      return {
        ...base,
        making: newFolder({ name: "Rainy evenings", colour: "#2f6fde", picked: saved.slice(0, 3).map((stamp) => stamp.id) }),
      };
    case "no-name":
      return { ...base, making: newFolder(), isEmptyErrorShown: true };
    case "used-name":
      return { ...base, making: newFolder({ name: "summer" }) };
    case "no-match":
      return { ...base, making: newFolder({ name: "Travel", query: "Tom Ford Ombré" }) };
    case "colour":
      return { ...base, making: newFolder({ name: "Rainy evenings", colour: "#2f6fde" }), isColourOpen: true };
    case "editing":
      return { ...base, openId: summer?.id ?? null, making: summer ? editFolder(summer) : null };
    case "leaving":
      return {
        ...base,
        openId: summer?.id ?? null,
        making: summer ? editFolder(summer, { picked: summer.stamps.slice(1).map((stamp) => stamp.id) }) : null,
        isLeaveAsked: true,
      };
    default:
      return base;
  }
}
