import { useEffect, useRef } from "react";
import type Konva from "konva";
import { Transformer } from "react-konva";

type SelectionTransformerProps = {
  node: Konva.Image | Konva.Text;
};

export default function SelectionTransformer({ node }: SelectionTransformerProps) {
  const transformerRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    const transformer = transformerRef.current;
    
    if (!transformer) {
      return;
    }

    transformer.nodes([node]);

    return () => {
      transformer.nodes([]);
    };
  }, [node]);

  return (
    <Transformer
      ref={transformerRef}
      enabledAnchors={["top-left", "top-right", "bottom-left", "bottom-right"]}
      keepRatio
      flipEnabled={false}
      rotateEnabled
      anchorSize={12}
      anchorCornerRadius={3}
      boundBoxFunc={(oldBox, newBox) => (newBox.width < 20 || newBox.height < 20 ? oldBox : newBox)}
    />
  );
}
