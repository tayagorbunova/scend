import type { Fragrance, Stamp } from "@scend/contracts";

export type EditedStamp =
  { kind: "new"; fragrance: Fragrance } | { kind: "existing"; stamp: Stamp };
