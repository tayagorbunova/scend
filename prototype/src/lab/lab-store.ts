import { useSyncExternalStore } from "react";
import { EXPLORATIONS } from "./registry";

export type Tweak = { value: number | string; base: number | string };

type Stored = {
  current?: string;
  values: Record<string, Record<string, Tweak>>;
};

type LabSnapshot = {
  stored: Record<string, Stored>;
  mounted: string[];
  replays: Record<string, number>;
  isHidden: boolean;
};

const STORAGE_PREFIX = "scend-prototype:lab:";

const listeners = new Set<() => void>();
const mountCounts = new Map<string, number>();

let snapshot: LabSnapshot = {
  stored: Object.fromEntries(EXPLORATIONS.map((exploration) => [exploration.id, readStored(exploration.id)])),
  mounted: [],
  replays: {},
  isHidden: false,
};

function readStored(id: string): Stored {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + id);

    return raw ? (JSON.parse(raw) as Stored) : { values: {} };
  } catch {
    return { values: {} };
  }
}

function update(next: LabSnapshot) {
  snapshot = next;

  for (const listener of listeners) {
    listener();
  }
}

function updateStored(id: string, change: (stored: Stored) => Stored) {
  const stored = change(snapshot.stored[id] ?? { values: {} });

  localStorage.setItem(STORAGE_PREFIX + id, JSON.stringify(stored));
  update({ ...snapshot, stored: { ...snapshot.stored, [id]: stored } });
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function useLabStore() {
  return useSyncExternalStore(subscribe, () => snapshot);
}

export function chooseOption(id: string, optionId: string) {
  updateStored(id, (stored) => ({ ...stored, current: optionId }));
}

export function setValue(
  id: string,
  key: string,
  name: string,
  value: number | string,
  base: number | string,
) {
  updateStored(id, (stored) => ({
    ...stored,
    values: { ...stored.values, [key]: { ...stored.values[key], [name]: { value, base } } },
  }));
}

export function resetValues(id: string, key: string) {
  updateStored(id, (stored) => {
    const { [key]: _removed, ...values } = stored.values;

    return { ...stored, values };
  });
}

export function replay(id: string) {
  update({ ...snapshot, replays: { ...snapshot.replays, [id]: (snapshot.replays[id] ?? 0) + 1 } });
}

export function toggleHidden() {
  update({ ...snapshot, isHidden: !snapshot.isHidden });
}

export function mountExploration(id: string) {
  const count = mountCounts.get(id) ?? 0;

  mountCounts.set(id, count + 1);

  if (count === 0) {
    update({ ...snapshot, mounted: [...snapshot.mounted, id] });
  }

  return () => {
    const remaining = (mountCounts.get(id) ?? 1) - 1;

    mountCounts.set(id, remaining);

    if (remaining === 0) {
      update({ ...snapshot, mounted: snapshot.mounted.filter((mountedId) => mountedId !== id) });
    }
  };
}
