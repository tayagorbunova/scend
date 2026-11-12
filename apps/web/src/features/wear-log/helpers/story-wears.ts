import type { Stamp, Wear } from "@scend/contracts";
import { storyId } from "@/lib/story-stamps";

export function createStoryWear(
  index: number,
  wornOn: Wear["wornOn"],
  stamps: readonly Stamp[],
  details: Partial<Omit<Wear, "id" | "wornOn" | "stampIds">> = {},
): Wear {
  return {
    id: storyId("be6f", index),
    wornOn,
    stampIds: stamps.map((stamp) => stamp.id),
    occasions: [],
    moods: [],
    weather: [],
    temperatures: [],
    timesOfDay: [],
    note: "",
    createdAt: "2026-11-03T12:00:00.000Z",
    updatedAt: "2026-11-03T12:00:00.000Z",
    ...details,
  };
}
