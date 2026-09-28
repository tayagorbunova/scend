import type { StampImage, StampTextBlock, UploadedPhoto } from "@scend/contracts";

export type Selection = { kind: "image" } | { kind: "text"; id: StampTextBlock["id"] } | null;

export type PhotoUrls = Record<StampImage["imageId"], string>;

export type PhotoWarnings = Partial<Record<StampImage["imageId"], UploadedPhoto["warning"]>>;

export type PhotoUpload =
  { status: "idle" } | { status: "uploading" } | { status: "error"; message: string };
