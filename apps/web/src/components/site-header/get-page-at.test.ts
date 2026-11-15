import { describe, expect, it } from "vitest";
import { getPageAt } from "./get-page-at";

describe("getPageAt", () => {
  it("marks Scend of the day as current on a wear's page", () => {
    expect(getPageAt("/history/9f1c2a")).toBe("history");
  });

  it("marks My collection as current in the stamp editor, which opens over the collection", () => {
    expect(getPageAt("/editor/9f1c2a")).toBe("collection");
  });

  it("marks Account as current on the account page", () => {
    expect(getPageAt("/account")).toBe("account");
  });
});
