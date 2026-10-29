import { useEffect } from "react";
import { useSearchParams } from "react-router";
import { mountExploration, useLabStore } from "./lab-store";
import { findExploration, stageControls, stageOptions, valuesKey } from "./registry";
import type { Controls, Values } from "./types";

function resolveValues(controls: Controls, stored: Values | undefined): Values {
  return Object.fromEntries(
    Object.entries(controls).map(([name, control]) => {
      const value = stored?.[name];

      return [name, typeof value === typeof control.default ? (value as number | string) : control.default];
    }),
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
