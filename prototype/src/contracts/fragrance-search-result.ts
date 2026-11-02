import { z } from "zod";
import { fragranceSchema } from "./fragrance.ts";
import { stampSchema } from "./stamp.ts";
import { stampDesignSchema } from "./stamp-design.ts";

const existingStampSchema = stampSchema
  .pick({ id: true, status: true, thumbnailUrl: true })
  .extend({
    design: stampDesignSchema.pick({ backgroundColor: true, texts: true }),
  });

const fragranceSearchResultSchema = z.object({
  fragrance: fragranceSchema,
  stamp: existingStampSchema.nullable(),
});

export const fragranceSearchResultListSchema = z.object({
  items: z.array(fragranceSearchResultSchema),
});

export const addFragranceResultSchema = fragranceSearchResultSchema.extend({
  outcome: z.enum(["added", "existing"]),
});

export type FragranceSearchResult = z.infer<typeof fragranceSearchResultSchema>;

export type FragranceSearchResultList = z.infer<typeof fragranceSearchResultListSchema>;

export type AddFragranceResult = z.infer<typeof addFragranceResultSchema>;
