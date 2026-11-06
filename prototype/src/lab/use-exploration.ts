import { useEffect } from "react";
import { useSearchParams } from "react-router";
import { mountExploration, useLabStore, type Tweak } from "./lab-store";
import { findExploration, stageControls, stageOptions, valuesKey } from "./registry";
import type { Control, Controls, Values } from "./types";

function validTweak(control: Control, tweak: unknown): number | string | null {
  if (typeof tweak !== "object" || tweak === null || !("value" in tweak) || !("base" in tweak)) {
    return null;
  }

  const { value, base } = tweak as Tweak;

  if (base !== control.default) {
    return null;
  }

  if (control.kind === "range") {
    return typeof value === "number" && Number.isFinite(value)
      ? Math.min(control.max, Math.max(control.min, value))
      : null;
  }

  if (control.kind === "choice") {
    return typeof value === "string" && control.options.includes(value) ? value : null;
  }

  if (control.kind === "swatches") {
    return typeof value === "string" && control.options.some((option) => option.id === value) ? value : null;
  }

  return typeof value === "string" ? value : null;
}

function resolveValues(controls: Controls, stored: Record<string, Tweak> | undefined): Values {
  return Object.fromEntries(
    Object.entries(controls).map(([name, control]) => [name, validTweak(control, stored?.[name]) ?? control.default]),
  );
}

export function useExplorationState(id: string) {
  const exploration = findExploration(id);
  const store = useLabStore();
  const [searchParams] = useSearchParams();
  const options = stageOptions(exploration.stage);
  const linked = exploration.stage.kind === "states" ? searchParams.get("state") : null;
  const remembered = store.stored[id]?.current;
  const isOption = (optionId: string | null | undefined) => options.some((option) => option.id === optionId);
  const current = isOption(linked) ? linked! : isOption(remembered) ? remembered! : options[0]!.id;
  const controls = stageControls(exploration.stage, current);
  const key = valuesKey(exploration.stage, current);

  return {
    exploration,
    options,
    current,
    controls,
    values: resolveValues(controls, store.stored[id]?.values[key]),
    valuesKey: key,
    replays: store.replays[id] ?? 0,
  };
}

export function useExploration(id: string) {
  const state = useExplorationState(id);

  useEffect(() => mountExploration(id), [id]);

  return { current: state.current, values: state.values, key: `${state.current}:${state.replays}` };
}
