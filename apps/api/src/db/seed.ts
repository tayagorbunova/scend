import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { brands, fragrances } from "./schema.ts";

/**
 * Seeds the sample brand and fragrances in one transaction using DATABASE_URL.
 * Fixed IDs let repeated runs skip existing records without updating their data.
 * Reports newly inserted fragrances and closes the pool after the insert attempt,
 * whether the transaction succeeds or fails.
 */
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
    pyramid: {
      top: [
        "Jasmine",
        "Gardenia",
        "Blackcurrant",
        "Lemon",
        "Bergamot",
        "Mandarin",
      ],
      heart: ["Orchid", "Spicy Notes", "Fruity Notes", "Lotus"],
      base: [
        "Vetiver",
        "Patchouli",
        "Sandalwood",
        "Incense",
        "Amber",
        "Chocolate",
        "Vanilla",
      ],
    },
  },
  {
    id: "3dd054da-35ea-4aa5-bff6-bb24ed6a9552",
    brandId: tomFordId,
    name: "Oud Wood",
    releaseYear: 2007,
    type: "edp",
    pyramid: {
      top: ["Rosewood", "Cardamom", "Chinese Pepper"],
      heart: ["Oud", "Sandalwood", "Vetiver"],
      base: ["Tonka Bean", "Vanilla", "Amber"],
    },
  },
  {
    id: "30c2ec01-b7ea-45d0-9c85-68221a9a4883",
    brandId: tomFordId,
    name: "Tobacco Vanille",
    releaseYear: 2007,
    type: "edp",
    pyramid: {
      top: ["Tobacco Leaf", "Spicy Notes"],
      heart: ["Vanilla", "Cacao", "Tonka Bean", "Tobacco Blossom"],
      base: ["Dried Fruits", "Woody Notes"],
    },
  },
  {
    id: "9d8fe0c3-1e27-45b7-bb10-a835dc19a764",
    brandId: tomFordId,
    name: "Ombré Leather",
    releaseYear: 2018,
    type: "edp",
    pyramid: {
      top: ["Cardamom"],
      heart: ["Leather", "Jasmine Sambac"],
      base: ["Amber", "Moss", "Patchouli"],
    },
  },
  {
    id: "f84ac175-e239-4f93-b6a8-7da45329e905",
    brandId: tomFordId,
    name: "Lost Cherry",
    releaseYear: 2018,
    type: "edp",
    pyramid: {
      top: ["Cherry", "Cherry Liqueur", "Bitter Almond"],
      heart: ["Cherry Syrup", "Turkish Rose", "Jasmine Sambac"],
      base: [
        "Peru Balsam",
        "Roasted Tonka Bean",
        "Sandalwood",
        "Vetiver",
        "Cedarwood",
      ],
    },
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
