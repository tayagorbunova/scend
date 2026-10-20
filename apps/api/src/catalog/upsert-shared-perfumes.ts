import type { Database } from "../database/index.ts";
import { brands, perfumes } from "./catalog.schema.ts";
import { toBrandValues, toPerfumeValues, type PerfumeDetails } from "./catalog-values.ts";

export type SharedPerfume = PerfumeDetails & {
  brand: string;
};

export function upsertSharedPerfumes(db: Database, sharedPerfumes: SharedPerfume[]) {
  return db.transaction(async (tx) => {
    for (const perfume of sharedPerfumes) {
      const brandValues = toBrandValues(null, perfume.brand);

      const [brand] = await tx
        .insert(brands)
        .values(brandValues)
        .onConflictDoUpdate({
          target: [brands.ownerId, brands.normalizedName],
          set: { name: brandValues.name },
        })
        .returning();

      if (!brand) {
        throw new Error(`The brand ${perfume.brand} was neither added nor updated`);
      }

      const perfumeValues = toPerfumeValues(null, brand, perfume);

      await tx
        .insert(perfumes)
        .values(perfumeValues)
        .onConflictDoUpdate({
          target: [
            perfumes.ownerId,
            perfumes.brandId,
            perfumes.normalizedName,
            perfumes.concentration,
          ],
          set: { name: perfumeValues.name, searchText: perfumeValues.searchText },
        });
    }
  });
}
