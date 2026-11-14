import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type Konva from "konva";
import type { Context } from "konva/lib/Context";
import { useEffect, useRef } from "react";
import { Shape } from "react-konva";
import { cacheNode } from "@/features/editor/canvas/cache-node";
import { NOISE_FILTERS } from "@/features/editor/canvas/noise-filters";
import type { EditorState, StampBorder } from "@/features/editor/state/editor-state";
import { getWindowInset } from "./border-layout";

type CanvasBorderProps = Pick<EditorState, "noise"> & {
  border: StampBorder;
  corner: number;
  scale: number;
};

function drawBand(context: Context, shape: Konva.Shape, inset: number, corner: number) {
  context.beginPath();
  context.rect(0, 0, STAMP_WIDTH, STAMP_HEIGHT);
  context.roundRect(inset, inset, STAMP_WIDTH - 2 * inset, STAMP_HEIGHT - 2 * inset, corner);
  context.fillStrokeShape(shape);
}

export function CanvasBorder({ border, corner, noise, scale }: CanvasBorderProps) {
  const bandRef = useRef<Konva.Shape>(null);
  const inset = getWindowInset(border);

  useEffect(() => {
    const node = bandRef.current;

    if (!node) {
      return;
    }

    cacheNode(node);

    return () => {
      node.clearCache();
    };
  }, [border.color, inset, corner, scale]);

  return (
    <Shape
      ref={bandRef}
      width={STAMP_WIDTH}
      height={STAMP_HEIGHT}
      fill={border.color}
      fillRule="evenodd"
      sceneFunc={(context, shape) => drawBand(context, shape, inset, corner)}
      filters={NOISE_FILTERS}
      noise={noise}
      listening={false}
    />
  );
}
