import { MAX_PHOTOS, MAX_TEXT_BLOCKS, type UploadedPhoto } from "@scend/contracts";
import { immer } from "zustand/middleware/immer";
import { createStore } from "zustand/vanilla";
import { clampScale, getPhotoScaleLimits, getTextScaleLimits } from "../helpers/scale-limits";
import { DEFAULT_PHOTO_PLACEMENT, NEW_FRAME, NEW_TEXT } from "../constants/editor-defaults";
import { getFittedPhotoSize } from "../helpers/fit-photo";
import { getLayerStack, getZIndex } from "../helpers/layer-stack";
import type {
  EdgeChoice,
  EditorPhoto,
  EditorState,
  EditorTarget,
  LayerTarget,
  StampFrame,
  StampEdge,
  StampLayer,
  StampText,
} from "../types/editor-state";
import type { EditResult } from "../types/edit-result";
import type { ElementTransform } from "../types/element-transform";
import type { PhotoSize } from "../types/photo-size";
import {
  findPhoto,
  getSelectedTarget,
  selectIsEditingText,
  selectSelectedPhoto,
} from "./editor-selectors";

export type EditorActions = {
  select: (target: EditorTarget) => void;
  clearSelection: () => void;
  startEditing: (id: StampText["id"]) => void;
  finishEditing: (edit: EditResult) => void;
  addText: (id: StampText["id"]) => void;
  setText: (id: StampText["id"], text: StampText["text"]) => void;
  setTextSize: (id: StampText["id"], size: number) => void;
  setTextColor: (id: StampText["id"], color: StampText["fill"]) => void;
  deleteText: (id: StampText["id"]) => void;
  moveSelection: (dx: number, dy: number) => void;
  rotateSelection: (degrees: number) => void;
  scaleSelection: (factor: number) => void;
  placeElement: (target: EditorTarget, transform: ElementTransform) => void;
  moveLayer: (layer: LayerTarget, target: LayerTarget, position: "above" | "below") => void;
  addPhoto: (photo: UploadedPhoto) => void;
  measurePhoto: (id: EditorPhoto["id"], size: PhotoSize) => void;
  removePhoto: (id: EditorPhoto["id"]) => void;
  setBackgroundColor: (color: EditorState["backgroundColor"]) => void;
  setNoise: (noise: EditorState["noise"]) => void;
  setEdgeKind: (kind: EdgeChoice["kind"]) => void;
  setEdgeSize: (size: StampEdge["size"]) => void;
  setFrameKind: (kind: StampFrame["kind"]) => void;
  removeFrame: () => void;
  setFrameThickness: (thickness: StampFrame["thickness"]) => void;
  setCaptionRatio: (captionRatio: StampFrame["captionRatio"]) => void;
  setFrameColor: (color: StampFrame["color"]) => void;
};

export type EditorStore = EditorState & {
  actions: EditorActions;
};

type TransformUpdate = (transform: ElementTransform) => ElementTransform;

type AddedPlacement = Omit<EditorPhoto["placement"], "zIndex">;

const ADDED_PHOTO_SCALE = 0.6;
const ADDED_PHOTO_STEP = 24;

function findText(state: EditorState, id: StampText["id"]) {
  return state.texts.find((text) => text.id === id);
}

function getStepPlacement(step: number): AddedPlacement {
  const offset = step * ADDED_PHOTO_STEP;

  return {
    ...DEFAULT_PHOTO_PLACEMENT,
    x: DEFAULT_PHOTO_PLACEMENT.x + offset,
    y: DEFAULT_PHOTO_PLACEMENT.y + offset,
    scaleX: ADDED_PHOTO_SCALE,
    scaleY: ADDED_PHOTO_SCALE,
  };
}

function isStepTaken(photos: EditorPhoto[], step: number) {
  const { x, y } = getStepPlacement(step);

  return photos.some((photo) => photo.placement.x === x && photo.placement.y === y);
}

function getAddedPlacement(photos: EditorPhoto[]): AddedPlacement {
  if (photos.length === 0) {
    return DEFAULT_PHOTO_PLACEMENT;
  }

  let step = 1;

  while (isStepTaken(photos, step)) {
    step += 1;
  }

  return getStepPlacement(step);
}

function setZIndex(layer: StampLayer, zIndex: number) {
  if (layer.kind === "photo") {
    layer.photo.placement.zIndex = zIndex;
  } else if (layer.kind === "text") {
    layer.text.zIndex = zIndex;
  } else {
    layer.frame.zIndex = zIndex;
  }
}

