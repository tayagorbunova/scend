import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useNearViewportMarker } from "./use-near-viewport-marker";

type Entry = Pick<IntersectionObserverEntry, "target" | "isIntersecting"> & {
  boundingClientRect: Pick<DOMRectReadOnly, "width" | "height">;
};

type ObserverCallback = (entries: Entry[]) => void;

let observerCallback: ObserverCallback | null = null;
const observe = vi.fn();
const unobserve = vi.fn();
const disconnect = vi.fn();

class FakeIntersectionObserver {
  observe = observe;
  unobserve = unobserve;
  disconnect = disconnect;

  constructor(callback: ObserverCallback) {
    observerCallback = callback;
  }
}

function entry(target: Element, isIntersecting: boolean, isRendered = true): Entry {
  let size = 0;

  if (isRendered) {
    size = 100;
  }

  return { target, isIntersecting, boundingClientRect: { width: size, height: size } };
}

function reportEntries(entries: Entry[]) {
  act(() => {
    observerCallback?.(entries);
  });
}

type TestLinksProps = {
  count: number;
};

function TestLinks({ count }: TestLinksProps) {
  const markNearViewport = useNearViewportMarker();

  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <a key={index} ref={markNearViewport} href={`#stamp-${index}`}>
          Stamp {index}
        </a>
      ))}
    </>
  );
}

describe("useNearViewportMarker", () => {
  beforeEach(() => {
    observerCallback = null;
    vi.clearAllMocks();
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("marks only the links that are near the viewport", () => {
    render(<TestLinks count={2} />);
    const [first, second] = screen.getAllByRole("link");

    reportEntries([entry(first, true), entry(second, false)]);

    expect(observe).toHaveBeenCalledTimes(2);
    expect(first).toHaveAttribute("data-near-viewport");
    expect(second).not.toHaveAttribute("data-near-viewport");
  });

  it("removes the mark when a link moves away", () => {
    render(<TestLinks count={1} />);
    const link = screen.getByRole("link");

    reportEntries([entry(link, true)]);
    reportEntries([entry(link, false)]);

    expect(link).not.toHaveAttribute("data-near-viewport");
  });

  it("keeps the mark while the link is hidden", () => {
    render(<TestLinks count={1} />);
    const link = screen.getByRole("link");

    reportEntries([entry(link, true)]);
    reportEntries([entry(link, false, false)]);

    expect(link).toHaveAttribute("data-near-viewport");
  });

  it("stops observing a link that is removed", () => {
    const { rerender } = render(<TestLinks count={2} />);
    const second = screen.getAllByRole("link")[1];

    rerender(<TestLinks count={1} />);

    expect(unobserve).toHaveBeenCalledWith(second);
  });

  it("disconnects when the grid unmounts", () => {
    const { unmount } = render(<TestLinks count={2} />);

    unmount();

    expect(disconnect).toHaveBeenCalled();
  });
});
