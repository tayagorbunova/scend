import { useRef, type CSSProperties } from "react";
import { useRingGeometry, type RingGeometry } from "./use-ring-geometry";
import styles from "./accent-ring.module.css";

const SETTLE_DISTANCE = 3;

export type AccentRingState = "idle" | "hovered" | "focused";

type AccentRingProps = {
  state: AccentRingState;
  shape?: "pill" | "rounded";
};

function getRingPath({ width, height, cornerRadius }: RingGeometry) {
  const radius = Math.min(cornerRadius, width / 2, height / 2);
  const middle = width / 2;
  const left = radius;
  const right = width - radius;
  const bottom = height - radius;

  return `M ${middle} 0 H ${right} A ${radius} ${radius} 0 0 1 ${width} ${radius} V ${bottom} A ${radius} ${radius} 0 0 1 ${right} ${height} H ${left} A ${radius} ${radius} 0 0 1 0 ${bottom} V ${radius} A ${radius} ${radius} 0 0 1 ${left} 0 Z`;
}

function getSettleStyle({ width, height }: RingGeometry) {
  const scaleX = (width + 2 * SETTLE_DISTANCE) / width;
  const scaleY = (height + 2 * SETTLE_DISTANCE) / height;

  return { "--settle-scale": `${scaleX} ${scaleY}` } as CSSProperties;
}

export function AccentRing({ state, shape = "pill" }: AccentRingProps) {
  const ringRef = useRef<SVGSVGElement>(null);
  const geometry = useRingGeometry(ringRef);

  let pens = null;
  let settleStyle;

  if (geometry && geometry.width > 0 && geometry.height > 0) {
    const path = getRingPath(geometry);

    pens = (
      <>
        <path className={styles.pen} d={path} pathLength={100} />
        <path
          className={styles.pen}
          d={path}
          pathLength={100}
          transform={`matrix(-1 0 0 1 ${geometry.width} 0)`}
        />
      </>
    );
    settleStyle = getSettleStyle(geometry);
  }

  return (
    <svg
      ref={ringRef}
      className={styles.ring}
      style={settleStyle}
      data-state={state}
      data-shape={shape}
      aria-hidden="true"
    >
      {pens}
    </svg>
  );
}
