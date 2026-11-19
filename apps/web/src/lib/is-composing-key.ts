import type { KeyboardEvent } from "react";

const IME_PROCESS_KEY_CODE = 229;

export function isComposingKey(event: KeyboardEvent) {
  return (
    event.nativeEvent.isComposing ||
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- compositionend can fire before the last key's keydown, which then shows only keyCode 229: https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event#keydown_events_with_ime
    event.keyCode === IME_PROCESS_KEY_CODE
  );
}
