import type { StampDesign } from "@scend/contracts";
import { DEFAULT_TEXT_COLOR } from "../../../constants/editor-defaults";
import type { StampText } from "../../../types/editor-state";

type TemplateText = Omit<StampText, "id" | "text" | "zIndex">;

type StampTemplate = Pick<StampDesign, "backgroundColor" | "noise"> & {
  texts: Record<"brand" | "fragrance" | "date", TemplateText>;
};

function templateText(position: Pick<TemplateText, "x" | "y" | "fontSize">): TemplateText {
  return { ...position, fill: DEFAULT_TEXT_COLOR, scaleX: 1, scaleY: 1, rotation: 0 };
}

export const STAMP_TEMPLATE: StampTemplate = {
  backgroundColor: "#e0458b",
  noise: 0.25,
  texts: {
    brand: templateText({ x: 32, y: 32, fontSize: 32 }),
    fragrance: templateText({ x: 32, y: 75, fontSize: 24 }),
    date: templateText({ x: 32, y: 548, fontSize: 20 }),
  },
};
