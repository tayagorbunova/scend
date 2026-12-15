import { createEditorStore, type EditorActions, type EditorSeed } from "@/features/editor/state/editor-store";
import type { EditorState } from "@/features/editor/types/editor-state";

type HistoryFixture = {
  record?: (actions: EditorActions, state: EditorState) => void;
  isLocked?: boolean;
  focus?: "undo" | "redo";
};

function movePhoto(actions: EditorActions, state: EditorState, times: number) {
  const photo = state.photos[0];

  if (!photo) {
    return;
  }

  for (let step = 1; step <= times; step += 1) {
    actions.placeElement(
      { kind: "photo", id: photo.id },
      { x: photo.placement.x + step * 2, y: photo.placement.y, rotation: photo.placement.rotation, scale: photo.placement.scaleX },
    );
  }
}

function makeThreeChanges(actions: EditorActions, state: EditorState) {
  movePhoto(actions, state, 1);
  actions.setEdgeKind(state.edge.kind === "wavy" ? "plain" : "wavy");
  actions.setFrameKind("caption");
}

const FIXTURES: Partial<Record<string, HistoryFixture>> = {
  fresh: {},
  "can-undo": { record: makeThreeChanges },
  both: {
    record: (actions, state) => {
      makeThreeChanges(actions, state);
      actions.undo();
    },
  },
  "only-redo": {
    record: (actions, state) => {
      makeThreeChanges(actions, state);
      actions.undo();
      actions.undo();
      actions.undo();
    },
  },
  tooltip: { record: makeThreeChanges, focus: "undo" },
  limit: { record: (actions, state) => movePhoto(actions, state, 120) },
  saving: { record: makeThreeChanges, isLocked: true },
  stress: {
    record: (actions, state) => {
      movePhoto(actions, state, 120);
      actions.setFrameKind("caption");
      actions.setBackgroundColor("#2f5d50");
      actions.undo();
    },
    focus: "redo",
  },
};

export function findHistoryFixture(id: string): HistoryFixture {
  return FIXTURES[id] ?? {};
}

export function seedHistory(state: EditorState, fixture: HistoryFixture): EditorSeed {
  if (!fixture.record) {
    return state;
  }

  const store = createEditorStore(state);

  fixture.record(store.getState().actions, state);

  const { actions, ...seeded } = store.getState();

  return seeded;
}
