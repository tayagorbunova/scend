import type { AccentRingState } from "./accent-ring";

type InteractionState = {
  isHovered: boolean;
  isFocusVisible: boolean;
};

export function getAccentRingState({
  isHovered,
  isFocusVisible,
}: InteractionState): AccentRingState {
  if (isFocusVisible) {
    return "focused";
  }

  if (isHovered) {
    return "hovered";
  }

  return "idle";
}
