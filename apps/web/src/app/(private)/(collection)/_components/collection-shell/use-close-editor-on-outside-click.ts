import { useRef, type MouseEvent, type PointerEvent } from "react";
import { useLeave } from "../leave-guard";
import type { CollectionMode } from "./use-collection-modes";

const COLLECTION_HREF = "/collection";
const NOT_BACKGROUND_SELECTOR = "a, button, input, textarea, select, label, [data-editor-panel]";

function isBackgroundPress(event: MouseEvent<HTMLElement> | PointerEvent<HTMLElement>) {
  const target = event.target;

  if (!(target instanceof Element) || !event.currentTarget.contains(target)) {
    return false;
  }

  return target.closest(NOT_BACKGROUND_SELECTOR) === null;
}

export function useCloseEditorOnOutsideClick(mode: CollectionMode) {
  const leave = useLeave();

  const pressStartedOnBackgroundRef = useRef(false);

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    const isDialogOpen = document.querySelector('[role="dialog"]') !== null;

    pressStartedOnBackgroundRef.current =
      mode === "editor" && !isDialogOpen && isBackgroundPress(event);
  }

  function handleClick(event: MouseEvent<HTMLElement>) {
    const pressStartedOnBackground = pressStartedOnBackgroundRef.current;

    pressStartedOnBackgroundRef.current = false;

    if (pressStartedOnBackground && isBackgroundPress(event)) {
      leave(COLLECTION_HREF);
    }
  }

  return { onPointerDown: handlePointerDown, onClick: handleClick };
}
