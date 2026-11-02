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

type FragranceSearchOptions = {
  isPaused: boolean;
};

export function useFragranceSearch(query: string, { isPaused }: FragranceSearchOptions) {
  const searchedQuery = useDebouncedValue(query.trim(), SEARCH_DELAY_MS);
  const canSearch = isSearchable(query) && isSearchable(searchedQuery);
  const hasSettled = searchedQuery === query.trim();

  const search = useQuery({
    queryKey: ["fragrance-search", searchedQuery],
    queryFn: ({ signal }) => searchFragrances(searchedQuery, signal),
    enabled: canSearch && hasSettled && !isPaused,
    placeholderData: keepPreviousData,
    retry: false,
  });

  let errorMessage = null;

  if (canSearch && search.isError) {
    errorMessage = getApiErrorMessage(search.error, {}, SEARCH_FAILED_MESSAGE);
  }

  return {
    results: (canSearch && search.data) || [],
    isSearching: canSearch && search.isFetching,
    errorMessage,
  };
}
