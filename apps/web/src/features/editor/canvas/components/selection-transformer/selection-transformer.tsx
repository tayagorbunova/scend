import type Konva from "konva";
import type { Box } from "konva/lib/shapes/Transformer";
import { useEffect, useRef } from "react";
import { Transformer } from "react-konva";
import { isWithinScaleLimits, type ScaleLimits } from "../../../helpers/scale-limits";

const CORNER_ANCHORS = ["top-left", "top-right", "bottom-left", "bottom-right"];

type SelectionTransformerProps = {
  nodeId: string;
  limits: ScaleLimits;
  scale: number;
};

export function SelectionTransformer({ nodeId, limits, scale }: SelectionTransformerProps) {
  const transformerRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    const transformer = transformerRef.current;

    if (!transformer) {
      return;
    }

    const node = transformer
      .getStage()
      ?.findOne((candidate: Konva.Node) => candidate.id() === nodeId);
    transformer.nodes(node ? [node] : []);

    return () => {
      transformer.nodes([]);
    };
  }, [nodeId]);

  function keepWithinLimits(oldBox: Box, newBox: Box) {
    const [node] = transformerRef.current?.nodes() ?? [];

    if (!node) {
      return oldBox;
    }

    return isWithinScaleLimits(newBox.width / (node.width() * scale), limits) ? newBox : oldBox;
  }

  return (
    <Transformer
      ref={transformerRef}
      enabledAnchors={CORNER_ANCHORS}
      keepRatio
      flipEnabled={false}
      rotateEnabled
      anchorSize={14}
      anchorCornerRadius={3}
      boundBoxFunc={keepWithinLimits}
    />
  );
}
