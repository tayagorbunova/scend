import Konva from "konva";
import { useEffect, useRef } from "react";
import { Rect } from "react-konva";
import { EDITOR_FILTERS, EDITOR_HEIGHT, EDITOR_WIDTH } from "../../utils/constants";

type BackgroundProps = {
  color: string;
  noise: number;
};

export default function Background({ color, noise }: BackgroundProps) {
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
