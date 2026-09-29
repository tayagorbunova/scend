import type { Stamp } from "@scend/contracts";
import type { PhotoUrls } from "../stamp-editor/types";

export function getSavedPhotoUrls(stamp: Pick<Stamp, "design" | "photoUrl">): PhotoUrls {
  if (!stamp.design.image || !stamp.photoUrl) {
    return {};
  }

  return { [stamp.design.image.imageId]: stamp.photoUrl };
}
