import type { StampText } from "./editor-state";

export type EditResult = { result: "save"; text: StampText["text"] } | { result: "cancel" };
