import { z } from "zod";
import { FOLDER_NAME_MAX_LENGTH, FOLDER_STAMPS_MAX } from "./folder-limits.ts";
import { hexColorSchema } from "./hex-color.ts";
import { stampSchema } from "./stamp.ts";
import { uniqueList } from "./unique-list.ts";

export const writeFolderSchema = z.object({
  name: z.string().trim().min(1).max(FOLDER_NAME_MAX_LENGTH),
  color: hexColorSchema,
  stampIds: uniqueList(z.uuid(), "Each stamp can appear once").max(FOLDER_STAMPS_MAX),
});

const folderFields = {
  id: z.uuid(),
  name: z.string(),
  color: hexColorSchema,
};

export const folderSchema = z.object({
  ...folderFields,
  stamps: z.array(stampSchema),
});

export const folderSummarySchema = z.object({
  ...folderFields,
  total: z.number().int().nonnegative(),
  previewStamps: z.array(stampSchema),
});

export const folderSummaryListSchema = z.object({
  items: z.array(folderSummarySchema),
});

export type WriteFolderRequest = z.infer<typeof writeFolderSchema>;

export type Folder = z.infer<typeof folderSchema>;

export type FolderSummary = z.infer<typeof folderSummarySchema>;

export type FolderSummaryList = z.infer<typeof folderSummaryListSchema>;
