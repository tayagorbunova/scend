import { useEffect, useState, type RefObject } from "react";
import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import { MAX_STAMP_SCALE } from "../constants";

function getFitScale(width: number, height: number) {
  return Math.min(width / STAMP_WIDTH, height / STAMP_HEIGHT, MAX_STAMP_SCALE);
}

export function useStampScale(areaRef: RefObject<HTMLElement | null>) {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const area = areaRef.current;

    if (!area) {
      return;
    }

    const observer = new ResizeObserver(([entry]) => {
      const fitScale = getFitScale(entry.contentRect.width, entry.contentRect.height);

      if (fitScale > 0) {
        setScale(fitScale);
      }
    });

    observer.observe(area);

    return () => {
      observer.disconnect();
    };
  }, [areaRef]);

  return scale;
}
