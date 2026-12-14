import { useSyncExternalStore } from "react";
import { EDGE_KINDS, EDGE_TYPES, type EdgeKind } from "./edge-types";

type EdgeChoice = {
  kind: EdgeKind;
  sizes: Record<EdgeKind, number>;
};

const DEFAULT_SIZES = Object.fromEntries(EDGE_KINDS.map((kind) => [kind, EDGE_TYPES[kind].default])) as Record<
  EdgeKind,
  number
>;

const listeners = new Set<() => void>();

let edge: EdgeChoice = { kind: "perforated", sizes: DEFAULT_SIZES };

function update(next: EdgeChoice) {
  edge = next;

  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function useEdge() {
  return useSyncExternalStore(subscribe, () => edge);
}

export function chooseEdge(kind: EdgeKind) {
  update({ ...edge, kind });
}

export function setEdgeSize(size: number) {
  update({ ...edge, sizes: { ...edge.sizes, [edge.kind]: size } });
}

export function startFrom(kind: EdgeKind, size: number) {
  update({ kind, sizes: { ...DEFAULT_SIZES, [kind]: size } });
}
