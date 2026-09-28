import { z } from "zod";
import { fragranceIdSchema, type Fragrance } from "./fragrance.ts";
import { stampDesignSchema, type StampDesign } from "./stamp-design.ts";

export const STAMP_STATUSES = ["draft", "saved"] as const;

export const stampStatusSchema = z.enum(STAMP_STATUSES);

export const stampIdSchema = z.uuid();

const pictureImageIdSchema = z.uuid();

export const createStampSchema = z.object({
  status: stampStatusSchema,
  design: stampDesignSchema,
  pictureImageId: pictureImageIdSchema,
  fragranceId: fragranceIdSchema,
});

export const updateStampSchema = z
  .object({
    status: stampStatusSchema.optional(),
    design: stampDesignSchema.optional(),
    pictureImageId: pictureImageIdSchema.optional(),
  })
  .refine((update) => update.status !== undefined || update.design !== undefined, {
    message: "Provide status, design, or both",
  })
  .refine((update) => (update.design === undefined) === (update.pictureImageId === undefined), {
    message: "A new design needs a new stamp picture, and a stamp picture needs a design",
  });

export type StampStatus = z.infer<typeof stampStatusSchema>;
export type CreateStampRequest = z.infer<typeof createStampSchema>;
export type UpdateStampRequest = z.infer<typeof updateStampSchema>;

export type StampFragrance = Pick<Fragrance, "id" | "name" | "brand">;

export type Stamp = {
  id: string;
  status: StampStatus;
  design: StampDesign;
  fragrance: StampFragrance;
  pictureUrl: string;
  thumbnailUrl: string;
  photoUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export type StampList = {
  items: Stamp[];
};
