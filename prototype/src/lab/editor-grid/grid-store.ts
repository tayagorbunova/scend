import { useSyncExternalStore } from "react";

const STORAGE_KEY = "scend-prototype:editor-grid";

let isShown = localStorage.getItem(STORAGE_KEY) === "shown";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setGridShown(value: boolean) {
  isShown = value;
  localStorage.setItem(STORAGE_KEY, value ? "shown" : "hidden");
  listeners.forEach((listener) => listener());
}

export function useIsGridShown() {
  return useSyncExternalStore(subscribe, () => isShown);
}
