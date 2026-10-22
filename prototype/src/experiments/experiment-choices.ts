import { useSyncExternalStore } from "react";
import { EXPERIMENTS } from "./experiments";

const CHOICES_KEY = "scend-prototype:experiments";

type Choices = Record<string, string>;

const listeners = new Set<() => void>();
let choices = readChoices();

function readChoices(): Choices {
  try {
    return JSON.parse(localStorage.getItem(CHOICES_KEY) ?? "{}") as Choices;
  } catch {
    return {};
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return choices;
}

function findExperiment(id: string) {
  const experiment = EXPERIMENTS.find((candidate) => candidate.id === id);

  if (!experiment) {
    throw new Error(`Unknown experiment "${id}". Add it to experiments.ts.`);
  }

  return experiment;
}

export function chooseOption(id: string, option: string) {
  choices = { ...choices, [id]: option };
  localStorage.setItem(CHOICES_KEY, JSON.stringify(choices));

  for (const listener of listeners) {
    listener();
  }
}

export function useExperiment(id: string) {
  const current = useSyncExternalStore(subscribe, getSnapshot);
  const experiment = findExperiment(id);
  const choice = current[id];

  if (choice !== undefined && experiment.options.includes(choice)) {
    return choice;
  }

  return experiment.options[0];
}
