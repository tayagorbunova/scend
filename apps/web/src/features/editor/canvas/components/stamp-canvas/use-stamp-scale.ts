import { STAMP_WIDTH } from "@scend/contracts";
import { useLayoutEffect, useState, type RefObject } from "react";

export function useStampScale(canvasRef: RefObject<HTMLElement | null>) {
  const [scale, setScale] = useState<number | null>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    function updateScale(canvasWidth: number) {
      if (canvasWidth > 0) {
        setScale(canvasWidth / STAMP_WIDTH);
      }
    }

    updateScale(canvas.getBoundingClientRect().width);

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        updateScale(entry.contentRect.width);
      }
    });

    observer.observe(canvas);

    return () => {
      observer.disconnect();
    };
  }, [canvasRef]);

  return scale;
}
