import type { Stamp } from "@scend/contracts";
import { queryOptions } from "@tanstack/react-query";
import { listDiaryEntries } from "./diary-api";

export function diaryEntriesQuery(stampId: Stamp["id"]) {
  return queryOptions({
    queryKey: ["diary-entries", stampId],
    queryFn: ({ signal }) => listDiaryEntries(stampId, signal),
  });
}
