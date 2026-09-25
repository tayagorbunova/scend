import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ColorPicker from "./color-picker";

describe("ColorPicker", () => {
  it("renders a labelled trigger showing the current color", () => {
    render(<ColorPicker label="Background color" value="#e0458b" onChange={() => {}} />);

    const button = screen.getByRole("button", { name: /Background color/ });

    expect(button).toHaveTextContent("#e0458b");
  });
});
