"use client";

import type { Stamp } from "@scend/contracts";
import { useInfiniteQuery, type UseInfiniteQueryResult } from "@tanstack/react-query";
import { groupByPeriod } from "../../helpers/group-by-period";
import { wearsQuery } from "../../helpers/wears-query";
import type { LoadMoreStatus } from "../load-more/load-more";
import { WearHistoryView } from "../wear-history-view/wear-history-view";

type WearHistoryProps = {
  stamps: Stamp[];
};

function getMoreStatus(query: UseInfiniteQueryResult): LoadMoreStatus {
  if (query.isFetchingNextPage) {
    return "loading";
  }

  if (query.isFetchNextPageError) {
    return "failed";
  }

  if (!query.hasNextPage) {
    return "done";
  }

  return "idle";
}

export function WearHistory({ stamps }: WearHistoryProps) {
  const query = useInfiniteQuery(wearsQuery());

  if (query.status === "pending") {
    return <WearHistoryView status="pending" />;
  }

  if (query.status === "error") {
    return <WearHistoryView status="error" onRetry={() => void query.refetch()} />;
  }

  return (
    <WearHistoryView
      status="success"
      periods={groupByPeriod(query.data.pages)}
      stampsById={new Map(stamps.map((stamp) => [stamp.id, stamp]))}
      more={getMoreStatus(query)}
      onLoadMore={() => void query.fetchNextPage()}
      onRetryMore={() => void query.fetchNextPage()}
    />
  );
}
