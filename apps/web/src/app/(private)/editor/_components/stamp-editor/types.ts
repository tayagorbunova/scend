import type { StampTextBlock } from "@scend/contracts";

export type Selection = { kind: "image" } | { kind: "text"; id: StampTextBlock["id"] } | null;
