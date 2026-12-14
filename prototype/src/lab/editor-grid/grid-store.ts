import { useSyncExternalStore } from "react";

let isShown = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setGridShown(value: boolean) {
  isShown = value;
  listeners.forEach((listener) => listener());
}

export function useIsGridShown() {
  return useSyncExternalStore(subscribe, () => isShown);
}
