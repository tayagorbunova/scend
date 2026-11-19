import "server-only";

import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import type { PropsWithChildren } from "react";

export type ServerLoad = (queryClient: QueryClient) => Promise<unknown>;

type PrefetchedQueriesProps = PropsWithChildren<{
  loads: ServerLoad[];
}>;

export async function PrefetchedQueries({ loads, children }: PrefetchedQueriesProps) {
  const queryClient = new QueryClient();

  await Promise.allSettled(loads.map((load) => load(queryClient)));

  return <HydrationBoundary state={dehydrate(queryClient)}>{children}</HydrationBoundary>;
}
