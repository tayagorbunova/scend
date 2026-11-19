import type { QueryClient, QueryKey } from "@tanstack/react-query";

export function removeQueryIfUnused(queryClient: QueryClient, queryKey: QueryKey) {
  const query = queryClient.getQueryCache().find({ queryKey, exact: true });

  if (query && query.getObserversCount() === 0) {
    queryClient.getQueryCache().remove(query);
  }
}
