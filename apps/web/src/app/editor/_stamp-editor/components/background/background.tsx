import Konva from "konva";
import { useEffect, useRef } from "react";
import { Rect } from "react-konva";
import { EDITOR_FILTERS, EDITOR_HEIGHT, EDITOR_WIDTH } from "../../constants";
import { useStampEditorStore } from "../../store";

export default function Background() {
  const color = useStampEditorStore((state) => state.stamp.backgroundColor);
  const noise = useStampEditorStore((state) => state.stamp.noise);

  const backgroundRef = useRef<Konva.Rect>(null);

  useEffect(() => {
    const node = backgroundRef.current;
    node?.cache();

    return () => {
      node?.clearCache();
    };
  }, [color]);

  return (
    <Rect
      ref={backgroundRef}
      width={EDITOR_WIDTH}
      height={EDITOR_HEIGHT}
      fill={color}
      listening={false}
      filters={EDITOR_FILTERS}
      noise={noise}
    />
  );
}
