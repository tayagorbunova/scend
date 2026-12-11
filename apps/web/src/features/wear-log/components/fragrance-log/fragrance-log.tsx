"use client";

import { getLocalTimeZone, today } from "@internationalized/date";
import type { Stamp } from "@scend/contracts";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { savedStampsQuery } from "@/lib/stamps/stamp-queries";
import { getMoreStatus } from "../../helpers/get-more-status";
import { groupByPeriod } from "../../helpers/group-by-period";
import { isWornOn } from "../../helpers/is-worn-on";
import { wearsQuery } from "../../helpers/wears-query";
import { FragranceLogView } from "../fragrance-log-view/fragrance-log-view";

type FragranceLogProps = {
  fragranceId: Stamp["id"];
};

export function FragranceLog({ fragranceId }: FragranceLogProps) {
  const stamps = useQuery(savedStampsQuery());
  const query = useInfiniteQuery(wearsQuery(fragranceId));

  function retry() {
    if (stamps.isError) {
      void stamps.refetch();
    }

    if (query.isError) {
      void query.refetch();
    }
  }

  if (stamps.isLoadingError || query.status === "error") {
    return <FragranceLogView fragranceId={fragranceId} status="error" onRetry={retry} />;
  }

  if (stamps.status === "pending" || query.status === "pending") {
    return <FragranceLogView fragranceId={fragranceId} status="pending" />;
  }

  return (
    <FragranceLogView
      fragranceId={fragranceId}
      status="success"
      periods={groupByPeriod(query.data.pages)}
      stampsById={new Map(stamps.data.map((stamp) => [stamp.id, stamp]))}
      isWornToday={isWornOn(
        query.data.pages.flatMap((page) => page.items),
        today(getLocalTimeZone()).toString(),
      )}
      more={getMoreStatus(query)}
      onLoadMore={() => void query.fetchNextPage()}
      onRetryMore={() => void query.fetchNextPage()}
    />
  );
}
