import type { Exploration } from "../types.ts";

// An open folder's own controls. Edit reuses the making mode, filled with the folder's name and stamps, so renaming
// and adding or removing stamps are one action; Delete asks first. Header won: the folder's name as a title above the grid, with its count, Edit and Delete.
export const folderControls: Exploration = {
  id: "folder-controls",
  title: "Open folder",
  place: { kind: "replica", path: "/collection" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "header",
        name: "Header",
        controls: {
          titleSize: { kind: "range", label: "Title size", min: 1, max: 2.5, step: 0.125, unit: "rem", default: 1.75 },
        },
      },
    ],
  },
};
