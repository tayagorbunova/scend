import { z } from "zod";
import { CONCENTRATIONS } from "./concentration.ts";
import { PERFUME_TEXT_MAX_LENGTH, SEARCH_QUERY_LENGTH } from "./perfume-limits.ts";

export const perfumeSearchQuerySchema = z
  .string()
  .trim()
  .min(SEARCH_QUERY_LENGTH.min)
  .max(SEARCH_QUERY_LENGTH.max);

export const perfumeSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  concentration: z.enum(CONCENTRATIONS),
  brand: z.object({
    id: z.uuid(),
    name: z.string(),
  }),
  isPrivate: z.boolean(),
});

export const perfumeListSchema = z.object({
  items: z.array(perfumeSchema),
});

export const addPerfumeSchema = z.object({
  brandName: z.string().trim().min(1).max(PERFUME_TEXT_MAX_LENGTH),
  name: z.string().trim().min(1).max(PERFUME_TEXT_MAX_LENGTH),
  concentration: z.enum(CONCENTRATIONS),
});

export type Perfume = z.infer<typeof perfumeSchema>;

export type AddPerfumeRequest = z.infer<typeof addPerfumeSchema>;

export type PerfumeList = z.infer<typeof perfumeListSchema>;
