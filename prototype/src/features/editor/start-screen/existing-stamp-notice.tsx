import type { Fragrance, StampStatus } from "@scend/contracts";
import { Button } from "@/ui/button";
import styles from "./existing-stamp-notice.module.css";

export const EXISTING_STAMP_HEADINGS: Record<StampStatus, string> = {
  saved: "Already in your collection",
  draft: "You have a draft for this",
};

const OPEN_LABELS: Record<StampStatus, string> = {
  saved: "Open stamp",
  draft: "Continue draft",
};

type ExistingStampNoticeProps = {
  fragranceName: Fragrance["name"];
  status: StampStatus;
  onOpen: () => void;
  onSearchAgain: () => void;
};

function describe(fragranceName: Fragrance["name"], status: StampStatus) {
  if (status === "draft") {
    return `You started a stamp for ${fragranceName} and haven't saved it yet. Continue the draft, or search for another fragrance.`;
  }

  return `You already have a stamp for ${fragranceName}. Open it to view or change it, or search for another fragrance.`;
}

export function ExistingStampNotice({
  fragranceName,
  status,
  onOpen,
  onSearchAgain,
}: ExistingStampNoticeProps) {
  return (
    <div className={styles.notice}>
      <div className={styles.text}>
        <h2 className={styles.heading}>{EXISTING_STAMP_HEADINGS[status]}</h2>
        <p className={styles.body}>{describe(fragranceName, status)}</p>
      </div>
      <div className={styles.actions}>
        <Button onPress={onOpen}>{OPEN_LABELS[status]}</Button>
        <Button variant="text" onPress={onSearchAgain}>
          Search again
        </Button>
      </div>
    </div>
  );
}
