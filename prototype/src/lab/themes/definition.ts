import type { Control, Exploration, Swatch } from "../types.ts";

const SWATCHES: [Swatch, ...Swatch[]] = [
  { id: "356.86:1", name: "Vivid pink", colour: "oklch(62.97% 0.1998 356.86)" },
  { id: "26.86:1", name: "Vivid coral", colour: "oklch(62.97% 0.1998 26.86)" },
  { id: "56.86:1", name: "Vivid orange", colour: "oklch(62.97% 0.1527 56.86)" },
  { id: "86.86:1", name: "Vivid gold", colour: "oklch(62.97% 0.1289 86.86)" },
  { id: "116.86:1", name: "Vivid lime", colour: "oklch(62.97% 0.1451 116.86)" },
  { id: "146.86:1", name: "Vivid green", colour: "oklch(62.97% 0.1879 146.86)" },
  { id: "176.86:1", name: "Vivid teal", colour: "oklch(62.97% 0.1170 176.86)" },
  { id: "206.86:1", name: "Vivid cyan", colour: "oklch(62.97% 0.1080 206.86)" },
  { id: "236.86:1", name: "Vivid blue", colour: "oklch(62.97% 0.1373 236.86)" },
  { id: "266.86:1", name: "Vivid indigo", colour: "oklch(62.97% 0.1981 266.86)" },
  { id: "296.86:1", name: "Vivid violet", colour: "oklch(62.97% 0.1998 296.86)" },
  { id: "326.86:1", name: "Vivid magenta", colour: "oklch(62.97% 0.1998 326.86)" },
  { id: "356.86:0.6", name: "Soft pink", colour: "oklch(62.97% 0.1199 356.86)" },
  { id: "26.86:0.6", name: "Soft coral", colour: "oklch(62.97% 0.1199 26.86)" },
  { id: "56.86:0.459", name: "Soft orange", colour: "oklch(62.97% 0.0917 56.86)" },
  { id: "86.86:0.387", name: "Soft gold", colour: "oklch(62.97% 0.0773 86.86)" },
  { id: "116.86:0.436", name: "Soft lime", colour: "oklch(62.97% 0.0871 116.86)" },
  { id: "146.86:0.564", name: "Soft green", colour: "oklch(62.97% 0.1127 146.86)" },
  { id: "176.86:0.351", name: "Soft teal", colour: "oklch(62.97% 0.0701 176.86)" },
  { id: "206.86:0.324", name: "Soft cyan", colour: "oklch(62.97% 0.0647 206.86)" },
  { id: "236.86:0.412", name: "Soft blue", colour: "oklch(62.97% 0.0823 236.86)" },
  { id: "266.86:0.595", name: "Soft indigo", colour: "oklch(62.97% 0.1189 266.86)" },
  { id: "296.86:0.6", name: "Soft violet", colour: "oklch(62.97% 0.1199 296.86)" },
  { id: "326.86:0.6", name: "Soft magenta", colour: "oklch(62.97% 0.1199 326.86)" },
  { id: "356.86:0.3", name: "Muted pink", colour: "oklch(62.97% 0.0599 356.86)" },
  { id: "26.86:0.3", name: "Muted coral", colour: "oklch(62.97% 0.0599 26.86)" },
  { id: "56.86:0.229", name: "Muted orange", colour: "oklch(62.97% 0.0458 56.86)" },
  { id: "86.86:0.194", name: "Muted gold", colour: "oklch(62.97% 0.0388 86.86)" },
  { id: "116.86:0.218", name: "Muted lime", colour: "oklch(62.97% 0.0436 116.86)" },
  { id: "146.86:0.282", name: "Muted green", colour: "oklch(62.97% 0.0563 146.86)" },
  { id: "176.86:0.176", name: "Muted teal", colour: "oklch(62.97% 0.0352 176.86)" },
  { id: "206.86:0.162", name: "Muted cyan", colour: "oklch(62.97% 0.0324 206.86)" },
  { id: "236.86:0.206", name: "Muted blue", colour: "oklch(62.97% 0.0412 236.86)" },
  { id: "266.86:0.297", name: "Muted indigo", colour: "oklch(62.97% 0.0593 266.86)" },
  { id: "296.86:0.3", name: "Muted violet", colour: "oklch(62.97% 0.0599 296.86)" },
  { id: "326.86:0.3", name: "Muted magenta", colour: "oklch(62.97% 0.0599 326.86)" },
];

const logo: Control = { kind: "choice", label: "Logo", options: ["Theme", "Pink"], default: "Theme" };

const scheme: Control = { kind: "choice", label: "Scheme", options: ["Light", "Dark"], default: "Dark" };

function range(label: string, min: number, max: number, step: number, value: number): Control {
  return { kind: "range", label, min, max, step, unit: "", default: value };
}

export const themes: Exploration = {
  id: "themes",
  title: "Themes",
  place: { kind: "replica", path: "/collection" },
  stage: {
    kind: "versions",
    versions: [
      {
        id: "soft",
        name: "Soft",
        controls: {
          colour: { kind: "swatches", label: "Colour", columns: 12, options: SWATCHES, default: "356.86:1" },
          paperTint: range("Paper tint", 0, 2.5, 0.05, 1),
          logo,
          scheme,
        },
      },
      {
        id: "ink",
        name: "Ink",
        controls: {
          paper: range("Paper lightness", -0.03, 0.05, 0.005, 0.02),
          accentDepth: range("Accent depth", 0.1, 0.5, 0.01, 0.38),
          logo,
          scheme,
        },
      },
      {
        id: "adjusted",
        name: "Adjusted",
        controls: {
          paperTint: range("Paper tint", 0, 2.5, 0.05, 1),
          logo,
          scheme,
        },
      },
      {
        id: "exact",
        name: "Exact",
        controls: {
          paperTint: range("Paper tint", 0, 2.5, 0.05, 1),
          logo,
          scheme,
        },
      },
    ],
  },
};
