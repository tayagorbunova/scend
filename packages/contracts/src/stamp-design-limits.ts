export const MAX_TEXT_BLOCKS = 20;
export const MAX_TEXT_LENGTH = 200;
export const MAX_FONT_SIZE = 200;
export const MIN_TEXT_SCALE = 0.25;
export const MAX_PHOTO_SCALE = 4;
export const MAX_PHOTOS = 4;
export const MIN_FRAME_THICKNESS = 2;
export const MAX_FRAME_THICKNESS = 48;
export const MIN_CAPTION_RATIO = 1.5;
export const EDGE_SIZE_LIMITS = {
  perforated: { min: 5, max: 16 },
  plain: { min: 0, max: 60 },
  wavy: { min: 3, max: 12 },
} as const;
