import type { Database } from "../../src/database/database-types.ts";
import { brands, fragrances } from "../../src/catalog/catalog.schema.ts";
import {
  toBrandValues,
  toFragranceValues,
  type FragranceDetails,
} from "../../src/catalog/helpers/catalog-rows.ts";

export type SharedFragrance = FragranceDetails & {
  brand: string;
};

export function upsertSharedFragrances(db: Database, sharedFragrances: SharedFragrance[]) {
  return db.transaction(async (tx) => {
    for (const fragrance of sharedFragrances) {
      const brandValues = toBrandValues(null, fragrance.brand);

      const [brand] = await tx
        .insert(brands)
        .values(brandValues)
        .onConflictDoUpdate({
          target: [brands.ownerId, brands.normalizedName],
          set: { name: brandValues.name },
        })
        .returning();

      if (!brand) {
        throw new Error(`The brand ${fragrance.brand} was neither added nor updated`);
      }

      const fragranceValues = toFragranceValues(null, brand, fragrance);

      await tx
        .insert(fragrances)
        .values(fragranceValues)
        .onConflictDoUpdate({
          target: [
            fragrances.ownerId,
            fragrances.brandId,
            fragrances.normalizedName,
            fragrances.concentration,
          ],
          set: { name: fragranceValues.name, searchText: fragranceValues.searchText },
        });
    }
  });
}
