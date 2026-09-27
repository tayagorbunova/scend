export const MAX_IMAGE_UPLOAD_BYTES = 15 * 1024 * 1024;
export const MAX_PHOTO_SIZE = 2048;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export const DAILY_CUTOUT_LIMIT = 20;

export type PhotoType = (typeof PHOTO_TYPES)[number];

export type PhotoWarning = "uncertain" | "nearly_empty" | "barely_changed";

export type UploadedPhoto = {
  id: string;
  url: string;
  width: number;
  height: number;
  warning: PhotoWarning | null;
};

export type UploadedStampPicture = Pick<UploadedPhoto, "id">;
