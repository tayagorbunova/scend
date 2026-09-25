import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Slider from "./slider";

describe("Slider", () => {
  it("renders a labelled slider with a formatted value", () => {
    render(
      <Slider
        label="Noise"
        value={0.25}
        minValue={0}
        maxValue={1}
        step={0.01}
        formatOptions={{ style: "percent" }}
        onChange={() => {}}
      />,
    );

    const slider = screen.getByRole("slider", { name: "Noise" });

    expect(slider).toHaveAttribute("aria-valuetext", "25%");
    expect(screen.getByRole("status")).toHaveTextContent("25%");
  });
});
