import { act, renderHook } from "@testing-library/react";
import type { Fragrance } from "@scend/contracts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useFragranceSearch } from "./use-fragrance-search";

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_API_URL = "http://api.test";
});

type FetchCall = {
  url: string;
  signal: AbortSignal;
  respond: (status: number, body: unknown) => Promise<void>;
};

const OUD_WOOD: Fragrance = {
  id: "0b0f7d9e-5d8c-4b43-9d7c-2f1d8f4c2a10",
  name: "Oud Wood",
  concentration: "eau_de_parfum",
  brand: { id: "5b1e0f3a-7c2d-4e6f-8a9b-0c1d2e3f4a5b", name: "Tom Ford" },
  isPrivate: false,
};

const ROSE_31: Fragrance = {
  id: "9c8b7a6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
  name: "Rose 31",
  concentration: "eau_de_parfum",
  brand: { id: "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d", name: "Le Labo" },
  isPrivate: false,
};

let fetchCalls: FetchCall[];

function mockFetch() {
  fetchCalls = [];

  vi.stubGlobal(
    "fetch",
    vi.fn(
      (input: string, init: RequestInit) =>
        new Promise<Response>((resolve) => {
          fetchCalls.push({
            url: input,
            signal: init.signal as AbortSignal,
            respond: async (status, body) => {
              resolve(new Response(JSON.stringify(body), { status }));
              await Promise.resolve();
            },
          });
        }),
    ),
  );
}

function startSearch(search: (query: string) => Promise<void>, query: string) {
  let finished: Promise<void> = Promise.resolve();

  act(() => {
    finished = search(query);
  });

  return finished;
}

describe("useFragranceSearch", () => {
  beforeEach(() => {
    mockFetch();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends the query and shows the results", async () => {
    const { result } = renderHook(() => useFragranceSearch());

    const finished = startSearch(result.current.search, "tom ford oud");

    expect(result.current.searchState).toEqual({ status: "searching", previousFragrances: [] });
    expect(fetchCalls[0].url).toBe("http://api.test/fragrances?query=tom+ford+oud");

    await act(async () => {
      await fetchCalls[0].respond(200, { items: [OUD_WOOD] });
      await finished;
    });

    expect(result.current.searchState).toEqual({ status: "done", fragrances: [OUD_WOOD] });
  });

  it("keeps a newer search's results when an older search answers later", async () => {
    const { result } = renderHook(() => useFragranceSearch());

    const olderFinished = startSearch(result.current.search, "oud");
    const newerFinished = startSearch(result.current.search, "rose");

    expect(fetchCalls[0].signal.aborted).toBe(true);
    expect(fetchCalls[1].signal.aborted).toBe(false);

    await act(async () => {
      await fetchCalls[1].respond(200, { items: [ROSE_31] });
      await newerFinished;
    });

    await act(async () => {
      await fetchCalls[0].respond(200, { items: [OUD_WOOD] });
      await olderFinished;
    });

    expect(result.current.searchState).toEqual({ status: "done", fragrances: [ROSE_31] });
  });

  it("reports a failed search", async () => {
    const { result } = renderHook(() => useFragranceSearch());

    const finished = startSearch(result.current.search, "oud");

    await act(async () => {
      await fetchCalls[0].respond(500, { message: "Internal server error" });
      await finished;
    });

    expect(result.current.searchState).toEqual({
      status: "error",
      message: "Could not search for perfumes. Please try again.",
    });
  });

  it("asks to sign in again when the session has expired", async () => {
    const { result } = renderHook(() => useFragranceSearch());

    const finished = startSearch(result.current.search, "oud");

    await act(async () => {
      await fetchCalls[0].respond(401, { message: "Authentication required" });
      await finished;
    });

    expect(result.current.searchState).toEqual({
      status: "error",
      message: "Your session has expired. Please sign in again.",
    });
  });

  it("keeps the previous results while a new search runs", async () => {
    const { result } = renderHook(() => useFragranceSearch());

    const firstFinished = startSearch(result.current.search, "oud");

    await act(async () => {
      await fetchCalls[0].respond(200, { items: [OUD_WOOD] });
      await firstFinished;
    });

    void startSearch(result.current.search, "oud wood");

    expect(result.current.searchState).toEqual({
      status: "searching",
      previousFragrances: [OUD_WOOD],
    });
    expect(result.current.fragrances).toEqual([OUD_WOOD]);
  });

  it("clears the results and cancels the search", () => {
    const { result } = renderHook(() => useFragranceSearch());

    void startSearch(result.current.search, "oud");

    act(() => {
      result.current.clear();
    });

    expect(fetchCalls[0].signal.aborted).toBe(true);
    expect(result.current.searchState).toEqual({ status: "idle" });
    expect(result.current.fragrances).toEqual([]);
  });

  it("cancels the search when the screen closes", () => {
    const { result, unmount } = renderHook(() => useFragranceSearch());

    void startSearch(result.current.search, "oud");
    unmount();

    expect(fetchCalls[0].signal.aborted).toBe(true);
  });
});
