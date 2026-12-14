import Konva from "konva";
import { fraunces } from "@/styles/fonts";
import { TEXT_LINE_HEIGHT, TEXT_PADDING, TEXT_WRAP_WIDTH } from "../constants/text-box";

export function measureText(text: string, fontSize: number) {
  const node = new Konva.Text({
    text,
    fontSize,
    fontFamily: fraunces.style.fontFamily,
    width: TEXT_WRAP_WIDTH,
    padding: TEXT_PADDING,
    lineHeight: TEXT_LINE_HEIGHT,
  });
  const measurement = { lineCount: node.textArr.length, widestLine: node.getTextWidth() };

  node.destroy();

  return measurement;
}
