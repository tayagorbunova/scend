import type { StampReadiness } from "./types";

export function isCanvasReady({ fontStatus, photoStatus }: StampReadiness) {
  if (fontStatus === "loading") {
    return false;
  }

  return photoStatus !== "loading";
}
