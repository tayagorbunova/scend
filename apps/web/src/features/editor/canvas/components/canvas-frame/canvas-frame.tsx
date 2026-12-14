import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type Konva from "konva";
import type { Context } from "konva/lib/Context";
import { useEffect, useRef } from "react";
import { Shape } from "react-konva";
import { getFrameWindow, getWindowCorner, type FrameWindow } from "../../../helpers/frame-layout";
import type { EditorState, StampEdge, StampFrame } from "../../../types/editor-state";
import { cacheNode } from "../../helpers/cache-node";
import { NOISE_FILTERS } from "../../helpers/noise-filters";

const LINE_WIDTH = 3;

type CanvasFrameProps = Pick<EditorState, "noise"> & {
  frame: StampFrame;
  edge: StampEdge;
  scale: number;
};

function drawFrame(
  context: Context,
  shape: Konva.Shape,
  frame: StampFrame,
  frameWindow: FrameWindow,
  windowCorner: number,
) {
  context.beginPath();

  if (frame.kind !== "line") {
    context.rect(0, 0, STAMP_WIDTH, STAMP_HEIGHT);
  }

  context.roundRect(
    frameWindow.x,
    frameWindow.y,
    frameWindow.width,
    frameWindow.height,
    windowCorner,
  );
  context.fillStrokeShape(shape);
}

export function CanvasFrame({ frame, edge, noise, scale }: CanvasFrameProps) {
  const frameRef = useRef<Konva.Shape>(null);
  const frameWindow = getFrameWindow(frame, edge);
  const windowCorner = getWindowCorner(frame, edge);
  let paint: Pick<Konva.ShapeConfig, "fill" | "stroke"> = { fill: frame.color };

  if (frame.kind === "line") {
    paint = { stroke: frame.color };
  }

  useEffect(() => {
    const node = frameRef.current;

    if (!node) {
      return;
    }

    cacheNode(node);

    return () => {
      node.clearCache();
    };
  }, [
    frame.kind,
    frame.color,
    frameWindow.x,
    frameWindow.width,
    frameWindow.height,
    windowCorner,
    scale,
  ]);

  return (
    <Shape
      ref={frameRef}
      width={STAMP_WIDTH}
      height={STAMP_HEIGHT}
      {...paint}
      fillRule="evenodd"
      strokeWidth={LINE_WIDTH}
      sceneFunc={(context, shape) => drawFrame(context, shape, frame, frameWindow, windowCorner)}
      filters={NOISE_FILTERS}
      noise={noise}
      listening={false}
    />
  );
}
