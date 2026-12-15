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
import { getArtworkFields } from "../helpers/editor-artwork";
import { isSameArtwork } from "../components/editor-screen/is-same-artwork";
import {
  findPhoto,
  getSelectedTarget,
  selectIsEditingText,
  selectSelectedPhoto,
} from "./editor-selectors";

export type HistoryStep = {
  label: string;
  target?: EditorTarget;
  group?: string;
};

type Design = Pick<EditorState, "backgroundColor" | "noise" | "edge" | "frame" | "texts" | "photos">;

type HistoryEntry = {
  design: Design;
  step: HistoryStep;
  at: number;
};

export type EditorHistory = {
  past: HistoryEntry[];
  future: HistoryEntry[];
};

export type EditorSeed = EditorState & {
  history?: EditorHistory;
};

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

const MAX_STEPS = 100;
let groupingTime = 800;

export function setGroupingTime(milliseconds: number) {
  groupingTime = milliseconds;
}

const DESIGN_KEYS = ["backgroundColor", "noise", "edge", "frame", "texts", "photos"] as const;

function getDesign(state: EditorState): Design {
  return {
    backgroundColor: state.backgroundColor,
    noise: state.noise,
    edge: state.edge,
    frame: state.frame,
    texts: state.texts,
    photos: state.photos,
  };
}

function isSameDesign(first: EditorState, second: EditorState) {
  return DESIGN_KEYS.every((key) => first[key] === second[key]);
}

function isSameLook(design: Design, state: EditorState) {
  const interaction = { kind: "none" } as const;

  return isSameArtwork(getArtworkFields({ ...design, interaction }), getArtworkFields(state));
}

