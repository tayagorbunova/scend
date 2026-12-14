import { z } from "zod";
import { fragranceSchema } from "./fragrance.ts";
import { stampDesignSchema } from "./stamp-design.ts";
import { stampSchema } from "./stamp.ts";

const existingStampSchema = stampSchema
  .pick({ id: true, status: true, thumbnailUrl: true })
  .extend({
    design: stampDesignSchema.pick({ backgroundColor: true, edge: true, frame: true, texts: true }),
  });

const fragranceSearchResultSchema = z.object({
  fragrance: fragranceSchema,
  stamp: existingStampSchema.nullable(),
});

export const fragranceSearchResultListSchema = z.object({
  items: z.array(fragranceSearchResultSchema),
});

export const addFragranceResultSchema = z.discriminatedUnion("outcome", [
  z.object({ outcome: z.literal("added"), fragrance: fragranceSchema, stamp: z.null() }),
  fragranceSearchResultSchema.extend({ outcome: z.literal("existing") }),
]);

export type ExistingStamp = z.infer<typeof existingStampSchema>;

export type FragranceSearchResult = z.infer<typeof fragranceSearchResultSchema>;

export type FragranceSearchResultList = z.infer<typeof fragranceSearchResultListSchema>;

export type AddFragranceResult = z.infer<typeof addFragranceResultSchema>;
