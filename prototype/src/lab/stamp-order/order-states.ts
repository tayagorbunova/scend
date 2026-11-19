import type { Stamp } from "@scend/contracts";

// How a state saves: to the fake API, never (its stamps are made up), or by failing.
export type SaveMode = "save" | "local" | "fail";

// A gesture a state plays on its own once it shows, so it can be seen without dragging.
export type Gesture = "pointer-drag" | "keyboard-drag";

type OrderState = {
  makeStamps: (saved: Stamp[]) => Stamp[];
  save: SaveMode;
  gesture: Gesture | null;
  // Opens as if the last move couldn't be saved.
  hasFailed?: boolean;
};

const STRESS_NAMES = [
  ["Maison Francis Kurkdjian Paris", "Baccarat Rouge 540 Extrait de Parfum Édition Limitée Collector 2026"],
  ["🌸", "🌸"],
  ["資生堂", "夜桜の香り"],
  ["أمواج", "عود ملكي"],
  ["X", "Y"],
];

function copyStamps(saved: Stamp[], count: number) {
  return Array.from({ length: count }, (_, index): Stamp => {
    const stamp = saved[index % saved.length]!;

    return index < saved.length ? stamp : { ...stamp, id: `${stamp.id}-copy-${index}` };
  });
}

function rename(stamp: Stamp, [brand, name]: string[]): Stamp {
  const names = [brand!, name!];
  const texts = stamp.design.texts.map((text, index) => ({ ...text, text: names[index] ?? text.text }));

  return { ...stamp, design: { ...stamp.design, texts } };
}

function makeStressStamps(saved: Stamp[]) {
  return copyStamps(saved, 60).map((stamp, index) => {
    if (index === 2) {
      return { ...stamp, thumbnailUrl: "/missing-stamp.webp" };
    }

    const names = STRESS_NAMES[index];

    return names ? rename(stamp, names) : stamp;
  });
}

const ORDER_STATES: Record<string, OrderState> = {
  default: { makeStamps: (saved) => saved, save: "save", gesture: null },
  folder: { makeStamps: (saved) => saved, save: "save", gesture: null },
  one: { makeStamps: (saved) => saved.slice(0, 1), save: "local", gesture: null },
  many: { makeStamps: (saved) => copyStamps(saved, 40), save: "local", gesture: null },
  dragging: { makeStamps: (saved) => saved, save: "local", gesture: "pointer-drag" },
  keyboard: { makeStamps: (saved) => saved, save: "local", gesture: "keyboard-drag" },
  "save-failed": { makeStamps: (saved) => saved, save: "fail", gesture: null, hasFailed: true },
  stress: { makeStamps: makeStressStamps, save: "local", gesture: null },
};

export function getOrderState(stateId: string): OrderState {
  return ORDER_STATES[stateId] ?? ORDER_STATES.default!;
}
