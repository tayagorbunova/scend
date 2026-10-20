import { SEARCH_QUERY_LENGTH } from "@scend/contracts";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";
import { searchPerfumes } from "./perfumes-api";
import { useDebouncedValue } from "./use-debounced-value";

const SEARCH_DELAY_MS = 250;
const SEARCH_FAILED_MESSAGE = "Could not search for perfumes. Please try again.";

export function isSearchable(query: string) {
  return query.trim().length >= SEARCH_QUERY_LENGTH.min;
}

export function usePerfumeSearch(query: string) {
  const searchedQuery = useDebouncedValue(query.trim(), SEARCH_DELAY_MS);
  const canSearch = isSearchable(query) && isSearchable(searchedQuery);

  const search = useQuery({
    queryKey: ["perfumes", searchedQuery],
    queryFn: ({ signal }) => searchPerfumes(searchedQuery, signal),
    enabled: canSearch,
    placeholderData: keepPreviousData,
    retry: false,
  });

  let errorMessage = null;

  if (canSearch && search.isError) {
    errorMessage = getApiErrorMessage(search.error, {}, SEARCH_FAILED_MESSAGE);
  }

  return {
    perfumes: (canSearch && search.data) || [],
    isSearching: canSearch && search.isFetching,
    errorMessage,
  };
}
