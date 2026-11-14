import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type Konva from "konva";
import type { Context } from "konva/lib/Context";
import { useEffect, useRef } from "react";
import { Path, Shape } from "react-konva";
import { cacheNode } from "@/features/editor/canvas/cache-node";
import { NOISE_FILTERS } from "@/features/editor/canvas/noise-filters";
import type { EditorState, StampBorder } from "@/features/editor/state/editor-state";
import { STAMP_OUTLINE_PATH } from "@/lib/stamp-outline-path";
import { getBorderWindow, type BorderWindow } from "./border-layout";

// In screen pixels; the stamp clips to its outline, so only the inner half of the stroke shows.
const OUTLINE_WIDTH = 0.5;

type CanvasBorderProps = Pick<EditorState, "noise"> & {
  border: StampBorder;
  corner: number;
  scale: number;
};

function drawBand(context: Context, shape: Konva.Shape, window: BorderWindow, corner: number) {
  context.beginPath();
  context.rect(0, 0, STAMP_WIDTH, STAMP_HEIGHT);
  context.roundRect(window.x, window.y, window.width, window.height, corner);
  context.fillStrokeShape(shape);
}

export function CanvasBorder({ border, corner, noise, scale }: CanvasBorderProps) {
  const bandRef = useRef<Konva.Shape>(null);
  const window = getBorderWindow(border);

  useEffect(() => {
    const node = bandRef.current;

    if (!node) {
      return;
    }

    cacheNode(node);

    return () => {
      node.clearCache();
    };
  }, [border.color, window.x, window.width, window.height, corner, scale]);

  return (
    <>
      <Shape
        ref={bandRef}
        width={STAMP_WIDTH}
        height={STAMP_HEIGHT}
        fill={border.color}
        fillRule="evenodd"
        sceneFunc={(context, shape) => drawBand(context, shape, window, corner)}
        filters={NOISE_FILTERS}
        noise={noise}
        listening={false}
      />
      <Path
        data={STAMP_OUTLINE_PATH}
        stroke="black"
        strokeWidth={OUTLINE_WIDTH * 2}
        strokeScaleEnabled={false}
        listening={false}
      />
    </>
  );
}
