export const MAX_IMAGE_UPLOAD_BYTES = 15 * 1024 * 1024;
export const MAX_PHOTO_SIZE = 2048;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type PhotoType = (typeof PHOTO_TYPES)[number];

export type UploadedPhoto = {
  id: string;
  url: string;
  width: number;
  height: number;
};

export type UploadedStampPicture = Pick<UploadedPhoto, "id">;
