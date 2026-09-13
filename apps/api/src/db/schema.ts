import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  uuid,
} from "drizzle-orm/pg-core";

type NotePyramid = {
  top: string[];
  heart: string[];
  base: string[];
};

export const brands = pgTable("brands", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
});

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
    pyramid: jsonb("pyramid").$type<NotePyramid>(),
  },
  (table) => [index("fragrances_brand_id_idx").on(table.brandId)],
);
