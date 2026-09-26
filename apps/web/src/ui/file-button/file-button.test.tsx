import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import FileButton from "./file-button";

function getFileInput(container: HTMLElement) {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]');

  if (!input) {
    throw new Error("FileButton renders no file input");
  }

  return input;
}

describe("FileButton", () => {
  it("renders its children as a button", () => {
    render(<FileButton onSelect={() => {}}>Add photo</FileButton>);

    expect(screen.getByRole("button", { name: "Add photo" })).toBeInTheDocument();
  });

  it("opens the file picker when pressed", () => {
    const { container } = render(<FileButton onSelect={() => {}}>Add photo</FileButton>);
    const openPicker = vi.spyOn(getFileInput(container), "click");

    fireEvent.click(screen.getByRole("button", { name: "Add photo" }));

    expect(openPicker).toHaveBeenCalledOnce();
  });

  it("limits the picker to the accepted file types", () => {
    const { container } = render(
      <FileButton acceptedFileTypes={["image/jpeg", "image/png"]} onSelect={() => {}}>
        Add photo
      </FileButton>,
    );

    expect(getFileInput(container)).toHaveAttribute("accept", "image/jpeg,image/png");
  });

  it("calls onSelect with the chosen files", () => {
    const onSelect = vi.fn();
    const photo = new File(["photo"], "photo.jpg", { type: "image/jpeg" });
    const { container } = render(<FileButton onSelect={onSelect}>Add photo</FileButton>);

    fireEvent.change(getFileInput(container), { target: { files: [photo] } });

    expect(onSelect).toHaveBeenCalledWith([photo]);
  });

  it("doesn't open the file picker when disabled", () => {
    const { container } = render(
      <FileButton isDisabled onSelect={() => {}}>
        Add photo
      </FileButton>,
    );
    const openPicker = vi.spyOn(getFileInput(container), "click");

    fireEvent.click(screen.getByRole("button", { name: "Add photo" }));

    expect(openPicker).not.toHaveBeenCalled();
  });
});