function restack(layers: StampLayer[]) {
  layers.forEach((layer, zIndex) => setZIndex(layer, zIndex));
}

function getZIndexOnTop(state: EditorState) {
  const top = getLayerStack(state).at(-1);

  return top ? getZIndex(top) + 1 : 0;
}

function makeRoomAboveTopPhoto(state: EditorState) {
  const layers = getLayerStack(state);
  const freeZIndex = layers.findLastIndex((layer) => layer.kind === "photo") + 1;

  layers.forEach((layer, index) => setZIndex(layer, index < freeZIndex ? index : index + 1));

  return freeZIndex;
}

function isLayerTarget(layer: StampLayer, target: LayerTarget) {
  if (layer.kind === "photo") {
    return target.kind === "photo" && target.id === layer.photo.id;
  }

  if (layer.kind === "text") {
    return target.kind === "text" && target.id === layer.text.id;
  }

  return target.kind === "frame";
}

function hasTarget(state: EditorState, target: EditorTarget) {
  if (target.kind === "photo") {
    return findPhoto(state, target.id) !== undefined;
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

  if (target?.kind === "photo") {
    const photo = findPhoto(state, target.id);

    if (photo) {
      transformPhoto(photo, update);
    }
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
              state.interaction = { kind: "photo", id: target.id };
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

            state.texts.push({ ...NEW_TEXT, id, zIndex: getZIndexOnTop(state) });
            state.interaction = { kind: "text", id, isEditing: false };
          }),

        setText: (id, text) =>
          set((state) => {
            const item = findText(state, id);

            if (item) {
              item.text = text;
            }
          }),

        setTextSize: (id, size) =>
          set((state) => {
            const item = findText(state, id);

            if (item) {
              transformText(item, (transform) => ({ ...transform, scale: size / item.fontSize }));
            }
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
            if (state.interaction.kind === "photo" && !selectSelectedPhoto(state)?.naturalSize) {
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

        moveLayer: (layer, target, position) =>
          set((state) => {
            const layers = getLayerStack(state);
            const moved = layers.find((candidate) => isLayerTarget(candidate, layer));
            const rest = layers.filter((candidate) => candidate !== moved);
            const targetIndex = rest.findIndex((candidate) => isLayerTarget(candidate, target));

            if (!moved || targetIndex === -1) {
              return;
            }

            restack(rest.toSpliced(position === "above" ? targetIndex + 1 : targetIndex, 0, moved));
          }),

        addPhoto: (photo) =>
          set((state) => {
            if (state.photos.length >= MAX_PHOTOS) {
              return;
            }

            state.photos.push({
              id: photo.id,
              url: photo.url,
              warning: photo.warning,
              naturalSize: { width: photo.width, height: photo.height },
              placement: {
                ...getAddedPlacement(state.photos),
                zIndex: makeRoomAboveTopPhoto(state),
              },
            });

            if (!selectIsEditingText(state)) {
              state.interaction = { kind: "photo", id: photo.id };
            }
          }),

        measurePhoto: (id, size) =>
          set((state) => {
            const photo = findPhoto(state, id);

            if (photo) {
              photo.naturalSize = size;
            }
          }),

        removePhoto: (id) =>
          set((state) => {
            state.photos = state.photos.filter((photo) => photo.id !== id);

            if (state.interaction.kind === "photo" && state.interaction.id === id) {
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

        setEdgeKind: (kind) =>
          set((state) => {
            state.edge.kind = kind;
          }),

        setEdgeSize: (size) =>
          set((state) => {
            state.edge.sizes[state.edge.kind] = size;
          }),

        setFrameKind: (kind) =>
          set((state) => {
            if (state.frame) {
              state.frame.kind = kind;
            } else {
              state.frame = { ...NEW_FRAME, kind, zIndex: makeRoomAboveTopPhoto(state) };
            }
          }),

        removeFrame: () =>
          set((state) => {
            state.frame = null;
          }),

        setFrameThickness: (thickness) =>
          set((state) => {
            if (state.frame) {
              state.frame.thickness = thickness;
            }
          }),

        setCaptionRatio: (captionRatio) =>
          set((state) => {
            if (state.frame) {
              state.frame.captionRatio = captionRatio;
            }
          }),

        setFrameColor: (color) =>
          set((state) => {
            if (state.frame) {
              state.frame.color = color;
            }
          }),
      },
    })),
  );
}

export type EditorStoreApi = ReturnType<typeof createEditorStore>;
