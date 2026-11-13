import { customFolders } from "./custom-folders/definition.ts";
import { makeFolder } from "./make-folder/definition.ts";
import { folderControls } from "./folder-controls/definition.ts";
import { folderColours } from "./folder-colours/definition.ts";
import { draftsFolder } from "./drafts-folder/definition.ts";
import { wearLogCard } from "./wear-log-card/definition.ts";
import { example } from "./example/definition.ts";
import { scendDiary } from "./scend-diary/definition.ts";
import { wearForm } from "./wear-form/definition.ts";
import type { Controls, Exploration, Stage, State, Version } from "./types.ts";

export const EXPLORATIONS: Exploration[] = [example, scendDiary, wearLogCard, wearForm, draftsFolder, customFolders, makeFolder, folderControls, folderColours];

export function findExploration(id: string) {
  const exploration = EXPLORATIONS.find((candidate) => candidate.id === id);

  if (!exploration) {
    throw new Error(`Unknown exploration "${id}". Add it to src/lab/registry.ts.`);
  }

  return exploration;
}

export function stageOptions(stage: Stage): readonly (Version | State)[] {
  return stage.kind === "versions" ? stage.versions : stage.states;
}

export function stageControls(stage: Stage, optionId: string): Controls {
  if (stage.kind === "states") {
    return stage.controls;
  }

  return stage.versions.find((version) => version.id === optionId)?.controls ?? {};
}

export function valuesKey(stage: Stage, optionId: string) {
  return stage.kind === "states" ? "states" : optionId;
}
