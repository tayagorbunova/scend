import { STAMP_HEIGHT, STAMP_WIDTH, type StampDesign } from "@scend/contracts";
import { STAMP_OUTLINE_PATH } from "@/lib/stamp-outline-path";
import { CrackedPictureIcon } from "@/ui/icons";
import styles from "./failed-stamp-picture.module.css";

// Measured: at 15% the error red keeps 4.5:1 on every stamp colour down to #2b2b2b.
const STAMP_TINT_PERCENT = 15;

type FailedStampPictureProps = {
  backgroundColor: StampDesign["backgroundColor"];
};

export function FailedStampPicture({ backgroundColor }: FailedStampPictureProps) {
  return (
    <div className={styles.picture}>
      <svg
        className={styles.shape}
        viewBox={`0 0 ${STAMP_WIDTH} ${STAMP_HEIGHT}`}
        aria-hidden="true"
      >
        <path
          d={STAMP_OUTLINE_PATH}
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
