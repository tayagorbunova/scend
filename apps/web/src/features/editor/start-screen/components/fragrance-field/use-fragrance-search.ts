import { SEARCH_QUERY_LENGTH } from "@scend/contracts";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";
import { searchFragrances } from "../../helpers/fragrances-api";
import { useDebouncedValue } from "./use-debounced-value";

const SEARCH_DELAY_MS = 250;
const SEARCH_FAILED_MESSAGE = "Could not search for fragrances. Please try again.";

export function isSearchable(query: string) {
  return query.trim().length >= SEARCH_QUERY_LENGTH.min;
}

export function useFragranceSearch(query: string) {
  const searchedQuery = useDebouncedValue(query.trim(), SEARCH_DELAY_MS);
  const canSearch = isSearchable(query) && isSearchable(searchedQuery);

  const search = useQuery({
    queryKey: ["fragrances", searchedQuery],
    queryFn: ({ signal }) => searchFragrances(searchedQuery, signal),
    enabled: canSearch,
    placeholderData: keepPreviousData,
    retry: false,
  });

  let errorMessage = null;

  if (canSearch && search.isError) {
    errorMessage = getApiErrorMessage(search.error, {}, SEARCH_FAILED_MESSAGE);
  }

  return {
    fragrances: (canSearch && search.data) || [],
    isSearching: canSearch && search.isFetching,
    errorMessage,
  };
}
