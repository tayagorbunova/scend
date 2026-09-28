import type { StampImage, StampTextBlock, UploadedPhoto } from "@scend/contracts";
import type { FontStatus } from "./hooks/use-editor-font";
import type { ImageStatus } from "./hooks/use-image";

export type Selection = { kind: "image" } | { kind: "text"; id: StampTextBlock["id"] } | null;

export type PhotoUrls = Record<StampImage["imageId"], string>;

export type PhotoWarnings = Partial<Record<StampImage["imageId"], UploadedPhoto["warning"]>>;

export type StampReadiness = {
  fontStatus: FontStatus;
  photoStatus: ImageStatus | null;
};

export type PhotoUpload =
  { status: "idle" } | { status: "uploading" } | { status: "error"; message: string };
