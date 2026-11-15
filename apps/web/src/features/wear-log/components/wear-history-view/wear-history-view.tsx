"use client";

import type { Stamp } from "@scend/contracts";
import { useId } from "react";
import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { VisuallyHidden } from "@/ui/visually-hidden";
import type { WearPeriod } from "../../helpers/group-by-period";
import { LoadMore, type LoadMoreStatus } from "../load-more/load-more";
import { WearEntry, WearEntrySkeleton } from "../wear-entry/wear-entry";
import { WearPeriodList } from "../wear-period-list/wear-period-list";
import styles from "./wear-history-view.module.css";

const SKELETON_ROWS = 3;

type WearHistoryViewProps =
  | { status: "pending" }
  | { status: "error"; onRetry: () => void }
  | {
      status: "success";
      periods: WearPeriod[];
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
  let content;

  if (props.status === "pending") {
    content = (
      <div className={styles.loading} aria-busy="true">
        <VisuallyHidden role="status">Loading Scend of the day</VisuallyHidden>
        <span className={styles.skeletonTitle} aria-hidden="true">
          &nbsp;
        </span>
        <ul className={styles.wears}>
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <WearEntrySkeleton key={index} />
          ))}
        </ul>
      </div>
    );
  } else if (props.status === "error") {
    content = (
      <div className={styles.notice}>
        <Message kind="alert">Couldn&apos;t load Scend of the day.</Message>
        <Button variant="secondary" onPress={props.onRetry}>
          Try again
        </Button>
      </div>
    );
  } else if (props.periods.length === 0) {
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
        <WearPeriodList
          periods={props.periods}
          transitions="named"
          renderWear={(wear) => (
            <WearEntry wear={wear} stamps={findStamps(wear.stampIds, stampsById)} />
          )}
        />
        <LoadMore status={props.more} onLoadMore={props.onLoadMore} onRetry={props.onRetryMore} />
      </>
    );
  }

  return (
    <section className={styles.history} aria-labelledby={headingId}>
      <h2 id={headingId}>
        <VisuallyHidden>Scend of the day</VisuallyHidden>
      </h2>
      {content}
    </section>
  );
}
