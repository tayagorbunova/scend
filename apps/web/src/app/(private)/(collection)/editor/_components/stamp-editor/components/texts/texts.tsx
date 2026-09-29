import Konva from "konva";
import { useCallback, useEffect, useRef } from "react";
import { Text as KonvaText } from "react-konva";
import { fraunces } from "@/styles/fonts";
import { cacheForExport } from "../../cache-for-export";
import { EDITOR_FILTERS, TEXT_BOX_WIDTH, TEXT_LINE_HEIGHT, TEXT_PADDING } from "../../constants";
import type { StampTextBlock } from "@scend/contracts";
import { useEditorFont } from "../../hooks";
import { useStampEditorStore } from "../../store";

type TextsProps = {
  onNodeChange?: (id: string, node: Konva.Text | null) => void;
};

type TextBlockProps = TextsProps & {
  text: StampTextBlock;
};

function TextBlock({ text, onNodeChange }: TextBlockProps) {
  const noise = useStampEditorStore((state) => state.stamp.noise);
  const isEditing = useStampEditorStore((state) => state.editingTextId === text.id);
  const setSelection = useStampEditorStore((state) => state.setSelection);
  const startEditing = useStampEditorStore((state) => state.startEditing);
  const updateText = useStampEditorStore((state) => state.updateText);

  const textRef = useRef<Konva.Text>(null);

  const registerNode = useCallback(
    (node: Konva.Text | null) => {
      textRef.current = node;
      onNodeChange?.(text.id, node);
    },
    [onNodeChange, text.id],
  );

  useEffect(() => {
    const node = textRef.current;

    if (!node || isEditing) {
      return;
    }

    cacheForExport(node);

    return () => {
      node.clearCache();
    };
  }, [text.text, text.fill, text.fontSize, isEditing]);

  return (
    <KonvaText
      {...text}
      ref={registerNode}
      fontFamily={fraunces.style.fontFamily}
      width={TEXT_BOX_WIDTH}
      padding={TEXT_PADDING}
      lineHeight={TEXT_LINE_HEIGHT}
      filters={EDITOR_FILTERS}
      noise={noise}
      visible={!isEditing}
      draggable
      onMouseDown={() => setSelection({ kind: "text", id: text.id })}
      onTouchStart={() => setSelection({ kind: "text", id: text.id })}
      onDblClick={() => startEditing(text.id)}
      onDblTap={() => startEditing(text.id)}
      onDragEnd={(event) => updateText(text.id, event.target.position())}
      onTransformEnd={() => {
        const node = textRef.current;
        if (!node) {
          return;
        }
        updateText(text.id, {
          ...node.position(),
          rotation: node.rotation(),
          scaleX: node.scaleX(),
          scaleY: node.scaleY(),
        });
      }}
    />
  );
}

export default function Texts({ onNodeChange }: TextsProps) {
  const texts = useStampEditorStore((state) => state.stamp.texts);
  const fontStatus = useEditorFont();

  if (fontStatus !== "ready") {
    return null;
  }

  return texts.map((text) => <TextBlock key={text.id} text={text} onNodeChange={onNodeChange} />);
}
