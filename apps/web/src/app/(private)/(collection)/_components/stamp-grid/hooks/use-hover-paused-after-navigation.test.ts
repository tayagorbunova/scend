import { act, renderHook } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useHoverPausedAfterNavigation } from "./use-hover-paused-after-navigation";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
}));

function goTo(pathname: string) {
  vi.mocked(usePathname).mockReturnValue(pathname);
}

function movePointer() {
  act(() => {
    window.dispatchEvent(new Event("pointermove"));
  });
}

describe("useHoverPausedAfterNavigation", () => {
  beforeEach(() => {
    goTo("/collection");
  });

  it("doesn't pause hover on the first render", () => {
    const { result } = renderHook(() => useHoverPausedAfterNavigation());

    expect(result.current).toBe(false);
  });

  it("pauses hover when the route changes", () => {
    const { result, rerender } = renderHook(() => useHoverPausedAfterNavigation());

    goTo("/editor/a");
    rerender();

    expect(result.current).toBe(true);
  });

  it("resumes hover when the pointer moves", () => {
    const { result, rerender } = renderHook(() => useHoverPausedAfterNavigation());

    goTo("/editor/a");
    rerender();
    movePointer();

    expect(result.current).toBe(false);
  });

  it("pauses again on the next route change", () => {
    const { result, rerender } = renderHook(() => useHoverPausedAfterNavigation());

    goTo("/editor/a");
    rerender();
    movePointer();
    goTo("/collection");
    rerender();

    expect(result.current).toBe(true);
  });
});
