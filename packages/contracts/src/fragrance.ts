import { z } from "zod";

export const CONCENTRATIONS = [
  "parfum",
  "eau_de_parfum",
  "eau_de_toilette",
  "eau_de_cologne",
  "eau_fraiche",
  "perfume_oil",
  "body_mist",
  "unknown",
] as const;

export const MIN_SEARCH_QUERY_LENGTH = 2;
export const MAX_SEARCH_QUERY_LENGTH = 100;
export const MAX_BRAND_NAME_LENGTH = 100;
export const MAX_FRAGRANCE_NAME_LENGTH = 100;

export const concentrationSchema = z.enum(CONCENTRATIONS);

export const fragranceIdSchema = z.uuid();

const noteNamesSchema = z.array(z.string().trim().min(1));

export const fragranceNotesSchema = z.discriminatedUnion("kind", [
  z
    .object({
      kind: z.literal("pyramid"),
      top: noteNamesSchema,
      heart: noteNamesSchema,
      base: noteNamesSchema,
    })
    .refine(
      (pyramid) => pyramid.top.length + pyramid.heart.length + pyramid.base.length > 0,
      'A pyramid needs at least one note; use "none" when the page names no notes',
    ),
  z.object({
    kind: z.literal("list"),
    notes: noteNamesSchema.min(1),
  }),
  z.object({
    kind: z.literal("none"),
  }),
]);

export const fragranceSearchQuerySchema = z
  .string()
  .trim()
  .min(MIN_SEARCH_QUERY_LENGTH)
  .max(MAX_SEARCH_QUERY_LENGTH);

export const addPrivateFragranceSchema = z.object({
  brandName: z.string().trim().min(1).max(MAX_BRAND_NAME_LENGTH),
  name: z.string().trim().min(1).max(MAX_FRAGRANCE_NAME_LENGTH),
  concentration: concentrationSchema,
});

export type Concentration = z.infer<typeof concentrationSchema>;
export type FragranceNotes = z.infer<typeof fragranceNotesSchema>;
export type AddPrivateFragranceRequest = z.infer<typeof addPrivateFragranceSchema>;

export type Fragrance = {
  id: string;
  name: string;
  concentration: Concentration;
  brand: {
    id: string;
    name: string;
  };
  isPrivate: boolean;
};

export type FragranceList = {
  items: Fragrance[];
};
