import { z } from "zod";
import { stampDesignSchema, type StampDesign } from "./stamp-design.ts";

export const STAMP_STATUSES = ["draft", "saved"] as const;

export const stampStatusSchema = z.enum(STAMP_STATUSES);

export const stampIdSchema = z.uuid();

export const createStampSchema = z.object({
  status: stampStatusSchema,
  design: stampDesignSchema,
});

export const updateStampSchema = z
  .object({
    status: stampStatusSchema.optional(),
    design: stampDesignSchema.optional(),
  })
  .refine((update) => update.status !== undefined || update.design !== undefined, {
    message: "Provide status, design, or both",
  });

export type StampStatus = z.infer<typeof stampStatusSchema>;
export type CreateStampRequest = z.infer<typeof createStampSchema>;
export type UpdateStampRequest = z.infer<typeof updateStampSchema>;

export type Stamp = {
  id: string;
  status: StampStatus;
  design: StampDesign;
  fragranceId: string | null;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export type StampList = {
  items: Stamp[];
};
