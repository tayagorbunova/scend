import { useSuspenseQuery } from "@tanstack/react-query";

export const SERVER_QUERY_KEY = ["server"];

export function useServerData<T>(key: readonly unknown[], load: () => Promise<T>) {
  return useSuspenseQuery({
    queryKey: [...SERVER_QUERY_KEY, ...key],
    queryFn: load,
    retry: false,
    staleTime: 0,
  }).data;
}
