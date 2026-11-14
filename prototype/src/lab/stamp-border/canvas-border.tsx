import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type Konva from "konva";
import type { Context } from "konva/lib/Context";
import { useEffect, useRef } from "react";
import { Group, Rect, Shape } from "react-konva";
import { cacheNode } from "@/features/editor/canvas/cache-node";
import { NOISE_FILTERS } from "@/features/editor/canvas/noise-filters";
import type { EditorState, StampBorder } from "@/features/editor/state/editor-state";
import { STAMP_NOTCH_RADIUS } from "@/lib/stamp-outline-path";
import type { Values } from "../types";
import { clampThickness, type BorderVersion } from "./border-versions";

type CanvasBorderProps = Pick<EditorState, "noise"> & {
  border: StampBorder;
  version: BorderVersion;
  values: Values;
  scale: number;
};

type Box = { inset: number; corner: number };

function drawBand(context: Context, shape: Konva.Shape, window: Box) {
  const width = STAMP_WIDTH - 2 * window.inset;
  const height = STAMP_HEIGHT - 2 * window.inset;

  context.beginPath();
  context.rect(0, 0, STAMP_WIDTH, STAMP_HEIGHT);
  context.roundRect(window.inset, window.inset, width, height, window.corner);
  context.fillStrokeShape(shape);
}

function outline({ inset, corner }: Box) {
  return {
    x: inset,
    y: inset,
    width: STAMP_WIDTH - 2 * inset,
    height: STAMP_HEIGHT - 2 * inset,
    cornerRadius: corner,
  };
}

export function CanvasBorder({ border, version, values, noise, scale }: CanvasBorderProps) {
  const groupRef = useRef<Konva.Group>(null);
  const thickness = clampThickness(version, border.thickness);
  const corner = Number(values.corner ?? 0);
  const window: Box = { inset: STAMP_NOTCH_RADIUS + thickness, corner };
  const valuesKey = JSON.stringify(values);

  useEffect(() => {
    const node = groupRef.current;

    if (!node) {
      return;
    }

    cacheNode(node);

    return () => {
      node.clearCache();
    };
  }, [border.color, thickness, version, valuesKey, scale]);

  return (
    <Group ref={groupRef} filters={NOISE_FILTERS} noise={noise} listening={false}>
      {version !== "inked" && (
        <Shape
          width={STAMP_WIDTH}
          height={STAMP_HEIGHT}
          fill={border.color}
          fillRule="evenodd"
          sceneFunc={(context, shape) => drawBand(context, shape, window)}
        />
      )}
      {version === "framed" && (
        <Rect
          {...outline({
            inset: window.inset - Number(values.gap) - Number(values.line) / 2,
            corner: corner + Number(values.gap),
          })}
          stroke={String(values.lineColour)}
          strokeWidth={Number(values.line)}
        />
      )}
      {version === "inked" && (
        <Rect
          {...outline({
            inset: STAMP_NOTCH_RADIUS + Number(values.inset) + thickness / 2,
            corner,
          })}
          stroke={border.color}
          strokeWidth={thickness}
        />
      )}
    </Group>
  );
}
