import { z } from "zod";

export const MAX_TEXT_BLOCKS = 20;
export const MAX_TEXT_LENGTH = 200;

const MAX_FONT_SIZE = 200;
const MAX_TEXT_ID_LENGTH = 100;
const MAX_IMAGE_SRC_LENGTH = 500;

const hexColorSchema = z.string().regex(/^#[0-9a-f]{6}$/i, "Expected a hex color like #E0458B");

// Browsers read `/\host` as `//host`.
const webAppPathSchema = z
  .string()
  .max(MAX_IMAGE_SRC_LENGTH)
  .regex(/^\/(?![/\\])/, "Expected a path on the web app, like /editor/image.webp");

const stampTransformSchema = z.object({
  x: z.number(),
  y: z.number(),
  rotation: z.number(),
  scaleX: z.number().positive(),
  scaleY: z.number().positive(),
});

const stampTextBlockSchema = stampTransformSchema.extend({
  id: z.string().min(1).max(MAX_TEXT_ID_LENGTH),
  text: z.string().max(MAX_TEXT_LENGTH),
  fontSize: z.number().positive().max(MAX_FONT_SIZE),
  fill: hexColorSchema,
});

const stampImageSchema = stampTransformSchema.extend({
  src: webAppPathSchema,
});

export const stampDesignSchema = z.object({
  backgroundColor: hexColorSchema,
  noise: z.number().min(0).max(1),
  image: stampImageSchema.nullable(),
  texts: z.array(stampTextBlockSchema).max(MAX_TEXT_BLOCKS),
});

export type StampTransform = z.infer<typeof stampTransformSchema>;
export type StampTextBlock = z.infer<typeof stampTextBlockSchema>;
export type StampImage = z.infer<typeof stampImageSchema>;
export type StampDesign = z.infer<typeof stampDesignSchema>;
