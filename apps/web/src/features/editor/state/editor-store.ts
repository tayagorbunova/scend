import { MAX_TEXT_BLOCKS, type UploadedPhoto } from "@scend/contracts";
import { createStore } from "zustand/vanilla";
import { clampScale, getPhotoScaleLimits, getTextScaleLimits } from "../helpers/scale-limits";
import { DEFAULT_PHOTO_PLACEMENT, NEW_TEXT } from "../constants/editor-defaults";
import { getFittedPhotoSize, type PhotoSize } from "../helpers/fit-photo";
import {
  getSelectedTarget,
  type EditorPhoto,
  type EditorState,
  type EditorTarget,
  type ElementTransform,
  type StampText,
} from "./editor-state";

export type EditorActions = {
  select: (target: EditorTarget) => void;
  clearSelection: () => void;
  startEditing: (id: StampText["id"]) => void;
  stopEditing: () => void;
  addText: (id: StampText["id"]) => void;
  changeText: (id: StampText["id"], text: StampText["text"]) => void;
  setTextColor: (id: StampText["id"], color: StampText["fill"]) => void;
  deleteText: (id: StampText["id"]) => void;
  moveSelection: (dx: number, dy: number) => void;
  rotateSelection: (degrees: number) => void;
  scaleSelection: (factor: number) => void;
  placeElement: (target: EditorTarget, transform: ElementTransform) => void;
  placePhoto: (photo: UploadedPhoto) => void;
  measurePhoto: (id: EditorPhoto["id"], size: PhotoSize) => void;
  removePhoto: () => void;
  setBackgroundColor: (color: EditorState["backgroundColor"]) => void;
  setNoise: (noise: EditorState["noise"]) => void;
};

export type EditorStore = EditorState & {
  actions: EditorActions;
};

type TransformUpdate = (transform: ElementTransform) => ElementTransform;

function isEditingText(state: EditorState) {
  return state.interaction.kind === "text" && state.interaction.isEditing;
}

function hasTarget(state: EditorState, target: EditorTarget) {
  if (target.kind === "photo") {
    return state.photo !== null;
  }

  return state.texts.some((text) => text.id === target.id);
}

function updateText(
  state: EditorState,
  id: StampText["id"],
  update: (text: StampText) => StampText,
): EditorState {
  return { ...state, texts: state.texts.map((text) => (text.id === id ? update(text) : text)) };
}

function transformText(text: StampText, update: TransformUpdate): StampText {
  const next = update({ x: text.x, y: text.y, rotation: text.rotation, scale: text.scaleX });
  const scale = clampScale(next.scale, getTextScaleLimits(text.fontSize));

  return { ...text, x: next.x, y: next.y, rotation: next.rotation, scaleX: scale, scaleY: scale };
}

function transformPhoto(photo: EditorPhoto, update: TransformUpdate): EditorPhoto {
  const { placement } = photo;
  const next = update({ ...placement, scale: placement.scaleX });
  let scale = placement.scaleX;

  if (photo.naturalSize) {
    scale = clampScale(next.scale, getPhotoScaleLimits(getFittedPhotoSize(photo.naturalSize)));
  }

  return {
    ...photo,
    placement: { x: next.x, y: next.y, rotation: next.rotation, scaleX: scale, scaleY: scale },
  };
}

function transformTarget(
  state: EditorState,
  target: EditorTarget | null,
  update: TransformUpdate,
): EditorState {
  if (target?.kind === "text") {
    return updateText(state, target.id, (text) => transformText(text, update));
  }

  if (target?.kind === "photo" && state.photo) {
    return { ...state, photo: transformPhoto(state.photo, update) };
  }

  return state;
}

function select(state: EditorState, target: EditorTarget): EditorState {
  if (isEditingText(state) || !hasTarget(state, target)) {
    return state;
  }

  if (target.kind === "photo") {
    return { ...state, interaction: { kind: "photo" } };
  }

  return { ...state, interaction: { kind: "text", id: target.id, isEditing: false } };
}

function clearSelection(state: EditorState): EditorState {
  if (isEditingText(state)) {
    return state;
  }

  return { ...state, interaction: { kind: "none" } };
}

