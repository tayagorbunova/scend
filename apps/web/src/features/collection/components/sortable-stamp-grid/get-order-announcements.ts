import type { Announcements, ScreenReaderInstructions, UniqueIdentifier } from "@dnd-kit/core";
import type { Stamp } from "@scend/contracts";
import { getStampLabel } from "@/components/stamp-thumbnail/get-stamp-label";

export const SCREEN_READER_INSTRUCTIONS: ScreenReaderInstructions = {
  draggable:
    "To move this stamp, press Space. Then use the arrow keys to move it, Space to drop it, or Escape to cancel.",
};

export function getOrderAnnouncements(stamps: Stamp[]): Announcements {
  function describe(id: UniqueIdentifier) {
    const stamp = stamps.find((candidate) => candidate.id === id);

    return stamp ? getStampLabel(stamp.design) : "The stamp";
  }

  function getPlace(id: UniqueIdentifier) {
    return `${stamps.findIndex((stamp) => stamp.id === id) + 1} of ${stamps.length}`;
  }

  return {
    onDragStart: ({ active }) => `Picked up ${describe(active.id)}.`,
    onDragOver: ({ active, over }) => {
      if (!over) {
        return undefined;
      }

      if (over.id === active.id) {
        return `${describe(active.id)} is at number ${getPlace(active.id)}.`;
      }

      return `${describe(active.id)} is now number ${getPlace(over.id)}.`;
    },
    onDragEnd: ({ active, over }) =>
      over
        ? `${describe(active.id)} dropped at number ${getPlace(over.id)}.`
        : `${describe(active.id)} put back.`,
    onDragCancel: ({ active }) =>
      `Moving ${describe(active.id)} cancelled. It’s back at number ${getPlace(active.id)}.`,
  };
}
