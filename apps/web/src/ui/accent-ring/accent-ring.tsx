"use client";

import { useRef, type CSSProperties } from "react";
import { useElementSize, type ElementSize } from "./hooks";
import styles from "./accent-ring.module.css";

const SETTLE_DISTANCE = 3;

type DrawDirection = "clockwise" | "counterclockwise";

function getPillPath({ width, height }: ElementSize, direction: DrawDirection) {
  const radius = Math.min(width, height) / 2;
  const middle = width / 2;
  const left = radius;
  const right = width - radius;

  if (direction === "clockwise") {
    return `M ${middle} 0 H ${right} A ${radius} ${radius} 0 0 1 ${right} ${height} H ${left} A ${radius} ${radius} 0 0 1 ${left} 0 Z`;
  }

  return `M ${middle} 0 H ${left} A ${radius} ${radius} 0 0 0 ${left} ${height} H ${right} A ${radius} ${radius} 0 0 0 ${right} 0 Z`;
}

function getSettleStyle({ width, height }: ElementSize) {
  const scaleX = (width + 2 * SETTLE_DISTANCE) / width;
  const scaleY = (height + 2 * SETTLE_DISTANCE) / height;

  return { "--settle-scale": `${scaleX} ${scaleY}` } as CSSProperties;
}

export default function AccentRing() {
  const ringRef = useRef<SVGSVGElement>(null);
  const size = useElementSize(ringRef);

  let pens = null;
  let settleStyle;

  if (size && size.width > 0 && size.height > 0) {
    pens = (
      <>
        <path className={styles.pen} d={getPillPath(size, "clockwise")} pathLength={100} />
        <path className={styles.pen} d={getPillPath(size, "counterclockwise")} pathLength={100} />
      </>
    );
    settleStyle = getSettleStyle(size);
  }

  return (
    <svg ref={ringRef} className={styles.ring} style={settleStyle} aria-hidden="true">
      {pens}
    </svg>
  );
}
