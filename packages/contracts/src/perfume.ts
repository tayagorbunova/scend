import { z } from "zod";
import { CONCENTRATIONS } from "./concentration.ts";
import { SEARCH_QUERY_LENGTH } from "./perfume-limits.ts";

export const perfumeSearchQuerySchema = z
  .string()
  .trim()
  .min(SEARCH_QUERY_LENGTH.min)
  .max(SEARCH_QUERY_LENGTH.max);

const perfumeSchema = z.object({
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

export type Perfume = z.infer<typeof perfumeSchema>;

export type PerfumeList = z.infer<typeof perfumeListSchema>;
