import type { StampDesign } from "@scend/contracts";

const UNTITLED_STAMP_LABEL = "Untitled stamp";

export function getStampLabel(design: Pick<StampDesign, "texts">): string {
  const texts = design.texts
    .map((text) => text.text.replace(/\s+/g, " ").trim())
    .filter((text) => text !== "");

  if (texts.length === 0) {
    return UNTITLED_STAMP_LABEL;
  }

  return texts.join(", ");
}
