import { useRef, type MouseEvent, type PointerEvent } from "react";
import { useLeave } from "@/lib/leave-guard/leave-guard";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { PANEL_ATTRIBUTE } from "../../constants/collection-panel";

const NOT_BACKGROUND_SELECTOR = `a, button, input, textarea, select, label, [${PANEL_ATTRIBUTE}]`;
const OPEN_DIALOG_SELECTOR = '[role="dialog"], [role="alertdialog"]';

function isBackgroundPress(event: MouseEvent<HTMLElement>) {
  const target = event.target;

  if (!(target instanceof Element) || !event.currentTarget.contains(target)) {
    return false;
  }

  return target.closest(NOT_BACKGROUND_SELECTOR) === null;
}

export function useCloseEditorOnOutsideClick(isEditorOpen: boolean) {
  const leave = useLeave();
  const pressStartedOnBackgroundRef = useRef(false);

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    const isDialogOpen = document.querySelector(OPEN_DIALOG_SELECTOR) !== null;

    pressStartedOnBackgroundRef.current = isEditorOpen && !isDialogOpen && isBackgroundPress(event);
  }

  function handleClick(event: MouseEvent<HTMLElement>) {
    const pressStartedOnBackground = pressStartedOnBackgroundRef.current;

    pressStartedOnBackgroundRef.current = false;

    if (pressStartedOnBackground && isBackgroundPress(event)) {
      leave(COLLECTION_ROUTE);
    }
  }

  return { onPointerDown: handlePointerDown, onClick: handleClick };
}
