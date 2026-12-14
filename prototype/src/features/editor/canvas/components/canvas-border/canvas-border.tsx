import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type Konva from "konva";
import type { Context } from "konva/lib/Context";
import { useEffect, useRef } from "react";
import { Shape } from "react-konva";
import { STAMP_EDGE_CORNER } from "@/lib/stamp-outline-path";
import { getBorderWindow, type BorderWindow } from "../../../helpers/border-layout";
import type { EditorState, StampBorder } from "../../../types/editor-state";
import { cacheNode } from "../../helpers/cache-node";
import { NOISE_FILTERS } from "../../helpers/noise-filters";

const WINDOW_CORNER = 4;
const LINE_WIDTH = 3;

type CanvasBorderProps = Pick<EditorState, "noise"> & {
  border: StampBorder;
  scale: number;
};

function getWindowCorner(borderWindow: BorderWindow) {
  return Math.max(WINDOW_CORNER, STAMP_EDGE_CORNER - borderWindow.x);
}

function drawBorder(
  context: Context,
  shape: Konva.Shape,
  border: StampBorder,
  borderWindow: BorderWindow,
  windowCorner: number,
) {
  context.beginPath();

  if (border.kind !== "line") {
    context.rect(0, 0, STAMP_WIDTH, STAMP_HEIGHT);
  }

  context.roundRect(
    borderWindow.x,
    borderWindow.y,
    borderWindow.width,
    borderWindow.height,
    windowCorner,
  );
  context.fillStrokeShape(shape);
}

export function CanvasBorder({ border, noise, scale }: CanvasBorderProps) {
  const borderRef = useRef<Konva.Shape>(null);
  const borderWindow = getBorderWindow(border);
  const windowCorner = getWindowCorner(borderWindow);
  let paint: Pick<Konva.ShapeConfig, "fill" | "stroke"> = { fill: border.color };

  if (border.kind === "line") {
    paint = { stroke: border.color };
  }

  useEffect(() => {
    const node = borderRef.current;

    if (!node) {
      return;
    }

    cacheNode(node);

    return () => {
      node.clearCache();
    };
  }, [border.kind, border.color, borderWindow.x, borderWindow.width, borderWindow.height, windowCorner, scale]);

  return (
    <Shape
      ref={borderRef}
      width={STAMP_WIDTH}
      height={STAMP_HEIGHT}
      {...paint}
      fillRule="evenodd"
      strokeWidth={LINE_WIDTH}
      sceneFunc={(context, shape) => drawBorder(context, shape, border, borderWindow, windowCorner)}
      filters={NOISE_FILTERS}
      noise={noise}
      listening={false}
    />
  );
}
