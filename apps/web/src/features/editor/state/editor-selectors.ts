import type { EditorHistory } from "../types/editor-history";
import type { EditorPhoto, EditorState, EditorTarget } from "../types/editor-state";

export function selectIsEditingText(state: Pick<EditorState, "interaction">) {
  return state.interaction.kind === "text" && state.interaction.isEditing;
}

export function selectSelectedText(state: Pick<EditorState, "interaction" | "texts">) {
  if (state.interaction.kind !== "text") {
    return undefined;
  }

  const { id } = state.interaction;

  return state.texts.find((text) => text.id === id);
}

export function getSelectedTarget(state: Pick<EditorState, "interaction">): EditorTarget | null {
  if (state.interaction.kind === "none") {
    return null;
  }

  if (state.interaction.kind === "photo") {
    return { kind: "photo", id: state.interaction.id };
  }

  return { kind: "text", id: state.interaction.id };
}

export function findPhoto(state: Pick<EditorState, "photos">, id: EditorPhoto["id"]) {
  return state.photos.find((photo) => photo.id === id);
}

export function selectSelectedPhoto(state: Pick<EditorState, "interaction" | "photos">) {
  return state.interaction.kind === "photo" ? findPhoto(state, state.interaction.id) : undefined;
}

export function selectUndoStep(state: { history: EditorHistory }) {
  return state.history.past.at(-1)?.step;
}

export function selectRedoStep(state: { history: EditorHistory }) {
  return state.history.future.at(-1)?.step;
}
