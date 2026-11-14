import type { Stamp } from "@scend/contracts";

export type Folder = {
  id: string;
  name: string;
  stamps: Stamp[];
  // Picked with the colour picker; shown as a pastel of the same hue.
  colour: string;
};

// Realistic names and sizes: one empty, one with a single stamp, one long name, one holding everything.
// Colours as people might pick them: strong, dark, grey and white, to show they all turn into matching pastels.
const FOLDERS: { name: string; picks: number[] | "all"; colour: string }[] = [
  { name: "Summer", picks: [0, 2, 4, 5, 7], colour: "#ff3b30" },
  { name: "Office", picks: [1, 3, 6], colour: "#2f6fde" },
  { name: "Date night", picks: [], colour: "#7b2cbf" },
  { name: "Gifts from Mum", picks: [5], colour: "#ffd60a" },
  { name: "Winter evenings by the fireplace", picks: "all", colour: "#1b998b" },
  { name: "Layering", picks: [2, 6], colour: "#ff8fab" },
  { name: "Travel", picks: [1, 4], colour: "#00b4d8" },
  { name: "Rainy days", picks: [0, 3, 7], colour: "#495057" },
  { name: "Signature", picks: [4], colour: "#000000" },
  { name: "Samples to finish", picks: [6, 7, 1, 2], colour: "#ff7b00" },
  { name: "Spring", picks: [0, 5], colour: "#70e000" },
  { name: "Weekend", picks: [3], colour: "#ffffff" },
];

export function getMockFolders(saved: Stamp[], count: number): Folder[] {
  return FOLDERS.slice(0, count).map((folder, index) => ({
    id: `folder-${index}`,
    name: folder.name,
    stamps: folder.picks === "all" ? saved : folder.picks.flatMap((pick) => saved[pick] ?? []),
    colour: folder.colour,
  }));
}
