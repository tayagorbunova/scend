import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ButtonLink from "./button-link";

describe("ButtonLink", () => {
  it("renders a link to the given href", () => {
    render(<ButtonLink href="/editor">Create a stamp</ButtonLink>);

    expect(screen.getByRole("link", { name: "Create a stamp" })).toHaveAttribute("href", "/editor");
  });
});
