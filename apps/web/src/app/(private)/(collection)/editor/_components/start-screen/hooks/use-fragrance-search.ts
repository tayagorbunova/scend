import { useEffect, useRef, useState } from "react";
import type { Fragrance } from "@scend/contracts";
import { searchFragrances } from "@/lib/fragrances-api";
import { ApiError } from "@/lib/send-api-request";

const SESSION_EXPIRED_MESSAGE = "Your session has expired. Please sign in again.";
const SEARCH_FAILED_MESSAGE = "Could not search for perfumes. Please try again.";

export type FragranceSearchState =
  | { status: "idle" }
  | { status: "searching"; previousFragrances: Fragrance[] }
  | { status: "done"; fragrances: Fragrance[] }
  | { status: "error"; message: string };

function getShownFragrances(searchState: FragranceSearchState) {
  if (searchState.status === "done") {
    return searchState.fragrances;
  }

  if (searchState.status === "searching") {
    return searchState.previousFragrances;
  }

  return [];
}

function getSearchErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 401) {
    return SESSION_EXPIRED_MESSAGE;
  }

  return SEARCH_FAILED_MESSAGE;
}

export function useFragranceSearch() {
  const [searchState, setSearchState] = useState<FragranceSearchState>({ status: "idle" });

  const requestRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      requestRef.current?.abort();
    };
  }, []);

  async function search(query: string) {
    requestRef.current?.abort();

    const request = new AbortController();

    requestRef.current = request;
    setSearchState((current) => ({
      status: "searching",
      previousFragrances: getShownFragrances(current),
    }));

    let fragrances: Fragrance[];

    try {
      fragrances = await searchFragrances(query, request.signal);
    } catch (error) {
      if (!request.signal.aborted) {
        setSearchState({ status: "error", message: getSearchErrorMessage(error) });
      }

      return;
    }

    if (!request.signal.aborted) {
      setSearchState({ status: "done", fragrances });
    }
  }

  function clear() {
    requestRef.current?.abort();
    requestRef.current = null;
    setSearchState({ status: "idle" });
  }

  return { searchState, fragrances: getShownFragrances(searchState), search, clear };
}
