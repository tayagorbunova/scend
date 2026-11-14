import { z } from "zod";
import { DIARY_PHOTOS_MAX, DIARY_TEXT_MAX_LENGTH } from "./diary-limits.ts";

export const diaryPhotoSchema = z.object({
  id: z.uuid(),
  url: z.url(),
  width: z.int().positive(),
  height: z.int().positive(),
});

export const writeDiaryEntrySchema = z
  .object({
    text: z.string().trim().max(DIARY_TEXT_MAX_LENGTH),
    photoImageIds: z.array(z.uuid()).max(DIARY_PHOTOS_MAX),
  })
  .refine((entry) => entry.text !== "" || entry.photoImageIds.length > 0, {
    error: "An entry needs text, a photo, or both",
  })
  .refine((entry) => new Set(entry.photoImageIds).size === entry.photoImageIds.length, {
    error: "Each photo can appear in an entry once",
    path: ["photoImageIds"],
  });

export const diaryEntrySchema = z.object({
  id: z.uuid(),
  text: z.string(),
  photos: z.array(diaryPhotoSchema),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const diaryEntryListSchema = z.object({
  items: z.array(diaryEntrySchema),
});

export type DiaryPhoto = z.infer<typeof diaryPhotoSchema>;

export type WriteDiaryEntryRequest = z.infer<typeof writeDiaryEntrySchema>;

export type DiaryEntry = z.infer<typeof diaryEntrySchema>;

export type DiaryEntryList = z.infer<typeof diaryEntryListSchema>;
