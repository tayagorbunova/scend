import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type Konva from "konva";
import { useEffect, useRef } from "react";
import { Rect } from "react-konva";
import type { EditorState } from "../../../state/editor-state";
import { cacheNode } from "../../helpers/cache-node";
import { NOISE_FILTERS } from "../../helpers/noise-filters";

type CanvasBackgroundProps = Pick<EditorState, "backgroundColor" | "noise"> & {
  scale: number;
};

export function CanvasBackground({ backgroundColor, noise, scale }: CanvasBackgroundProps) {
  const backgroundRef = useRef<Konva.Rect>(null);

  useEffect(() => {
    const node = backgroundRef.current;

    if (!node) {
      return;
    }

    cacheNode(node);

    return () => {
      node.clearCache();
    };
  }, [backgroundColor, scale]);

  return (
    <Rect
      ref={backgroundRef}
      width={STAMP_WIDTH}
      height={STAMP_HEIGHT}
      fill={backgroundColor}
      filters={NOISE_FILTERS}
      noise={noise}
      listening={false}
    />
  );
}
