import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Dialog from "./dialog";

describe("Dialog", () => {
  it("renders nothing while closed", () => {
    render(
      <Dialog open={false} title="Delete this stamp?" actions={null} onClose={() => {}}>
        <p>This can&apos;t be undone.</p>
      </Dialog>,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders a dialog labelled by its title when open", () => {
    render(
      <Dialog open title="Delete this stamp?" actions={null} onClose={() => {}}>
        <p>This can&apos;t be undone.</p>
      </Dialog>,
    );

    const dialog = screen.getByRole("dialog", { name: "Delete this stamp?" });

    expect(dialog).toHaveTextContent("This can't be undone.");
  });

  it("calls onClose on Escape", () => {
    const onClose = vi.fn();

    render(
      <Dialog open title="Delete this stamp?" actions={null} onClose={onClose}>
        <p>This can&apos;t be undone.</p>
      </Dialog>,
    );

    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

    expect(onClose).toHaveBeenCalledOnce();
  });
});
