import { z } from "zod";

export const uploadedStampPictureSchema = z.object({
  id: z.uuid(),
});

export type UploadedStampPicture = z.infer<typeof uploadedStampPictureSchema>;
