import { fireEvent, render, screen } from "@testing-library/react";
import type { Fragrance } from "@scend/contracts";
import { describe, expect, it, vi } from "vitest";
import FragranceResults from "./fragrance-results";

const OUD_WOOD: Fragrance = {
  id: "0b0f7d9e-5d8c-4b43-9d7c-2f1d8f4c2a10",
  name: "Oud Wood",
  concentration: "eau_de_parfum",
  brand: { id: "5b1e0f3a-7c2d-4e6f-8a9b-0c1d2e3f4a5b", name: "Tom Ford" },
  isPrivate: false,
};

const QUIET_GARDEN: Fragrance = {
  id: "7d6c5b4a-3f2e-4d1c-9b8a-7f6e5d4c3b2a",
  name: "Quiet Garden",
  concentration: "unknown",
  brand: { id: "2c3d4e5f-6a7b-4c8d-9e0f-1a2b3c4d5e6f", name: "Hidden Atelier" },
  isPrivate: true,
};

describe("FragranceResults", () => {
  it("names each result with the perfume, the brand and the concentration", () => {
    render(<FragranceResults fragrances={[OUD_WOOD, QUIET_GARDEN]} onChoose={() => {}} />);

    expect(
      screen.getByRole("button", { name: "Oud Wood, Tom Ford, Eau de Parfum (EDP)" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: "Quiet Garden, Hidden Atelier, Unknown / Not specified, added by you",
      }),
    ).toHaveTextContent("Added by you");
  });

  it("chooses the pressed perfume", () => {
    const onChoose = vi.fn();

    render(<FragranceResults fragrances={[OUD_WOOD, QUIET_GARDEN]} onChoose={onChoose} />);

    fireEvent.click(screen.getByRole("button", { name: /^Quiet Garden/ }));

    expect(onChoose).toHaveBeenCalledWith(QUIET_GARDEN);
  });
});
