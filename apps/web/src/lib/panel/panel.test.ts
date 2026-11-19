import { describe, expect, it } from "vitest";
import { readPanel, writePanel, type Panel } from "./panel";

const S1 = "3f2a1c9e-8b7d-4e6f-9a1b-2c3d4e5f6a7b";

const W1 = "9c8b7a6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d";

const PANELS: [string, Panel][] = [
  [`fragrance/${S1}`, { kind: "fragrance", id: S1, view: "diary" }],
  [`fragrance/${S1}/log`, { kind: "fragrance", id: S1, view: "log" }],
  [`fragrance/${S1}/log/new`, { kind: "fragrance-wear", id: S1, wear: { kind: "new" } }],
  [
    `fragrance/${S1}/log/${W1}`,
    { kind: "fragrance-wear", id: S1, wear: { kind: "saved", id: W1 } },
  ],
  ["editor", { kind: "new-stamp" }],
  [`editor/${S1}`, { kind: "stamp", id: S1 }],
  ["wear/new", { kind: "wear", wear: { kind: "new" } }],
  [`wear/${W1}`, { kind: "wear", wear: { kind: "saved", id: W1 } }],
];

describe("panel in the query", () => {
  it("reads a fragrance log panel from the query value", () => {
    expect(readPanel(`fragrance/${S1}/log`)).toEqual({ kind: "fragrance", id: S1, view: "log" });
  });

  it.each(PANELS)("writes %s as the value it reads back", (value, panel) => {
    expect(writePanel(panel)).toBe(value);
    expect(readPanel(value)).toEqual(panel);
  });

  it.each([
    null,
    "",
    `unknown/${S1}`,
    "fragrance",
    "fragrance//log",
    `fragrance/${S1}/diary`,
    `fragrance/${S1}/log/${W1}/x`,
    "editor/",
    "wear",
  ])("shows no panel for the unknown value %j", (value) => {
    expect(readPanel(value)).toBeNull();
  });

  it.each([".", "fragrance-search", "s1", `${S1}x`])(
    "shows no panel when the id %j isn't a uuid, so it can't reach another API path",
    (id) => {
      expect(readPanel(`fragrance/${id}`)).toBeNull();
      expect(readPanel(`editor/${id}`)).toBeNull();
      expect(readPanel(`wear/${id}`)).toBeNull();
      expect(readPanel(`fragrance/${S1}/log/${id}`)).toBeNull();
    },
  );
});
