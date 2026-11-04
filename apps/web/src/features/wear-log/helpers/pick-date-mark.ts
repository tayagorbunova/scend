import type { Wear } from "@scend/contracts";

const SHAPES = ["ring", "oval", "box", "scallop"] as const;
const INKS = ["navy", "rose", "ochre", "teal", "indigo", "plum"] as const;
const MAX_TILT_DEGREES = 12;

export type DateMarkShape = (typeof SHAPES)[number];

function seededRandom(seed: string) {
  let state = [...seed].reduce((hash, character) => (hash * 31 + character.charCodeAt(0)) >>> 0, 7);

  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;

    return state / 2 ** 32;
  };
}

function pickFrom<T>(options: readonly [T, ...T[]], value: number) {
  return options[Math.floor(value * options.length)] ?? options[0];
}

export function pickDateMark(wearId: Wear["id"]) {
  const random = seededRandom(wearId);

  return {
    shape: pickFrom(SHAPES, random()),
    ink: pickFrom(INKS, random()),
    tilt: (random() * 2 - 1) * MAX_TILT_DEGREES,
  };
}
