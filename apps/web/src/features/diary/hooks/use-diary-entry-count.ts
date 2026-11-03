import type { Stamp } from "@scend/contracts";
import { useQuery } from "@tanstack/react-query";
import { diaryEntriesQuery } from "../helpers/diary-entries-query";

export function useDiaryEntryCount(stampId: Stamp["id"], isEnabled: boolean) {
  const entries = useQuery({ ...diaryEntriesQuery(stampId), enabled: isEnabled });

  return entries.data?.items.length ?? null;
}
