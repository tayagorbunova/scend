import { STAMP_HEIGHT, STAMP_WIDTH, type StampDesign } from "@scend/contracts";
import { getStampOutlinePath } from "@/lib/stamp-outline";
import { CrackedPictureIcon } from "@/ui/icons";
import styles from "./failed-stamp-picture.module.css";

const STAMP_TINT_PERCENT = 15;

type FailedStampPictureProps = Pick<StampDesign, "backgroundColor" | "edge">;

export function FailedStampPicture({ backgroundColor, edge }: FailedStampPictureProps) {
  return (
    <div className={styles.picture}>
      <svg
        className={styles.shape}
        viewBox={`0 0 ${STAMP_WIDTH} ${STAMP_HEIGHT}`}
        aria-hidden="true"
      >
        <path
          d={getStampOutlinePath(edge)}
          fill={`color-mix(in oklch, ${backgroundColor} ${STAMP_TINT_PERCENT}%, white)`}
        />
      </svg>
      <p className={styles.message}>
        <span className={styles.icon}>
          <CrackedPictureIcon />
        </span>
        Picture didn&apos;t load
      </p>
    </div>
  );
}
