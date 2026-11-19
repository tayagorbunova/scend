import { describe, expect, it } from "vitest";
import { getPageAt } from "./get-page-at";

describe("getPageAt", () => {
  it("marks Scend of the day as current on its page", () => {
    expect(getPageAt("/history")).toBe("history");
  });

  it("marks My collection as current inside a folder", () => {
    expect(getPageAt("/collection/folders/9f1c2a")).toBe("collection");
  });

  it("marks Account as current on the account page", () => {
    expect(getPageAt("/account")).toBe("account");
  });
});
