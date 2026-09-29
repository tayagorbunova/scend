"use client";

import { useRef, type CSSProperties } from "react";
import { useRingGeometry, type RingGeometry } from "./hooks";
import styles from "./accent-ring.module.css";

const SETTLE_DISTANCE = 3;

type DrawDirection = "clockwise" | "counterclockwise";

type AccentRingProps = {
  shape?: "pill" | "rounded";
};

function getRingPath({ width, height, cornerRadius }: RingGeometry, direction: DrawDirection) {
  const radius = Math.min(cornerRadius, width / 2, height / 2);
  const middle = width / 2;
  const left = radius;
  const right = width - radius;
  const top = radius;
  const bottom = height - radius;

  if (direction === "clockwise") {
    return `M ${middle} 0 H ${right} A ${radius} ${radius} 0 0 1 ${width} ${top} V ${bottom} A ${radius} ${radius} 0 0 1 ${right} ${height} H ${left} A ${radius} ${radius} 0 0 1 0 ${bottom} V ${top} A ${radius} ${radius} 0 0 1 ${left} 0 Z`;
  }

  return `M ${middle} 0 H ${left} A ${radius} ${radius} 0 0 0 0 ${top} V ${bottom} A ${radius} ${radius} 0 0 0 ${left} ${height} H ${right} A ${radius} ${radius} 0 0 0 ${width} ${bottom} V ${top} A ${radius} ${radius} 0 0 0 ${right} 0 Z`;
}

function getSettleStyle({ width, height }: RingGeometry) {
  const scaleX = (width + 2 * SETTLE_DISTANCE) / width;
  const scaleY = (height + 2 * SETTLE_DISTANCE) / height;

  return { "--settle-scale": `${scaleX} ${scaleY}` } as CSSProperties;
}

export default function AccentRing({ shape = "pill" }: AccentRingProps) {
  const ringRef = useRef<SVGSVGElement>(null);
  const geometry = useRingGeometry(ringRef);

  let pens = null;
  let settleStyle;

  if (geometry && geometry.width > 0 && geometry.height > 0) {
    pens = (
      <>
        <path className={styles.pen} d={getRingPath(geometry, "clockwise")} pathLength={100} />
        <path
          className={styles.pen}
          d={getRingPath(geometry, "counterclockwise")}
          pathLength={100}
        />
      </>
    );
    settleStyle = getSettleStyle(geometry);
  }

  return (
    <svg
      ref={ringRef}
      className={`${styles.ring} ${styles[shape]}`}
      style={settleStyle}
      aria-hidden="true"
    >
      {pens}
    </svg>
  );
}
