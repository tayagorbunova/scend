import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import SiteNavigation from "./site-navigation";

const { usePathname } = vi.hoisted(() => ({ usePathname: vi.fn() }));

vi.mock("next/navigation", () => ({ usePathname }));

describe("SiteNavigation", () => {
  it("links to the collection and the account", () => {
    usePathname.mockReturnValue("/account");

    render(<SiteNavigation />);

    expect(screen.getByRole("link", { name: "Collection" })).toHaveAttribute("href", "/collection");
    expect(screen.getByRole("link", { name: "Account" })).toHaveAttribute("href", "/account");
  });

  it("marks the current section", () => {
    usePathname.mockReturnValue("/editor/123");

    render(<SiteNavigation />);

    expect(screen.getByRole("link", { name: "Collection" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Account" })).not.toHaveAttribute("aria-current");
  });
});
