import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { brands } from "./brand-schema.ts";
import { fragrances } from "./fragrance-schema.ts";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

const tomFordId = "4ef34569-583a-4aa8-961c-f535cbaf9630";

const fragranceData = [
  {
    id: "95b34464-5684-4abb-a198-9509669b3211",
    brandId: tomFordId,
    name: "Black Orchid",
    releaseYear: 2006,
    type: "edp",
  },
  {
    id: "3dd054da-35ea-4aa5-bff6-bb24ed6a9552",
    brandId: tomFordId,
    name: "Oud Wood",
    releaseYear: 2007,
    type: "edp",
  },
  {
    id: "30c2ec01-b7ea-45d0-9c85-68221a9a4883",
    brandId: tomFordId,
    name: "Tobacco Vanille",
    releaseYear: 2007,
    type: "edp",
  },
  {
    id: "9d8fe0c3-1e27-45b7-bb10-a835dc19a764",
    brandId: tomFordId,
    name: "Ombré Leather",
    releaseYear: 2018,
    type: "edp",
  },
  {
    id: "f84ac175-e239-4f93-b6a8-7da45329e905",
    brandId: tomFordId,
    name: "Lost Cherry",
    releaseYear: 2018,
    type: "edp",
  },
] satisfies (typeof fragrances.$inferInsert)[];

const pool = new Pool({
  connectionString: databaseUrl,
  max: 1,
  connectionTimeoutMillis: 5_000,
});

const db = drizzle({ client: pool });

try {
  const inserted = await db.transaction(async (tx) => {
    await tx
      .insert(brands)
      .values({ id: tomFordId, name: "Tom Ford" })
      .onConflictDoNothing({ target: brands.id });

    return await tx
      .insert(fragrances)
      .values(fragranceData)
      .onConflictDoNothing({ target: fragrances.id })
      .returning({
        id: fragrances.id,
        name: fragrances.name,
      });
  });

  console.log(`Seed completed. Added ${inserted.length} fragrances.`);
  console.table(inserted);
} finally {
  await pool.end();
}
