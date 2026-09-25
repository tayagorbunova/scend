import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Message from "./message";

describe("Message", () => {
  it("renders a status message", () => {
    render(<Message kind="status">Checking your session…</Message>);

    expect(screen.getByRole("status")).toHaveTextContent("Checking your session…");
  });

  it("renders an alert message", () => {
    render(<Message kind="alert">Could not sign in.</Message>);

    expect(screen.getByRole("alert")).toHaveTextContent("Could not sign in.");
  });
});
