import type { Fragrance, Stamp, StampStatus } from "@scend/contracts";

export type EditedStamp =
  | { kind: "new"; fragranceId: Fragrance["id"] }
  | { kind: "existing"; id: Stamp["id"]; status: StampStatus };
