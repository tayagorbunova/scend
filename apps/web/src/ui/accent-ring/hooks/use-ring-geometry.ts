import { useEffect, useState, type RefObject } from "react";

export type RingGeometry = {
  width: number;
  height: number;
  cornerRadius: number;
};

export function useRingGeometry(ringRef: RefObject<Element | null>): RingGeometry | null {
  const [geometry, setGeometry] = useState<RingGeometry | null>(null);

  useEffect(() => {
    const ring = ringRef.current;

    if (!ring) {
      return;
    }

    const observer = new ResizeObserver(([entry]) => {
      setGeometry({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
        cornerRadius: parseFloat(getComputedStyle(ring).borderTopLeftRadius),
      });
    });

    observer.observe(ring);

    return () => {
      observer.disconnect();
    };
  }, [ringRef]);

  return geometry;
}
