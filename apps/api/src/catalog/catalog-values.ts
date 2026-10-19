import type { Concentration } from "@scend/contracts";
import type { brands, perfumes } from "./catalog.schema.ts";
import { buildSearchText } from "./build-search-text.ts";
import { normalizeSearchText } from "./normalize-search-text.ts";
import { straightenApostrophes } from "./straighten-apostrophes.ts";

type Brand = typeof brands.$inferSelect;
type OwnerId = Brand["ownerId"];

export type PerfumeDetails = {
  name: string;
  concentration: Concentration;
};

export function toBrandValues(ownerId: OwnerId, name: string): typeof brands.$inferInsert {
  const brandName = straightenApostrophes(name);

  return { ownerId, name: brandName, normalizedName: normalizeSearchText(brandName) };
}

export function toPerfumeValues(
  ownerId: OwnerId,
  brand: Pick<Brand, "id" | "name">,
  details: PerfumeDetails,
): typeof perfumes.$inferInsert {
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
