import { MAX_PHOTOS, MAX_TEXT_BLOCKS, type UploadedPhoto } from "@scend/contracts";
import { immer } from "zustand/middleware/immer";
import { createStore } from "zustand/vanilla";
import { clampScale, getPhotoScaleLimits, getTextScaleLimits } from "../helpers/scale-limits";
import { DEFAULT_PHOTO_PLACEMENT, NEW_FRAME, NEW_TEXT } from "../constants/editor-defaults";
import { getFittedPhotoSize } from "../helpers/fit-photo";
import { getLayerStack, getZIndex } from "../helpers/layer-stack";
import { getDesign, keepMeasuredSizes, looksTheSame } from "../helpers/editor-history";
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
import type { EditorHistory, HistoryStep } from "../types/editor-history";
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
  undo: () => void;
  redo: () => void;
};

export type EditorStore = EditorState & {
  history: EditorHistory;
  actions: EditorActions;
};

type TransformUpdate = (transform: ElementTransform) => ElementTransform;

type Change = HistoryStep & {
  repeatKey?: string;
};

type TransformVerb = "move" | "rotate" | "resize";

type HistoryDirection = "past" | "future";

const MAX_HISTORY_STEPS = 100;
const REPEAT_WINDOW_MS = 800;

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

function getTextTransform(text: StampText): ElementTransform {
  return { x: text.x, y: text.y, rotation: text.rotation, scale: text.scaleX };
}

function getPhotoTransform(photo: EditorPhoto): ElementTransform {
  return { ...photo.placement, scale: photo.placement.scaleX };
}

