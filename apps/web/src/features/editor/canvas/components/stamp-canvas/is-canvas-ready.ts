import type { LoadStatus } from "../../../helpers/load-status";

type CanvasLoads = {
  font: LoadStatus;
  photos: LoadStatus[];
};

export function isCanvasReady({ font, photos }: CanvasLoads) {
  return font !== "loading" && !photos.includes("loading");
}
