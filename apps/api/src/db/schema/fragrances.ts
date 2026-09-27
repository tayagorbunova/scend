import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  jsonb,
  pgEnum,
  pgTable,
  text,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { CONCENTRATIONS, type FragranceNotes } from "@scend/contracts";
import { brands } from "./brands.ts";
import { users } from "./users.ts";

export const fragranceConcentration = pgEnum("fragrance_concentration", CONCENTRATIONS);

export const fragrances = pgTable(
  "fragrances",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ownerId: uuid("owner_id").references(() => users.id, { onDelete: "restrict" }),
    brandId: uuid("brand_id")
      .notNull()
      .references(() => brands.id),
    name: text("name").notNull(),
    normalizedName: text("normalized_name").notNull(),
    concentration: fragranceConcentration("concentration").notNull(),
    searchText: text("search_text").notNull(),
    notes: jsonb("notes").$type<FragranceNotes>(),
    sourceUrl: text("source_url"),
    checkedOn: date("checked_on"),
  },
  (table) => [
    index("fragrances_brand_id_idx").on(table.brandId),
    unique("fragrances_owner_brand_name_concentration_unique")
      .on(table.ownerId, table.brandId, table.normalizedName, table.concentration)
      .nullsNotDistinct(),
    index("fragrances_search_text_trgm_idx").using("gin", table.searchText.op("gin_trgm_ops")),
    check(
      "fragrances_private_unchecked",
      sql`${table.ownerId} is null or (${table.notes} is null and ${table.sourceUrl} is null and ${table.checkedOn} is null)`,
    ),
    check(
      "fragrances_source_url_matches_checked_on",
      sql`(${table.sourceUrl} is null) = (${table.checkedOn} is null)`,
    ),
  ],
);