function keepMeasurements(design: Design, current: EditorState): Design {
  if (design.photos.every((photo) => photo.naturalSize)) {
    return design;
  }

  return {
    ...design,
    photos: design.photos.map((photo) =>
      photo.naturalSize
        ? photo
        : { ...photo, naturalSize: findPhoto(current, photo.id)?.naturalSize ?? null },
    ),
  };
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

function selectionStep(verb: string, state: EditorState): HistoryStep {
  const target = getSelectedTarget(state) ?? undefined;

  return {
    label: `${verb} ${target?.kind ?? "item"}`,
    target,
    group: target && `${verb}:${target.kind}:${target.id}`,
  };
}

function getTransform(state: EditorState, target: EditorTarget): ElementTransform | undefined {
  if (target.kind === "text") {
    const text = findText(state, target.id);

    return text && { x: text.x, y: text.y, rotation: text.rotation, scale: text.scaleX };
  }

  const photo = findPhoto(state, target.id);

  return photo && { ...photo.placement, scale: photo.placement.scaleX };
}

function placeStep(state: EditorState, target: EditorTarget, transform: ElementTransform): HistoryStep {
  const before = getTransform(state, target);
  let verb = "move";

  if (before && Math.abs(before.rotation - transform.rotation) > 0.01) {
    verb = "rotate";
  } else if (before && Math.abs(before.scale - transform.scale) > 0.0001) {
    verb = "resize";
  }

  return { label: `${verb} ${target.kind}`, target };
}

function layerStep(layer: LayerTarget): HistoryStep {
  return { label: "reorder layers", target: layer.kind === "frame" ? undefined : layer };
}

export function createEditorStore(initialState: EditorSeed) {
  return createStore<EditorStore>()(
    immer((set, get) => {
      function record(step: HistoryStep, recipe: (state: EditorStore) => void) {
        const before = get();

        set(recipe);

        const after = get();

        if (isSameDesign(before, after)) {
          return;
        }

        const now = Date.now();
        const previous = after.history.past.at(-1);
        const isRepeat =
          step.group !== undefined && previous?.step.group === step.group && now - previous.at < groupingTime;
        const isBackToStart = isRepeat && isSameLook(previous.design, after);

        set((state) => {
          const last = state.history.past.at(-1);

          state.history.future = [];

          if (isBackToStart) {
            state.history.past.pop();

            return;
          }

          if (isRepeat && last) {
            last.at = now;

            return;
          }

          state.history.past.push({ design: getDesign(before), step, at: now });

          if (state.history.past.length > MAX_STEPS) {
            state.history.past.shift();
          }
        });
      }

      function restore(from: "past" | "future") {
        const current = get();
        const entry = current.history[from].at(-1);

        if (!entry || selectIsEditingText(current)) {
          return;
        }

        const restored = keepMeasurements(entry.design, current);
        const to = from === "past" ? "future" : "past";

        set((state) => {
          state.history[from].pop();
          state.history[to].push({ design: getDesign(current), step: entry.step, at: 0 });
          Object.assign(state, restored);
          selectAfterRestore(state, entry.step.target);
        });
      }

      return {
        history: { past: [], future: [] },
        ...initialState,
        actions: {
          undo: () => restore("past"),

          redo: () => restore("future"),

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
            record({ label: "edit text", target: getSelectedTarget(get()) ?? undefined }, (state) => {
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
            record({ label: "add text", target: { kind: "text", id } }, (state) => {
              if (state.texts.length >= MAX_TEXT_BLOCKS) {
                return;
              }

              state.texts.push({ ...NEW_TEXT, id, zIndex: getZIndexOnTop(state) });
              state.interaction = { kind: "text", id, isEditing: false };
            }),

          setText: (id, text) =>
            record({ label: "edit text", target: { kind: "text", id }, group: `text:${id}` }, (state) => {
              const item = findText(state, id);

              if (item) {
                item.text = text;
              }
            }),

          setTextSize: (id, size) =>
            record({ label: "resize text", target: { kind: "text", id }, group: `text-size:${id}` }, (state) => {
              const item = findText(state, id);

              if (item) {
                transformText(item, (transform) => ({ ...transform, scale: size / item.fontSize }));
              }
            }),

          setTextColor: (id, color) =>
            record({ label: "change text color", target: { kind: "text", id }, group: `text-color:${id}` }, (state) => {
              const item = findText(state, id);

              if (item) {
                item.fill = color;
              }
            }),

          deleteText: (id) =>
            record({ label: "delete text", target: { kind: "text", id } }, (state) => {
              state.texts = state.texts.filter((text) => text.id !== id);

              if (state.interaction.kind === "text" && state.interaction.id === id) {
                state.interaction = { kind: "none" };
              }
            }),

          moveSelection: (dx, dy) =>
            record(selectionStep("move", get()), (state) => {
              transformTarget(state, getSelectedTarget(state), (transform) => ({
                ...transform,
                x: transform.x + dx,
                y: transform.y + dy,
              }));
            }),

          rotateSelection: (degrees) =>
            record(selectionStep("rotate", get()), (state) => {
              transformTarget(state, getSelectedTarget(state), (transform) => ({
                ...transform,
                rotation: transform.rotation + degrees,
              }));
            }),

          scaleSelection: (factor) =>
            record(selectionStep("resize", get()), (state) => {
              if (state.interaction.kind === "photo" && !selectSelectedPhoto(state)?.naturalSize) {
                return;
              }

              transformTarget(state, getSelectedTarget(state), (transform) => ({
                ...transform,
                scale: transform.scale * factor,
              }));
            }),

          placeElement: (target, transform) =>
            record(placeStep(get(), target, transform), (state) => {
              transformTarget(state, target, () => transform);
            }),

          moveLayer: (layer, target, position) =>
            record(layerStep(layer), (state) => {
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
            record({ label: "add photo", target: { kind: "photo", id: photo.id } }, (state) => {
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
            record({ label: "remove photo", target: { kind: "photo", id } }, (state) => {
              state.photos = state.photos.filter((photo) => photo.id !== id);

              if (state.interaction.kind === "photo" && state.interaction.id === id) {
                state.interaction = { kind: "none" };
              }
            }),

          setBackgroundColor: (color) =>
            record({ label: "change background color", group: "background" }, (state) => {
              state.backgroundColor = color;
            }),

          setNoise: (noise) =>
            record({ label: "change grain", group: "grain" }, (state) => {
              state.noise = noise;
            }),

          setEdgeKind: (kind) =>
            record({ label: "change edge" }, (state) => {
              state.edge.kind = kind;
            }),

          setEdgeSize: (size) =>
            record({ label: "change edge size", group: "edge-size" }, (state) => {
              state.edge.sizes[state.edge.kind] = size;
            }),

          setFrameKind: (kind) =>
            record({ label: get().frame ? "change frame" : "add frame" }, (state) => {
              if (state.frame) {
                state.frame.kind = kind;
              } else {
                state.frame = { ...NEW_FRAME, kind, zIndex: makeRoomAboveTopPhoto(state) };
              }
            }),

          removeFrame: () =>
            record({ label: "remove frame" }, (state) => {
              state.frame = null;
            }),

          setFrameThickness: (thickness) =>
            record({ label: "change frame thickness", group: "frame-thickness" }, (state) => {
              if (state.frame) {
                state.frame.thickness = thickness;
              }
            }),

          setCaptionRatio: (captionRatio) =>
            record({ label: "change caption height", group: "caption" }, (state) => {
              if (state.frame) {
                state.frame.captionRatio = captionRatio;
              }
            }),

          setFrameColor: (color) =>
            record({ label: "change frame color", group: "frame-color" }, (state) => {
              if (state.frame) {
                state.frame.color = color;
              }
            }),
        },
      };
    }),
  );
}

export type EditorStoreApi = ReturnType<typeof createEditorStore>;
