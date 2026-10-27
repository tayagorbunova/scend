import type { Concentration } from "@scend/contracts";
import type { brands, fragrances } from "./catalog.schema.ts";
import { buildSearchText } from "./search-text/build-search-text.ts";
import { normalizeSearchText } from "./search-text/normalize-search-text.ts";
import { straightenApostrophes } from "./search-text/straighten-apostrophes.ts";

type Brand = typeof brands.$inferSelect;
type OwnerId = Brand["ownerId"];

export type FragranceDetails = {
  name: string;
  concentration: Concentration;
};

export function toBrandValues(ownerId: OwnerId, name: string): typeof brands.$inferInsert {
  const brandName = straightenApostrophes(name);

  return { ownerId, name: brandName, normalizedName: normalizeSearchText(brandName) };
}

export function toFragranceValues(
  ownerId: OwnerId,
  brand: Pick<Brand, "id" | "name">,
  details: FragranceDetails,
): typeof fragrances.$inferInsert {
  const name = straightenApostrophes(details.name);

  return {
    ownerId,
    brandId: brand.id,
    name,
    normalizedName: normalizeSearchText(name),
    concentration: details.concentration,
    searchText: buildSearchText({
      brandName: brand.name,
      name,
      concentration: details.concentration,
    }),
  };
}
