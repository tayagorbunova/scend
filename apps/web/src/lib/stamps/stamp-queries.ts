import type { Stamp } from "@scend/contracts";
import { queryOptions, type QueryClient } from "@tanstack/react-query";
import { isNotFoundError } from "@/lib/api/api-error";
import { getStamp, listSavedStamps } from "./stamps-api";

const STAMPS_QUERY_KEY = ["stamps"];

const EDITED_STAMPS_QUERY_KEY = ["edited-stamps"];

// TanStack's own minimum cache time for suspending queries (query-core suspense.ts); shorter would drop a copy handed over from the server before the editor reads it.
const EDITED_STAMP_GC_TIME = 1000;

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

export function seedStamp(queryClient: QueryClient, stamp: Stamp) {
  const queryKey = stampQuery(stamp.id).queryKey;

  if (queryClient.getQueryData(queryKey) === undefined) {
    // updatedAt 0 marks the list's copy stale, so the panel shows it at once and refetches behind it.
    queryClient.setQueryData(queryKey, stamp, { updatedAt: 0 });
  }
}

export function editedStampQuery(id: Stamp["id"]) {
  return queryOptions({
    queryKey: [...EDITED_STAMPS_QUERY_KEY, id],
    queryFn: ({ signal }) => getStamp(id, signal),
    staleTime: Infinity,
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

// A key default rather than an option, because a query handed over from the server takes its key's defaults.
export function dropEditedStampsWhenClosed(queryClient: QueryClient) {
  queryClient.setQueryDefaults(EDITED_STAMPS_QUERY_KEY, { gcTime: EDITED_STAMP_GC_TIME });
}
