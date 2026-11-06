import { useSyncExternalStore } from "react";
import { PINK_HEX } from "./theme-tokens";

const STORAGE_KEY = "scend-prototype:theme-colour";

const listeners = new Set<() => void>();

let colour = readColour();

function readColour() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    return stored && /^#[0-9a-f]{6}$/i.test(stored) ? stored : PINK_HEX;
  } catch {
    return PINK_HEX;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function usePickedColour() {
  return useSyncExternalStore(subscribe, () => colour);
}

export function pickColour(hex: string) {
  colour = hex;
  localStorage.setItem(STORAGE_KEY, hex);

  for (const listener of listeners) {
    listener();
  }
}
