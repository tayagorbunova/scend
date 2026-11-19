import type { Stamp } from "@scend/contracts";
import { queryOptions } from "@tanstack/react-query";
import { isNotFoundError } from "@/lib/api/api-error";
import { getStamp, listSavedStamps } from "./stamps-api";

const STAMPS_QUERY_KEY = ["stamps"];

// Stamp picture links are signed for two hours (apps/api/src/storage/storage.service.ts).
const STAMP_STALE_TIME = 5 * 60 * 1000;

const MAX_RETRIES = 3;

export function stampQuery(id: Stamp["id"]) {
  return queryOptions({
    queryKey: [...STAMPS_QUERY_KEY, id],
    queryFn: ({ signal }) => getStamp(id, signal),
    staleTime: STAMP_STALE_TIME,
    retry: (failureCount, error) => !isNotFoundError(error) && failureCount < MAX_RETRIES,
  });
}

export function editedStampQuery(id: Stamp["id"]) {
  return queryOptions({
    queryKey: [...STAMPS_QUERY_KEY, id, "edited"],
    queryFn: ({ signal }) => getStamp(id, signal),
    staleTime: Infinity,
    gcTime: 0,
    retry: (failureCount, error) => !isNotFoundError(error) && failureCount < MAX_RETRIES,
  });
}

export function savedStampsQuery() {
  return queryOptions({
    queryKey: [...STAMPS_QUERY_KEY, "saved"],
    queryFn: ({ signal }) => listSavedStamps(signal),
    staleTime: STAMP_STALE_TIME,
  });
}
