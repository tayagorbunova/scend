import { z } from "zod";
import { fragranceSchema } from "./fragrance.ts";
import { stampDesignSchema } from "./stamp-design.ts";
import { STAMP_STATUSES } from "./stamp-status.ts";

export const stampStatusSchema = z.enum(STAMP_STATUSES);

const stampArtworkSchema = z
  .object({
    design: stampDesignSchema,
    pictureImageId: z.uuid(),
    photoImageId: z.uuid().nullable(),
  })
  .refine(
    (artwork) => (artwork.design.photoPlacement === null) === (artwork.photoImageId === null),
    {
      error: "A photo needs a place in the design, and a place in the design needs a photo",
      path: ["photoImageId"],
    },
  );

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
  photo: z.object({ id: z.uuid(), url: z.url() }).nullable(),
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
