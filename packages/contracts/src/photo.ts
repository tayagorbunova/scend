export const MAX_PHOTO_SIDE = 2048;

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export const MAX_IMAGE_UPLOAD_BYTES = 15 * 1024 * 1024;

export const DAILY_CUTOUT_LIMIT = 20;

export const PHOTO_WARNINGS = ["uncertain", "nearly_empty", "barely_changed"] as const;

export type PhotoWarning = (typeof PHOTO_WARNINGS)[number];