function transformText(text: StampText, update: TransformUpdate) {
  const next = update(getTextTransform(text));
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
  const next = update(getPhotoTransform(photo));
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

function getTargetTransform(state: EditorState, target: EditorTarget) {
  if (target.kind === "text") {
    const text = findText(state, target.id);

    return text && getTextTransform(text);
  }

  const photo = findPhoto(state, target.id);

  return photo && getPhotoTransform(photo);
}

function getTransformVerb(before: ElementTransform | undefined, after: ElementTransform) {
  if (before && before.rotation !== after.rotation) {
    return "rotate";
  }

  if (before && before.scale !== after.scale) {
    return "resize";
  }

  return "move";
}

function getSelectionChange(state: EditorState, verb: TransformVerb): Change {
  const target = getSelectedTarget(state);

  if (!target) {
    return { name: verb };
  }

  return {
    name: `${verb} ${target.kind}`,
    target,
    repeatKey: `${verb}:${target.kind}:${target.id}`,
  };
}

function getPlaceChange(state: EditorState, target: EditorTarget, transform: ElementTransform) {
  const verb = getTransformVerb(getTargetTransform(state, target), transform);

  return { name: `${verb} ${target.kind}`, target };
}

function getLayerChange(layer: LayerTarget): Change {
  return { name: "reorder layers", target: layer.kind === "frame" ? undefined : layer };
}

function selectAfterRestore(state: EditorState, target: EditorTarget | undefined) {
  if (target && hasTarget(state, target)) {
    state.interaction =
      target.kind === "photo"
        ? { kind: "photo", id: target.id }
        : { kind: "text", id: target.id, isEditing: false };

    return;
  }

  const selected = getSelectedTarget(state);

  if (selected && !hasTarget(state, selected)) {
    state.interaction = { kind: "none" };
  }
}

function isRepeat(history: EditorHistory, change: Change, now: number) {
  return (
    change.repeatKey !== undefined &&
    history.lastRepeat?.key === change.repeatKey &&
    now - history.lastRepeat.at < REPEAT_WINDOW_MS
  );
}

export function createEditorStore(initialState: EditorState) {
  return createStore<EditorStore>()(
    immer((set, get) => {
      function addStep(before: EditorStore, change: Change) {
        const { repeatKey, ...step } = change;
        const now = Date.now();
        const after = get();
        const previous = after.history.past.at(-1);
        const isRepeatOfPrevious = previous !== undefined && isRepeat(after.history, change, now);

        set((state) => {
          state.history.future = [];

          if (isRepeatOfPrevious && looksTheSame(previous.design, after)) {
            state.history.past.pop();
            state.history.lastRepeat = null;

            return;
          }

          state.history.lastRepeat = repeatKey === undefined ? null : { key: repeatKey, at: now };

          if (isRepeatOfPrevious) {
            return;
          }

          state.history.past.push({ design: getDesign(before), step });

          if (state.history.past.length > MAX_HISTORY_STEPS) {
            state.history.past.shift();
          }
        });
      }

      function record(change: Change, recipe: (state: EditorStore) => void) {
        const before = get();

        set(recipe);

        if (!looksTheSame(before, get())) {
          addStep(before, change);
        }
      }

      function restore(from: HistoryDirection, to: HistoryDirection) {
        const current = get();
        const entry = current.history[from].at(-1);

        if (!entry) {
          return;
        }

        const design = keepMeasuredSizes(entry.design, current);

        set((state) => {
          state.history[from].pop();
          state.history[to].push({ design: getDesign(current), step: entry.step });
          state.history.lastRepeat = null;
          Object.assign(state, design);
          selectAfterRestore(state, entry.step.target);
        });
      }

      return {
        ...initialState,
        history: { past: [], future: [], lastRepeat: null },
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
            record(
              { name: "edit text", target: getSelectedTarget(get()) ?? undefined },
              (state) => {
                if (state.interaction.kind !== "text" || !state.interaction.isEditing) {
                  return;
                }

                const item = findText(state, state.interaction.id);

                if (item && edit.result === "save") {
                  item.text = edit.text;
                }

                state.interaction.isEditing = false;
              },
            ),

          addText: (id) =>
            record({ name: "add text", target: { kind: "text", id } }, (state) => {
              if (state.texts.length >= MAX_TEXT_BLOCKS) {
                return;
              }

              state.texts.push({ ...NEW_TEXT, id, zIndex: getZIndexOnTop(state) });
              state.interaction = { kind: "text", id, isEditing: false };
            }),

          setText: (id, text) =>
            record(
              { name: "edit text", target: { kind: "text", id }, repeatKey: `text:${id}` },
              (state) => {
                const item = findText(state, id);

                if (item) {
                  item.text = text;
                }
              },
            ),

          setTextSize: (id, size) =>
            record(
              { name: "resize text", target: { kind: "text", id }, repeatKey: `text-size:${id}` },
              (state) => {
                const item = findText(state, id);

                if (item) {
                  transformText(item, (transform) => ({
                    ...transform,
                    scale: size / item.fontSize,
                  }));
                }
              },
            ),

          setTextColor: (id, color) =>
            record(
              {
                name: "change text color",
                target: { kind: "text", id },
                repeatKey: `text-color:${id}`,
              },
              (state) => {
                const item = findText(state, id);

                if (item) {
                  item.fill = color;
                }
              },
            ),

          deleteText: (id) =>
            record({ name: "delete text", target: { kind: "text", id } }, (state) => {
              state.texts = state.texts.filter((text) => text.id !== id);

              if (state.interaction.kind === "text" && state.interaction.id === id) {
                state.interaction = { kind: "none" };
              }
            }),

          moveSelection: (dx, dy) =>
            record(getSelectionChange(get(), "move"), (state) => {
              transformTarget(state, getSelectedTarget(state), (transform) => ({
                ...transform,
                x: transform.x + dx,
                y: transform.y + dy,
              }));
            }),

          rotateSelection: (degrees) =>
            record(getSelectionChange(get(), "rotate"), (state) => {
              transformTarget(state, getSelectedTarget(state), (transform) => ({
                ...transform,
                rotation: transform.rotation + degrees,
              }));
            }),

          scaleSelection: (factor) =>
            record(getSelectionChange(get(), "resize"), (state) => {
              if (state.interaction.kind === "photo" && !selectSelectedPhoto(state)?.naturalSize) {
                return;
              }

              transformTarget(state, getSelectedTarget(state), (transform) => ({
                ...transform,
                scale: transform.scale * factor,
              }));
            }),

          placeElement: (target, transform) =>
            record(getPlaceChange(get(), target, transform), (state) => {
              transformTarget(state, target, () => transform);
            }),

          moveLayer: (layer, target, position) =>
            record(getLayerChange(layer), (state) => {
              const layers = getLayerStack(state);
              const moved = layers.find((candidate) => isLayerTarget(candidate, layer));
              const rest = layers.filter((candidate) => candidate !== moved);
              const targetIndex = rest.findIndex((candidate) => isLayerTarget(candidate, target));

              if (!moved || targetIndex === -1) {
                return;
              }

              restack(
                rest.toSpliced(position === "above" ? targetIndex + 1 : targetIndex, 0, moved),
              );
            }),

          addPhoto: (photo) =>
            record({ name: "add photo", target: { kind: "photo", id: photo.id } }, (state) => {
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
            record({ name: "remove photo", target: { kind: "photo", id } }, (state) => {
              state.photos = state.photos.filter((photo) => photo.id !== id);

              if (state.interaction.kind === "photo" && state.interaction.id === id) {
                state.interaction = { kind: "none" };
              }
            }),

          setBackgroundColor: (color) =>
            record({ name: "change background color", repeatKey: "background-color" }, (state) => {
              state.backgroundColor = color;
            }),

          setNoise: (noise) =>
            record({ name: "change grain", repeatKey: "grain" }, (state) => {
              state.noise = noise;
            }),

          setEdgeKind: (kind) =>
            record({ name: "change edge" }, (state) => {
              state.edge.kind = kind;
            }),

          setEdgeSize: (size) =>
            record({ name: "change edge size", repeatKey: "edge-size" }, (state) => {
              state.edge.sizes[state.edge.kind] = size;
            }),

          setFrameKind: (kind) =>
            record({ name: get().frame ? "change frame" : "add frame" }, (state) => {
              if (state.frame) {
                state.frame.kind = kind;
              } else {
                state.frame = { ...NEW_FRAME, kind, zIndex: makeRoomAboveTopPhoto(state) };
              }
            }),

          removeFrame: () =>
            record({ name: "remove frame" }, (state) => {
              state.frame = null;
            }),

          setFrameThickness: (thickness) =>
            record({ name: "change frame thickness", repeatKey: "frame-thickness" }, (state) => {
              if (state.frame) {
                state.frame.thickness = thickness;
              }
            }),

          setCaptionRatio: (captionRatio) =>
            record({ name: "change caption height", repeatKey: "caption-height" }, (state) => {
              if (state.frame) {
                state.frame.captionRatio = captionRatio;
              }
            }),

          setFrameColor: (color) =>
            record({ name: "change frame color", repeatKey: "frame-color" }, (state) => {
              if (state.frame) {
                state.frame.color = color;
              }
            }),

          undo: () => restore("past", "future"),

          redo: () => restore("future", "past"),
        },
      };
    }),
  );
}

export type EditorStoreApi = ReturnType<typeof createEditorStore>;
