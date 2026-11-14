import { MAX_TEXT_BLOCKS, type UploadedPhoto } from "@scend/contracts";
import { clampScale, getPhotoScaleLimits, getTextScaleLimits } from "../scale-limits";
import { DEFAULT_PHOTO_PLACEMENT, NEW_TEXT } from "../constants/editor-defaults";
import { getFittedPhotoSize, type PhotoSize } from "../fit-photo";
import {
  getSelectedTarget,
  type EditorPhoto,
  type EditorState,
  type EditorTarget,
  type ElementTransform,
  type StampBorder,
  type StampText,
} from "./editor-state";

export type EditorAction =
  | { type: "select"; target: EditorTarget }
  | { type: "clearSelection" }
  | { type: "startEditing"; id: StampText["id"] }
  | { type: "stopEditing" }
  | { type: "addText"; id: StampText["id"] }
  | { type: "changeText"; id: StampText["id"]; text: StampText["text"] }
  | { type: "setTextColor"; id: StampText["id"]; color: StampText["fill"] }
  | { type: "deleteText"; id: StampText["id"] }
  | { type: "moveSelection"; dx: number; dy: number }
  | { type: "rotateSelection"; degrees: number }
  | { type: "scaleSelection"; factor: number }
  | { type: "placeElement"; target: EditorTarget; transform: ElementTransform }
  | { type: "placePhoto"; photo: UploadedPhoto }
  | { type: "measurePhoto"; id: EditorPhoto["id"]; size: PhotoSize }
  | { type: "removePhoto" }
  | { type: "setBackgroundColor"; color: EditorState["backgroundColor"] }
  | { type: "setNoise"; noise: EditorState["noise"] }
  | { type: "addBorder"; border: StampBorder }
  | { type: "removeBorder" }
  | { type: "setBorderKind"; kind: StampBorder["kind"] }
  | { type: "setBorderThickness"; thickness: StampBorder["thickness"] }
  | { type: "setCaptionRatio"; captionRatio: StampBorder["captionRatio"] }
  | { type: "setBorderColor"; color: StampBorder["color"] };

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

export function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case "select": {
      if (isEditingText(state) || !hasTarget(state, action.target)) {
        return state;
      }

      if (action.target.kind === "photo") {
        return { ...state, interaction: { kind: "photo" } };
      }

      return { ...state, interaction: { kind: "text", id: action.target.id, isEditing: false } };
    }

    case "clearSelection":
      if (isEditingText(state)) {
        return state;
      }

      return { ...state, interaction: { kind: "none" } };

    case "startEditing": {
      if (!hasTarget(state, { kind: "text", id: action.id })) {
        return state;
      }

      return { ...state, interaction: { kind: "text", id: action.id, isEditing: true } };
    }

    case "stopEditing": {
      if (state.interaction.kind !== "text") {
        return state;
      }

      return { ...state, interaction: { ...state.interaction, isEditing: false } };
    }

    case "addText":
      return addText(state, action.id);

    case "changeText":
      return updateText(state, action.id, (text) => ({ ...text, text: action.text }));

    case "setTextColor":
      return updateText(state, action.id, (text) => ({ ...text, fill: action.color }));

    case "deleteText":
      return deleteText(state, action.id);

    case "moveSelection":
      return transformTarget(state, getSelectedTarget(state), (transform) => ({
        ...transform,
        x: transform.x + action.dx,
        y: transform.y + action.dy,
      }));

    case "rotateSelection":
      return transformTarget(state, getSelectedTarget(state), (transform) => ({
        ...transform,
        rotation: transform.rotation + action.degrees,
      }));

    case "scaleSelection":
      return scaleSelection(state, action.factor);

    case "placeElement":
      return transformTarget(state, action.target, () => action.transform);

    case "placePhoto":
      return placePhoto(state, action.photo);

    case "measurePhoto":
      return measurePhoto(state, action.id, action.size);

    case "removePhoto":
      return removePhoto(state);

    case "setBackgroundColor":
      return { ...state, backgroundColor: action.color };

    case "setNoise":
      return { ...state, noise: action.noise };

    case "addBorder":
      return { ...state, border: action.border };

    case "removeBorder":
      return { ...state, border: null };

    case "setBorderKind":
      return state.border ? { ...state, border: { ...state.border, kind: action.kind } } : state;

    case "setBorderThickness":
      return state.border ? { ...state, border: { ...state.border, thickness: action.thickness } } : state;

    case "setCaptionRatio":
      return state.border ? { ...state, border: { ...state.border, captionRatio: action.captionRatio } } : state;

    case "setBorderColor":
      return state.border ? { ...state, border: { ...state.border, color: action.color } } : state;
  }
}
