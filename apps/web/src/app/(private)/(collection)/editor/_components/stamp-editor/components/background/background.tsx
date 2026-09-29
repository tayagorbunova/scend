import Konva from "konva";
import { useEffect, useRef } from "react";
import { Rect } from "react-konva";
import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import { cacheForExport } from "../../cache-for-export";
import { EDITOR_FILTERS } from "../../constants";
import { useStampEditorStore } from "../../store";

export default function Background() {
  const color = useStampEditorStore((state) => state.stamp.backgroundColor);
  const noise = useStampEditorStore((state) => state.stamp.noise);

  const backgroundRef = useRef<Konva.Rect>(null);

  useEffect(() => {
    const node = backgroundRef.current;

    if (node) {
      cacheForExport(node);
    }

    return () => {
      node?.clearCache();
    };
  }, [color]);

  return (
    <Rect
      ref={backgroundRef}
      width={STAMP_WIDTH}
      height={STAMP_HEIGHT}
      fill={color}
      listening={false}
      filters={EDITOR_FILTERS}
      noise={noise}
    />
  );
}
