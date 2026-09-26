import type { StampImage, StampTextBlock } from "@scend/contracts";

export type Selection = { kind: "image" } | { kind: "text"; id: StampTextBlock["id"] } | null;

export type PhotoUrls = Record<StampImage["imageId"], string>;

export type PhotoUpload =
  { status: "idle" } | { status: "uploading" } | { status: "error"; message: string };
