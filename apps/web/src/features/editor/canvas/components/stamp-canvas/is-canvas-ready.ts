import type { LoadStatus } from "../../../helpers/load-status";

type CanvasLoads = {
  font: LoadStatus;
  photo: LoadStatus | null;
};

export function isCanvasReady({ font, photo }: CanvasLoads) {
  return font !== "loading" && photo !== "loading";
}
