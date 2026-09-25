import type { Stamp, StampStatus } from "@scend/contracts";

export type EditedStamp =
  { kind: "new" } | { kind: "existing"; id: Stamp["id"]; status: StampStatus };
