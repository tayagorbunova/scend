import { z } from "zod";
import { hexColorSchema } from "./hex-color.ts";
import {
  MAX_BORDER_THICKNESS,
  MAX_FONT_SIZE,
  MAX_PHOTO_SCALE,
  MAX_PHOTOS,
  MAX_TEXT_BLOCKS,
  MAX_TEXT_LENGTH,
  MIN_BORDER_THICKNESS,
  MIN_CAPTION_RATIO,
  MIN_TEXT_SCALE,
} from "./stamp-design-limits.ts";

const MAX_TEXT_ID_LENGTH = 100;

const zIndexSchema = z.number().int().nonnegative();

const stampTransformSchema = z.object({
  x: z.number(),
  y: z.number(),
  rotation: z.number(),
  scaleX: z.number().positive(),
  scaleY: z.number().positive(),
});

const stampTextBlockSchema = stampTransformSchema
  .extend({
    id: z.string().min(1).max(MAX_TEXT_ID_LENGTH),
    text: z.string().max(MAX_TEXT_LENGTH),
    fontSize: z.number().positive().max(MAX_FONT_SIZE),
    fill: hexColorSchema,
    zIndex: zIndexSchema,
    scaleX: z.number().min(MIN_TEXT_SCALE),
    scaleY: z.number().min(MIN_TEXT_SCALE),
  })
  .refine(
    (text) => text.fontSize * Math.max(text.scaleX, text.scaleY) <= MAX_FONT_SIZE,
    `Text can't be scaled past a ${MAX_FONT_SIZE} px font size`,
  );

const stampPhotoPlacementSchema = stampTransformSchema.extend({
  scaleX: z.number().positive().max(MAX_PHOTO_SCALE),
  scaleY: z.number().positive().max(MAX_PHOTO_SCALE),
  zIndex: zIndexSchema,
});

const STAMP_BORDER_KINDS = ["frame", "caption", "line"] as const;

const stampBorderSchema = z.object({
  kind: z.enum(STAMP_BORDER_KINDS),
  thickness: z.number().min(MIN_BORDER_THICKNESS).max(MAX_BORDER_THICKNESS),
  captionRatio: z.number().min(MIN_CAPTION_RATIO),
  color: hexColorSchema,
  zIndex: zIndexSchema,
});

export const stampDesignSchema = z.object({
  backgroundColor: hexColorSchema,
  noise: z.number().min(0).max(1),
  border: stampBorderSchema.nullable(),
  photoPlacements: z.array(stampPhotoPlacementSchema).max(MAX_PHOTOS),
  texts: z
    .array(stampTextBlockSchema)
    .max(MAX_TEXT_BLOCKS)
    .refine(
      (texts) => new Set(texts.map((text) => text.id)).size === texts.length,
      "Text ids must be unique",
    ),
});

export type StampDesign = z.infer<typeof stampDesignSchema>;
