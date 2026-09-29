import { renderToString } from "react-dom/server";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Stamp } from "@scend/contracts";
import StampThumbnail from "./stamp-thumbnail";

const stamp: Pick<Stamp, "design" | "thumbnailUrl"> = {
  thumbnailUrl: "https://images.test/stamp-thumbnail.webp",
  design: {
    backgroundColor: "#6d4fd6",
    noise: 0,
    image: null,
    texts: [
      {
        id: "title",
        text: "Kayali",
        x: 0,
        y: 0,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        fontSize: 32,
        fill: "#ffffff",
      },
    ],
  },
};

function getPicture() {
  return screen.getByRole("img", { name: "Kayali" });
}

function getStatus() {
  return getPicture().parentElement?.getAttribute("data-status");
}

describe("StampThumbnail", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("doesn't hide the picture in the server's HTML", () => {
    const html = renderToString(<StampThumbnail stamp={stamp} />);

    expect(html).toContain('data-status="unknown"');
  });

  it("fills the silhouette with the stamp's background colour", () => {
    const { container } = render(<StampThumbnail stamp={stamp} />);

    expect(container.querySelector("svg path")).toHaveAttribute("fill", "#6d4fd6");
  });

  it("waits for a picture that isn't complete yet", () => {
    render(<StampThumbnail stamp={stamp} />);

    expect(getStatus()).toBe("loading");
  });

  it("shows the picture once it loads", async () => {
    render(<StampThumbnail stamp={stamp} />);

    fireEvent.load(getPicture());

    await waitFor(() => {
      expect(getStatus()).toBe("loaded");
    });
  });

  it("goes straight to loaded for a picture that's already complete", async () => {
    vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);

    render(<StampThumbnail stamp={stamp} />);

    expect(getStatus()).toBe("unknown");

    await waitFor(() => {
      expect(getStatus()).toBe("loaded");
    });
  });

  it("keeps the silhouette when the picture fails", () => {
    render(<StampThumbnail stamp={stamp} />);

    fireEvent.error(getPicture());

    expect(getStatus()).toBe("failed");
  });
});
