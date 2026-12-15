import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { parseDatabaseUrl } from "../../config/config.ts";
import { loadSeedBrands } from "../helpers/load-seed-brands.ts";
import { seedCatalog } from "../helpers/seed-catalog.ts";

const seedBrands = await loadSeedBrands();

const pool = new Pool({ connectionString: parseDatabaseUrl(process.env) });

try {
  const { keptFragrances, keptBrands } = await seedCatalog(drizzle({ client: pool }), seedBrands);
  const fragranceCount = seedBrands.reduce((count, brand) => count + brand.fragrances.length, 0);

  console.log(`Seeded ${fragranceCount} fragrances from ${seedBrands.length} brands.`);

  for (const fragrance of keptFragrances) {
    console.log(
      `Kept ${fragrance.brand} ${fragrance.name} (${fragrance.concentration}), removed from the seed: a stamp uses it.`,
    );
  }

  for (const brand of keptBrands) {
    console.log(`Kept the brand ${brand.name}, removed from the seed: fragrances still use it.`);
  }
} finally {
  await pool.end();
}
