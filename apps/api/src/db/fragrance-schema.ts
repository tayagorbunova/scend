import { index, integer, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { brands } from "./brand-schema.ts";

export const fragrances = pgTable(
  "fragrances",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    brandId: uuid("brand_id")
      .notNull()
      .references(() => brands.id),
    name: text("name").notNull(),
    releaseYear: integer("release_year"),
    type: text("type").notNull(),
  },
  (table) => [index("fragrances_brand_id_idx").on(table.brandId)],
);
