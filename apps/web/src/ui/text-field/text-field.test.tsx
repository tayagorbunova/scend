import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import TextField from "./text-field";

describe("TextField", () => {
  it("labels the input", () => {
    render(<TextField label="Email" name="email" type="email" />);

    const input = screen.getByLabelText("Email");

    expect(input).toHaveAttribute("type", "email");
    expect(input).toHaveAttribute("name", "email");
  });

  it("describes the input with the description", () => {
    render(<TextField label="Password" description="Use 8–128 characters." />);

    expect(screen.getByLabelText("Password")).toHaveAccessibleDescription("Use 8–128 characters.");
  });
});

describe("TextField multiline", () => {
  it("renders a textarea", () => {
    render(<TextField label="Text" multiline rows={3} />);

    expect(screen.getByLabelText("Text").tagName).toBe("TEXTAREA");
  });
});
