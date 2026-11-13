import type { Controls, Exploration } from "../types.ts";

const SHELF: Controls = {
  folders: { kind: "range", label: "Folders", min: 0, max: 12, step: 1, unit: "", default: 4 },
  row: { kind: "choice", label: "Row", options: ["wrap", "scroll"], default: "wrap" },
};

// Your own folders on the collection shelf, after Drafts. Twins won: the same glassine envelope as Drafts.
export const customFolders: Exploration = {
  id: "custom-folders",
  title: "Custom folders",
  place: { kind: "replica", path: "/collection" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "twins",
        name: "Twins",
        controls: {
          ...SHELF,
          whiteness: { kind: "range", label: "Whiteness", min: 0.1, max: 0.6, step: 0.05, unit: "", default: 0.3 },
        },
      },
    ],
  },
};
