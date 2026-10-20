import type Konva from "konva";
import { useEffect, useRef } from "react";
import { Text as KonvaText } from "react-konva";
import { fraunces } from "@/styles/fonts";
import { TEXT_BOX_WIDTH, TEXT_LINE_HEIGHT, TEXT_PADDING } from "../constants/text-box";
import type { EditorState, StampText } from "../state/editor-state";
import { cacheNode } from "./cache-node";
import { NOISE_FILTERS } from "./noise-filters";

type CanvasTextProps = Pick<EditorState, "noise"> & {
  text: StampText;
  scale: number;
};

export function CanvasText({ text, noise, scale }: CanvasTextProps) {
  const textRef = useRef<Konva.Text>(null);

  useEffect(() => {
    const node = textRef.current;

    if (!node) {
      return;
    }

    cacheNode(node);

    return () => {
      node.clearCache();
    };
  }, [text.text, text.fill, text.fontSize, scale]);

  return (
    <KonvaText
      ref={textRef}
      text={text.text}
      x={text.x}
      y={text.y}
      rotation={text.rotation}
      scaleX={text.scaleX}
      scaleY={text.scaleY}
      fontSize={text.fontSize}
      fill={text.fill}
      fontFamily={fraunces.style.fontFamily}
      width={TEXT_BOX_WIDTH}
      padding={TEXT_PADDING}
      lineHeight={TEXT_LINE_HEIGHT}
      filters={NOISE_FILTERS}
      noise={noise}
    />
  );
}
