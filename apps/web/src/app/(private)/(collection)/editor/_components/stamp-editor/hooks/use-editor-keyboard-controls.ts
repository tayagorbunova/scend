import type { KeyboardEvent } from "react";
import { useStampEditorStore } from "../store";
import type { StampTextBlock } from "@scend/contracts";
import type { Selection } from "../types";

const MOVE_STEP = 5;
const ROTATION_STEP = 5;
const SCALE_FACTOR = 1.05;
const MIN_TEXT_SCALE = 0.25;
const MIN_IMAGE_WIDTH = 20;

const ARROW_MOVES: Partial<Record<string, { x: number; y: number }>> = {
  ArrowLeft: { x: -MOVE_STEP, y: 0 },
  ArrowRight: { x: MOVE_STEP, y: 0 },
  ArrowUp: { x: 0, y: -MOVE_STEP },
  ArrowDown: { x: 0, y: MOVE_STEP },
};

type Options = {
  isImageReady: boolean;
  imageWidth: number;
};

function getTransformKeyValues(event: KeyboardEvent<HTMLDivElement>) {
  const move = ARROW_MOVES[event.key];
  const rotationDelta =
    event.code === "BracketLeft"
      ? -ROTATION_STEP
      : event.code === "BracketRight"
        ? ROTATION_STEP
        : 0;
  const isScaleKey = ["+", "=", "-"].includes(event.key);
  const scaleMultiplier = event.key === "-" ? 1 / SCALE_FACTOR : SCALE_FACTOR;

  return { move, rotationDelta, isScaleKey, scaleMultiplier };
}

export function useEditorKeyboardControls({ isImageReady, imageWidth }: Options) {
  const texts = useStampEditorStore((state) => state.stamp.texts);
  const selection = useStampEditorStore((state) => state.selection);
  const isEditing = useStampEditorStore((state) =>
    state.stamp.texts.some((text) => text.id === state.editingTextId),
  );
  const setSelection = useStampEditorStore((state) => state.setSelection);
  const startEditing = useStampEditorStore((state) => state.startEditing);
  const updateText = useStampEditorStore((state) => state.updateText);
  const deleteText = useStampEditorStore((state) => state.deleteText);
  const updateImage = useStampEditorStore((state) => state.updateImage);

  const selectedText =
    selection?.kind === "text" ? texts.find((text) => text.id === selection.id) : undefined;

  function handleTabNavigation(event: KeyboardEvent<HTMLDivElement>) {
    const selections: NonNullable<Selection>[] = [];

    if (isImageReady) {
      selections.push({ kind: "image" });
    }

    texts.forEach((text) => selections.push({ kind: "text", id: text.id }));

    const currentIndex = selections.findIndex((item) =>
      item.kind === "image"
        ? selection?.kind === "image"
        : selection?.kind === "text" && item.id === selection.id,
    );

    let nextIndex: number;

    if (currentIndex === -1) {
      nextIndex = event.shiftKey ? selections.length - 1 : 0;
    } else {
      nextIndex = currentIndex + (event.shiftKey ? -1 : 1);
    }

    const nextSelection = selections[nextIndex];

    if (!nextSelection) {
      return;
    }

    event.preventDefault();
    setSelection(nextSelection);
  }

  function handleTextKeyDown(event: KeyboardEvent<HTMLDivElement>, text: StampTextBlock) {
    const { move, rotationDelta, isScaleKey, scaleMultiplier } = getTransformKeyValues(event);

    if (event.key === "Enter") {
      event.preventDefault();
      startEditing(text.id);
    } else if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      deleteText(text.id);
    } else if (move) {
      event.preventDefault();
      updateText(text.id, {
        x: text.x + move.x,
        y: text.y + move.y,
      });
    } else if (rotationDelta) {
      event.preventDefault();
      updateText(text.id, {
        rotation: text.rotation + rotationDelta,
      });
    } else if (isScaleKey) {
      event.preventDefault();
      const scale = Math.max(MIN_TEXT_SCALE, text.scaleX * scaleMultiplier);
      updateText(text.id, { scaleX: scale, scaleY: scale });
    }
  }

  function handleImageKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const { move, rotationDelta, isScaleKey, scaleMultiplier } = getTransformKeyValues(event);

    if (move) {
      event.preventDefault();
      updateImage((current) => ({ x: current.x + move.x, y: current.y + move.y }));
    } else if (rotationDelta) {
      event.preventDefault();
      updateImage((current) => ({ rotation: current.rotation + rotationDelta }));
    } else if (isScaleKey) {
      event.preventDefault();
      if (!Number.isFinite(imageWidth) || imageWidth <= 0) {
        return;
      }

      updateImage((current) => {
        const scale = Math.max(MIN_IMAGE_WIDTH / imageWidth, current.scaleX * scaleMultiplier);
        return { scaleX: scale, scaleY: scale };
      });
    }
  }

  return function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (isEditing) {
      return;
    }

    if (event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }

    if (event.key === "Tab") {
      handleTabNavigation(event);
      return;
    }

    if (!selection) {
      return;
    }

    if (event.key === "Escape") {
      setSelection(null);
      return;
    }

    if (selectedText) {
      handleTextKeyDown(event, selectedText);
      return;
    }

    if (selection.kind === "image" && isImageReady) {
      handleImageKeyDown(event);
    }
  };
}
