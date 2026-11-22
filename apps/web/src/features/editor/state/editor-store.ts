import { MAX_TEXT_BLOCKS, type UploadedPhoto } from "@scend/contracts";
import { immer } from "zustand/middleware/immer";
import { createStore } from "zustand/vanilla";
import { clampScale, getPhotoScaleLimits, getTextScaleLimits } from "../helpers/scale-limits";
import { DEFAULT_PHOTO_PLACEMENT, NEW_BORDER, NEW_TEXT } from "../constants/editor-defaults";
import { getFittedPhotoSize } from "../helpers/fit-photo";
import type {
  EditorPhoto,
  EditorState,
  EditorTarget,
  StampBorder,
  StampText,
} from "../types/editor-state";
import type { EditResult } from "../types/edit-result";
import type { ElementTransform } from "../types/element-transform";
import type { PhotoSize } from "../types/photo-size";
import { getSelectedTarget, selectIsEditingText } from "./editor-selectors";

export type EditorActions = {
  select: (target: EditorTarget) => void;
  clearSelection: () => void;
  startEditing: (id: StampText["id"]) => void;
  finishEditing: (edit: EditResult) => void;
  addText: (id: StampText["id"]) => void;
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
  setBorderKind: (kind: StampBorder["kind"]) => void;
  removeBorder: () => void;
  setBorderThickness: (thickness: StampBorder["thickness"]) => void;
  setCaptionRatio: (captionRatio: StampBorder["captionRatio"]) => void;
  setBorderColor: (color: StampBorder["color"]) => void;
};

export type EditorStore = EditorState & {
  actions: EditorActions;
};

type TransformUpdate = (transform: ElementTransform) => ElementTransform;

function findText(state: EditorState, id: StampText["id"]) {
  return state.texts.find((text) => text.id === id);
}

function hasTarget(state: EditorState, target: EditorTarget) {
  if (target.kind === "photo") {
    return state.photo !== null;
  }

  return findText(state, target.id) !== undefined;
}

function transformText(text: StampText, update: TransformUpdate) {
  const next = update({ x: text.x, y: text.y, rotation: text.rotation, scale: text.scaleX });
  const scale = clampScale(next.scale, getTextScaleLimits(text.fontSize));

  Object.assign(text, {
    x: next.x,
    y: next.y,
    rotation: next.rotation,
    scaleX: scale,
    scaleY: scale,
  });
}

function transformPhoto(photo: EditorPhoto, update: TransformUpdate) {
  const { placement } = photo;
  const next = update({ ...placement, scale: placement.scaleX });
  let scale = placement.scaleX;

  if (photo.naturalSize) {
    scale = clampScale(next.scale, getPhotoScaleLimits(getFittedPhotoSize(photo.naturalSize)));
  }

  Object.assign(placement, {
    x: next.x,
    y: next.y,
    rotation: next.rotation,
    scaleX: scale,
    scaleY: scale,
  });
}

function transformTarget(state: EditorState, target: EditorTarget | null, update: TransformUpdate) {
  if (target?.kind === "text") {
    const text = findText(state, target.id);

    if (text) {
      transformText(text, update);
    }
  }

  if (target?.kind === "photo" && state.photo) {
    transformPhoto(state.photo, update);
  }
}

export function createEditorStore(initialState: EditorState) {
  return createStore<EditorStore>()(
    immer((set) => ({
      ...initialState,
      actions: {
        select: (target) =>
          set((state) => {
            if (selectIsEditingText(state) || !hasTarget(state, target)) {
              return;
            }

            if (target.kind === "photo") {
              state.interaction = { kind: "photo" };
            } else {
              state.interaction = { kind: "text", id: target.id, isEditing: false };
            }
          }),

        clearSelection: () =>
          set((state) => {
            if (!selectIsEditingText(state)) {
              state.interaction = { kind: "none" };
            }
          }),

        startEditing: (id) =>
          set((state) => {
            if (findText(state, id)) {
              state.interaction = { kind: "text", id, isEditing: true };
            }
          }),

        finishEditing: (edit) =>
          set((state) => {
            if (state.interaction.kind !== "text" || !state.interaction.isEditing) {
              return;
            }

            const item = findText(state, state.interaction.id);

            if (item && edit.result === "save") {
              item.text = edit.text;
            }

            state.interaction.isEditing = false;
          }),

        addText: (id) =>
          set((state) => {
            if (state.texts.length >= MAX_TEXT_BLOCKS) {
              return;
            }

            state.texts.push({ ...NEW_TEXT, id });
            state.interaction = { kind: "text", id, isEditing: false };
          }),

        setTextColor: (id, color) =>
          set((state) => {
            const item = findText(state, id);

            if (item) {
              item.fill = color;
            }
          }),

        deleteText: (id) =>
          set((state) => {
            state.texts = state.texts.filter((text) => text.id !== id);

            if (state.interaction.kind === "text" && state.interaction.id === id) {
              state.interaction = { kind: "none" };
            }
          }),

        moveSelection: (dx, dy) =>
          set((state) => {
            transformTarget(state, getSelectedTarget(state), (transform) => ({
              ...transform,
              x: transform.x + dx,
              y: transform.y + dy,
            }));
          }),

        rotateSelection: (degrees) =>
          set((state) => {
            transformTarget(state, getSelectedTarget(state), (transform) => ({
              ...transform,
              rotation: transform.rotation + degrees,
            }));
          }),

        scaleSelection: (factor) =>
          set((state) => {
            if (state.interaction.kind === "photo" && !state.photo?.naturalSize) {
              return;
            }

            transformTarget(state, getSelectedTarget(state), (transform) => ({
              ...transform,
              scale: transform.scale * factor,
            }));
          }),

        placeElement: (target, transform) =>
          set((state) => {
            transformTarget(state, target, () => transform);
          }),

        placePhoto: (photo) =>
          set((state) => {
            state.photo = {
              id: photo.id,
              url: photo.url,
              warning: photo.warning,
              naturalSize: { width: photo.width, height: photo.height },
              placement: state.photo?.placement ?? DEFAULT_PHOTO_PLACEMENT,
            };

            if (!selectIsEditingText(state)) {
              state.interaction = { kind: "photo" };
            }
          }),

        measurePhoto: (id, size) =>
          set((state) => {
            if (state.photo?.id === id) {
              state.photo.naturalSize = size;
            }
          }),

        removePhoto: () =>
          set((state) => {
            state.photo = null;

            if (state.interaction.kind === "photo") {
              state.interaction = { kind: "none" };
            }
          }),

        setBackgroundColor: (color) =>
          set((state) => {
            state.backgroundColor = color;
          }),

        setNoise: (noise) =>
          set((state) => {
            state.noise = noise;
          }),

        setBorderKind: (kind) =>
          set((state) => {
            if (state.border) {
              state.border.kind = kind;
            } else {
              state.border = { ...NEW_BORDER, kind };
            }
          }),

        removeBorder: () =>
          set((state) => {
            state.border = null;
          }),

        setBorderThickness: (thickness) =>
          set((state) => {
            if (state.border) {
              state.border.thickness = thickness;
            }
          }),

        setCaptionRatio: (captionRatio) =>
          set((state) => {
            if (state.border) {
              state.border.captionRatio = captionRatio;
            }
          }),

        setBorderColor: (color) =>
          set((state) => {
            if (state.border) {
              state.border.color = color;
            }
          }),
      },
    })),
  );
}

export type EditorStoreApi = ReturnType<typeof createEditorStore>;
