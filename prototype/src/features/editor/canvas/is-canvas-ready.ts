import type { LoadStatus } from "./load-status";

type CanvasLoads = {
  font: LoadStatus;
  photo: LoadStatus | null;
};

export function isCanvasReady({ font, photo }: CanvasLoads) {
  return font !== "loading" && photo !== "loading";
}
