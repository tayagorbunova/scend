import type Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";
import { useEffect, useRef } from "react";
import { Text as KonvaText } from "react-konva";
import { fraunces } from "@/styles/fonts";
import { TEXT_LINE_HEIGHT, TEXT_PADDING, TEXT_WRAP_WIDTH } from "../../../constants/text-box";
import { measureText } from "../../../helpers/measure-text";
import type { EditorState, StampText } from "../../../types/editor-state";
import type { ElementTransform } from "../../../types/element-transform";
import { cacheNode } from "../../helpers/cache-node";
import { NOISE_FILTERS } from "../../helpers/noise-filters";
import { readTransform } from "../../helpers/read-transform";

type CanvasTextProps = Pick<EditorState, "noise"> & {
  nodeId: string;
  text: StampText;
  scale: number;
  isEditing: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onPlace: (transform: ElementTransform) => void;
};

function getBoxWidth(text: StampText) {
  const { widestLine } = measureText(text.text, text.fontSize);

  return Math.min(
    Math.ceil(Math.max(widestLine, text.fontSize)) + 2 * TEXT_PADDING,
    TEXT_WRAP_WIDTH,
  );
}

export function CanvasText({
  nodeId,
  text,
  noise,
  scale,
  isEditing,
  onSelect,
  onEdit,
  onPlace,
}: CanvasTextProps) {
  const textRef = useRef<Konva.Text>(null);

  useEffect(() => {
    const node = textRef.current;

    if (!node || isEditing) {
      return;
    }

    cacheNode(node);

    return () => {
      node.clearCache();
    };
  }, [text.text, text.fill, text.fontSize, text.scaleX, scale, isEditing]);

  function handlePlace(event: KonvaEventObject<Event>) {
    onPlace(readTransform(event.target));
  }

  return (
    <KonvaText
      ref={textRef}
      id={nodeId}
      text={text.text}
      x={text.x}
      y={text.y}
      rotation={text.rotation}
      scaleX={text.scaleX}
      scaleY={text.scaleY}
      fontSize={text.fontSize}
      fill={text.fill}
      fontFamily={fraunces.style.fontFamily}
      width={getBoxWidth(text)}
      padding={TEXT_PADDING}
      lineHeight={TEXT_LINE_HEIGHT}
      filters={NOISE_FILTERS}
      noise={noise}
      visible={!isEditing}
      draggable
      onMouseDown={onSelect}
      onTouchStart={onSelect}
      onDblClick={onEdit}
      onDblTap={onEdit}
      onDragEnd={handlePlace}
      onTransformEnd={handlePlace}
    />
  );
}
