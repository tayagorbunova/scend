import type { MouseEvent } from "react";

const PRIMARY_BUTTON = 0;

export function isPlainClick(event: MouseEvent) {
  return (
    event.button === PRIMARY_BUTTON &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}
