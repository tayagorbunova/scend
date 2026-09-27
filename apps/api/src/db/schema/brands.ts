import { pgTable, text, unique, uuid } from "drizzle-orm/pg-core";
import { users } from "./users.ts";

export const brands = pgTable(
  "brands",
  {
    id: uuid("id").defaultRandom().primaryKey(),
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
