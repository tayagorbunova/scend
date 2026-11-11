export type WearFormWrite =
  | { status: "idle" }
  | { status: "pending"; kind: "save" | "delete" }
  | { status: "error"; kind: "save" | "delete"; message: string };
