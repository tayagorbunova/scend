import { z } from "zod";
import { fragranceSchema } from "./fragrance.ts";
import { stampDesignSchema } from "./stamp-design.ts";
import { STAMP_STATUSES } from "./stamp-status.ts";

const stampArtworkSchema = z
  .object({
    design: stampDesignSchema,
    pictureImageId: z.uuid(),
    photoImageId: z.uuid().nullable(),
  })
  .refine(
    (artwork) => (artwork.design.photoPlacement === null) === (artwork.photoImageId === null),
    {
      message: "A photo needs a place in the design, and a place in the design needs a photo",
      path: ["photoImageId"],
    },
  );

export const createStampSchema = z.object({
  fragranceId: z.uuid(),
  status: z.enum(STAMP_STATUSES),
  artwork: stampArtworkSchema,
});

export const updateStampSchema = z
  .object({
    status: z.enum(STAMP_STATUSES).optional(),
    artwork: stampArtworkSchema.optional(),
  })
  .refine((changes) => changes.status !== undefined || changes.artwork !== undefined, {
    message: "Provide status, artwork, or both",
  });

export const stampSchema = z.object({
  id: z.uuid(),
  status: z.enum(STAMP_STATUSES),
  design: stampDesignSchema,
  fragrance: fragranceSchema,
  thumbnailUrl: z.url(),
  photo: z.object({ id: z.uuid(), url: z.url() }).nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const stampListSchema = z.object({
  items: z.array(stampSchema),
});

export type StampArtwork = z.infer<typeof stampArtworkSchema>;

export type CreateStampRequest = z.infer<typeof createStampSchema>;

export type UpdateStampRequest = z.infer<typeof updateStampSchema>;

export type Stamp = z.infer<typeof stampSchema>;

export type StampList = z.infer<typeof stampListSchema>;
