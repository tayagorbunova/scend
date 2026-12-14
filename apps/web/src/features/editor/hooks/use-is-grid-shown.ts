import { useSyncExternalStore } from "react";

const STORAGE_KEY = "scend:editor-grid";
const SHOWN = "shown";
const HIDDEN = "hidden";

const listeners = new Set<() => void>();
let isShown: boolean | undefined;

function readSavedChoice() {
  try {
    return localStorage.getItem(STORAGE_KEY) === SHOWN;
  } catch {
    return false;
  }
}

function saveChoice(value: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, value ? SHOWN : HIDDEN);
  } catch {
    return;
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);

  return () => {
    listeners.delete(onChange);
  };
}

function getSnapshot() {
  isShown ??= readSavedChoice();

  return isShown;
}

function getServerSnapshot() {
  return false;
}

export function setGridShown(value: boolean) {
  isShown = value;
  saveChoice(value);
  listeners.forEach((listener) => listener());
}

export function useIsGridShown() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
