export type Control =
  | { kind: "range"; label: string; min: number; max: number; step: number; unit: string; default: number }
  | { kind: "colour"; label: string; default: string }
  | { kind: "choice"; label: string; options: readonly [string, ...string[]]; default: string };

export type Controls = Record<string, Control>;

export type Values = Record<string, number | string>;

export type Version = {
  id: string;
  name: string;
  controls: Controls;
};

export type State = {
  id: string;
  name: string;
};

export type Stage =
  | { kind: "versions"; versions: readonly [Version, ...Version[]] }
  | { kind: "states"; controls: Controls; states: readonly [State, ...State[]] };

export type Place = { kind: "lab" } | { kind: "replica"; path: string };

export type Exploration = {
  id: string;
  title: string;
  place: Place;
  stage: Stage;
};
