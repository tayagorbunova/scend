import { STAMP_HEIGHT, STAMP_WIDTH, type StampDesign } from "@scend/contracts";
import { getStampOutlinePath } from "@/lib/stamp-outline";
import styles from "./stamp-outline.module.css";

type StampOutlineProps = Pick<StampDesign, "edge">;

export function StampOutline({ edge }: StampOutlineProps) {
  return (
    <svg
      className={styles.outline}
      viewBox={`0 0 ${STAMP_WIDTH} ${STAMP_HEIGHT}`}
      aria-hidden="true"
    >
      <path d={getStampOutlinePath(edge)} />
    </svg>
  );
}
