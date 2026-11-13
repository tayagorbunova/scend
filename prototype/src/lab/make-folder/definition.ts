import type { Exploration } from "../types.ts";

// "New folder" turns the collection into a making mode: the tile's label becomes the name field, every stamp can be
// ticked, and a search sits above the grid. The envelope fills with your picks and a bar holds Create and Cancel; Pale won: every stamp is pale until you pick it, and picking brings back its colour.
export const makeFolder: Exploration = {
  id: "make-folder",
  title: "Making a folder",
  place: { kind: "replica", path: "/collection" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "pale",
        name: "Pale",
        controls: {
          pale: { kind: "range", label: "Unpicked", min: 0.2, max: 0.9, step: 0.05, unit: "", default: 0.65 },
        },
      },
    ],
  },
};
