import { z } from "zod";
import { fragranceSchema } from "./fragrance.ts";
import { stampDesignSchema, type StampDesign } from "./stamp-design.ts";
import { MAX_PHOTOS } from "./stamp-design-limits.ts";
import { STAMP_STATUSES } from "./stamp-status.ts";

export const stampStatusSchema = z.enum(STAMP_STATUSES);

function hasUniqueZIndexes(design: StampDesign) {
  const zIndexes = [design.border, ...design.photoPlacements, ...design.texts].flatMap((layer) =>
    layer ? [layer.zIndex] : [],
  );

  return new Set(zIndexes).size === zIndexes.length;
}

const stampArtworkSchema = z
  .object({
    design: stampDesignSchema,
    pictureImageId: z.uuid(),
    photoImageIds: z.array(z.uuid()).max(MAX_PHOTOS),
  })
  .refine((artwork) => artwork.design.photoPlacements.length === artwork.photoImageIds.length, {
    error: "Each photo needs a place in the design, and each place in the design needs a photo",
    path: ["photoImageIds"],
  })
  .refine((artwork) => new Set(artwork.photoImageIds).size === artwork.photoImageIds.length, {
    error: "Each photo can appear on a stamp once",
    path: ["photoImageIds"],
  })
  .refine(({ design }) => hasUniqueZIndexes(design), {
    error: "Each layer needs its own z-index",
    path: ["design"],
  });

export const createStampSchema = z.object({
  fragranceId: z.uuid(),
  status: stampStatusSchema,
  artwork: stampArtworkSchema,
});

export const updateStampSchema = z
  .object({
    status: stampStatusSchema.optional(),
    artwork: stampArtworkSchema.optional(),
  })
  .refine((changes) => changes.status !== undefined || changes.artwork !== undefined, {
    error: "Provide status, artwork, or both",
  });

export const moveStampSchema = z.object({
  afterId: z.uuid().nullable(),
});

export const stampSchema = z.object({
  id: z.uuid(),
  status: stampStatusSchema,
  design: stampDesignSchema,
  fragrance: fragranceSchema,
  thumbnailUrl: z.url(),
  photos: z.array(z.object({ id: z.uuid(), url: z.url() })),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const stampListLimitSchema = z.coerce.number().int().positive();

export const stampListSchema = z.object({
  items: z.array(stampSchema),
  total: z.number().int().nonnegative(),
});

export type StampArtwork = z.infer<typeof stampArtworkSchema>;

export type CreateStampRequest = z.infer<typeof createStampSchema>;

export type UpdateStampRequest = z.infer<typeof updateStampSchema>;

export type MoveStampRequest = z.infer<typeof moveStampSchema>;

export type Stamp = z.infer<typeof stampSchema>;

export type StampList = z.infer<typeof stampListSchema>;
