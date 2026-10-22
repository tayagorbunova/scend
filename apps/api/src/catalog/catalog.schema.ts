import { CONCENTRATIONS } from "@scend/contracts";
import { index, pgEnum, pgTable, text, unique, uuid } from "drizzle-orm/pg-core";
import { users } from "../auth/auth.schema.ts";

export const concentration = pgEnum("concentration", CONCENTRATIONS);

export const brands = pgTable(
  "brands",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: uuid("owner_id").references(() => users.id, { onDelete: "restrict" }),
    name: text("name").notNull(),
    normalizedName: text("normalized_name").notNull(),
  },
  (table) => [
    unique("brands_owner_id_normalized_name_unique")
      .on(table.ownerId, table.normalizedName)
      .nullsNotDistinct(),
  ],
);

export const perfumes = pgTable(
  "perfumes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: uuid("owner_id").references(() => users.id, { onDelete: "restrict" }),
    brandId: uuid("brand_id")
      .notNull()
      .references(() => brands.id, { onDelete: "restrict" }),
    name: text("name").notNull(),
    normalizedName: text("normalized_name").notNull(),
    concentration: concentration("concentration").notNull(),
    searchText: text("search_text").notNull(),
  },
  (table) => [
    index("perfumes_brand_id_idx").on(table.brandId),
    unique("perfumes_owner_brand_name_concentration_unique")
      .on(table.ownerId, table.brandId, table.normalizedName, table.concentration)
      .nullsNotDistinct(),
    index("perfumes_search_text_trgm_idx").using("gin", table.searchText.op("gin_trgm_ops")),
  ],
);
