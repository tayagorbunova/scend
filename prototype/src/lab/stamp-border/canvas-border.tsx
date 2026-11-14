import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type Konva from "konva";
import type { Context } from "konva/lib/Context";
import { useEffect, useRef } from "react";
import { Shape } from "react-konva";
import { cacheNode } from "@/features/editor/canvas/cache-node";
import { NOISE_FILTERS } from "@/features/editor/canvas/noise-filters";
import type { EditorState, StampBorder } from "@/features/editor/state/editor-state";
import { getBorderWindow, type BorderWindow } from "./border-layout";

type CanvasBorderProps = Pick<EditorState, "noise"> & {
  border: StampBorder;
  corner: number;
  lineWidth: number;
  scale: number;
};

function drawBorder(
  context: Context,
  shape: Konva.Shape,
  kind: StampBorder["kind"],
  window: BorderWindow,
  corner: number,
) {
  context.beginPath();

  if (kind !== "line") {
    context.rect(0, 0, STAMP_WIDTH, STAMP_HEIGHT);
  }

  context.roundRect(window.x, window.y, window.width, window.height, corner);
  context.fillStrokeShape(shape);
}

export function CanvasBorder({ border, corner, lineWidth, noise, scale }: CanvasBorderProps) {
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
  }, [border.kind, border.color, window.x, window.width, window.height, corner, lineWidth, scale]);

  return (
    <Shape
      ref={bandRef}
      width={STAMP_WIDTH}
      height={STAMP_HEIGHT}
      fill={border.kind === "line" ? undefined : border.color}
      fillRule="evenodd"
      stroke={border.kind === "line" ? border.color : undefined}
      strokeWidth={lineWidth}
      sceneFunc={(context, shape) => drawBorder(context, shape, border.kind, window, corner)}
      filters={NOISE_FILTERS}
      noise={noise}
      listening={false}
    />
  );
}
