"use client";

import { STAMP_HEIGHT, STAMP_WIDTH, type Stamp } from "@scend/contracts";
import { useId, type CSSProperties } from "react";
import { useNearViewportMarker } from "@/lib/use-near-viewport-marker";
import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { formatDay } from "../../helpers/format-day";
import type { WearDay } from "../../helpers/group-by-day";
import { LoadMore, type LoadMoreStatus } from "../load-more/load-more";
import { WearEntry } from "../wear-entry/wear-entry";
import styles from "./wear-history-view.module.css";

const SKELETON_ROWS = 3;

type WearHistoryViewProps =
  | { status: "pending" }
  | { status: "error"; onRetry: () => void }
  | {
      status: "success";
      days: WearDay[];
      stampsById: ReadonlyMap<Stamp["id"], Stamp>;
      more: LoadMoreStatus;
      onLoadMore: () => void;
      onRetryMore: () => void;
    };

function findStamps(stampIds: Stamp["id"][], stampsById: ReadonlyMap<Stamp["id"], Stamp>) {
  return stampIds.flatMap((id) => stampsById.get(id) ?? []);
}

export function WearHistoryView(props: WearHistoryViewProps) {
  const headingId = useId();
  const markNearViewport = useNearViewportMarker();
  const style = { "--wear-history-stamp-ratio": STAMP_WIDTH / STAMP_HEIGHT } as CSSProperties;
  let content;

  if (props.status === "pending") {
    content = (
      <div className={styles.skeleton} aria-busy="true">
        <VisuallyHidden role="status">Loading your history</VisuallyHidden>
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <div key={index} className={styles.skeletonRow} aria-hidden="true">
            <span className={styles.skeletonStamp} />
            <span className={styles.skeletonLines}>
              <span className={styles.skeletonLine} />
              <span className={styles.skeletonLineShort} />
            </span>
          </div>
        ))}
      </div>
    );
  } else if (props.status === "error") {
    content = (
      <div className={styles.notice}>
        <Message kind="alert">Couldn&apos;t load your history.</Message>
        <Button variant="secondary" onPress={props.onRetry}>
          Try again
        </Button>
      </div>
    );
  } else if (props.days.length === 0) {
    content = (
      <div className={styles.notice}>
        <p className={styles.emptyTitle}>Nothing logged yet.</p>
        <p className={styles.emptyText}>Press + to log what you&apos;re wearing today.</p>
      </div>
    );
  } else {
    const { stampsById } = props;

    content = (
      <>
        {props.days.map((day) => (
          <section key={day.wornOn} className={styles.day} aria-label={formatDay(day.wornOn)}>
            <h3
              ref={markNearViewport}
              className={styles.dayTitle}
              style={{ "--wear-history-day-name": `wear-log-day-${day.wornOn}` } as CSSProperties}
            >
              {formatDay(day.wornOn)}
            </h3>
            <ul className={styles.wears}>
              {day.wears.map((wear) => (
                <WearEntry
                  key={wear.id}
                  ref={markNearViewport}
                  wear={wear}
                  stamps={findStamps(wear.stampIds, stampsById)}
                />
              ))}
            </ul>
          </section>
        ))}
        <LoadMore status={props.more} onLoadMore={props.onLoadMore} onRetry={props.onRetryMore} />
      </>
    );
  }

  return (
    <section className={styles.history} style={style} aria-labelledby={headingId}>
      <h2 id={headingId}>
        <VisuallyHidden>History</VisuallyHidden>
      </h2>
      {content}
    </section>
  );
}
