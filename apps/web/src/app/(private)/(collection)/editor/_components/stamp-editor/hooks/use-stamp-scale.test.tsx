import { useRef } from "react";
import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useStampScale } from "./use-stamp-scale";

type Entry = {
  contentRect: Pick<DOMRectReadOnly, "width">;
};

type ObserverCallback = (entries: Entry[]) => void;

let observerCallback: ObserverCallback | null = null;
const observe = vi.fn();
const disconnect = vi.fn();

class FakeResizeObserver {
  observe = observe;
  disconnect = disconnect;

  constructor(callback: ObserverCallback) {
    observerCallback = callback;
  }
}

function setCanvasWidth(width: number) {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
    width,
  } as DOMRect);
}

function reportCanvasWidth(width: number) {
  act(() => {
    observerCallback?.([{ contentRect: { width } }]);
  });
}

function TestCanvas() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const scale = useStampScale(canvasRef);

  return <div ref={canvasRef}>Scale {scale ?? "unknown"}</div>;
}

describe("useStampScale", () => {
  beforeEach(() => {
    observerCallback = null;
    vi.clearAllMocks();
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("reads the scale from the canvas width as soon as it mounts", () => {
    setCanvasWidth(210);

    render(<TestCanvas />);

    expect(screen.getByText("Scale 0.5")).toBeInTheDocument();
  });

  it("has no scale until the canvas has a width", () => {
    setCanvasWidth(0);

    render(<TestCanvas />);

    expect(screen.getByText("Scale unknown")).toBeInTheDocument();
  });

  it("updates the scale when the canvas is resized", () => {
    setCanvasWidth(210);
    render(<TestCanvas />);

    reportCanvasWidth(525);

    expect(screen.getByText("Scale 1.25")).toBeInTheDocument();
  });

  it("keeps the last scale while the canvas has no width", () => {
    setCanvasWidth(210);
    render(<TestCanvas />);

    reportCanvasWidth(0);

    expect(screen.getByText("Scale 0.5")).toBeInTheDocument();
  });

  it("stops observing the canvas on unmount", () => {
    setCanvasWidth(210);
    const { unmount } = render(<TestCanvas />);

    unmount();

    expect(disconnect).toHaveBeenCalledTimes(1);
  });
});
