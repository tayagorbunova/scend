import type { EditorState, EditorTarget } from "../types/editor-state";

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
    return { kind: "photo" };
  }

  return { kind: "text", id: state.interaction.id };
}
