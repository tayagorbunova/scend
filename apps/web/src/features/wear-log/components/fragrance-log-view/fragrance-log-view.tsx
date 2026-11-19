"use client";

import type { Stamp } from "@scend/contracts";
import { usePanelHref } from "@/lib/panel/use-panel";
import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { VisuallyHidden } from "@/ui/visually-hidden";
import type { WearPeriod } from "../../helpers/group-by-period";
import { LoadMore, type LoadMoreStatus } from "../load-more/load-more";
import { LogEntry, LogEntrySkeleton } from "../log-entry/log-entry";
import { TodayTicket } from "../today-ticket/today-ticket";
import { WearPeriodList } from "../wear-period-list/wear-period-list";
import styles from "./fragrance-log-view.module.css";

const SKELETON_ROWS = 5;

type FragranceLogViewProps = { fragranceId: Stamp["id"] } & (
  | { status: "pending" }
  | { status: "error"; onRetry: () => void }
  | {
      status: "success";
      periods: WearPeriod[];
      stampsById: ReadonlyMap<Stamp["id"], Stamp>;
      isWornToday: boolean;
      more: LoadMoreStatus;
      onLoadMore: () => void;
      onRetryMore: () => void;
    }
);

function findStamps(stampIds: Stamp["id"][], stampsById: ReadonlyMap<Stamp["id"], Stamp>) {
  return stampIds.flatMap((id) => stampsById.get(id) ?? []);
}

export function FragranceLogView(props: FragranceLogViewProps) {
  const panelHref = usePanelHref();

  if (props.status === "pending") {
    return (
      <div className={styles.log} aria-busy="true">
        <VisuallyHidden role="status">Loading this scend&apos;s log</VisuallyHidden>
        <ul className={styles.skeleton}>
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <LogEntrySkeleton key={index} />
          ))}
        </ul>
      </div>
    );
  }

  if (props.status === "error") {
    return (
      <div className={`${styles.log} ${styles.notice}`}>
        <Message kind="alert">Couldn&apos;t load this scend&apos;s log.</Message>
        <Button variant="secondary" onPress={props.onRetry}>
          Try again
        </Button>
      </div>
    );
  }

  const { stampsById, fragranceId } = props;
  let wears = (
    <p className={styles.empty}>
      Nothing logged yet. Every day you wear it gets its own ticket here.
    </p>
  );

  if (props.periods.length > 0) {
    wears = (
      <div className={styles.list}>
        <WearPeriodList
          periods={props.periods}
          transitions="none"
          renderWear={(wear) => (
            <LogEntry
              wear={wear}
              stamps={findStamps(wear.stampIds, stampsById)}
              fragranceId={fragranceId}
              href={panelHref({
                kind: "fragrance-wear",
                id: fragranceId,
                wear: { kind: "saved", id: wear.id },
              })}
            />
          )}
        />
        <LoadMore status={props.more} onLoadMore={props.onLoadMore} onRetry={props.onRetryMore} />
      </div>
    );
  }

  return (
    <div className={styles.log}>
      {!props.isWornToday && (
        <TodayTicket
          href={panelHref({ kind: "fragrance-wear", id: props.fragranceId, wear: { kind: "new" } })}
        />
      )}
      {wears}
    </div>
  );
}
