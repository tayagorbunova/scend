import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import { STAMP_OUTLINE_PATH } from "@/lib/stamp-outline-path";
import styles from "./stamp-edge.module.css";

type StampEdgeProps = { path?: string };

export function StampEdge({ path = STAMP_OUTLINE_PATH }: StampEdgeProps) {
  return (
    <svg className={styles.edge} viewBox={`0 0 ${STAMP_WIDTH} ${STAMP_HEIGHT}`} aria-hidden="true">
      <path d={path} strokeLinejoin="round" />
    </svg>
  );
}
