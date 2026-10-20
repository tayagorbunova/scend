import { z } from "zod";
import { perfumeSchema } from "./perfume.ts";
import { stampDesignSchema } from "./stamp-design.ts";
import { STAMP_STATUSES } from "./stamp-status.ts";

export const createStampSchema = z
  .object({
    perfumeId: z.uuid(),
    status: z.enum(STAMP_STATUSES),
    design: stampDesignSchema,
    pictureImageId: z.uuid(),
    photoImageId: z.uuid().nullable(),
  })
  .refine((stamp) => (stamp.design.photo === null) === (stamp.photoImageId === null), {
    message: "A photo needs a place in the design, and a place in the design needs a photo",
    path: ["photoImageId"],
  });

export const stampSchema = z.object({
  id: z.uuid(),
  status: z.enum(STAMP_STATUSES),
  design: stampDesignSchema,
  perfume: perfumeSchema,
  thumbnailUrl: z.url(),
  photo: z.object({ id: z.uuid(), url: z.url() }).nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const stampListSchema = z.object({
  items: z.array(stampSchema),
});

export type CreateStampRequest = z.infer<typeof createStampSchema>;

export type Stamp = z.infer<typeof stampSchema>;

export type StampList = z.infer<typeof stampListSchema>;
