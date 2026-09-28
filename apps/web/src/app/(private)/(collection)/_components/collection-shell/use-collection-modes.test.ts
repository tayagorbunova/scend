import { renderHook } from "@testing-library/react";
import { usePathname, useSelectedLayoutSegment } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCollectionModes } from "./use-collection-modes";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
  useSelectedLayoutSegment: vi.fn(),
}));

function goTo(pathname: string, segment: string) {
  vi.mocked(usePathname).mockReturnValue(pathname);
  vi.mocked(useSelectedLayoutSegment).mockReturnValue(segment);
}

describe("useCollectionModes", () => {
  beforeEach(() => {
    goTo("/collection", "collection");
  });

  it("starts with the same mode before and now", () => {
    const { result } = renderHook(() => useCollectionModes());

    expect(result.current).toEqual({ mode: "collection", previousMode: "collection" });
  });

  it("remembers the collection when the editor opens", () => {
    const { result, rerender } = renderHook(() => useCollectionModes());

    goTo("/editor/a", "editor");
    rerender();

    expect(result.current).toEqual({ mode: "editor", previousMode: "collection" });
  });

  it("remembers the editor when switching stamps", () => {
    const { result, rerender } = renderHook(() => useCollectionModes());

    goTo("/editor/a", "editor");
    rerender();
    goTo("/editor/b", "editor");
    rerender();

    expect(result.current).toEqual({ mode: "editor", previousMode: "editor" });
  });

  it("remembers the editor when the editor closes", () => {
    const { result, rerender } = renderHook(() => useCollectionModes());

    goTo("/editor/a", "editor");
    rerender();
    goTo("/collection", "collection");
    rerender();

    expect(result.current).toEqual({ mode: "collection", previousMode: "editor" });
  });
});
