import { TEXT_BOX_WIDTH } from "../../../constants/text-box";
import { getFittedPhotoSize } from "../../../helpers/fit-photo";
import {
  getPhotoScaleLimits,
  getTextScaleLimits,
  type ScaleLimits,
} from "../../../helpers/scale-limits";
import { selectIsEditingText, selectSelectedText } from "../../../state/editor-selectors";
import type { EditorPhoto, EditorState, StampText } from "../../../types/editor-state";

type SelectionBox = {
  nodeId: string;
  baseWidth: number;
  limits: ScaleLimits;
};

export function getPhotoNodeId(photoId: EditorPhoto["id"]) {
  return `photo-${photoId}`;
}

export function getTextNodeId(textId: StampText["id"]) {
  return `text-${textId}`;
}

export function getSelectionBox(state: EditorState): SelectionBox | null {
  if (selectIsEditingText(state)) {
    return null;
  }

  const text = selectSelectedText(state);

  if (text) {
    return {
      nodeId: getTextNodeId(text.id),
      baseWidth: TEXT_BOX_WIDTH,
      limits: getTextScaleLimits(text.fontSize),
    };
  }

  if (state.interaction.kind === "photo" && state.photo?.naturalSize) {
    const fittedSize = getFittedPhotoSize(state.photo.naturalSize);

    return {
      nodeId: getPhotoNodeId(state.photo.id),
      baseWidth: fittedSize.width,
      limits: getPhotoScaleLimits(fittedSize),
    };
  }

  return null;
}
