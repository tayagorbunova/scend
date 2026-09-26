import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Select from "./select";

const items = [
  { id: "none", label: "None" },
  { id: "image", label: "Bottle" },
];

describe("Select", () => {
  it("shows the selected item on a labelled button", () => {
    render(
      <Select
        label="Selected object"
        items={items}
        selectedKey="image"
        onSelectionChange={() => {}}
      />,
    );

    const button = screen.getByRole("button", { name: /Selected object/ });

    expect(button).toHaveTextContent("Bottle");
  });

  it("calls onSelectionChange with the chosen item's id", () => {
    const onSelectionChange = vi.fn();

    render(
      <Select
        label="Selected object"
        items={items}
        selectedKey="image"
        onSelectionChange={onSelectionChange}
      />,
    );

    fireEvent.keyDown(screen.getByRole("button", { name: /Selected object/ }), {
      key: "ArrowDown",
    });
    fireEvent.click(screen.getByRole("option", { name: "None" }));

    expect(onSelectionChange).toHaveBeenCalledWith("none");
  });
});
