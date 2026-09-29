import Konva from "konva";
import { fraunces } from "@/styles/fonts";
import { TEXT_BOX_WIDTH, TEXT_LINE_HEIGHT, TEXT_PADDING } from "./constants";

export async function countTextLines(text: string, fontSize: number) {
  await document.fonts.load(`400 ${fontSize}px ${fraunces.style.fontFamily}`).catch(() => []);

  const node = new Konva.Text({
    text,
    fontSize,
    fontFamily: fraunces.style.fontFamily,
    width: TEXT_BOX_WIDTH,
    padding: TEXT_PADDING,
    lineHeight: TEXT_LINE_HEIGHT,
  });
  const lineCount = node.textArr.length;

  node.destroy();

  return lineCount;
}
