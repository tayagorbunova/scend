import type { ExistingStamp } from "@scend/contracts";
import { useState } from "react";
import { StampThumbnail } from "@/components/stamp-thumbnail/stamp-thumbnail";
import { FailedStampPicture } from "../failed-stamp-picture/failed-stamp-picture";
import styles from "./existing-stamp-picture.module.css";

type ExistingStampPictureProps = {
  stamp: ExistingStamp;
};

export function ExistingStampPicture({ stamp }: ExistingStampPictureProps) {
  const [hasFailed, setHasFailed] = useState(false);

  if (hasFailed) {
    return (
      <div className={styles.picture}>
        <FailedStampPicture
          backgroundColor={stamp.design.backgroundColor}
          edge={stamp.design.edge}
        />
      </div>
    );
  }

  return (
    <div className={styles.picture} data-status={stamp.status}>
      <StampThumbnail stamp={stamp} onError={() => setHasFailed(true)} />
    </div>
  );
}
