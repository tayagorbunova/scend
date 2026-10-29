import { z } from "zod";
import { CONCENTRATIONS } from "./concentration.ts";
import { FRAGRANCE_TEXT_MAX_LENGTH, SEARCH_QUERY_LENGTH } from "./fragrance-limits.ts";

export const fragranceSearchQuerySchema = z
  .string()
  .trim()
  .min(SEARCH_QUERY_LENGTH.min)
  .max(SEARCH_QUERY_LENGTH.max);

export const fragranceSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  concentration: z.enum(CONCENTRATIONS),
  brand: z.object({
    id: z.uuid(),
    name: z.string(),
  }),
  isPrivate: z.boolean(),
});

export const fragranceListSchema = z.object({
  items: z.array(fragranceSchema),
});

export const addFragranceSchema = z.object({
  brandName: z.string().trim().min(1).max(FRAGRANCE_TEXT_MAX_LENGTH),
  name: z.string().trim().min(1).max(FRAGRANCE_TEXT_MAX_LENGTH),
  concentration: z.enum(CONCENTRATIONS),
});

export type Fragrance = z.infer<typeof fragranceSchema>;

export type AddFragranceRequest = z.infer<typeof addFragranceSchema>;

export type FragranceList = z.infer<typeof fragranceListSchema>;
