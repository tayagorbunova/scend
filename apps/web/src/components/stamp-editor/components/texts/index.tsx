import Konva from "konva";
import { useCallback, useEffect, useRef } from "react";
import { Text as KonvaText } from "react-konva";
import { fraunces } from "@/styles/fonts";
import { EDITOR_FILTERS } from "../../utils/constants";
import type { StampTextBlock } from "../../utils/types";
import { useEditorFont } from "../../hooks/use-editor-font";

type TextsProps = {
  texts: StampTextBlock[];
  noise: number;
  editingTextId: string | null;
  onSelect: (id: string) => void;
  onEdit: (text: StampTextBlock) => void;
  onChange: (id: string, changes: Partial<Omit<StampTextBlock, "id">>) => void;
  onNodeChange?: (id: string, node: Konva.Text | null) => void;
};

type TextBlockProps = Omit<TextsProps, "texts" | "editingTextId"> & {
  text: StampTextBlock;
  isEditing: boolean;
};

function TextBlock({
  text,
  noise,
  isEditing,
  onSelect,
  onEdit,
  onChange,
  onNodeChange,
}: TextBlockProps) {
  const textRef = useRef<Konva.Text>(null);
  // Keep the callback stable so ordinary renders do not detach/register the node again.
  const registerNode = useCallback((node: Konva.Text | null) => {
    textRef.current = node;
    onNodeChange?.(text.id, node);
  }, [onNodeChange, text.id]);

  useEffect(() => {
    const node = textRef.current;

    if (!node || isEditing) return;

    node.cache();

    return () => {
      node.clearCache();
    };
  }, [text.text, text.fill, text.fontSize, isEditing]);

  return (
    <KonvaText
      {...text}
      ref={registerNode}
      fontFamily={fraunces.style.fontFamily}
      width={320}
      padding={4}
      lineHeight={1.2}
      filters={EDITOR_FILTERS}
      noise={noise}
      visible={!isEditing}
      draggable
      onMouseDown={() => onSelect(text.id)}
      onTouchStart={() => onSelect(text.id)}
      onDblClick={() => onEdit(text)}
      onDblTap={() => onEdit(text)}
      onDragEnd={(event) => onChange(text.id, event.target.position())}
      onTransformEnd={() => {
        const node = textRef.current;
        if (!node) return;
        onChange(text.id, {
          ...node.position(),
          rotation: node.rotation(),
          scaleX: node.scaleX(),
          scaleY: node.scaleY(),
        });
      }}
    />
  );
}

export default function Texts({ texts, editingTextId, ...props }: TextsProps) {
  const fontStatus = useEditorFont();

  // TODO error status
  if (fontStatus !== "ready") return null;

  return texts.map((text) => (
    <TextBlock key={text.id} text={text} isEditing={text.id === editingTextId} {...props} />
  ));
}