function startEditing(state: EditorState, id: StampText["id"]): EditorState {
  if (!hasTarget(state, { kind: "text", id })) {
    return state;
  }

  return { ...state, interaction: { kind: "text", id, isEditing: true } };
}

function stopEditing(state: EditorState): EditorState {
  if (state.interaction.kind !== "text") {
    return state;
  }

  return { ...state, interaction: { ...state.interaction, isEditing: false } };
}

function moveSelection(state: EditorState, dx: number, dy: number): EditorState {
  return transformTarget(state, getSelectedTarget(state), (transform) => ({
    ...transform,
    x: transform.x + dx,
    y: transform.y + dy,
  }));
}

function rotateSelection(state: EditorState, degrees: number): EditorState {
  return transformTarget(state, getSelectedTarget(state), (transform) => ({
    ...transform,
    rotation: transform.rotation + degrees,
  }));
}

function scaleSelection(state: EditorState, factor: number): EditorState {
  if (state.interaction.kind === "photo" && !state.photo?.naturalSize) {
    return state;
  }

  return transformTarget(state, getSelectedTarget(state), (transform) => ({
    ...transform,
    scale: transform.scale * factor,
  }));
}

function addText(state: EditorState, id: StampText["id"]): EditorState {
  if (state.texts.length >= MAX_TEXT_BLOCKS) {
    return state;
  }

  return {
    ...state,
    texts: [...state.texts, { ...NEW_TEXT, id }],
    interaction: { kind: "text", id, isEditing: false },
  };
}

function deleteText(state: EditorState, id: StampText["id"]): EditorState {
  const wasSelected = state.interaction.kind === "text" && state.interaction.id === id;

  return {
    ...state,
    texts: state.texts.filter((text) => text.id !== id),
    interaction: wasSelected ? { kind: "none" } : state.interaction,
  };
}

function placePhoto(state: EditorState, photo: UploadedPhoto): EditorState {
  return {
    ...state,
    photo: {
      id: photo.id,
      url: photo.url,
      warning: photo.warning,
      naturalSize: { width: photo.width, height: photo.height },
      placement: state.photo?.placement ?? DEFAULT_PHOTO_PLACEMENT,
    },
    interaction: { kind: "photo" },
  };
}

function measurePhoto(state: EditorState, id: EditorPhoto["id"], size: PhotoSize): EditorState {
  if (state.photo?.id !== id) {
    return state;
  }

  return { ...state, photo: { ...state.photo, naturalSize: size } };
}

function removePhoto(state: EditorState): EditorState {
  return {
    ...state,
    photo: null,
    interaction: state.interaction.kind === "photo" ? { kind: "none" } : state.interaction,
  };
}

export function createEditorStore(initialState: EditorState) {
  return createStore<EditorStore>()((set) => ({
    ...initialState,
    actions: {
      select: (target) => set((state) => select(state, target)),
      clearSelection: () => set(clearSelection),
      startEditing: (id) => set((state) => startEditing(state, id)),
      stopEditing: () => set(stopEditing),
      addText: (id) => set((state) => addText(state, id)),
      changeText: (id, text) =>
        set((state) => updateText(state, id, (item) => ({ ...item, text }))),
      setTextColor: (id, color) =>
        set((state) => updateText(state, id, (item) => ({ ...item, fill: color }))),
      deleteText: (id) => set((state) => deleteText(state, id)),
      moveSelection: (dx, dy) => set((state) => moveSelection(state, dx, dy)),
      rotateSelection: (degrees) => set((state) => rotateSelection(state, degrees)),
      scaleSelection: (factor) => set((state) => scaleSelection(state, factor)),
      placeElement: (target, transform) =>
        set((state) => transformTarget(state, target, () => transform)),
      placePhoto: (photo) => set((state) => placePhoto(state, photo)),
      measurePhoto: (id, size) => set((state) => measurePhoto(state, id, size)),
      removePhoto: () => set(removePhoto),
      setBackgroundColor: (backgroundColor) => set({ backgroundColor }),
      setNoise: (noise) => set({ noise }),
    },
  }));
}

export type EditorStoreApi = ReturnType<typeof createEditorStore>;
