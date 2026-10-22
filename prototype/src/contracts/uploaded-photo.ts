import { z } from "zod";
import { PHOTO_WARNINGS } from "./photo.ts";

export const uploadedPhotoSchema = z.object({
  id: z.uuid(),
  url: z.url(),
  width: z.int().positive(),
  height: z.int().positive(),
  warning: z.enum(PHOTO_WARNINGS).nullable(),
});

export type UploadedPhoto = z.infer<typeof uploadedPhotoSchema>;
